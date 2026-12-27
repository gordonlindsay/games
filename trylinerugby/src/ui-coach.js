/* =========================================================
   Head Coach's screens (Stage 1; the rules are in src/coach.js and src/coach-squad.js, and nothing here draws a random number except
   through them). The owner, 2026-12-20: "Start with international only. Slightly different approach with squad management rather than
   financial transfer", then "Yes, build it". Phone first: each screen has one obvious main action, and fits 667x375 in every language.
   - Manage (the owner, 20 Dec 2026: the home's five modes, src/ui-menus.js): the home's Manage tile is Head Coach's only way in. With a
     job saved it opens the hub; with none, New (s-coach-new): the category (Men | Women) and the nation, the union's own side first
     (hcDefaultNation), and Take the Job starts it. Its note is the job's fixture (renderManageHome). Career is the Player career alone,
     as before Head Coach; until 20 Dec 2026 Career's New screen was Player | Head Coach and a chooser sat in front of both.
   - The hub (s-coach): the next fixture, one button (Pick Squad on Squad Day, then Pick Team for each Test), Squad and Table under it,
     and the job on the left: the nation, the target and the record (the year, the window and the place are under the title). A window's end (s-coach-end) and the close season
     (s-coach-close) take the hub's place while they are due.
   - Squad Day (s-coach-squad): the pool by shirt, the 12 already picked (Pick For Me's), each man's tick box picking or dropping him, a
     tap anywhere else on his row opening his sheet, Announce Squad at 12. The same screen from the hub's Squad shows the pool, and a tap
     opens his sheet.
   - A man's sheet (s-coach-player, Head Coach v2 Stage 1, the owner, 2026-12-21): his rating as five parts that add up to it (hcBreakdown),
     today's number and why it differs (hcReasons), his second shirt, his special skills (hcTraitsOf: earned lit, his shirt's close ones
     dimmed with what they need), his stage (Growing, Prime, Declining) and a young man's potential, Make Captain where he is in the next
     Test's seven, and his name to change behind Rename. It opens from a Squad Day row, the shirt picker's info buttons, the player of the
     match and the close season's names, and Back returns to where it was opened (hkManFrom).
   - The Key (m-hkey): every mark on the job's screens named, from the ? on Squad Day, the team sheet and a man's sheet; a one-line legend
     under the team sheet.
   - The team sheet (s-coach-sheet), the match-day sheet since the owner's report of 22 Dec 2026: the seven on a pitch in their sevens
     shape and the bench under it, Pick For Me's already; tap or drag to swap, the places a player can go lit with their rating there, the
     two compared in the tray, the leaders in the pitch's corner (the rules are at "the team sheet: the match-day sheet", below). Until then
     it was seven shirt cards and a goal kicker's card, a tap on a shirt listing the two or three who could wear it. Play, and a smaller
     Instant.
   - The result (s-coach-result): the score, the player of the match, at most two news lines, Next.
   - Kids (kidsLevel): Pick For Me is on: the 12 and the seven are shown, not changed, and Pick For Me's buttons are gone. No knocks and
     nobody Spent (coach-squad.js), and no line here names a man left out.
   - The store: the job is the Full Game's ('coach'), year 1's Championship free (storeCoachFree), as Career's first season is. A locked
     job stays saved, Manage marked locked, and Manage opens the Unlock card, as a locked Career does; a new job is always free. The
     card closes Back to Head Coach.
   - Stage 2 (21 Dec 2026): the team sheet's Play and Instant (Sim renamed), the last one kept (hc.layer). A Test quit, or
     closed with the app, is finished without you: its card says so, after the quit or as Manage next opens. The hub's Skip Ahead
     (s-coach-skip: where to, and the stops) and its summary (s-coach-skipped).
   - Stage 3 (the owner's decisions of 21 Dec 2026): after a Test you played right through, the result's Full-Time Talk beside the score
     (Praise, Demand More, A Quiet Word with one of the seven, or Next to say nothing) and the reaction in a line; a man's sheet shows last
     year's change in each skill with arrows and "From Your Coaching: +1 Pace"; the close season lists every man's change with arrows
     (Progress). The half-time talk is on the break card (src/half-review.js).
   - Stage 6a (the owner's decisions of 21 Dec 2026: the Under-20s and retirement): the close season's second list is the Under-20s
     (their season in a line, their player of the year, and the rule), with the list itself and a Promote button for each under the
     buttons, above Progress, so Start Year stays where it was; a 21-year-old's row says Last Chance. Promote picks him (Promoted, pressed)
     and a second tap takes it back; past three the others are off. The Retired list adds who is thinking of retiring next season, and his
     sheet says so. An Under-20's sheet opens from his row. On Kids the close season is as it was (Academy).
   - The swap (the owner's decisions of 22 Dec 2026, "Offer a swap"): with the squad full (24, the picks counted), Promote opens Make Room
     (m-hswap): every senior a row, the oldest first and then the weakest, with his shirt, age, Overall, special skills' stars and Thinking
     of Retiring; a tap on one releases him at Start Year and promotes the youngster, Cancel (B, Escape) leaves everything as it was. Who is
     to be released is said under the list, and a second tap on Promoted takes back both. Skip Ahead's summary lists those released.
   ========================================================= */
let hkDraft = null, hkSel = null, hkSquadMode = 'view', hkManId = null, hkFix = null;
let hkManFrom = null, hkMan = null, hkManAt = -Infinity, hkResultAt = -Infinity, hkCloseAt = -Infinity, hkKeyAt = -Infinity, hkKeyBack = null;   // the sheet's caller and its man (a retired one is not in the pool); when each screen or panel last came up (careerTapEarly)
let hkHubAt = -Infinity, hkSheetAt = -Infinity, hkEndAt = -Infinity;   // when the hub, the team sheet and a window's end last came up: a double tap on whatever opened them (Continue, Back, Pick Team) never lands on their own buttons (careerTapEarly)
const hkKids = () => typeof kidsLevel === 'function' && kidsLevel();
const hkMe = hc => (hcIsClub(hc) ? clubSide(hc) : catSide(hcNation(hc), hcCat(hc)));   // the side as shown: named for its category (a club's: src/club.js)
let hkNatHub = false;                                  // both jobs (Club 3): the hub last on screen was the nation's, so Back from its squad, table, sheet or Skip Ahead is there
/* Back to the hub of the job in use: a club's (src/ui-club.js) while club mode's screens are up, else the nation's. */
const hcHome = advanced => (hcClubMode || (typeof clubLinked === 'function' && clubLinked()) ? clubHubOpen(advanced) : hcHubOpen(advanced));   // both jobs (Club 3): the club's hub is home to both
let hkFromClub = false;                                // both jobs: the club's own page was where its squad or table was opened from, so Back from them is there
const hcHubBack = () => (hkFromClub ? clubInfoOpen() : hkNatHub && clubLinked() ? hcHubOpen() : hcHome());   // a Back button: the page it was opened from
/* The bar along the foot of Manage's pages (the owner, 26 Dec 2026: "Screen menu should have club, team, squad along the bottom to free up screen space for
   each submenu"; shown wireframes): the job's own page first (Club, or Nation), then Team and Squad; each says which is on, and what the page does is on the
   right. On those pages alone: what they open has the whole screen and a Back, and so have Squad Day's picking, the close season's squad and one opened from
   the club's own page. Back on Team and Squad is the first page, and there it is Manage.
   mbarOn: a page with a bar of its own part of the time (Squad). Its Back stands first in the bar while it is there, else among the page's own buttons. */
function mbarOn(id, on, bar, head, back) {
  $(id).classList.toggle('has-bar', on);
  const b = $(back), to = $(on ? bar : head); if (b.parentElement === to || !to.prepend) return;
  b.className = on ? 'btn mb-back' : 'btn cr-headback'; if (on) to.prepend(b); else to.append(b);
}
for (const id of ['s-club', 's-coach', 's-coach-sheet']) $(id).classList.add('has-bar');   // these three always
/* The first page's name on the other two: the nation's where its page was the last of the two up, or there is no club. */
const mbarHome = () => (hkNatHub || (!hcClubMode && !clubLinked()) ? T_('Nation') : T_("Club##the club's own page"));
/* A tab: held by the page's own hold alone, which goes by place (tapUp, src/career-life.js): the second of a double tap does nothing on the page it brought up, and
   a quick tap on another tab counts. */
const barTap = (id, f) => $(id).addEventListener('click', () => f());
/* Is the job's own page one with the bar: a club's in its season, and with both jobs in the summer too, while the nation's Tests come before its close season
   (the reviewer of 1.16, 26 Dec 2026: no way to its contracts or transfers until they had been played); a nation's from Squad Day on. */
const mbarUp = hc => hc.stage === 'tests' || (hcIsClub(hc) ? clubLinked() && clubNationDue() : hc.stage === 'squad');
/* What comes next, in the gold button at the right of the bar on the first page, beside Skip Ahead: it goes where Team goes, and says what is there (the
   reviewer of 1.16: six tiles alike and nothing to press first, and "Club Game First" was grey text). who: the nation's name on the club's page. */
const mbarGo = (id, say, who = '') => { $(id).innerHTML = `<span class="mb-w" data-hfit="12">${esc(say)}</span>${who ? `<span class="hsub" data-hfit="10">${esc(who)}</span>` : ''}`; };
/* Bids waiting for the club's players, on the Squad tab (Transfers is there). */
function mbarBids(id, tab, job) {
  const n = job && clubHasMoney(job) ? clubBids(job).length : 0, b = $(tab);
  $(id).textContent = n ? String(n) : ''; $(id).hidden = !n;
  if (n) b.setAttribute('aria-label', T_('Squad') + ', ' + TN_(n, '{0} Bid', '{0} Bids##for your players')); else if (b.removeAttribute) b.removeAttribute('aria-label');
}
/* Team: whoever plays next. With a club its game, or the nation's step where that comes first (src/ui-club-call.js); a nation alone, its Squad Day or its match. */
function manageTeam() {
  const hc = hcJob(); if (!hc) return;
  if (clubLinked() || hcIsClub(hc)) clubNextGo(); else if (hc.stage === 'squad') hcSquadOpen('pick'); else hcSheetOpen();
}
/* A page's title. What stood over it in small letters (whose, which round, which season) is for a screen reader now (the owner, 27 Dec 2026: "Take out the
   subheaders and superfluous text. Make the UI cleaner"): what the page itself needs of it is in its own place there. */
const hcTitle = (id, title, ...more) => { const e = $(id); e.textContent = title; e.setAttribute('aria-label', [title, ...more].filter(Boolean).join(', ')); };
const hkFitWord = m => T_(HC_FIT_NAMES[clamp(m.fit, 0, 2)]);
/* Form as a small arrow, its words for a screen reader (never a glyph from the arrows' block: tools/career.mjs). */
function hkForm(m) {
  if (!m || !m.form) return '';
  const up = m.form > 0;
  return `<svg class="hk-form ${up ? 'up' : 'dn'}" viewBox="0 0 10 10" role="img" aria-label="${up ? T_('In Form') : T_('Out of Form')}"><path d="${up ? 'M5 1 9.5 8.5H.5z' : 'M5 9 9.5 1.5H.5z'}"/></svg>`;
}
/* An uncapped man's potential: one to three stars, fuzzy (his id shifts it), as a scout would guess it. None from HC.peak on, when nobody grows
   (the review of Club 5: a free agent of 32 had no stars in the market and one in the squad). */
const hkPotOf = m => { if (typeof clubScoutSure === 'function' && clubScoutSure(m)) return clubPotStars(m.pot); if (Number.isFinite(m.pz)) return hcYouthStars(m); const x = m.pot + ((m.id*37) % 21) - 10; return x >= 90 ? 3 : x >= 70 ? 2 : 1; };   // the young come in at 60 to 100 (coach-squad.js): a scout's three bands of them; one from the Under-20s keeps his scout's stars (Stage 6a)
function hkPot(m) {
  if (!m || m.caps || m.age >= HC.peak) return '';
  const n = hkPotOf(m);
  return `<span class="hk-pot" role="img" aria-label="${T_('Potential {0} of 3', n)}">${'<i class="on">★</i>'.repeat(n)}${'<i>★</i>'.repeat(3 - n)}</span>`;
}
const hkShirtName = s => T_(SEVEN[s][0]);
const hkGround = f => (f.home === f.user ? T_('Home##match') : f.home === f.opp ? T_('Away##match') : '');   // where a fixture is played
/* A change as an arrow and a number (never a glyph from the arrows' block: tools/career.mjs), its words for a screen reader; '' for none. */
function hkDelta(d) {
  if (!d) return '';
  const up = d > 0;
  return `<span class="hk-dl ${up ? 'up' : 'dn'}" role="img" aria-label="${esc(up ? T_('Up {0}', d) : T_('Down {0}', -d))}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="${up ? 'M5 1 9.5 8.5H.5z' : 'M5 9 9.5 1.5H.5z'}"/></svg>${Math.abs(d)}</span>`;
}
/* His Overall's change over the last close season (dl: each skill's), or 0 with none kept. */
const hkYearChange = m => (m && m.sk && Array.isArray(m.dl) && m.dl.some(Boolean) ? hcOverall(m) - hcOverall({ ...m, sk:m.sk.map((v, i) => clamp(v - (m.dl[i] | 0), 1, 99)) }) : 0);
/* "From Your Coaching: +1 Pace": the part of last year's growth his coaching gave (dc), the biggest first; '' with none. */
function hkCoaching(m) {
  const name = Object.fromEntries(careerSkills()), dc = m && Array.isArray(m.dc) ? m.dc : [];
  const parts = HC_KEYS.map((k, i) => ({ k, v:dc[i] ? hcShownMove(m.sk ? m.sk[i] : 99, dc[i] | 0) : 0, i })).filter(p => p.v > 0).sort((a, b) => b.v - a.v || a.i - b.i);
  return parts.length ? T_('From Your Coaching: {0}', parts.map(p => '+' + p.v + '\u00a0' + T_(name[p.k])).join(', ')) : '';
}
/* A women's side's name in Japanese may go over two lines only before 女子 (イングランド / 女子): the rest is kept whole (word-break:keep-all,
   styles.css) and made smaller, never broken mid-word (イングラン / ド女子, the review, 2026-12-20). n: the name, already escaped. */
const hkWbr = n => String(n).replace(/(.)女子$/, '$1<wbr>女子');

/* ---------- Manage, on the home ---------- */
/* Manage's note: the job's fixture while one is saved (Continue · Round 2 v Wales), read out with the tile's name, fitted as Play's and
   Career's are (homeNotesFit, src/ui-menus.js). Its lock: storeMark (src/ui-store.js). */
function renderManageHome() {                          // the nation's fixture, or with only a club the club's (the review of Club 2: a club alone showed none); with both jobs, whichever is next (Club 3)
  const note = $('manage-note'), fix = headCoach && !(clubLinked() && !clubNationDue()) ? hcFix(headCoach) : typeof clubJob !== 'undefined' && clubJob && typeof clubFix === 'function' ? clubFix(clubJob) : null;
  homeNoteSet(note, fix, '');
  homeSay($('b-manage'), 'Label', fix ? T_('Manage') + ', ' + note.textContent : T_('Manage'));
}
$('b-manage').addEventListener('click', () => { ac(); manageOpen(); });   // Manage: Coach a Club or Coach a Nation (src/ui-club.js)
/* The fixture's label in English (Round 2 of 5, Test 1 of 3, Pool A), as the home's notes take it (homeVs). */
function hcFixLabel(hc) {
  if (hc.season) return 'Round ' + (hc.season.round + 1) + ' of 5';
  if (hc.tests) return 'Test ' + (hc.tests.round + 1) + ' of ' + HC_SUMMER.tests;
  const K = careerCups(), x = hc.cup && K ? K.cupFixture(hc.cup) : null;
  return x ? x.label : '';
}
/* What the job says on Manage's tile: Round 2 v Wales; once a window's Tests are played, how it ended; the close season. */
function hcFix(hc) {
  if (hc.stage === 'close') return T_('Close Season');
  if (hc.stage === 'done') return hcResultWord(hc, hcOutcome(hc));
  const f = hcAhead(hc);
  return f ? homeVs(hcFixLabel(hc), f.teams[f.opp]) : T_('Year {0}', hc.year);
}
/* A finished window in a word or two: the championship's own (Champions, Runners-Up, Triple Crown), Series Won or Lost for the Summer
   Tests, Winners or how far the World Cup went. */
function hcResultWord(hc, out) {
  if (!out) return T_('Season Over');
  if (out.kind === 'champ' && hc.season) return T_(chaseTitle(hc.season, standings(hc.season)));
  if (out.kind === 'summer') return out.won ? T_('Series Won') : T_('Series Lost');
  const K = careerCups();
  return out.won ? T_('Winners') : K && K.cupFinish && hc.cup ? T_(K.cupFinish(hc.cup)) : T_('Knocked Out');
}

/* ---------- New: the category and the nation ---------- */
/* Manage with no job: its own screen, the union's side first (hcDefaultNation) in the profile's category. */
function hcNewOpen() {
  const cat = typeof profileCareerCat === 'function' ? profileCareerCat() : 'men', t = hcDefaultNation(cat);
  hkDraft = { cat, nat:t ? t.id : 'ENG' };
  renderHcNew(); careerShow('s-coach-new');
}
function renderHcNew() {
  const d = hkDraft;
  [...$('hk-cat').children].forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === (d.cat === 'women'))));
  $('hk-nations').innerHTML = hcNations(d.cat).map(t => { const s = catSide(t, d.cat); return `<button class="team hk-nat" data-n="${t.id}" aria-pressed="${t.id === d.nat}">${jerseyRated(s)}<span class="tname" data-fit="wrap">${hkWbr(esc(sideName(t)))}</span></button>`; }).join('');
  for (const b of $('hk-nations').querySelectorAll ? $('hk-nations').querySelectorAll('[data-n]') : []) b.addEventListener('click', () => { hkDraft.nat = b.dataset.n; for (const x of $('hk-nations').querySelectorAll('[data-n]')) x.setAttribute('aria-pressed', String(x === b)); });
  if (!$('s-coach-new').hidden) careerFit($('s-coach-new'));
}
[...$('hk-cat').children].forEach((b, i) => b.addEventListener('click', () => {
  const cat = i === 1 ? 'women' : 'men'; if (!hkDraft || hkDraft.cat === cat) return;
  hkDraft.cat = cat; if (!hcNations(cat).some(t => t.id === hkDraft.nat)) hkDraft.nat = (hcDefaultNation(cat) || {}).id;   // Tonga or Samoa have no Women's side here: the union's own instead
  renderHcNew();
}));
$('hj-back').addEventListener('click', () => manageOpen('nation'));   // Back to Manage: Manage's choice, Coach a Nation in focus (Club 2)
function hcNewGo() {                                   // Take the Job: the job as picked, its first Squad Day
  if (!hkDraft || headCoach || !hcStart({ nat:hkDraft.nat, cat:hkDraft.cat })) return false;
  hkDraft = null;
  hcHubOpen(true);
  return true;
}
$('hk-go').addEventListener('click', hcNewGo);

/* ---------- the hub ---------- */
/* The card of a match finished without you, on the screen: from the save (hcLeftCard, src/coach.js), so however many times the page has loaded
   since, and in the language of now. False with none. */
function hcLeftShow(hc) {
  const card = hcLeftCard(hc) || (hcLast && hcLast.left && (hcLast.kind === 'club') === hcIsClub(hc) ? hcLast : null);
  if (!card) return false;
  hcLast = card; hkFix = null; hcResultShow();
  return true;
}
function hcLeftSeen(hc) { if (hc && hc.leftCard) { delete hc.leftCard; save(); } }
/* What waits before a hub (club: the club's, else the nation's): the cards of matches finished without you, the hub's own job's first, then
   with both jobs the other's (Club 3), whichever hub is opened. Before the store's card too: the last free game left is told of before the Full
   Game is offered. True while one is up; its Next comes back here, and a job's card is done with once the hub opens past it. */
function hcLeftFirst(club) {
  for (const hc of clubLinked() ? (club ? [clubJob, headCoach] : [headCoach, clubJob]) : [club ? clubJob : headCoach]) {
    const c = hcIsClub(hc), due = c ? clubLeftNew : hcLeftNew;
    if (c) clubLeftNew = false; else hcLeftNew = false;
    hcClubMode = c;                                    // the job in use is its own while its card is up (hcJob)
    if (due && hcLeftShow(hc)) return true;
    hcLeftSeen(hc);
  }
  hcClubMode = club;
  return false;
}
function hcHubOpen(advanced = false) {
  hcClubMode = false; cbRun = null;                    // the national job's screens: the job in use is the nation's (hcJob); Automatic is over once a hub is up
  const hc = headCoach;
  if (!hc) { hcNewOpen(); return; }   // a new job is always free (storeCoachFree)
  if (hcLeftFirst(false)) return;                      // a match left when the app closed, finished without you as it loaded (hcLiveLoad): its card first
  if (!storeCoachFree() && !storeHas('coach')) {       // year 1's Championship is free, the rest the Full Game's; a job under way stays saved
    manageOpen('nation');                              // the card over Manage's choice, as a club's: never over a result, whose only way on is back here
    storeGate('coach', hcHubOpen); return;
  }
  const fixed = hcRepair(hc), kids = hcKids(hc);       // a window dropped on load: drawn again now; Kids switched on: its rules now
  if (fixed || kids) save();
  if (hc.live && hc.live.w && !hwShown() && hcResolveLive(hc) && hcLeftShow(hc)) return;   // a Test left mid-Watch: finished as watching on would (Stage 5), its card first
  hzClear();
  if (clubWeekFirst()) return;                         // both jobs: a Test week's club game still to play, by itself, its result first (src/ui-club-call.js)
  // both jobs (Club 3): a window's end or the close season waits for the club's turn, and the club's hub says what is next
  if (clubLinked() && (hc.stage === 'done' || hc.stage === 'close') && !clubNationDue()) { clubHubOpen(advanced); return; }
  if (hc.stage === 'done') { hkEndAt = performance.now(); renderHcEnd(); careerShow('s-coach-end'); return; }
  if (hc.stage === 'close') {
    hkCloseAt = performance.now(); renderHcClose(); careerShow('s-coach-close');
    if (advanced === true && hc.report?.retired?.length) menuSound('applause', 1);
    return;
  }
  hkNatHub = true;
  renderHc(); careerShow('s-coach'); hkHubAt = performance.now();
  if (advanced === true && hc.stage === 'squad' && hc.target) menuSound('message');
}
const hcWhose = hc => sideName(hkMe(hc)) + ' · ' + (hcIsClub(hc) ? clubLeague(hc) : T_(HC_WINDOWS[hc.win] || HC_WINDOWS.champ));
/* The window's own draw: a Championship's table, the Summer Tests' three, or the World Cup's pools and knockouts. */
const hcTableName = hc => (hc.cup ? careerDrawName(hc.cup) : hc.tests ? T_('Summer Tests') : T_('Table##league'));
function hcCardHtml(hc) {
  const me = hkMe(hc), T = hc.totals, ovr = overallOf(hcSevenSide(hc) || me);   // the seven you have picked, as the team sheet's shirt shows it (the nation's own row until Head Coach v2)
  const stat = (lbl, v) => `<span class="hk-stat"><span class="lbl" data-fit>${lbl}</span><b>${v}</b></span>`;
  return `<div class="cr-id"><span class="cr-shirt">${jersey(me)}</span>
      <div class="cr-who"><h3 data-fit="wrap">${esc(sideName(me))}</h3>${careerCabinetHtml({ trophies:hc.trophies })}</div>
      <span class="cr-ovr" aria-label="${T_('Overall {0}', ovr)}"><b>${ovr}</b><span>${T_('Overall')}</span></span></div>
    ${hc.target ? `<div class="hk-target"><span class="lbl">${T_('Target')}</span><b data-fit="wrap">${esc(hcTargetText(hc.target))}</b></div>` : ''}
    <div class="hk-stats">${stat(T_('Tests'), T.tests)}${stat(T_('Won'), T.won)}${stat(T_('Drawn'), T.drawn)}${stat(T_('Lost'), T.lost)}</div>`;
}
let hkLeaving = false;                                  // Resign tapped once
function renderHc() {
  const hc = hcJob(), f = hcAhead(hc), squad = hc.stage === 'squad';
  $('hk-card').innerHTML = hcCardHtml(hc);
  $('hk-title').textContent = squad ? T_('Squad Day') : f ? f.label : T_('Year {0}', hc.year);
  const win = T_(HC_WINDOWS[hc.win] || HC_WINDOWS.champ), line = [T_('Year {0}', hc.year), win === hcTableName(hc) ? '' : win, hc.cup ? careerCupLine({ cup:hc.cup }) : hc.season && hc.season.round ? ordinal(careerPlace(hc.season)) : ''].filter(Boolean).join(' · ');   // the Summer Tests' name is on their button, once
  $('hk-line').textContent = line;
  mbarGo('hk-now', !hkWaits() ? (squad ? T_('Pick Squad') : T_('Pick Team')) : clubJob.stage === 'sacked' ? T_('Find a New Club') : clubJob.stage === 'tests' ? T_('Club Game First') : T_('Back to Club##the club’s hub'));   // both jobs (Club 3): the club's step comes first in the calendar, and Team is that
  $('hk-next').innerHTML = f ? careerFixtureHtml(f).replace(/data-fit>([^<]*)</g, (x, n) => `data-fit="wrap">${hkWbr(n)}<`) : '';   // smaller on one line first, イングランド whole, then two lines (at 女子 only, hkWbr)
  $('hk-back').setAttribute('aria-label', clubLinked() ? T_('Back') : T_('Back to Menu')); $('hk-back').classList.toggle('mb-menu', !clubLinked());   // both jobs: this page is a step in from the club's, and its < goes back there
  $('hk-table').textContent = hcTableName(hc); hkResignOff();
}
function hkResignOff() { hkLeaving = false; for (const id of ['hk-resign', 'hy-resign']) { $(id).textContent = T_('Resign##leave the job of coaching a nation'); $(id).classList.remove('warn'); } }
/* Every button of the hub held for a moment after it comes up (hkHubAt): a double tap on Next, Continue or Announce Squad never lands on
   Pick Team, Squad, Skip Ahead or Back (the review of Head Coach v2, 21 Dec 2026: Skip Ahead's Continue tapped twice opened the team sheet). */
const hkHub = f => e => { if (!careerTapEarly(e, hkHubAt)) f(e); };
const hkWaits = () => clubLinked() && !clubNationDue();   // the national hub with both jobs: the club's step is next (src/club-call.js)
barTap('hk-play', () => manageTeam());
$('hk-now').addEventListener('click', hkHub(() => manageTeam()));
barTap('hk-squad', () => hcSquadOpen(hkWaits() ? 'view' : 'pick'));   // on Squad Day the picking, as Team is (hcSquadOpen: any other day it is the squad to look at)
$('hk-table').addEventListener('click', hkHub(hcTableOpen));
/* Resign, on the nation's own page (the owner, 27 Dec 2026: "Allow me to resign from national coach too"): two taps, as Start Fresh on Manage, which did
   it until then and never said so. A nation the club's call gave: the club carries on, its Union Watch from 0 (hcEnd), so a nation can call again. */
function hkResign(id) {
  if (!hkLeaving) { hkLeaving = true; confirmArm(); $(id).textContent = T_('Tap Again to Resign'); $(id).classList.add('warn'); return; }
  if (confirmSoon()) return;
  const both = clubLinked(); hkLeaving = false; hcEnd(); if (both) clubHubOpen(); else manageOpen('nation');
}
$('hk-resign').addEventListener('click', hkHub(() => hkResign('hk-resign')));
$('hk-skip').addEventListener('click', hkHub(() => { if (clubLinked()) hcClubMode = true; hcSkipOpen(); }));   // both jobs: the club's Skip Ahead, which runs both
$('hk-back').addEventListener('click', hkHub(() => (clubLinked() ? clubHubOpen() : goHome($('b-manage')))));   // Menu, as the club's page has it

/* ---------- Squad Day, and the squad ---------- */
/* mode 'pick' on Squad Day: the 12 picked, each man's tick box in or out, Announce Squad at 12; a tap anywhere else on his row opens his
   sheet (the owner, 2026-12-21). 'view' from the hub: the pool, a tap opens a man. */
let hkSquadAt = -Infinity;                             // when the squad screen last came up: a double tap on Pick Squad takes nobody out (careerTapEarly, src/career-life.js)
function hcSquadOpen(mode) {
  const hc = hcJob(); if (!hc) return;
  if (hcKids(hc)) save();
  hkSquadMode = mode === 'pick' && hc.stage === 'squad' ? 'pick' : 'view';
  hkSel = hkSquadMode === 'pick' ? new Set(hc.squad || hcSquadPick(hc)) : null;
  hkSquadAt = performance.now(); hqMan = null; hqBox = false; cdUndo = null;   // nobody's panel up, nothing to undo (src/ui-squad.js)
  if (hcIsClub(hc) && clubHasMoney(hc)) clubDealsReady(hc);
  renderHcSquad(); careerShow('s-coach-squad'); if (hkSquadMode === 'view') hqFit();
}
function renderHcSquad() {
  const hc = hcJob(), pick = hkSquadMode === 'pick', kids = hkKids(), squad = new Set(hc.squad || []);
  hcTitle('hq-title', pick ? T_('Squad Day') : T_('Squad'), hc.stage === 'close' ? sideName(hkMe(hc)) + ' · ' + T_('Close Season') : hcWhose(hc));
  const over = pick ? hkSel.size - HC.squad : 0, off = over > 0 ? ' · ' + T_('Take {0} Out', over) : over < 0 ? ' · ' + T_('Pick {0} More', -over) : '';   // why Announce Squad is off
  $('hq-line').textContent = pick ? hkSquadNote || sideName(hkMe(hc)) + ' · ' + T_('{0} of {1} picked', hkSel.size, HC.squad) + off : ''; $('hq-line').hidden = !pick; hkSquadNote = null;
  $('hq-auto').hidden = !pick || kids; $('hq-go').hidden = !pick;
  $('hq-go').disabled = pick && hkSel.size !== HC.squad; $('hq-go').innerHTML = T_('Announce Squad') + (cbRun ? `<span class="hsub">${T_('Skip Ahead Carries On')}</span>` : '');   // cbRun: Automatic brought it up, and the announcement answers it
  $('s-coach-squad').classList.toggle('hq-view', !pick);
  const bar = !pick && !hkFromClub && mbarUp(hc), club = !pick && hcIsClub(hc) && clubHasMoney(hc);
  mbarOn('s-coach-squad', bar, 'hq-bar', 'hq-btns', 'hq-back'); $('hq-homew').textContent = mbarHome(); tnButton('hq-train', hc, bar);
  $('hq-deals').hidden = $('hq-market').hidden = !(club && bar);   // the close season has them on its own page
  if (!pick) { hqDraw(hc); return; }                   // the hub's Squad: a card each, and a panel (src/ui-squad.js)
  $('hq-side').hidden = $('hq-undo').hidden = true; hqCover();   // nothing left switched off by a panel
  const cols = [];
  for (let s = 1; s <= HC.xi; s++) {
    const men = hc.pool.filter(m => m.pos === s).sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id);
    cols.push(`<div class="hq-col"><p class="hq-head"><b>${s}</b><span class="lbl" data-fit>${hqShirt(s)}</span></p>${men.map(m => {
      const on = pick ? hkSel.has(m.id) : squad.has(m.id), called = !pick && hcIsClub(hc) && hc.stage === 'tests' && !on, tired = !pick && (m.fit > 0 || m.knock || called), moody = !pick && !tired && hcIsClub(hc) && clubMoodLow(hc, m), name = esc(hcName(m));   // called: away with the nation this week (Club 3), the word in place of form and potential, which a small phone has no room for beside it
      const row = `<span class="nm" data-fit>${name}</span><span class="hq-meta"><b>${hcOverall(m)}</b>${called ? '' : hkForm(m) + hkPot(m)}${moody ? `<em class="hq-mood">${T_(CLUB_MOODS[clubMoodOf(hc, m)])}</em>` : ''}${tired ? `<em>${called ? T_('Called Up##a club player away with the national side this week') : m.knock ? hkKnock(m) : hkFitWord(m)}</em>` : ''}</span>`;
      if (!pick) return `<button class="hq-man hq-row${on ? ' in' : ''}${tired ? ' amber' : moody ? ' moody' : ''}" data-id="${m.id}">${row}</button>`;
      return `<div class="hq-man hq-pick${on ? ' in' : ''}${hkSquadFlash.includes(m.id) ? ' flash' : ''}"><button class="hq-row" data-id="${m.id}">${row}</button><button class="hq-tick" data-tick="${m.id}" aria-pressed="${on}" aria-label="${esc(T_('Pick {0}', hcName(m)))}"${kids ? ' disabled' : ''}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg></button></div>`;
    }).join('')}</div>`);
  }
  $('hq-cols').innerHTML = cols.join(''); hkSquadFlash = [];
  for (const b of $('hq-cols').querySelectorAll ? $('hq-cols').querySelectorAll('[data-id]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) hcManOpen(+b.dataset.id, { to:pick ? 'squad' : 'view' }); });
  for (const b of $('hq-cols').querySelectorAll ? $('hq-cols').querySelectorAll('[data-tick]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) hcSquadTap(+b.dataset.tick); });
  careerFit($('s-coach-squad'));
}
/* A man's tick box on Squad Day: in or out of the 12 (from the hub's Squad, where there is none, his sheet). */
function hcSquadTap(id) {
  if (hkSquadMode !== 'pick') { hcManOpen(id, { to:'view' }); return; }
  if (hkKids()) return;
  if (hkSel.has(id)) hkSel.delete(id); else hkSel.add(id);
  if (hkSel.size === HC.squad) hcSquadSet([...hkSel]);   // kept as it is picked, so leaving and coming back finds it
  menuSound('magnet');
  renderHcSquad();
}
/* Pick For Me on Squad Day: its 12, and always an answer in the line under the title (no changes, or how many), the players it brought in
   flashing (the owner's report of 22 Dec 2026: "Pick for me didn't work", when it had changed nothing and said nothing). Held for a moment
   as Squad Day comes up where Pick Squad was (careerTapEarly, the build 17 playtest's T3). */
let hkSquadNote = null, hkSquadFlash = [];
$('hq-auto').addEventListener('click', e => {
  const hc = hcJob(); if (!hc || hkSquadMode !== 'pick' || hkKids() || careerTapEarly(e, hkSquadAt)) return;
  const was = new Set(hkSel || []); hkSel = new Set(hcSquadPick(hc)); hcSquadSet([...hkSel]);
  hkSquadFlash = [...hkSel].filter(id => !was.has(id));
  hkSquadNote = hkSquadFlash.length ? TN_(hkSquadFlash.length, 'Pick For Me: {0} change.', 'Pick For Me: {0} changes.') : T_('Pick For Me: no changes.');
  menuSound('magnet'); renderHcSquad();
});
$('hq-go').addEventListener('click', e => {
  if (careerTapEarly(e, hkSquadAt) || hkSquadMode !== 'pick' || !hkSel || hkSel.size !== HC.squad || !hcAnnounce([...hkSel])) return;
  if (cbRun) clubSkipGo('auto'); else hcHome();        // Automatic waiting on it carries on, as it does from a dilemma's answer (src/ui-coach-run.js)
  menuSound('teamsheet');
});
$('hq-back').addEventListener('click', e => { if (careerTapEarly(e, hkSquadAt)) return; if (clubNatClosing()) clubNatClose(); else hcHubBack(); });   // both jobs, the nation's squad from its close season: back there

/* ---------- a man's sheet, and his name ---------- */
/* Open a man's sheet. from: where Back goes ({ to:'squad' | 'view' | 'sheet' | 'result' | 'close', shirt }): Squad Day as it was left (the
   12 being picked kept), the hub's Squad, the team sheet with its shirt picker open, the result, the close season. A retired man (the close
   season's list, not in the pool) by his place in the list: { to:'close', ret:i }. */
function hcManOpen(id, from) {
  const hc = hcJob(); if (!hc) return false;
  const f = from && typeof from === 'object' ? from : { to:'view' }, R = hc.report;
  const m = f.ret != null ? (R && R.retired && R.retired[f.ret] ? hkRetiredMan(R.retired[f.ret]) : null) : hcMan(hc, id) || hcYouthMan(hc, id);   // an Under-20 too (Stage 6a)
  if (!m) return false;
  const was = HK_MAN_FROM.find(id => !$(id).hidden);   // the screen he was opened from, and how far down it was (Back puts it there again)
  hkManFrom = { ...f, y:was ? $(was).scrollTop || 0 : 0 }; hkMan = m; hkManId = m.retired ? null : m.id; hkManAt = performance.now();
  $('hn-s').value = m.r || m.s; $('hn-k').value = m.k || ''; $('hn-note').hidden = true;
  hcRenameShow(false);
  renderHcMan(m);
  careerShow('s-coach-player');
  return true;
}
/* A retired man as the sheet reads one: the close season's entry, fresh and level, with no potential left (an older save's entry has no
   skills, so no breakdown). */
const hkRetiredMan = r => ({ id:0, s:r.s, age:r.age, pos:r.pos, alt:r.alt || 0, sk:Array.isArray(r.sk) ? r.sk.slice() : null, caps:r.caps, pot:0, form:0, fit:0, knock:false, st:0, retired:true });
/* The shirt his numbers are read at: the one he was opened from in the shirt picker, else his shirt in the next Test's seven, else his own. */
function hkManShirt(m) {
  const f = hkManFrom || {}, hc = hcJob();
  if (f.shirt >= 1 && f.shirt <= HC.xi) return f.shirt;
  const s = !m.retired && hc && hc.stage === 'tests' && hcAhead(hc) ? hcSheet(hc) : null, at = s ? s.xi.indexOf(m.id) : -1;
  return at >= 0 ? at + 1 : m.pos;
}
const hkSign = d => (d > 0 ? '+' : '\u2212') + Math.abs(d);   // +1, −3 (a minus sign, never a dash)
const HK_REASON = { out:K_('Out of Position') };
const HK_STAGE = { grow:K_('Growing'), prime:K_('Prime'), decline:K_('Declining') };
/* Each special skill in a line (traits.js has the numbers behind them). */
const HK_TRAIT_SAY = { burst:K_('A sudden burst of pace.'), crunch:K_('Big hits in the tackle.'), handoff:K_('Fends off tacklers.'),
  safe:K_('Rarely drops a pass.'), boot:K_('Longer kicks, wider goal kicks.'), engine:K_('Tires slowly.') };
/* A young man's potential on his sheet: the stars for every man under HC.peak, capped or not (Squad Day shows them on the uncapped). */
const hkPotStars = m => { const n = hkPotOf(m); return `<span class="hk-pot" role="img" aria-label="${T_('Potential {0} of 3', n)}">${'<i class="on">★</i>'.repeat(n)}${'<i>★</i>'.repeat(3 - n)}</span>`; };
function renderHcMan(m) {
  const hc = hcJob(), retired = !!m.retired, skillName = Object.fromEntries(careerSkills()), shirt = hkManShirt(m), young = !retired && !!hcYouthMan(hc, m.id);
  $('hn-line').textContent = hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age) + (retired ? ' · ' + T_('Retired##a player who has stopped playing') : young ? ' · ' + T_('Under-20s') : '');
  $('hn-title').textContent = hcName(m);
  $('hn-face').innerHTML = retired ? '' : squadFace(m, hkMe(hc), m.pos); squadFaces($('hn-face'));
  $('hn-rename').hidden = retired;
  const ovr = m.sk ? hcOverall(m) : null, chip = (lbl, v) => `<span class="hk-stat"><span class="lbl" data-fit="wrap">${lbl}</span><b data-fit>${v}</b></span>`;
  // the left column: his Overall, today's number and why, the counts (his fitness among them unless it is already a reason, with its
  // points), his stage, the armband. Everything else goes to the middle, so the column fits 568x320 with three reasons (the review, 21 Dec 2026)
  const why = !retired && ovr != null ? hcReasons(m, shirt) : null, fitWhy = !!why && why.parts.some(p => p.id === 'fit');
  const reason = p => `<li><span data-fit>${esc(p.id === 'out' ? T_(HK_REASON.out) : p.id === 'form' ? (m.form > 0 ? T_('In Form') : T_('Out of Form')) : m.knock ? hkKnock(m) : hkFitWord(m))}</span><b>${hkSign(p.d)}</b></li>`;
  const years = Math.max(1, hc.year - (m.yr || 1) + (hc.stage === 'close' ? 0 : 1));
  const stage = hcStageOf(m), s = !retired && hc.stage === 'tests' && hcAhead(hc) ? hcSheet(hc) : null, inXi = !!s && s.xi.includes(m.id), cap = !!s && s.c === m.id;
  const capBtn = inXi && !hkKids() ? (cap ? `<span class="hk-arm hn-arm">${T_('Captain')}</span>` : `<button class="btn hn-cap" id="hn-cap">${T_('Make Captain')}</button>`) : '';
  const left = `<div class="hn-top">${ovr != null ? `<span class="cr-ovr hn-ovr" aria-label="${T_('Overall {0}', ovr)}"><b>${ovr}</b><span>${T_('Overall')}</span></span>` : ''}
      ${why ? `<div class="hn-today"><p class="hn-tn" data-fit>${T_('Today {0}', why.today)}</p>${why.parts.length ? `<ul>${why.parts.map(reason).join('')}</ul>` : ''}</div>` : ''}</div>
    <div class="hk-stats">${chip(hcIsClub(hc) ? T_('Games') : T_('Caps'), m.caps)}${retired || young ? '' : chip(hcIsClub(hc) ? T_('Starts This Season') : T_('Starts This Year'), m.st)}${retired || young ? '' : chip(hcIsClub(hc) ? T_('Seasons at the Club') : T_('Years in Squad'), years)}${retired || fitWhy || young ? '' : chip(T_('Fitness'), m.knock ? T_('Knock') : hkFitWord(m))}</div>
    ${retired ? '' : `<p class="hn-line${m.rt && !young && !hkKids() ? ' hn-warned' : ''}"><b data-fit>${T_(HK_STAGE[stage])}</b>${m.age < HC.peak ? hkPotStars(m) : ''}${m.rt && !young && !hkKids() ? `<span class="hn-rt" data-fit="wrap">${T_('Thinking of Retiring')}</span>` : ''}</p>`}
    ${capBtn}`;
  const alt = m.alt && m.sk ? `<p class="hn-line hn-alt" data-fit="wrap">${esc(T_('Also plays {0}##a second position', hkShirtName(m.alt)))}\u00a0· <b>${hcRating({ ...m, form:0, fit:0 }, m.alt)}</b></p>` : '';   // his second shirt, under how his first is made
  // the middle: how his Overall is made, five parts adding up to it, biggest first, and the skill his shirt leans on
  const parts = m.sk ? hcBreakdown(m, m.pos) : null, tot = ovr || 1;
  const grew = !retired && Array.isArray(m.dl) && m.dl.some(Boolean), coaching = grew ? hkCoaching(m) : '';   // last close season's change (Stage 3): hidden while none is kept
  const mid = parts ? `<p class="lbl hn-h" data-fit>${T_('How the {0} Is Made', ovr)}</p>
    <div class="hn-bar" role="img" aria-label="${esc(parts.map(p => T_(skillName[p.k]) + ' ' + p.add).join(', '))}">${parts.map(p => `<i style="--k:${CAREER_COL[p.k]};flex:${p.add} 1 0"></i>`).join('')}</div>
    <ul class="hn-parts${grew ? ' grew' : ''}">${parts.map(p => `<li style="--k:${CAREER_COL[p.k]}"><span class="lbl" data-fit>${T_(skillName[p.k])}</span><span class="hn-v">${hcShown(p.v)}</span>${grew ? `<span class="hn-dl">${hkDelta(hcShownMove(p.v, m.dl[HC_KEYS.indexOf(p.k)] | 0))}</span>` : ''}<b>+${p.add}</b></li>`).join('')}</ul>
    <p class="hn-lean" data-fit="wrap">${esc(T_('At {0}, {1} counts most.', hkShirtName(m.pos), T_(skillName[hcShirtLean(m.pos)])))}</p>${alt}${grew ? `<p class="hn-line hn-last" data-fit="wrap">${esc(T_('Last Year##a player’s change over the last close season'))} ${hkDelta(hkYearChange(m)) || `<span class="hk-dl">${T_('No Change')}</span>`}${coaching ? `<span class="hn-coach">${esc(coaching)}</span>` : ''}</p>` : ''}` : `<p class="hn-lean">${esc(hcIsClub(hc) ? TN_(m.caps, 'Retired after {0} game.', 'Retired after {0} games.') : TN_(m.caps, 'Retired after {0} cap.', 'Retired after {0} caps.'))}</p>`;
  // the right: his special skills as his card has them (in the next Test's seven, as hcStarsOf shares them out), earned lit, one another
  // man in the seven holds dimmed with his name, his shirt's close ones dimmed with what they need; then what earns each of his shirt's
  // others (the centre's Hand-Off is Power's, the front row's Engine Stamina's: the review, 21 Dec 2026)
  const seven = inXi ? hcSheetMen(hc, s).xi : null, here = inXi ? s.xi.indexOf(m.id) + 1 : m.pos;
  const traits = m.sk ? hcTraitsOf(m, seven) : [];
  const say = t => (t.on ? esc(T_(HK_TRAIT_SAY[t.tr.id])) + (t.shirt !== here ? ' ' + esc(T_('At {0}.##the shirt a special skill belongs to', hkShirtName(t.shirt))) : '')
    : t.held != null ? esc(T_('{0} has it in this seven.##a special skill', hcName(hcMan(hc, t.held) || { s:'' })))
    : esc(T_('{0} {1}, needs {2}', T_(skillName[t.tr.skill]), hcShown(t.v), hcShown(HC.star))));
  const trait = t => `<li class="hn-trait${t.on ? '' : ' off'}" style="--k:${CAREER_COL[t.tr.skill]}"><span class="cr-trait${t.on ? '' : ' off'}"><b data-fit>${T_(t.tr.name)}</b></span>
      <span class="hn-say" data-fit="wrap">${say(t)}</span></li>`;
  const rest = retired ? [] : TRAITS.filter(tr => tr.shirts.includes(m.pos) && !traits.some(t => t.tr === tr));
  // at a club, the character and how the player feels first (the owner, 26 Dec 2026; src/club-mood.js): a word each, and why
  const feel = !retired && !young && hcIsClub(hc) && clubMoodOn(hc) ? hkFeel(hc, m) : '';
  const right = !m.sk ? '' : `${feel}${traits.length || rest.length ? `<p class="lbl hn-h" data-fit>${T_('Special Skills')}</p>` : ''}${traits.length ? `<ul class="hn-traits">${traits.map(trait).join('')}</ul>` : ''}
    ${rest.length ? `<p class="hn-rule">${rest.map(tr => `<span data-fit="wrap">${esc(T_('{0}: earned with {1} {2}.', T_(tr.name), T_(skillName[tr.skill]), hcShown(HC.star)))}</span>`).join('')}</p>` : ''}`.trim();
  $('hn-card').innerHTML = `<div class="hn-col hn-id">${left}</div><div class="hn-col hn-bd${grew ? ' grew' : ''}">${mid}</div>${right ? `<div class="hn-col hn-tr">${right}</div>` : ''}`;
  const cb = $('hn-cap'); if (cb) cb.addEventListener('click', e => { if (!careerTapEarly(e, hkManAt)) hcManCaptain(); });
  if (!$('s-coach-player').hidden) careerFit($('s-coach-player'));
}
const HK_MOOD_COL = { happy:'var(--ok,#c4e65a)', fine:'var(--chalk-dim)', low:'var(--alert)', out:'var(--alert)' };
function hkFeel(job, m) {
  const c = clubCharOf(job, m), mood = clubMoodOf(job, m), row = (col, word, say) => `<li class="hn-trait" style="--k:${col}"><span class="cr-trait"><b data-fit>${T_(word)}</b></span><span class="hn-say" data-fit="wrap">${esc(say)}</span></li>`;
  return `<p class="lbl hn-h" data-fit>${T_('Character')}</p><ul class="hn-traits hn-feel">${row('var(--chalk)', c.name, T_(c.say))}${row(HK_MOOD_COL[mood], CLUB_MOODS[mood], clubMoodWhy(job, m))}</ul>`;
}
/* Make Captain on his sheet: the armband to him for the next Test (hcCaptainSet), and the sheet says so. Not on Kids (Pick For Me's
   captain), and not for the man who has it. */
function hcManCaptain() {
  const m = hkMan, s = hcJob() && hcJob().stage === 'tests' ? hcSheet(hcJob()) : null;
  if (!m || m.retired || hkKids() || !s || s.c === m.id || !hcCaptainSet(m.id)) return false;
  menuSound('magnet');
  renderHcMan(m); careerFit($('s-coach-player'));
  return true;
}
/* Rename behind its own button: the name fields in place of the sheet, Save Name back to the sheet with the new name. */
function hcRenameShow(on) {
  $('hn-name').hidden = !on; $('hn-card').hidden = on;
  $('hn-rename').setAttribute('aria-pressed', String(!!on));
  if (!$('s-coach-player').hidden) careerFit($('s-coach-player'));
}
function hcManSave() {
  if (!hkMan || hkMan.retired) return false;
  const ok = hcRename(hkManId, $('hn-s').value, $('hn-k').value);
  if (!ok) { $('hn-note').textContent = T_(NAME_SAY); $('hn-note').hidden = false; return false; }
  hkMan = hcMan(hcJob(), hkManId) || hcYouthMan(hcJob(), hkManId) || hkMan;
  hcRenameShow(false); renderHcMan(hkMan);
  return true;
}
/* Back: to where the sheet was opened from, scrolled as it was (the review, 21 Dec 2026: at 568x320 Squad Day came back at its top, the
   wingers he was opened from out of sight). */
const HK_MAN_FROM = ['s-coach-squad', 's-coach-sheet', 's-coach-result', 's-coach-close'];
function hcManBack() {
  const f = hkManFrom || { to:'view' }, hc = hcJob();
  hkManFrom = null; hkMan = null;
  if (!hc) { goHome(); return; }
  const at = id => { if (f.y && !$(id).hidden) $(id).scrollTop = f.y; };
  if (f.to === 'squad' && hc.stage === 'squad' && hkSquadMode === 'pick' && hkSel) { hkSquadAt = performance.now(); renderHcSquad(); careerShow('s-coach-squad'); at('s-coach-squad'); return; }   // Squad Day as it was left: the 12 being picked kept
  if (f.to === 'sheet' && hc.stage === 'tests' && hcAhead(hc)) { hcSheetOpen({ pick:f.pick || null, cmp:f.cmp || null, note:f.note || null }); at('s-coach-sheet'); return; }   // the player picked up there picked up again
  if (f.to === 'result' && hcLast) { hcResultShow(); at('s-coach-result'); return; }
  if (f.to === 'close' && hc.stage === 'close') { hkCloseAt = performance.now(); renderHcClose(); careerShow('s-coach-close'); at('s-coach-close'); return; }
  if (f.to === 'view' || f.to === 'squad') { hcSquadOpen(f.to === 'squad' ? 'pick' : 'view'); if (f.open != null) hqShow(f.open); at('s-coach-squad'); return; }
  hcHome();
}
$('hn-go').addEventListener('click', e => { if (!careerTapEarly(e, hkManAt)) hcManSave(); });
$('hn-back').addEventListener('click', e => { if (!careerTapEarly(e, hkManAt)) hcManBack(); });
$('hn-rename').addEventListener('click', e => { if (careerTapEarly(e, hkManAt) || !hkMan || hkMan.retired) return; hcRenameShow($('hn-name').hidden); if (!$('hn-name').hidden) $('hn-note').hidden = true; });
$('hn-key').addEventListener('click', e => { if (!careerTapEarly(e, hkManAt)) hcKeyOpen($('hn-key')); });
for (const id of ['hn-s', 'hn-k']) { $(id).addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); }); $(id).addEventListener('input', () => { $('hn-note').hidden = true; }); }

/* ---------- the Key ---------- */
/* Every mark on the job's screens, named in the game's language: the armband, the kicker's boot, form's arrows, a special skill's star, a
   young man's potential, and fitness's amber. From the ? on Squad Day, the team sheet and a man's sheet; Close (or a controller's B) back. */
const hkBoot = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2h4v4.5h4.2a1.3 1.3 0 0 1 0 2.6H2z"/></svg>`;
const hkStar = `<svg class="hk-star" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8 7.6 4.2 11.3 4.6 8.5 7.1 9.3 10.8 6 8.9 2.7 10.8 3.5 7.1.7 4.6 4.4 4.2z"/></svg>`;
function hcKeyHtml() {
  const row = (mark, name, say) => `<li><span class="hk-km">${mark}</span><span class="hk-kt"><b data-fit>${name}</b><span>${say}</span></span></li>`;
  return [row(`<span class="hk-arm">${T_('Captain')}</span>`, T_('Captain'), T_('Lifts the whole side a little. Tap Captain beside your team to change.')),
    row(`<span class="hz-fit f1"><i aria-hidden="true"><b></b><b></b><b></b></i>${T_('Tired')}</span>`, T_('Fitness'), hcIsClub(hcJob()) ? T_('Tired and Spent play below their best. A Knock misses the next game.') : T_('Tired after three Tests in a row, Fresh after a Test off. A Knock misses the next Test.')),   /* a club's own line: a start never tires a player there (clubFitness, src/club.js). (22 Dec 2026) the rule now, and what a Knock means (the review: the first build's Key had lost it); beside the armband, the other four-line row, so the two-column Key keeps its height at 568x320 in French */
    row(`<span class="hz-k">${hkBoot}</span>`, T_('Goal Kicker'), T_('Takes the conversions and penalties.')),
    row(`<svg class="hk-form up" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1 9.5 8.5H.5z"/></svg><svg class="hk-form dn" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 9 9.5 1.5H.5z"/></svg>`, T_('Form'), T_('In form, a little better; out of form, a little worse.')),
    row(hkStar, T_('Special Skill'), T_('Earned with {0} in the skill it needs, in a shirt that has it.', hcShown(HC.star))),
    row(`<span class="hk-pot"><i class="on">★</i><i class="on">★</i><i>★</i></span>`, T_('Potential'), T_('How good a young player could become.')),
    hcIsClub(hcJob()) ? row(`<span class="hz-bond b2 key"><span>${T_('Trusted##a partnership')}</span></span>`, T_('Partnerships'), T_('Half-backs, or a front row: Settled after {0} starts together, Trusted after {1}.', CLUBP.at[0], CLUBP.at[1]) + (hkKids() || clubMoneyBand(hcJob()) === 'none' ? '' : ' ' + T_('It lifts the side a little.##a partnership'))) : ''].join('');
}
const hcKeyOpen = from => hcKeyCard(T_('Key'), hcKeyHtml(), from);
/* The card itself: a title and its rows (cls: a page's help, src/page-help.js). */
function hcKeyCard(title, rows, from, cls = '') {
  hkKeyBack = from || null; hkKeyAt = performance.now();
  const L = $('hk-keylist'), long = cls === 'nw';      // the news: a list longer than the card, which scrolls inside it (src/ui-club-news.js)
  $('hk-keyq').textContent = title; L.className = 'hk-keylist' + (cls ? ' ' + cls : ''); L.innerHTML = rows;
  for (const [k, v] of [['data-scroll', ''], ['tabindex', '0'], ['aria-label', title]]) if (long) L.setAttribute(k, v); else if (L.removeAttribute) L.removeAttribute(k);
  $('m-hkey').hidden = false; if (long) L.scrollTop = 0;
  careerFit($('m-hkey'));
  if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus($('hk-keyclose')); else { const c = $('hk-keyclose'); if (c && c.focus) c.focus(); }
  return true;
}
function hcKeyClose() {
  if ($('m-hkey').hidden) return false;
  $('m-hkey').hidden = true; setFocus(null);
  const b = hkKeyBack; hkKeyBack = null;
  if (b && b.focus && !(b.closest && b.closest('[hidden]'))) { b.focus(); if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(b); }   // and a controller's ring back where it was
  return true;
}
$('hk-keyclose').addEventListener('click', e => { if (!careerTapEarly(e, hkKeyAt)) hcKeyClose(); });
/* While the Key is open no key reaches the screen behind it: Escape closes it, and Tab stays on its Close (the review, 21 Dec 2026: Escape
   left it open, and Tab went on to the sheet's buttons behind it), as the language card (src/ui-lang.js) and the Kids checks do. */
window.addEventListener('keydown', e => {
  if ($('m-hkey').hidden) return;
  if (e.stopPropagation) e.stopPropagation();
  if (e.key === 'Escape') hcKeyClose();
  else if (e.key === 'Tab') { const c = $('hk-keyclose'), L = $('hk-keylist'), to = document.activeElement === c && L.hasAttribute && L.hasAttribute('data-scroll') && navScrolls(L) ? L : c; if (to && to.focus) to.focus(); }   // or its list, where that scrolls
  else return;
  if (e.preventDefault) e.preventDefault();
}, true);
$('m-hkey').hidden = true;                                 // closed until asked for (the test harness's stand-in elements start open)
for (const id of ['hq-key', 'hz-key']) $(id).addEventListener('click', e => { if (!($(id).dataset && $(id).dataset.help) && !careerTapEarly(e, id === 'hq-key' ? hkSquadAt : hkSheetAt)) hcKeyOpen($(id)); });   // on the team page's other two views the ? is theirs (data-help, src/page-help.js)

/* ---------- the team sheet: the match-day sheet ---------- */
/* The owner's report of 22 Dec 2026, on his iPhone in landscape: "I could select but it wasn't obvious. Show a formation with players and the
   subs bench. Allow a drag and drop swap in or out. Hunting which subs or players can play in that position ... When selecting a player and
   then highlighting another ... show the comparison between them in stats". So the sheet is the seven on a pitch in their sevens shape (the
   front row 1, 2, 3 as the scrum, then 4 to 7 as the backline's staircase), the bench (the rest of the 12) on the touchline under it, and
   the way in under that. Since 26 Dec 2026 (src/ui-coach-tactics.js) the way in is a slider, Play | Watch | Instant, and Kick Off under the
   panel, and a toggle over the pitch shows the seven's Formation and tactics in its place.
   - Each card: the shirt (the slot's number), the name, the rating at that shirt today, whoever is not fresh as bars, a word and a colour (never colour
     alone), form, the Captain armband, the goal kicker's boot and a star where a special skill counts there. A bench card shows the player's
     own shirt and position; a knocked one is hatched and cannot come on.
   - The panel beside the pitch (the owner, 25 Dec 2026: "show the squad with their headshots as well when picking the team", "a separate
     sublist ... that you scroll down on. At the moment it's scrolling along the bottom ... it's not obvious", "I then want to click on a
     player to look at their stats ... It just selects suggested subs"). Nobody shown: the bench, a list that scrolls up and down, the one
     thing on the sheet that does. A tap on a player on the pitch shows him there (hzTray): photo, name, shirt, age, fitness, form,
     potential, his rating at the shirt he is in and his five skills; and, where another shirt suits him better, which and his rating there
     ("a player that was rated 61 ... What it doesn't tell me is which position should they be playing in"). Under him, Who Could Come In
     (hzList): the bench, the best at that shirt first, then the other six under Swap Shirts; whoever cannot play is last, with why.
   - A tap on one of the list shows him beside the man in the shirt; the panel's one yellow button (Bring On, Swap Shirts) makes the change,
     and nothing changes before it (until 25 Dec 2026 a second tap swapped at once). A bench player shown first lists the seven shirts, his
     rating at each, which the pitch's cards show too; a tap on a shirt, there or on the pitch, is the same two side by side.
   - Or drag (touch or mouse) onto a player: it swaps as it is dropped, the places lit meanwhile (hcPlaces); a starter dropped on the
     bench goes off for its best fit. A finger moving up or down the list scrolls it, sideways drags. A drag is never a tap: its click is
     swallowed, so the double tap's hold (careerTapEarly) never reads it as one.
   - A name in the panel opens that player's sheet (and Y on a controller, I on a keyboard).
   - The leaders: the captain and the goal kicker in the pitch's free corner, each a button: tap it, then one of the seven, to move the
     armband or the boot (the kicker's chooser shows each one's Kicking today, the best first lit).
   - Pick For Me always answers (Pick For Me: no changes, or how many, the changed cards flashing), and its button shows pressed while the
     seven is its own. A swap's note says who came on and off, with Undo. A bench card says Rested when Pick For Me rested them.
   - Kids: the formation and the bench, all Fresh, nothing to change: a tap opens a player's sheet.
   - A club's (Club 2; the job in use, hcJob): the same sheet, its whole squad there for every game, so up to 17 on the bench, and the ones
     away with the national side listed last (hzAway). Its words say game, never Test, and never the nation's rule for tiredness. */
let hkPick = null, hkCmp = null, hkLead = null, hkNote = null, hkDrag = null, hkDown = null, hkSwallow = false, hkFlash = [];   // hkPick: the one shown; hkCmp: the one beside him
let hkCmpAt = -Infinity, hkHold = null, hkListWas = '';   // when the two came up side by side; the last tap that changed the panel (hzHeld); the list last drawn
const HZ_DRAG = 8;                                        // px before a press becomes a drag
const HZ_PULL = 24;                                       // px sideways before a press on the list does
const HZ_LATE = 90, HZ_ROLL = 120;                       // ms a row waits for its click once the finger lifts; ms after the list last moved that a finger only stops it
function hzClear() { hkPick = null; hkCmp = null; hkLead = null; hkNote = null; }   // as either hub opens: nothing picked up, no note
function hcSheetOpen(open = 0) {                       // open: a player to have picked up again (Back from a player's sheet opened from the tray)
  const hc = hcJob(); if (!hc || hc.stage !== 'tests' || !hcAhead(hc)) { hcHome(); return; }
  if (hcKids(hc)) save();
  const s = hcSheet(hc), keep = open && typeof open === 'object' ? open : null;
  const here = id => id && !hkKids() && hcMan(hc, id) ? id : null;
  hkPick = keep ? here(keep.pick) : null;
  if (hkDrag && hkDrag.hold && hkDrag.hold.remove) hkDrag.hold.remove();   // a ghost never outlives its sheet
  hkCmp = hkPick && s.xi.includes(hkPick) && keep.cmp !== hkPick ? here(keep.cmp) : null; hkLead = null; hkDrag = null; hkDown = null; hkHold = null; hkFlash = [];
  if (!keep) hkListWas = '';
  hzView = 'players'; hzTacNew = null;                 // it opens on the seven, however it was left
  hkNote = keep ? keep.note || null : hzOpenNote(hc, s);   // Back from a player's sheet: the note still up as he was opened, never one put away since
  hkSheetAt = performance.now(); $('hz-homew').textContent = mbarHome(); mbarBids('hz-bids', 'hz-squad', hcIsClub(hc) ? hc : null); renderHcSheet(); careerShow('s-coach-sheet'); hzLayout();
  if (!keep) $('hz-blist').scrollTop = 0;               // from its top: a hidden list keeps where it was left, and drawing it there (hzListDraw) moves nothing
  if (!keep && hkNote) hzSay(hkNote.text);
}
/* What the sheet says as it opens, in the note on the pitch (the review of 22 Dec 2026: a seven changed by hand was put back after the
   Test with no word on screen). A seven of your own carried from the last Test says so, and each knock it covered; who in it is Tired or
   Spent is on their own cards (the fitness word in amber or red), so the note keeps to what changed and fits beside the leaders. Pick For
   Me's own seven says who it rested. Nothing on Kids. */
function hzOpenNote(hc, s) {
  if (hkKids()) return null;
  const f = hcAhead(hc), was = hcCarried(hc), C = was && f && was.at === f.kind + ':' + f.round ? was : null, say = [];
  const name = id => hcName(hcMan(hc, id));
  if (C) say.push(hcIsClub(hc) ? T_('Your seven from the last game.') : T_('Your seven from the last Test.'), ...C.ko.map(([off, on]) => T_('Knock: {0} off, {1} on.', name(off), name(on))));
  // a club's in a Test week (Club 3): who of your seven is called up and who covers, who is home again; Pick For Me's says who is away
  const pair = ([off, on]) => T_('{0} for {1}##cover', name(on), name(off)), extra = [];
  const gone = hcIsClub(hc) ? hc.pool.filter(m => !hc.squad.includes(m.id)).map(hcName) : [];
  if (C && C.up.length) extra.push(T_('Called up: {0}.', C.up.map(pair).join(', '))); else if (gone.length) extra.push(T_('Called up: {0}.', gone.join(', ')));
  if (C && C.back.length) extra.push(T_('Back: {0}.', C.back.map(pair).join(', ')));
  if (C && C.rest.length) extra.push(T_('Rested: {0}', C.rest.map(pair).join(', ')));   // given the game off (src/club-ask.js)
  say.push(...extra);
  { const w = tacWrongWay(hc); if (w) say.push(w); }   // your push is from the last match, and this one's weak side is the other
  if (!hc.sheet) { const r = hcRested(hc, s); if (r.length) say.push(T_('Rested: {0}', r.map(hcName).join(', '))); }
  // short: the knocks alone in the fewest words, where even the whole corner has no room for all of it (four in one game at 568x320, the review of 23 Dec 2026)
  const short = [...extra, ...(C && C.ko.length ? [T_('Knock: {0}', C.ko.map(pair).join(', '))] : [])].join(langCode === 'ja' ? '' : ' ');
  return say.length ? { text:say.join(langCode === 'ja' ? '' : ' '), short, undo:null, open:true } : null;   // Japanese sentences run on with no space
}
/* The fitness chip: bars, a word and a colour (Fresh, Tired, Spent, Knock). */
function hzFit(m) {
  const f = m.knock ? 3 : hkKids() ? 0 : clamp(m.fit, 0, 2);
  return `<span class="hz-fit f${f}"><i aria-hidden="true"><b></b><b></b><b></b></i><span data-hfit>${m.knock ? hkKnock(m) : T_(HC_FIT_NAMES[f])}</span></span>`;
}
const hzInfo = '<svg class="hz-i" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="3.6" r="1.6"/><path d="M6 6.6h3v6.2h1.6V15H5.4v-2.2H7V8.8H6z"/></svg>';
/* The sheet as it stands: the seven, the bench, the leaders, the stars. */
function hzState() {
  const hc = hcJob(), s = hcSheet(hc), men = hcSheetMen(hc, s);
  return { hc, s, men, bench:hcBench(hc, s), away:hzAway(hc), stars:hcStarsOf(men.xi), rested:new Set(hcRested(hc, s).map(m => m.id)), out:hkKids() ? new Map() : hcOutNow(hc, s) };   // out: who is out of position, and what the side gains by it
}
const hkKnock = m => (clubAskOff(hcIsClub(hcJob()) ? hcJob() : null, m.id) ? T_('Rested##given a game off') : T_('Knock'));   // given the game off by a club's dilemma, or a knock
const hzKnockSay = hc => (hcIsClub(hc) ? T_('A Knock misses the next game.') : T_('A Knock misses the next Test.'));   // a club plays games, never Tests
/* A club's players away with the national side this week (clubSquadSync): in the pool, not in the squad. */
const hzAway = hc => (hcIsClub(hc) ? hc.pool.filter(m => !hc.squad.includes(m.id)) : []);
const hzCan = (S, m) => hcFree(m) && !S.away.includes(m);
/* Why someone may not play, in a word (called up, a Knock, given the game off, Spent, Tired), or that a start is owed (short: without its round, where a row has the change for the side to show as well); else ''. */
const hzOwed = (S, m) => (hcIsClub(S.hc) && !hkKids() && !S.s.xi.includes(m.id) ? clubAskOwes(S.hc, m.id) : null);   // a start promised and not yet given (src/club-ask.js)
const hzWhy = (S, m, short) => (S.away.includes(m) ? T_('Called Up##a club player away with the national side this week') : m.knock ? hkKnock(m) : hzOwed(S, m) ? (m.fit > 0 ? hkFitWord(m) + ' · ' + T_('Owed##a start promised to a player') : short ? T_('Owed##a start promised to a player') : T_('Owed · Round {0}', hzOwed(S, m).by + 1)) : !hkKids() && m.fit > 0 ? hkFitWord(m) : S.rested.has(m.id) ? T_('Rested') : '');
/* The bench in order for a shirt: the best rating there first, level ones their own shirt first; whoever cannot come on last. */
const hzByFit = (men, shirt, can = hcFree) => men.slice().sort((a, b) => can(b) - can(a) || hcRating(b, shirt) - hcRating(a, shirt) || (b.pos === shirt) - (a.pos === shirt) || a.id - b.id);
/* The panel's list: { key, title, rows:[{ k, m, n }] }. k: 'bench' (nobody shown: by shirt, then rating), 'in' (who could come in at shirt n),
   'swap' (the other six) or 'where' (a bench player shown: shirt n and the man in it, the shirt he is best at first). */
function hzList(S) {
  const P = hkKids() || hkLead || !hkPick ? null : hcMan(S.hc, hkPick), n = P ? S.s.xi.indexOf(P.id) + 1 : 0, all = [...S.bench, ...S.away];
  if (!P) return { key:'bench', title:T_('Bench'), rows:all.map(m => ({ k:'bench', m, n:m.pos })) };
  if (!n) return { key:'where' + P.id, title:T_('Where to Play'), rows:S.men.xi.map((m, i) => ({ k:'where', m, n:i + 1 })).sort((a, b) => hcRating(P, b.n) - hcRating(P, a.n) || (b.n === P.pos) - (a.n === P.pos) || a.n - b.n) };
  return { key:'in' + P.id, title:T_('Who Could Come In'), rows:[...hzByFit(all, n, m => hzCan(S, m)).map(m => ({ k:'in', m, n })),
    ...hzByFit(S.men.xi.filter(m => m !== P), n).map(m => ({ k:'swap', m, n }))] };
}
/* A row: photo, name, own position, the rating at the shirt in question with the change for the side, and why he may not play. */
function hzRow(r, S, me, by) {
  const { k, m, n } = r, P = k === 'where' ? hcMan(S.hc, hkPick) : m, can = hzCan(S, k === 'where' ? P : m), why = k === 'where' ? '' : hzWhy(S, m, k !== 'bench'), p = by.get(m.id), sh = S.s.xi.indexOf(m.id) + 1, v = hcRating(P, n);
  const f = m.knock ? 3 : hkKids() ? 0 : clamp(m.fit, 0, 2), d = p && k !== 'bench' ? hzSign(p.d) : '';
  const label = (k === 'where' ? T_('No. {0}##shirt', n) + ' ' + hkShirtName(n) + ', ' + hcName(m) : hzSay0(m, k === 'swap' ? sh : 0, S)) + (d ? '. ' + T_('{0} at No. {1}, {2} for the side.', v, n, d) : '');
  const head = k === 'where' ? hkShirtName(n) : esc(hcName(m)), sub = k === 'where' ? esc(hcName(m)) : k === 'swap' ? T_('No. {0}##shirt', sh) + ' ' + hkShirtName(sh) : hkShirtName(m.pos);
  return `<button class="hz-pl hz-onb${m.knock ? ' knock' : ''}${can ? '' : ' off'} f${f}" data-id="${m.id}" data-n="0" aria-label="${esc(label)}"${hkKids() ? '' : ` aria-pressed="${m.id === hkCmp}"`}>
    ${squadFace(m, me, k === 'where' ? n : m.pos)}<span class="hz-nm" data-hfit="11">${head}</span><span class="hz-sub"><span class="hz-pos" data-hfit="drop" data-hfloor="11" data-short="${esc(k === 'where' ? sub : T_('No. {0}##shirt', sh || m.pos))}">${sub}</span>${why ? `<span class="hz-why f${S.away.includes(m) ? 3 : hzOwed(S, m) ? Math.max(1, f) : f}" data-hfit="11">${why}</span>` : ''}</span><span class="hz-rt">${v}${k === 'bench' ? hkForm(m) : d ? `<small>${d}</small>` : ''}</span></button>`;
}
/* The list drawn, where it was scrolled to unless it is a new one, the one beside the man in the shirt in view. */
function hzListDraw(S) {
  const L = $('hz-blist'), V = hzList(S), me = hkMe(S.hc), by = new Map(V.key === 'bench' ? [] : hcSheetPlaces(hkPick, S.hc).map(p => [p.id, p])), fresh = V.key !== hkListWas, y = fresh ? 0 : L.scrollTop;
  $('hz-bname').textContent = V.title; $('hz-bname').hidden = V.key === 'bench' && !hkLead; $('hz-bench').setAttribute('aria-label', V.title); hkListWas = V.key;
  const at = el => (el && el.closest && L.contains && L.contains(el) ? hzCards().indexOf(el.closest('.hz-pl')) : -1), ring = at(typeof focusEl !== 'undefined' ? focusEl : null), key = at(document.activeElement);
  L.innerHTML = V.rows.map((r, i) => (r.k === 'swap' && V.rows[i - 1] && V.rows[i - 1].k !== 'swap' ? `<p class="hz-bname">${T_('Swap Shirts')}</p>` : '') + hzRow(r, S, me, by)).join('');
  L.scrollTop = y || 0;
  const now = hzCards(), on = L.querySelector ? L.querySelector('.hz-pl[aria-pressed="true"]') : null;
  if (on && on.offsetTop != null) { const t = on.offsetTop; if (t < L.scrollTop) L.scrollTop = t; else if (t + on.offsetHeight > L.scrollTop + L.clientHeight) L.scrollTop = t + on.offsetHeight - L.clientHeight; }
  if (ring >= 0) setFocus(now[fresh ? 0 : ring] || now[0] || null);   // another list: from its first, the best of it
  if (key >= 0 && now.length) (now[fresh ? 0 : key] || now[0]).focus({ preventScroll:true });
  squadFaces(L);
}
/* The best of these places: the most d; level ones on the bench, the first in the order for this starter's shirt. */
function hzTop(P) {
  const best = P.slice().sort((a, b) => b.d - a.d), S = hzState(), shirt = S.s.xi.indexOf(hkPick) + 1;
  if (!shirt || !best.length) return best[0] || null;
  const level = best.filter(p => p.d === best[0].d), first = hzByFit(S.bench, shirt).find(m => level.some(p => p.id === m.id));
  return first ? level.find(p => p.id === first.id) : best[0];
}
/* A card's accessible name: where, who, the rating, fitness, form, a special skill, the armband and the boot. */
function hzSay0(m, n, S) {
  const stars = n ? (S.stars.get(n) || []).map(id => T_(TRAIT_BY[id].name)) : [];
  const who = n ? T_('No. {0}##shirt', n) + ' ' + hkShirtName(n) + ': ' + hcName(m) : T_('Bench: {0}', hcName(m)) + ', ' + hkShirtName(m.pos);
  const o = n && S.out.has(n) ? S.out.get(n) : undefined, out = o === undefined ? '' : T_('Out of Position') + ', ' + hzOutSay(o);
  return [who, String(hcRating(m, n || m.pos)), out, S.away.includes(m) ? T_('Called Up##a club player away with the national side this week') : '', m.knock ? (clubAskOff(hcIsClub(S.hc) ? S.hc : null, m.id) ? T_('Rested##given a game off') : hzKnockSay(S.hc)) : T_(HC_FIT_NAMES[hkKids() ? 0 : clamp(m.fit, 0, 2)]),
    m.form ? (m.form > 0 ? T_('In Form') : T_('Out of Form')) : '', stars.length ? T_('Special Skill: {0}', stars.join(', ')) : '',
    !n && S.rested.has(m.id) ? T_('Rested') : '', !n && hzOwed(S, m) ? T_('Start Owed · Round {0}', hzOwed(S, m).by + 1) : '', S.s.c === m.id ? T_('Captain') : '', S.s.k === m.id ? T_('Goal Kicker') : ''].filter(Boolean).join(', ');
}
/* Out of position, along the foot of the card in words. What the side gains by it (the owner, 26 Dec 2026: "Pick for me should show if out of position but
   net positive") is a tap away, in the player's panel (hzOutSay): the change in rating points, or Cover where nobody who plays there is free. */
function hzOut(n, S) {
  if (!S.out.has(n)) return '';
  return `<span class="hz-oo" data-hfit="drop" data-hfloor="11" data-short="${esc(T_('Out of Pos.##Out of Position, where it does not fit'))}">${T_('Out of Position')}</span>`;
}
const hzOutSay = d => (d == null ? T_('Cover##a player out of position, with nobody else for the shirt') : T_('{0} for the side##by a player out of position', hzSign(d)));
const hzWorn = m => m.knock || (!hkKids() && m.fit > 0);   // Tired, Spent or a Knock: a player who is fresh has nothing to say on the pitch ("make the UI cleaner", 27 Dec 2026). The panel says Fresh
function hzCard(m, n, S, me) {
  const out = hzOut(n, S), cls = `hz-pl f${m.knock ? 3 : hkKids() ? 0 : clamp(m.fit, 0, 2)}${out ? ' oop' : ''}`, star = (S.stars.get(n) || []).length ? hkStar : '', kick = S.s.k === m.id ? `<span class="hz-boot">${hkBoot}</span>` : '';
  const photo = SQUAD_SHEET.pitch && squadFacesOn();     // his photo in the shirt's place, his number on it; the shirt for children, as in the list
  const inner = `${photo ? squadFace(m, me, n) + `<span class="hz-no" aria-hidden="true">${n}</span>` : careerShirt(me, n)}<span class="hz-tags">${kick}${star}${photo || out ? hkForm(m) : ''}</span><span class="hz-rt">${hcRating(m, n)}</span><span class="hz-nm" data-hfit="11">${esc(hcName(m))}</span><span class="hz-marks">${hzWorn(m) ? hzFit(m) : ''}${photo || out ? '' : hkForm(m)}${out}</span>${S.s.c === m.id ? `<span class="hk-arm hz-armb" aria-hidden="true">${T_('Captain')}</span>` : ''}`;
  return `<button class="${cls}${photo ? ' hz-face' : ''}" data-id="${m.id}" data-n="${n}" aria-label="${esc(hzSay0(m, n, S))}"${hkKids() ? '' : ' aria-pressed="false"'}>${inner}</button>`;
}
/* A club's partnerships (src/club-pairs.js), a link under the cards of the front row and of the half-backs with its word on it. None yet, none drawn. */
function hzBonds(S) {
  if (!hcIsClub(S.hc)) return '';
  return ['f', 'h'].map(k => { const step = clubPairStep(clubPairStarts(S.hc, k, S.s.xi)); return step ? `<div class="hz-bond b${step}" data-k="${k}" role="img" aria-label="${esc((k === 'h' ? T_('Half-backs') : T_('Front Row')) + ': ' + T_(CLUBP_NAMES[step - 1]))}"><span>${esc(T_(CLUBP_NAMES[step - 1]))}</span></div>` : ''; }).join('');
}
function renderHcSheet() {
  const hc = hcJob(), f = hcAhead(hc), S = hzState(), me = f.teams[f.user], kids = hkKids();
  const mine = hcSideFor(hc, f, S.s); clubDerbyMark('hz-derby', hcIsClub(hc) && clubDerbyNext(hc, f));
  $('hz-rate').textContent = `${overallOf(mine)} ${T_('V##fixture')} ${overallOf(f.teams[f.opp])}`;   // under the title on the smallest phone alone, whose head has no room for the two shirts (styles.css)
  const ti = $('hz-title'); hcTitle('hz-title', T_('v {0}', sideName(f.teams[f.opp])), hcIsClub(hc) ? '' : T_(HC_WINDOWS[hc.win]), f.label); ti.style.fontSize = '';
  ti.setAttribute('data-hfit', '14');                 // a women's nation too (vs Scozia Femminile, 25 Dec 2026); a club's long name (v Vitoria-Gasteiz) steps down to fit the head's one line; its league is on the hub
  $('hz-vs').innerHTML = `${jerseyRated(mine)}<span class="fx-v">${T_('V##fixture')}</span>${jerseyRated(f.teams[f.opp])}`;
  $('hz-auto').hidden = kids; tnButton('hz-train', hc);   // the session before this match (src/ui-club-train.js)
  const own = !kids && !hc.sheet;                     // Pick For Me picks the seven for every Test (no seven of your own set): its button pressed
  $('hz-auto').setAttribute('aria-pressed', String(own)); $('hz-auto').classList.toggle('on', own);
  $('hz-pitch').innerHTML = S.men.xi.map((m, i) => (m ? hzCard(m, i + 1, S, me) : '')).join('') + hzBonds(S) + `<div class="hz-note" id="hz-note">${hzNoteHtml(S)}</div>`;
  $('hz-pitch').setAttribute('aria-label', T_('Your Seven')); squadFaces($('hz-pitch'));
  hzMarks(S);
  for (const id of hkFlash) { const el = hzCardOf(id), L = $('hz-blist'); if (!el) continue; el.classList.add('flash'); if (L.contains(el)) L.scrollTop = el.offsetTop - 4; }   // whoever came off in view on the bench
  hkFlash = []; hzViewDraw();
  careerFit($('s-coach-sheet')); hzLayout();
}
/* The leaders' corner: a note (a swap, Pick For Me's answer) with Undo, and the captain and the goal kicker, each a button to move them. */
function hzNoteHtml(S) {
  const kids = hkKids(), c = hcMan(S.hc, S.s.c), k = hcMan(S.hc, S.s.k), kv = k ? (hcKickers(S.men.xi).find(x => x.m === k) || {}).v : '';
  const say = hkNote ? `<p class="hz-say" role="status"><span data-hfit="wrap"${hkNote.short ? ` data-short="${esc(hkNote.short)}"` : ''}>${esc(hkNote.text)}</span>${hkNote.undo ? `<button class="btn hz-undo" id="hz-undo">${T_('Undo')}</button>` : ''}</p>` : '';
  const lead = (id, mark, name, label) => (kids ? `<span class="hz-lead" aria-label="${esc(label)}">${mark}<b data-hfit>${esc(name)}</b></span>`
    : `<button class="hz-lead" id="${id}" aria-label="${esc(label)}" aria-pressed="${hkLead === id.slice(3)}">${mark}<b data-hfit>${esc(name)}</b></button>`);
  return say + `<div class="hz-leads">${lead('hz-c', `<span class="hk-arm">${T_('Captain')}</span>`, c ? hcName(c) : '', T_('Captain') + ': ' + (c ? hcName(c) : ''))}
    ${lead('hz-k', `<span class="hz-boot">${hkBoot}</span><span class="hz-dim">${T_('Goal Kicker')}</span>`, k ? hcName(k) : '', T_('Goal Kicker') + ': ' + (k ? hcName(k) : '') + ', ' + T_('Kicking') + ' ' + (kv ?? ''))}</div>`;
}
const hzCardOf = id => $('s-coach-sheet').querySelector ? $('s-coach-sheet').querySelector(`.hz-pl[data-id="${id}"]`) : null;   // on the pitch before the list
const hzCards = (box = $('hz-blist')) => (box.querySelectorAll ? [...box.querySelectorAll('.hz-pl')] : []);
const hzSign = d => (d > 0 ? '+' + d : d < 0 ? '\u2212' + -d : '\u00b10');   // +3, −2, ±0 (a minus sign, never a dash)
/* The places the player picked up can go, as hcPlaces gives them (none on Kids or while a leader is being chosen). */
const hzPlaces = () => (hkPick && !hkKids() && !hkLead ? hcSheetPlaces(hkPick) : []);
/* The marks on the pitch's cards, changed in place (they are not drawn again, so a controller's ring and the keyboard's focus stay where they
   are): the one shown, and while a bench player is shown or anyone is dragged each place with its badge, the one aimed at. A starter shown
   lights nothing: a tap on another starter shows that one, so no card may look like a swap (the owner, 25 Dec 2026). Then the panel. */
function hzMarks(S) {
  S = S || hzState();
  const lit = !!hkDrag || !!hkLead || (!!hkPick && !S.s.xi.includes(hkPick));
  $('hz-pitch').classList.toggle('picking', lit);          // the links make way for the places' badges
  const P = lit ? hzPlaces() : [], by = new Map(P.map(p => [p.id, p]));
  for (const el of hzCards($('hz-pitch'))) {
    const id = +el.dataset.id, p = by.get(id), pick = id === hkPick && !hkLead;
    el.classList.toggle('sel', pick && !hkDrag); el.classList.toggle('lift', pick && !!hkDrag);
    el.classList.toggle('cand', !!p); el.classList.toggle('best', !!p && p.tier === 'best'); el.classList.toggle('poor', !!p && p.tier === 'poor');
    el.classList.toggle('cmp', !hkLead && hkCmp === id);
    if (el.getAttribute('aria-pressed') != null) el.setAttribute('aria-pressed', String(pick));
    const old = el.querySelector('.hz-badge'); if (old) old.remove();
    let label = hzSay0(hcMan(S.hc, id), +el.dataset.n, S);
    if (p) { el.insertAdjacentHTML('beforeend', `<span class="hz-badge" aria-hidden="true">${p.show}<small>${hzSign(p.d)}</small></span>`); label += '. ' + T_('{0} at No. {1}, {2} for the side.', p.show, p.shirt, hzSign(p.d)); }
    if (hkLead) {                                        // choosing a leader: the seven lit, the kicker's each with Kicking today
      const on = hkLead === 'c' ? S.s.c === id : S.s.k === id, kv = hkLead === 'k' ? (hcKickers(S.men.xi).find(x => x.m.id === id) || {}).v : null;
      el.classList.add('cand'); el.classList.toggle('best', on);
      if (kv != null) el.insertAdjacentHTML('beforeend', `<span class="hz-badge" aria-hidden="true">${kv}</span>`);
      label += '. ' + (hkLead === 'c' ? T_('Make Captain') : T_('Goal Kicker') + ', ' + T_('Kicking') + ' ' + kv);
    }
    el.setAttribute('aria-label', label);
  }
  if (hkDrag) { for (const el of hzCards()) el.classList.toggle('cmp', +el.dataset.id === hkCmp); return; }   // the panel stands still under a drag: drawing it again would take the row from under the finger, and move the one aimed at
  hzTray(S); hzListDraw(S); hzFitAll($('hz-panel'));
}
/* Where HZ_ALIKE or more of the two's five skills are the same (the bottom leagues' clubs are at the least the game has, so most of their
   players' skills are too: 40 against 40 four times over), those give way to the two's ages and potential, which is how you choose between
   them (the owner, 23 Dec 2026). One skill level is news of its own, and stays. */
const HZ_ALIKE = 2;
/* The numbers' cells after the rating: { k:the skill's place in HC_KEYS } for each shown, then 'age' and 'pot' where they are. */
const hzCells = (A, B) => { const all = HC_KEYS.map((k, i) => i), differ = B ? all.filter(i => hcShown(A.sk[i]) !== hcShown(B.sk[i])) : all; return all.length - differ.length >= HZ_ALIKE ? [...differ, 'age', 'pot'] : all; };
/* A player's potential as a number of stars; past his growing years (HC.peak) none, a dash, as his sheet shows none. */
const hzPotOf = m => (m.age < HC.peak ? hkPotOf(m) : 0);
/* The numbers of two players side by side at shirt n, the better of each marked: the rating there, then hzCells' (B null: A's alone). The panel's,
   and the transfer market's (src/ui-club-market.js). */
function hzStats(A, B, n, own = null) {                // own: lines of the caller's, [what, A's, B's], and with them the age and the potential whatever is alike between the two (the transfers, src/ui-club-market.js)
  const skill = Object.fromEntries(careerSkills()), cells = own ? ['age', 'pot', ...own, ...HC_KEYS.map((k, i) => i)] : hzCells(A, B);
  const cell = (k, a, b, at) => `<div class="hz-st${at ? ' at' : ''}"><span class="k" data-hfit>${k}</span><span class="v"><span class="${b != null && a > b ? 'up' : ''}">${a}</span>${b != null ? `<span class="${b > a ? 'up' : ''}">${b}</span>` : ''}</span></div>`;
  const stars = v => (v ? `<b>${v}</b><i aria-hidden="true">★</i>` : '–'), say = v => (v ? T_('Potential {0} of 3', v) : '–');
  const pot = (a, b) => `<div class="hz-st pot"><span class="k" data-hfit>${T_('Potential')}</span><span class="v">${(b == null ? [[a, a]] : [[a, b], [b, a]]).map(([x, y]) => `<span class="${x > y ? 'up' : ''}" role="img" aria-label="${say(x)}">${stars(x)}</span>`).join('')}</span></div>`;
  const age = (a, b) => `<div class="hz-st age"><span class="k" data-hfit>${T_('Age##a player’s, beside another’s')}</span><span class="v"><span>${a}</span>${b == null ? '' : `<span>${b}</span>`}</span></div>`;   // neither better: young or seasoned is your call
  const line = ([k, a, b]) => `<div class="hz-st own"><span class="k" data-hfit>${k}</span><span class="v"><span data-hfit="11">${a}</span>${B ? `<span data-hfit="11">${b}</span>` : ''}</span></div>`;
  return `<div class="hz-stats" style="--n:${cells.length + 1}">${cell(T_('No. {0}##shirt', n), hcRating(A, n), B ? hcRating(B, n) : null, true)}${cells.map(i => (Array.isArray(i) ? line(i) : i === 'age' ? age(A.age, B ? B.age : null) : i === 'pot' ? pot(hzPotOf(A), B ? hzPotOf(B) : null) : cell(T_(skill[HC_KEYS[i]]), hcShown(A.sk[i]), B ? hcShown(B.sk[i]) : null))).join('')}</div>`;
}
/* The shirt he is best at today and his rating there: his own first of level ones, then his second. */
function hzBestAt(m) {
  const all = [m.pos, m.alt, 1, 2, 3, 4, 5, 6, 7].filter(Boolean);
  return all.reduce((a, n) => { const r = hcRating(m, n); return r > a.r ? { n, r } : a; }, { n:m.pos, r:hcRating(m, m.pos) });
}
/* The top of the panel: nobody shown, nothing; one player, his photo, his line, his best shirt where he is out of it, and his numbers; two, side
   by side with the button that makes the change (or why it cannot); a leader being chosen, what for. Kick Off stays where it is, and gives up
   its yellow while the panel's button has it: one main button a screen. */
function hzTray(S) {
  const tray = $('hz-tray'), on = !hkKids() && (!!hkPick || !!hkLead), A = on && !hkLead ? hcMan(S.hc, hkPick) : null, n = A ? S.s.xi.indexOf(A.id) + 1 : 0, B = A && n && hkCmp ? hcMan(S.hc, hkCmp) : null;
  tray.hidden = !on; tray.classList.toggle('two', !!B);
  const can = !!B && hzCan(S, B) && hzCan(S, A);
  $('hz-kick').classList.toggle('primary', !can);
  if (!on) { tray.innerHTML = ''; return; }
  const x = `<button class="btn hz-x" id="hz-x" aria-label="${T_('Cancel')}">\u00d7</button>`;
  if (hkLead) {
    tray.setAttribute('aria-label', hkLead === 'c' ? T_('Make Captain') : T_('Goal Kicker'));
    tray.innerHTML = `<div class="hz-id"><div class="hz-tl"><p class="hz-tlab">${hkLead === 'c' ? `<span class="hk-arm">${T_('Captain')}</span><span data-hfit="11">${T_('Make Captain')}</span>` : `<span class="hz-boot">${hkBoot}</span><span data-hfit="11">${T_('Goal Kicker')}</span>`}</p><p class="hz-thint" data-hfit="11">${T_('Tap one of your seven')}</p></div>${x}</div>`;   // the bench lists on under it, and nobody there can be picked
    return;
  }
  const me = hkMe(S.hc), who = (m, cls) => {
    const sh = S.s.xi.indexOf(m.id) + 1, stars = sh && (S.stars.get(sh) || []).length ? hkStar : '', off = !B && sh && S.out.has(sh) ? T_('Out of Position') + ' · ' + hzOutSay(S.out.get(sh)) : '', at = off ? off : B ? hkShirtName(sh || m.pos) : sh ? T_('No. {0}##shirt', sh) + ' ' + hkShirtName(sh) : T_('Bench') + ' · ' + hkShirtName(m.pos);
    return `${squadFace(m, me, sh || m.pos, B ? '' : 'big')}<button class="hz-who ${cls}" data-player="${m.id}" aria-label="${esc(T_('Player Sheet: {0}', hcName(m)))}"><span class="top"><span class="n" data-hfit="11">${esc(hcName(m))}</span>${hzInfo}</span>
      <span class="where" data-hfit="drop" data-hfloor="11" data-short="${esc(off ? T_('Out of Position') + ' ' + (S.out.get(sh) == null ? T_('Cover##a player out of position, with nobody else for the shirt') : hzSign(S.out.get(sh))) : B ? T_('No. {0}##shirt', sh || m.pos) : hkShirtName(sh || m.pos))}">${at}</span>${B ? '' : `<span class="where age"><span>${T_('Age {0}', m.age)}</span>${m.age < HC.peak ? hkPotStars(m) : ''}</span>`}<span class="sub">${S.away.includes(m) ? `<span class="hz-why f3" data-hfit="11">${hzWhy(S, m)}</span>` : hzFit(m)}${hkForm(m)}${stars}</span></button>`;
  };
  tray.setAttribute('aria-label', B ? hcName(A) + ' / ' + hcName(B) : hcName(A));
  if (!B) {
    const best = hzBestAt(A), here = n ? hcRating(A, n) : 0, lost = n && best.n !== n && best.r > here, out = n && S.out.has(n);
    const bestSay = lost ? T_('Best at {0}: {1}##a shirt, and the rating there', hkShirtName(best.n), best.r) : '', no = hzCannot(S, A);
    tray.innerHTML = `<div class="hz-id">${who(A, 'a')}${x}</div>${lost ? `<p class="hz-at best" data-hfit="drop" data-hfloor="11" data-short="${esc(bestSay)}">${n !== A.pos && !out ? T_('Out of Position') + ' · ' : ''}${bestSay}</p>` : ''}${no ? `<p class="hz-at" data-hfit="11">${no}</p>` : ''}${hzStats(A, null, n || A.pos)}`;
    squadFaces(tray); return;
  }
  const sb = S.s.xi.indexOf(B.id) + 1, no = hzCannot(S, B) || hzCannot(S, A);
  tray.innerHTML = `<div class="hz-id"><div class="hz-half">${who(A, 'a')}</div><div class="hz-half">${who(B, 'b')}</div></div>${hzStats(A, B, n)}
    ${sb && !no ? `<p class="hz-at" data-hfit="11">${T_('{0} goes to {1}: {2}##a player, a shirt, the rating there', esc(hcName(A)), hkShirtName(sb), hcRating(A, sb))}</p>` : ''}<div class="hz-do">${can ? `<button class="btn primary" id="hz-go"><span data-hfit="11">${sb ? T_('Swap Shirts') : T_('Bring On')}</span></button>` : `<p class="hz-at" data-hfit="wrap">${no}</p>`}${x}</div>`;
  squadFaces(tray);
}
/* Why a player cannot play, as a sentence; '' when they can. */
const hzCannot = (S, m) => (S.away.includes(m) ? T_('Away with the national side this week.') : !m.knock ? '' : clubAskOff(hcIsClub(S.hc) ? S.hc : null, m.id) ? T_('Rested##given a game off') : hzKnockSay(S.hc));
/* What the live region says: a comparison, a swap, Pick For Me's answer (a screen reader's only; the cards and the note show it). */
function hzSay(text) { const el = $('hz-live'); if (el) el.textContent = text; }
/* A name, a word or a number too wide for its box steps down, to 10px or the floor its data-hfit names (careerFit stops at 12, too big
   for a card at 568x320); data-hfit="wrap" steps down until its lines fit its height. data-hfit="drop" is a nice-to-have (a bench card's
   position, the tray's "Bench · Fly-half"): still too wide at 10px, it takes its data-short or, failing that, steps aside. The card's and the
   button's spoken name say it in full either way. */
function hzFitAll(root) {
  for (const N of root.querySelectorAll ? root.querySelectorAll('.hz-note-only') : []) N.classList.remove('hz-note-only');   // the leaders back, unless the note needs them away again
  for (const el of root.querySelectorAll ? root.querySelectorAll('[data-hfit]') : []) {
    const how = el.getAttribute('data-hfit');
    el.style.fontSize = ''; el.style.letterSpacing = '';
    if (how === 'drop') { el.style.display = ''; if (el.dataset.full != null) el.textContent = el.dataset.full; }
    if (!el.getBoundingClientRect) continue;
    if (!el.getBoundingClientRect().width) {             // squeezed to nothing beside the rest: a nice-to-have steps aside (it read as cut, 22 Dec 2026)
      if (how === 'drop' && el.offsetParent && el.textContent.trim()) el.style.display = 'none';
      continue;
    }
    const floor = +how > 0 ? +how : +el.getAttribute('data-hfloor') || 10;   // nothing in Head Coach under 10px (tools/coach.mjs)
    // the head's title is cut with dots by a third of a pixel, which the whole pixels of scrollWidth never show ("contre Sedgley Pa..." at 568x320): its words measured too
    const words = el.id === 'hz-title' && document.createRange ? () => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; } : null;
    const over = () => el.scrollWidth > el.clientWidth + 0.5 || (!!words && words() > el.getBoundingClientRect().width + 0.05);
    const shrink = () => { let px = parseFloat(getComputedStyle(el).fontSize) || 14; while (over() && px > floor) { px -= 0.5; el.style.fontSize = px + 'px'; } };
    const say = how === 'wrap' && el.parentElement && el.parentElement.classList && el.parentElement.classList.contains('hz-say') ? el.parentElement : null;
    const wrap = () => { let px = parseFloat(getComputedStyle(el).fontSize) || 14; while (el.scrollHeight > el.clientHeight + 0.5 && px > floor) { px -= 0.5; el.style.fontSize = px + 'px'; } };
    if (say && say.parentElement) {                     // the note's words the note's whole height, less what shares it; still too long at 10px, the
      const N = say.parentElement;                      // leaders step aside for it, as on a short pitch (the review, 22 Dec 2026: a carried seven's
      const room = () => {                              // note at 568x320 in French ended at "Épuisé :")
        el.style.maxHeight = ''; el.style.fontSize = '';
        // the leaders stretch over what is left, so it is their least that counts, 44px each: a note a line longer in another language put them away on every phone (25 Dec 2026)
        const least = c => { const b = c.classList.contains('hz-leads') ? [...c.children] : []; return b.length ? b.reduce((t, e) => t + (parseFloat(getComputedStyle(e).minHeight) || 0), (parseFloat(getComputedStyle(c).rowGap) || 0)*(b.length - 1)) : c.getBoundingClientRect().height; };
        const rest = [...N.children].filter(c => c !== say && c.offsetParent).reduce((t, c) => t + least(c) + 2, 0);
        const h = N.clientHeight - rest; if (h > el.clientHeight) el.style.maxHeight = Math.floor(h) + 'px';
        wrap();
      };
      const tall = () => el.scrollHeight > el.clientHeight + 0.5;
      if (el.dataset.full != null) el.textContent = el.dataset.full;
      N.classList.remove('hz-note-only'); room();
      const L = N.querySelector('.hz-leads'), brief = () => { if (el.dataset.full == null) el.dataset.full = el.textContent; el.textContent = el.dataset.short; room(); };
      if (tall() && el.dataset.short && L && L.offsetParent) brief();   // its short words beside the captain and the kicker, the same names in them, before it takes their place (the live region has said them all)
      if (tall() && L) { N.classList.add('hz-note-only'); if (el.dataset.full != null) el.textContent = el.dataset.full; room(); }
      if (tall() && el.dataset.short) brief();             // and still too long with the corner to itself
      continue;
    }
    if (how === 'wrap') { wrap(); continue; }
    shrink();
    if (el.classList.contains('hz-nm') || (el.closest && el.closest('.hq-card'))) {   // a long name on a narrow card, or its line on the squad's: set closer
      for (let k = 1; over() && k <= 4; k++) el.style.letterSpacing = -0.2*k + 'px';
      if (langCode !== 'en' && floor <= 11 && over()) for (const px of [10, 9]) if (over()) el.style.fontSize = px + 'px';   // another language's small label, as src/lang.js has it; Japanese letters are never closed up
    }
    if (how !== 'drop' || !over()) continue;
    const short = el.getAttribute('data-short');
    if (short && short !== el.textContent) { if (el.dataset.full == null) el.dataset.full = el.textContent; el.textContent = short; el.style.fontSize = ''; shrink(); }
    if (over()) el.style.display = 'none';
  }
  // a leader's name too wide even at 10px (the review, 22 Dec 2026: Goal Kicker CALLOW at 667x375): the words beside it step aside, the
  // boot or the armband says which it is, and the button's name says it in full
  for (const b of root.querySelectorAll ? root.querySelectorAll('.hz-lead b') : []) {
    const dims = [...b.parentElement.querySelectorAll('.hz-dim')];
    for (const d of dims) d.style.display = '';
    for (const d of dims) {
      if (b.scrollWidth <= b.clientWidth + 0.5) break;
      d.style.display = 'none'; b.style.fontSize = '';
      let px = parseFloat(getComputedStyle(b).fontSize) || 15; while (b.scrollWidth > b.clientWidth + 0.5 && px > 10) { px -= 0.5; b.style.fontSize = px + 'px'; }
    }
  }
}
/* Where each card goes on the pitch, from its size, in three rows since the panel stands beside it (the owner, 25 Dec 2026; until then the
   backs were one row under the forwards, the pitch the screen's width): the front row side by side as the scrum, the half-backs behind,
   the centre and the wing behind them, the second of each pair a little deeper (the sevens backline's staircase), the leaders and the note
   in the corner the backs leave, two rows high. Sizes as CSS variables for the cards. */
function hzLayout() {
  const P = $('hz-pitch'); if (!P || $('s-coach-sheet').hidden || !P.getBoundingClientRect) return;
  if (hzView !== 'players') { if (hzView === 'formation') hzTacDraw(); hzFitAll($('s-coach-sheet')); return; }
  const w = P.clientWidth, h = P.clientHeight; if (!w || !h) return;
  const bonds = [...P.querySelectorAll('.hz-bond')], g = 6, pad = h < 220 ? 6 : 8, step = h < 220 ? 3 : 5, gap = bonds.length ? 14 : 9, low = bonds.some(e => e.dataset.k === 'h') ? gap + step : gap;   // a club's partnerships: room for the front row's link and the half-backs' between the rows
  const c = Math.max(60, Math.min(184, Math.floor((w - 2*pad - 2*g)/3))), hh = Math.max(36, Math.min(86, Math.floor((h - 2*pad - gap - low - step)/3)));
  const st = $('s-coach-sheet').style, sm = hh < 66;
  for (const [k, v] of [['--c', c], ['--h', hh], ['--sh', sm ? 18 : 26], ['--nm', sm ? 15 : 19], ['--rt', sm ? 17 : 22], ['--pd', sm ? 2 : 4]]) st.setProperty(k, v + 'px');
  P.classList.toggle('short', sm); P.classList.toggle('slim', c < 150); P.classList.toggle('tiny', c < 120);   // what a card has room for (Out of Position)
  const x0 = Math.floor((w - 3*c - 2*g)/2), y1 = Math.max(pad, Math.floor((h - 3*hh - gap - low - step)/2)), ys = [y1, y1 + hh + gap, y1 + 2*hh + gap + low];
  for (const el of hzCards(P)) {
    const n = +el.dataset.n, row = n <= 3 ? 0 : n <= 5 ? 1 : 2, col = row ? n % 2 : n - 1;
    el.style.left = x0 + col*(c + g) + 'px'; el.style.top = ys[row] + (row ? col*step : 0) + 'px';
  }
  for (const el of bonds) {                            // from the middle of its first card to the middle of its last
    const f = el.dataset.k === 'f', a = x0 + c/2;
    el.style.left = a + 'px'; el.style.width = (f ? 2 : 1)*(c + g) + 'px'; el.style.top = ys[f ? 0 : 1] + hh + (f ? 0 : step) + 'px';
    const cap = n => !!P.querySelector(`.hz-pl[data-n="${n}"] .hz-armb`);   // the captain under it: the armband's word is where this one would be, so this one makes way
    el.classList.toggle('right', cap(f ? 5 : 6)); el.classList.toggle('left', !f && cap(7));
  }
  P.style.setProperty('--line', (ys[0] + hh + 4) + 'px'); P.classList.toggle('linked', bonds.some(e => e.dataset.k === 'f'));
  const N = $('hz-note'); if (N) { N.style.left = x0 + 2*(c + g) + 'px'; N.style.right = x0 + 'px'; N.style.top = ys[1] + 'px'; N.style.height = 2*hh + low + step + 'px'; }
  hzFitAll($('s-coach-sheet'));
}
window.addEventListener('resize', () => { if (!$('s-coach-sheet').hidden) hzLayout(); });
/* A tap that changes the panel holds the next one near it for CAREER_PICK_HOLD: what comes up there is new under the finger, so a double tap
   on a row never makes the change, one on the × or the button picks nobody up, one on a player on the pitch leaves him shown and one on Undo
   does not start choosing a captain. A tap somewhere else is meant, and counts; so does a drag. */
function hzHeld(id = null) { return !!hkHold && !!tapDown && (hkHold.id == null || id == null || hkHold.id === id) && tapDown.at - hkHold.at < CAREER_PICK_HOLD && Math.hypot(tapDown.x - hkHold.x, tapDown.y - hkHold.y) < TAP_NEAR; }
function hzHoldNow(id = null) { hkHold = tapDown && performance.now() - careerDownAt < TAP_LATE ? { x:tapDown.x, y:tapDown.y, at:performance.now(), id } : null; }   // id: a player on the pitch, whose card alone is held, the ones beside it staying where they were
/* Show a player, put them away, two side by side, and the change. */
function hzPickUp(id) {
  const m = hcMan(hcJob(), id); if (!m || hkKids()) return false;
  hkPick = id; hkCmp = null; hkLead = null;
  if (hkNote && !hkNote.keep) hkNote = null;
  menuSound('magnet');
  hzRefresh(); hzSay(hzShownSay());
  return true;
}
function hzPutDown() { if (!hkPick && !hkLead) return false; hkPick = null; hkCmp = null; hkLead = null; hzRefresh(); return true; }
/* The cards stay; the marks, the panel and the leaders' corner are drawn again. */
function hzRefresh() { hzKeep(() => { const S = hzState(), N = $('hz-note'); if (N) N.innerHTML = hzNoteHtml(S); hzMarks(S); hzFitAll($('hz-pitch')); }); }
/* The place under a drag. */
function hzAim(id) { const next = id != null && hzPlaces().some(p => p.id === id) ? id : null; if (next !== hkCmp) { hkCmp = next; hzMarks(); hzSay(hzShownSay()); } }
/* b beside a, the man in the shirt; null: a alone again. The ring and the keyboard's focus go to the button that makes the change. */
function hzBeside(a, b) {
  const el = document.activeElement, key = !!(el && el.closest && el.closest('.hz-pl')), ring = typeof focusEl !== 'undefined' && !!focusEl && $('s-coach-sheet').contains(focusEl);
  hkPick = a; hkCmp = b; hkLead = null; hkCmpAt = performance.now(); hzHoldNow();
  menuSound('magnet');
  hzRefresh(); hzSay(hzShownSay());
  const go = b && $('s-coach-sheet').querySelector ? $('s-coach-sheet').querySelector('#hz-go') || $('hz-x') : null;
  if (go && ring) setFocus(go);
  if (go && key && !(tapDown && performance.now() - careerDownAt < TAP_LATE)) go.focus();
  return true;
}
function hzShownSay() {
  const hc = hcJob(), S = hzState(), A = hcMan(hc, hkPick), B = hcMan(hc, hkCmp); if (!A) return '';
  const at = S.s.xi.indexOf(A.id) + 1, sb = B ? S.s.xi.indexOf(B.id) + 1 : 0, n = at || sb || A.pos;
  if (B) return hcName(A) + ' / ' + hcName(B) + ': ' + T_('No. {0}##shirt', n) + ' ' + hcRating(A, n) + ' / ' + hcRating(B, n);
  const best = hzBestAt(A);
  return hzSay0(A, at, S) + (at && best.n !== at && best.r > hcRating(A, at) ? '. ' + T_('Best at {0}: {1}##a shirt, and the rating there', hkShirtName(best.n), best.r) : '');
}
/* A swap (hcSwapMen) from the sheet: the note says what happened, with Undo; the two flash, and the panel is the bench again. */
function hzSwap(a, b) {
  const hc = hcJob(), snap = hcSheetSnap(hc), r = hcSwapMen(a, b);
  if (!r) return false;
  const name = id => hcName(hcMan(hc, id));
  hkNote = { text:r.swap ? T_('{0} and {1} swap shirts.', name(a), name(b)) : T_('{0} on, {1} off.', name(r.on), name(r.off)), undo:snap };
  hkPick = null; hkCmp = null; hkLead = null; hkFlash = [a, b];
  menuSound('magnet');
  hzRedraw(); hzSay(hkNote.text);
  return true;
}
/* The panel's button: the one beside the man in the shirt comes in (or the two swap shirts); the ring and the focus go to the shirt. */
function hzGo() {
  const S = hzState(), a = hkPick, b = hkCmp, n = S.s.xi.indexOf(a) + 1; if (!n || !b || !hzCan(S, hcMan(S.hc, b)) || !hzCan(S, hcMan(S.hc, a))) return false;
  const at = el => !!el && el.id === 'hz-go', ring = typeof focusEl !== 'undefined' && at(focusEl), key = at(document.activeElement);
  const card = ring || key ? $('hz-pitch').querySelector(`.hz-pl[data-n="${n}"]`) : null;   // before the change, so whoever came off stays in view on the bench
  if (ring) setFocus(card); if (key && card) card.focus();
  if (!hzSwap(a, b)) return false;
  hzHoldNow();
  return true;
}
/* Drawn again (a player shown or put away, a leader's chooser, a swap, Undo, Pick For Me): the controller's ring and the keyboard's focus go back
   to the same place on the sheet; where that has gone (Undo, ×, the panel's button), to the player shown, else to the first of the pitch or of the
   list it was in, so neither is ever lost (the review of the joined work, 25 Dec 2026: after ×, a controller's next move was from Instant). */
function hzKeep(draw) {
  const sheet = $('s-coach-sheet'), P = $('hz-pitch'), there = el => !!el && sheet.contains(el) && !(el.closest && el.closest('[hidden]'));
  const was = el => (el && el !== sheet && sheet.contains(el) ? { ...hzSlot(el), pitch:P.contains(el) } : null), ringOf = () => (typeof focusEl !== 'undefined' ? focusEl : null), ring = was(ringOf()), key = was(document.activeElement);
  draw();
  const back = k => [k.n ? P.querySelector(`.hz-pl[data-n="${k.n}"]`) : k.b != null ? hzCards()[k.b] : k.id ? $(k.id) : null, hkPick && P.querySelector(`.hz-pl[data-id="${hkPick}"]`), k.pitch ? P.querySelector('.hz-pl') : hzCards()[0]].find(there) || null;
  if (ring && !there(ringOf())) setFocus(back(ring));
  if (key && !there(document.activeElement) && !(tapDown && performance.now() - careerDownAt < TAP_LATE)) { const f = back(key); if (f && f.focus) f.focus(); }   // a finger's or the mouse's press leaves no focus to keep
}
function hzRedraw() { hzKeep(renderHcSheet); }
const hzSlot = el => {
  const c = el.closest ? el.closest('.hz-pl') : null;
  if (c) return +c.dataset.n ? { n:+c.dataset.n } : { b:hzCards().indexOf(c) };
  return el.id ? { id:el.id } : {};
};
function hzUndo() {
  if (!hkNote || !hkNote.undo || !hcSheetRestore(hkNote.undo)) return false;
  hkNote = null; hkPick = null; hkCmp = null; hkLead = null;
  menuSound('magnet'); hzRedraw(); hzSay(T_('Undo'));
  return true;
}
/* Pick For Me on the sheet: its seven, captain and kicker (yours forgotten), and always an answer: no changes, or how many, flashing. */
function hzAuto() {
  const hc = hcJob(); if (!hc || hkKids()) return false;
  const snap = hcSheetSnap(hc), was = hcSheet(hc);
  if (!hcAuto()) return false;
  hzView = 'players'; hzTacNew = null;                 // from Formation too: its answer is on the seven
  const now = hcSheet(hc), shirts = now.xi.map((id, i) => (id !== was.xi[i] ? id : null)).filter(x => x != null);
  const n = shirts.length + (now.c !== was.c && now.xi.includes(was.c) ? 1 : 0) + (now.k !== was.k && now.xi.includes(was.k) ? 1 : 0);
  hkNote = { text:n ? TN_(n, 'Pick For Me: {0} change.', 'Pick For Me: {0} changes.') : T_('Pick For Me: no changes.'), undo:n ? snap : null };
  hkPick = null; hkCmp = null; hkLead = null;
  hkFlash = [...shirts, ...was.xi.filter(id => !now.xi.includes(id))];
  menuSound('magnet'); hzRedraw(); hzSay(hkNote.text);
  return true;
}
/* A tap on a card on the pitch (a click: a finger, the mouse, Enter, a controller's A): that player shown; the one shown, put away (the owner,
   25 Dec 2026). */
function hzTap(id) {
  const hc = hcJob(), m = hcMan(hc, id); if (!m) return false;
  if (hkKids()) return hcManOpen(id, { to:'sheet' });   // Kids: nothing to change, a player's sheet
  const S = hcSheet(hc), n = S.xi.indexOf(id) + 1;
  if (hkLead) {                                         // the armband or the boot to one of the seven
    if (!n) return false;
    const was = hkLead === 'c' ? S.c : S.k, done = hkLead === 'c' ? hcCaptainSet(id) : hcKickerSet(id);
    hkLead = null;
    if (done && was !== id) menuSound('magnet');
    hzRedraw();
    return done;
  }
  const P = hkPick != null && !S.xi.includes(hkPick) ? hkPick : null;   // a bench player shown: the shirts are where they could go
  if (n && P != null) return hzBeside(id, P);
  if (id === hkPick) return hkCmp ? hzBeside(id, null) : hzPutDown();
  if (!n && hkPick != null && P == null) return hzRowTap(id);
  return hzPickUp(id);
}
/* A tap on the panel's list: nobody shown, that player; a starter, whoever could come in beside him (again: him alone); a bench player, the
   man in that shirt with the bench player beside him. */
function hzRowTap(id) {
  const xi = hcSheet(hcJob()).xi;
  if (hkKids() || hkLead || hkPick == null) { hkLead = null; hzHoldNow(); return hkKids() ? hzTap(id) : hzPickUp(id); }
  return xi.includes(hkPick) ? hzBeside(hkPick, id === hkCmp ? null : id) : hzBeside(id, hkPick);
}
function hzLeadOpen(which) {
  if (hkKids()) return false;
  hkLead = hkLead === which ? null : which; hkPick = null; hkCmp = null;
  if (hkNote && !hkNote.keep) hkNote = null;
  hzRefresh();
  return true;
}
/* B, Escape or ×: a drag dropped where it began; then two side by side back to the one, the one put away or the leader left; then Back. */
function hzCancel() { const drag = hzDragEnd(); if (drag) { hkPick = null; hkCmp = null; hzRefresh(); return true; } return hkCmp && !hkLead ? hzBeside(hkPick, null) : hzPutDown(); }
/* Before a tool draws the sheet afresh: nothing shown, no note. */
function hzPlain() { hzDragEnd(); hkPick = hkCmp = hkLead = hkNote = hkHold = null; hzRedraw(); }
/* The player sheet from the sheet: the one under the controller's ring or the keyboard's focus, else the one picked up. */
function hzInfoOpen(el) {
  const c = el && el.closest ? el.closest('.hz-pl, [data-player]') : null, id = c ? +(c.dataset.id || c.dataset.player) : hkPick;
  if (!id) return false;
  return hcManOpen(id, { to:'sheet', pick:hkPick, cmp:hkCmp, note:hkNote && !hkNote.undo ? hkNote : null });   // a swap's Undo would take back what he did there too (Make Captain)
}
/* A controller's way about the sheet (navMove, src/input-devices.js): the pitch and the toggle over it on the left; on the right the panel, its
   list a row at a time, scrolling as it goes, or the tactics, a row of choices at a time; then the slider and Kick Off under both. Down past
   the last of either side is Kick Off. Null leaves it to the usual rule. */
function hzNav(el, dx, dy, cands) {
  const L = $('hz-blist'), rows = hzCards().filter(r => cands.includes(r)), at = rows.indexOf(el), box = L.getBoundingClientRect(), mid = e => { const r = e.getBoundingClientRect(); return r.top + r.height/2; };
  const near = (list, y) => list.reduce((a, c) => (!a || Math.abs(mid(c) - y) < Math.abs(mid(a) - y) ? c : a), null), seen = rows.filter(r => mid(r) > box.top && mid(r) < box.bottom);
  const inside = sel => cands.filter(c => c.closest(sel)), bar = inside('#hz-bar'), acts = inside('#hz-acts'), left = inside('.hz-left'), tac = inside('#hz-tac, #hz-plan'), head = inside('.hz-head'), kick = cands.includes($('hz-kick')) ? $('hz-kick') : null;   // away while two are side by side on a short phone
  const top = ['hz-go', 'hz-x'].map($).find(b => b && cands.includes(b)), names = cands.filter(c => c.classList.contains('hz-who')), over = navNearest(head, el, 0, -1) || head[head.length - 1] || el;   // over the column and the pitch: the head's buttons
  if (bar.includes(el)) {                               // the bar, one row: Back, the pages, the slider and Kick Off
    if (dx) return navNearest(bar, el, dx, 0) || el;
    if (dy > 0) return el;
    return acts.includes(el) ? (tac.length ? navOver(tac, el, -1) || tac[tac.length - 1] : seen[seen.length - 1] || rows[rows.length - 1] || top || over) : navOver(left, el, -1) || left[left.length - 1] || over;
  }
  if (tac.includes(el)) {                               // the tactics: along a row, and the choice over or under in the next
    if (dx) return navNearest(tac.filter(c => c.dataset.tac === el.dataset.tac), el, dx, 0) || (dx < 0 && near(left, mid(el))) || el;
    return navOver(tac, el, dy) || (dy > 0 ? kick || el : over);
  }
  if (!el.closest('.hz-right')) {
    const up = head.includes(el);
    if (dx > 0) return navNearest(up ? head : left, el, 1, 0) || (up ? el : near(tac, mid(el)) || names[0] || near(seen, mid(el)) || kick || el);
    if (dx || !dy) return navNearest(up ? head : left, el, dx, dy) || el;
    if (up) return dy < 0 ? el : navNearest([...left, ...tac, ...names, ...seen], el, 0, 1) || navOver([...left, ...tac, ...names, ...seen], el, 1) || left[0] || kick || el;
    return navNearest(left, el, 0, dy) || navOver(left, el, dy) || (dy > 0 ? kick || bar[0] || el : over);
  }
  const across = at < 0 && dx ? navNearest(inside('#hz-panel').filter(c => !rows.includes(c)), el, dx, 0) : null;
  if (dx) return dx > 0 ? across || el : across || near(left, mid(el)) || el;
  if (at >= 0) return rows[at + dy] || (dy > 0 ? kick || el : top || names[0] || over);
  if (dy > 0) return el.classList.contains('hz-who') && $('hz-go') && cands.includes($('hz-go')) ? $('hz-go') : el.classList.contains('hz-who') && names.length > 1 && top ? top : seen[0] || rows[0] || kick || el;
  return !el.classList.contains('hz-who') && names.length > 1 ? names[el.id === 'hz-x' ? 1 : 0] : over;
}
/* Y or X on a controller: the player sheet of the one under the ring. True when it opened. */
function hkPadInfo() {
  if ($('s-coach-sheet').hidden || (typeof navLayer === 'function' && navLayer() !== $('s-coach-sheet'))) return false;
  return hzInfoOpen(typeof focusEl !== 'undefined' ? focusEl : null);
}
/* A press on a card, as a finger or the mouse makes it (the review of 22 Dec 2026, on the first build):
   - A press lifted on the card it went down on is a tap, decided as it lifts, never by the click the browser may or may not send after
     it: a finger that wandered 10px still taps (it had begun a drag and dropped it), a press held long still taps (Android Chrome sends no
     click after a long press, its context menu's instead), and the browser's click after it is eaten (hkSwallow), forgotten as the next
     press goes down, so no real click is ever eaten (a mouse released outside the window left one eaten for 600ms). The keyboard's Enter
     and a controller's A still click.
   - A press that leaves its card is a drag, a lit place's too (it could not be dragged): the card picked up follows the pointer, and
     dropped on a place it swaps; dropped back on itself they are shown, as a tap leaves it; dropped where nothing can go, nothing moves. On
     the panel's list (25 Dec 2026) a finger up or down scrolls it (the browser's own, which takes the press away: pointercancel), and one
     HZ_PULL sideways lifts the player out.
   - One finger at a time: while one is down, another's touch, move and lift are nothing to the sheet (a thumb resting on the phone; the
     review of 23 Dec 2026: its lift swapped the player the first still held, its move took the ghost). A new first finger (isPrimary) means
     the last press is over, however it ended (hkDown is the press under way, by its pointer).
   - Escape, B or × mid-drag drop the dragged card where it was, the ghost gone (one stayed over the hub).
   - The sheet's own hold (CAREER_PICK_HOLD from hkSheetAt, and a mash for as long as it goes on, careerHeldAt), and the screens' one
     hold on whatever came up over the sheet and went (the Key, tapHeldOn), leave a press to the click, which that hold then holds. */
function hzDragEnd() {                                 // the ghost away and nothing dragged; the press forgotten, its click eaten
  const g = hkDrag && hkDrag.hold; if (g && g.remove) g.remove();
  const had = !!(hkDrag || hkDown); hkDrag = null; hkDown = null;
  if (had) hkSwallow = true;
  return had;
}
{
  const sheet = $('s-coach-sheet'), cardAt = (x, y) => {
    const els = typeof document.elementsFromPoint === 'function' ? document.elementsFromPoint(x, y) : [];
    return { card:els.map(e => e.closest && e.closest('#s-coach-sheet .hz-pl')).find(Boolean) || null, bench:els.some(e => e === $('hz-bench') || (e.closest && e.closest('#hz-bench'))) };
  };
  document.addEventListener('pointerdown', e => {       // a new press: any click from here is its own
    if (hkDown && (e.isPrimary || e.pointerId === hkDown.by)) {   // the last one's lift never came: what it dragged is dropped where it was
      const drag = hkDrag; hzDragEnd(); if (drag) { hkPick = hkCmp = null; if (!sheet.hidden) hzRefresh(); }
    }
    hkSwallow = false;
  }, true);
  let hkRowLate = 0, hkRolled = -Infinity;              // a row lifted, until its click comes; when the list last moved: a finger that stops it picks nobody
  $('hz-blist').addEventListener('scroll', () => { hkRolled = performance.now(); }, { passive:true });
  sheet.addEventListener('contextmenu', e => { if (e.target && e.target.closest && e.target.closest('.hz-pl') && e.preventDefault) e.preventDefault(); });   // a long press on a card is the card's, never a menu
  sheet.addEventListener('click', e => {
    const t = e.target; if (!t || !t.closest) return;
    clearTimeout(hkRowLate); hkRowLate = 0;
    if (hkSwallow && e.detail) { const own = hkSwallow === 'tap'; hkSwallow = false; if (!own) e.stopPropagation(); return; }   // a tap's own click goes on to the window (its sound, and tools/taps.mjs counts it); a drag's stops here   // a pointer's click after a press decided as it lifted: no second go (the keyboard's Enter, detail 0, never)
    const card = t.closest('.hz-pl'), info = t.closest('[data-player]');
    if (e.detail && hzHeld(card && +card.dataset.n ? +card.dataset.id : null)) return;                   // a double tap's second, on what the first brought up
    if (card) { if (+card.dataset.n) { hzTap(+card.dataset.id); hzHoldNow(+card.dataset.id); } else hzRowTap(+card.dataset.id); return; }
    if (t.closest('#hz-go')) { if (!careerTapEarly(e, hkCmpAt)) hzGo(); return; }
    if (info) { hzInfoOpen(info); return; }
    if (t.closest('#hz-x')) { hzCancel(); hzHoldNow(); return; }
    if (t.closest('#hz-undo')) { hzUndo(); hzHoldNow(); return; }   // the captain and the kicker come up where it was
    const lead = t.closest('.hz-lead'); if (lead && lead.id) { hzLeadOpen(lead.id === 'hz-c' ? 'c' : 'k'); hzHoldNow(); }
  });
  sheet.addEventListener('pointerdown', e => {
    const card = e.target && e.target.closest ? e.target.closest('.hz-pl') : null;
    if (!card || hkDown || hkKids() || hkLead || (e.button != null && e.button > 0)) return;
    const now = performance.now();
    if (now - hkSheetAt < CAREER_PICK_HOLD || (careerHeldAt > hkSheetAt && now - careerHeldAt < CAREER_PICK_HOLD) || tapHeldOn(card)) return;   // a double tap (or a mash) on Pick Team picks nobody up and drags nobody: its click is held
    const id = +card.dataset.id, r = card.getBoundingClientRect(), S = hzState();
    hkDown = { id, by:e.pointerId, x:e.clientX, y:e.clientY, box:{ l:r.left, r:r.right, t:r.top, b:r.bottom }, row:!+card.dataset.n, held:hzHeld(+card.dataset.n ? id : null), rolling:now - hkRolled < HZ_ROLL, free:hzCan(S, hcMan(S.hc, id)) };
  });
  const dragFrom = id => {                              // the card lifted under the pointer: a ghost of it follows
    const src = hkDown.row ? hzCards().find(c => +c.dataset.id === id) : hzCardOf(id); if (!src) return false;
    hkPick = id; hkCmp = null; hkLead = null;
    const g = src.cloneNode(true); g.classList.add('hz-ghost'); g.classList.remove('sel', 'cand', 'best', 'poor', 'cmp', 'flash'); g.removeAttribute('id');
    for (const b of g.querySelectorAll ? g.querySelectorAll('.hz-badge') : []) b.remove();
    for (const cv of g.querySelectorAll ? g.querySelectorAll('canvas') : []) cv.hidden = true;   // a copied canvas is a blank one: drawn again
    setTimeout(() => squadFaces(g), 0);
    g.setAttribute('aria-hidden', 'true'); g.style.width = src.offsetWidth + 'px'; g.style.height = src.offsetHeight + 'px'; g.style.left = g.style.top = '';
    // carried in an unseen copy of the pitch or the strip it came from, so it keeps the sizes and the layout it had there (a short pitch's name
    // lay over Fresh); the copy fills the screen, takes no touch and shows nothing of its own
    const from = src.closest && src.closest('.hz-pitch, .hz-blist'), hold = document.createElement('div');
    hold.className = (from ? from.className + ' ' : '') + 'hz-hold'; if (from) for (const k of ['--c', '--h', '--sh', '--nm', '--rt', '--pd']) hold.style.setProperty(k, getComputedStyle(from).getPropertyValue(k)); hold.appendChild(g); document.body.appendChild(hold);
    hkDrag = { id, ghost:g, hold };
    hzMarks();
    return true;
  };
  document.addEventListener('pointermove', e => {
    if (sheet.hidden) { if (hkDrag || hkDown) hzDragEnd(); return; }
    if (!hkDown) return;
    if (e.pointerId !== hkDown.by) return;              // a second finger, or the mouse while a finger is down
    const B = hkDown.box, off = e.clientX < B.l || e.clientX > B.r || e.clientY < B.t || e.clientY > B.b;
    const dx = Math.abs(e.clientX - hkDown.x), dy = Math.abs(e.clientY - hkDown.y), pull = hkDown.row && dx > HZ_PULL && dx > dy;
    if (!hkDrag && !hkDown.slid && (pull || (off && Math.hypot(dx, dy) > HZ_DRAG))) {
      hkDown.slid = true;                               // off the card it went down on: a drag, no tap
      if (!hkDown.free || !dragFrom(hkDown.id)) return;   // a knocked player is never dragged on
    }
    if (hkDrag) {
      if (e.preventDefault) e.preventDefault();
      hkDrag.ghost.style.left = e.clientX + 'px'; hkDrag.ghost.style.top = e.clientY + 'px';
      const { card, bench } = cardAt(e.clientX, e.clientY), P = hzPlaces();
      let id = card && P.some(p => p.id === +card.dataset.id) ? +card.dataset.id : null;
      if (id == null && bench && hcSheet(hcJob()).xi.includes(hkDrag.id)) { const b = hzTop(P.filter(p => !hcSheet(hcJob()).xi.includes(p.id))); id = b ? b.id : null; }   // on the bench's band: its best fit
      hzAim(id);
    }
  }, { passive:false });
  document.addEventListener('pointerup', e => {
    const d = hkDown; if ((!d && !hkDrag) || (d && e.pointerId !== d.by)) return;
    if (hkDrag) {
      const { id } = hkDrag, to = hkCmp, home = cardAt(e.clientX, e.clientY).card;
      hzDragEnd();
      if (to != null && hzSwap(id, to)) return;
      if (!(home && +home.dataset.id === id)) hkPick = null;   // dropped back on itself: shown, as a tap leaves it
      hkCmp = null; hzRefresh(); hzSay(hzShownSay());
      return;
    }
    hkDown = null;                                      // decided here: the browser's click after it, if any, does nothing more on the sheet
    if (d.slid) { hkSwallow = true; return; }   // slid off a knocked player's card: nothing
    if (d.row) {                                        // a row's tap is its click's, as any button's: drawing the panel now would leave the click on whatever took the row's place (no sound, and tools/taps.mjs counts it)
      if (e.pointerType !== 'mouse' && !d.held && !d.rolling) hkRowLate = setTimeout(() => { hkRowLate = 0; if (!sheet.hidden) { hkSwallow = 'tap'; hzRowTap(d.id); } }, HZ_LATE);   // a finger's may never come (Chromium makes none of the first tap after a drag): then the lift does it
      return;
    }
    hkSwallow = 'tap'; if (d.held) return; hzTap(d.id); hzHoldNow(d.id);   // lifted on the card it went down on: a tap
  });
  document.addEventListener('pointercancel', e => { if (hkDown ? e.pointerId === hkDown.by : hkDrag) { const drag = hkDrag; hzDragEnd(); if (drag) { hkPick = hkCmp = null; if (!$('s-coach-sheet').hidden) hzRefresh(); } } });   // a list scrolled under the finger, or the system's own: a drag dropped where it was
  window.addEventListener('keydown', e => {            // Escape puts down, then Back; I opens the player sheet
    if (sheet.hidden || e.defaultPrevented || (typeof navLayer === 'function' && navLayer() !== sheet) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') { if (e.preventDefault) e.preventDefault(); if (!e.repeat && !hzCancel()) hcHubBack(); }   // held, it puts down and no more
    else if ((e.key === 'i' || e.key === 'I') && !e.repeat) { if (hzInfoOpen(document.activeElement) && e.preventDefault) e.preventDefault(); }
  });
}
$('hz-auto').addEventListener('click', () => hzAuto());   // Pick For Me: held as the sheet comes up only by the screens' one hold (careerTapEarly, src/career-life.js), so a deliberate tap on it straight after Pick Team counts
$('hz-back').addEventListener('click', e => { if (!careerTapEarly(e, hkSheetAt)) hcHubBack(); });   // held as the sheet comes up: a double tap on a player's sheet's Back never takes the team sheet away too
barTap('hz-home', () => hcHubBack());
barTap('hz-squad', () => { hzClear(); hcSquadOpen('view'); });
/* Play, Watch and Instant: locked (the Full Game's past year 1's Championship), the Unlock card, then on. */
function hcGate(then) {
  if (hcOpen()) return true;
  const club = hcIsClub(hcJob());                      // a club's: its six free league games over, Back to Manage (the club's own hub)
  storeOpen({ mode:'unlock', feature:'coach', then, msg:club ? STORE_MSG.club : STORE_MSG.coach, backTo:club ? 'Club' : 'Head Coach' });   // Back to Head Coach: the card closes onto Head Coach's screen (as careerOn's Back to Career)
  return false;
}
function hcFixNow() { const hc = hcJob(), f = hcAhead(hc); return f ? { me:f.teams[f.user], opp:f.teams[f.opp] } : null; }
function hcPlayGo() {
  if (!hcGate(hcPlayGo)) return false;
  hkFix = hcFixNow(); hcLast = null;
  return hcPlay();
}
function hcSimGo() {                                  // Instant (Sim until Stage 2)
  if (!hcGate(hcSimGo)) return false;
  hkFix = hcFixNow();
  const card = hcSim();
  if (!card) return false;
  if (settings.last !== 'coach') { settings.last = 'coach'; save(); }   // a simmed Test is the job played last too (hcArm marks a played one; kept only so the save round-trips: the home reads it nowhere since 20 Dec 2026)
  hcResultShow();
  if (card.res) menuSound(card.res > 0 ? 'cheer' : 'groan');   // only the Test the user just simulated, including a tie-break
  return true;
}

/* ---------- the result ---------- */
/* Back from a played Test (exitMatch, by hcBack): its card when it was played through or, quit, finished without you; else the hub. */
function hcAfterMatch() {
  if (hcLast && (!hcLast.sim || hcLast.left) && hcJob()) { hcResultShow(); return; }
  if (hcJob()) hcHome(); else goHome();
}
/* How a game went, in a word (r: its card, hcLast's shape): a knockout level at the end goes through or out, on tries or the toss. */
const hcResultSay = r => (r.us > r.them ? T_('Won') : r.us < r.them ? T_('Lost') : !r.by ? T_('Drawn') : r.res > 0 ? T_('Through##qualified') : T_('Out##eliminated'));
/* The result on the screen; after a match worth talking about, the Full-Time Talk's pop-up over it (src/ui-coach-talk.js), and with no talk the interview's, when one is due
   (src/ui-coach-interview.js). */
function hcResultShow() { hkResultAt = performance.now(); renderHcResult(); careerShow('s-coach-result'); if (!hcTalkFull()) hcIvOpen(); }
function renderHcResult() {
  const r = hcLast, fx = r.sides ? { me:r.sides[0], opp:r.sides[1] } : hkFix || {}, won = r.us > r.them, settled = r.us === r.them && r.by;   // a knockout simmed level: through or out on tries or the toss
  clubDerbyMark('hr-derby', clubDerbyWas(r));
  hcTitle('hr-title', hcResultSay(r), (r.kind === 'club' ? r.league : T_(HC_WINDOWS[r.kind] || HC_WINDOWS.champ)) + ' · ' + r.label);   // a club's: its league
  $('hr-title').classList.toggle('gold', won);
  const side = (t, name) => `<span class="fx-team">${t ? jersey(t) : ''}<span data-fit="wrap">${esc(t ? sideName(t) : name)}</span></span>`;
  $('hr-score').innerHTML = `<div class="fixture hr-fix">${side(fx.me, '')}<span class="hr-mid"><span class="lbl" data-fit>${esc(r.label)}</span><span class="hr-sc">${r.us} – ${r.them}</span></span>${side(fx.opp, r.opp).replace('class="fx-team"', 'class="fx-team r"')}</div>`;
  const how = settled && hcJob() && hcJob().cup && typeof cupVerdict === 'function' ? cupVerdict(hcJob().cup, r.round).text : '';   // Through to the Semi-Finals on Tries, Out on the Toss
  const said = r.said ? `<p class="hr-line hr-said${r.said.good ? '' : ' bad'}"><span data-fit="wrap">${esc(r.said.text)}</span></p>` : '';   // what you told the press after an earlier game, come back with this one (src/coach-interview.js): in the place of a line of news
  const lines = [r.pom, ...(r.news || [])].filter(Boolean).slice(0, Math.max(0, 1 + HC_NEWS - (how ? 1 : 0) - (r.left ? 1 : 0) - (r.week ? 1 : 0) - (said ? 1 : 0))), day = r.day && hcJob() ? clubDaySay(hcJob(), r.day) : '';
  $('hr-day').innerHTML = day; $('hr-day').hidden = !day;   // a club's home day, beside Won or Lost: under the news it took the place of a knock, or a line the smallest phones have not got
  const pomMan = r.pomId && hcJob() ? hcMan(hcJob(), r.pomId) : null;   // your man: his sheet opens from the line
  $('hr-news').innerHTML = (r.left ? `<p class="hr-line hr-left">${T_('Finished without you')}</p>` : '') + (how ? `<p class="hr-line">${esc(how)}</p>` : '') + said + lines.map((l, i) => (i === 0 && r.pom && pomMan ? `<button class="hr-pom hr-player" data-player="${pomMan.id}">${esc(pressSay(l))}</button>` : `<p class="${i === 0 && r.pom ? 'hr-pom' : 'hr-line'}">${esc(pressSay(l))}</p>`)).join('')
    + (r.week ? `<p class="hr-line hr-week">${esc(T_('Club Game: {0}', r.week))}</p>` : '');   // both jobs: this Test week's club game, played by itself (Club 3)
  for (const b of $('hr-news').querySelectorAll ? $('hr-news').querySelectorAll('[data-player]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkResultAt)) hcManOpen(+b.dataset.player, { to:'result' }); });
  careerFit($('s-coach-result'));
}
$('hr-go').addEventListener('click', e => { if (careerTapEarly(e, hkResultAt)) return; hcLast = null; hcHome(); });

/* ---------- a window's end ---------- */
function renderHcEnd() {
  const hc = hcJob(), out = hcOutcome(hc), me = hkMe(hc);
  if (!out) return;
  $('hv-shirt').innerHTML = trophyMarks([out.kind === 'champ' && out.won && 'league', out.triple && 'triple', out.kind === 'world' && out.won && 'world']) + `<span class="cr-shirt big">${jersey(me)}</span>`;   // as hcAdvance keeps them
  hcTitle('hv-title', hcResultWord(hc, out), sideName(me) + ' · ' + T_('Year {0}', hc.year));
  $('hv-title').classList.toggle('gold', out.won || out.triple);
  $('hv-line').textContent = out.press.length ? pressSay(out.press[0]) : ''; $('hv-line').hidden = !out.press.length;
  const tiles = (out.place ? careerTile(T_('Place##table'), ordinal(out.place)) : '') + careerTile(T_('Won'), out.w) + careerTile(T_('Drawn'), out.d) + careerTile(T_('Lost'), out.l);
  $('hv-body').innerHTML = `<div class="cr-tiles" style="--n:${out.place ? 4 : 3}">${tiles}</div>${out.press[1] ? `<p class="hv-press">${esc(pressSay(out.press[1]))}</p>` : ''}`;
  const cal = hcCalendar(hc.year), at = cal.indexOf(hc.win), next = at >= 0 && at < cal.length - 1 ? T_(HC_WINDOWS[cal[at + 1]]) : T_('Close Season');
  $('hv-go').innerHTML = `${T_('Continue')}<span class="hsub">${esc(clubLinked() && clubJob.stage === 'tests' ? clubFix(clubJob) : next)}</span>`;   // both jobs: the club's games still to play come first
  storeMark($('hv-go'), 'coach');
  $('hv-table').textContent = hcTableName(hc);
}
function hcOn() {                                      // Continue at a window's end: past year 1's Championship, the Full Game's
  if (!storeHas('coach')) { storeOpen({ mode:'unlock', feature:'coach', then:hcOn, msg:STORE_MSG.coach, backTo:'Head Coach' }); return false; }
  if (!hcAdvance()) return false;
  if (cbRun) clubSkipGo('auto'); else hcHome(true);    // Automatic stopped on it with club games left: it carries on, from the game the button names
  return true;
}
$('hv-go').addEventListener('click', e => { if (!careerTapEarly(e, hkEndAt)) hcOn(); });   // held as it comes up: Skip Ahead's Continue tapped twice never skips the window's end
$('hv-back').addEventListener('click', e => { if (!careerTapEarly(e, hkEndAt)) manageOpen('nation'); });   // Back to Manage, as the hub's (the review of Club 2)
$('hv-table').addEventListener('click', e => { if (!careerTapEarly(e, hkEndAt)) hcTableOpen(); });

/* ---------- the close season ---------- */
/* A youngster's name with the Overall today beside it: the stars say how good he could be, never who is ready now (played through, 25 Dec 2026). */
const hyNow = m => `<span class="hy-now"><b data-fit>${esc(hcName(m))}</b><em aria-label="${T_('Overall {0}', hcOverall(m))}">${hcOverall(m)}</em></span>`;
function renderHcClose() {
  const hc = hcJob(), R = hc.report || { year:hc.year, retired:[], academy:[] }, me = hkMe(hc), club = hcIsClub(hc), kids = hkKids() || club;   // a club's: seasons and games, and its own academy (src/club.js), no Under-20s yet, as on Kids
  $('hy-shirt').innerHTML = `<span class="cr-shirt big">${jersey(me)}</span>`;
  hcTitle('hy-title', T_('Close Season'), sideName(me) + ' · ' + (club ? T_('Season {0}', R.year) : T_('Year {0}', R.year)));
  $('hy-help').setAttribute('data-help', club ? 'close' : 'nclose');   // what its ? says (src/page-help.js)
  const gone = R.retired.map((r, i) => `<li><button class="hy-player" data-ret="${i}"><b data-fit>${esc(r.s)}</b><span data-fit>${esc(hkShirtName(r.pos) + ' · ' + T_('Age {0}', r.age) + ' · ' + (club ? TN_(r.caps, '{0} game', '{0} games') : TN_(r.caps, '{0} cap', '{0} caps')))}</span></button></li>`).join('');
  // Stage 6a: who is thinking of retiring at the end of next season, under the Retired list (never on Kids, which has no warnings)
  const warned = kids ? [] : hc.pool.filter(m => m.rt).sort((a, b) => b.caps - a.caps || a.id - b.id).map(hcName);
  const thinking = warned.length ? `<p class="hy-rt" data-fit="wrap">${esc(T_('Thinking of Retiring: {0}', warned.join(', ')))}</p>` : '';
  const youth = kids ? [] : (hc.youth || []), up = new Set(R.up || []), can = !kids && up.size < HC.u20.promote;   // past the squad's room, Promote offers a swap
  let right;
  const young = (R.academy || []).map(id => hcMan(hc, id)).filter(Boolean).map(m => `<li><button class="hy-player" data-player="${m.id}">${hyNow(m)}<span data-fit>${esc(hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age))}${hkPot(m)}</span></button></li>`).join('');
  if (kids) {                                          // Kids as it was: the academy's new players
    right = young ? `<div class="hy-list"><p class="lbl">${T_('Academy')}</p><ul>${young}</ul></div>` : '';
  } else {                                             // the Under-20s: their season, their player of the year, and the rule; the list is under the buttons
    const U = R.u20, season = U ? `<p class="hy-u20" data-fit="wrap">${esc(T_('Won {0} of {1}##the Under-20s’ season', U.w, HC_U20_GAMES) + ' · ' + T_('Player of the Year: {0}', U.s))}</p>` : '';
    // the rule as it stands for this squad (the review of Stage 6a: with the pool full every Promote was off and the line still said up to 3;
    // since the swap, 22 Dec 2026, past the room each one promoted means releasing a player)
    const room = hkRoom(hc), say = room >= HC.u20.promote ? '' : room > 0 ? T_('Room for {0} More##in the squad', room) : T_('Squad Full ({0})', HC.max);   // what it means is behind the ? (src/page-help.js)
    const rule = youth.length && say ? `<p class="hy-none hy-rule" data-fit="wrap">${esc(say)}</p>` : '';
    right = season || rule ? `<div class="hy-list"><p class="lbl">${T_('Under-20s')}</p>${season}${rule}</div>` : '';
  }
  // one close season for both jobs (Club 3): the nation's, in a line each, beside the club's
  const N = club && clubLinked() && headCoach.stage === 'close' ? headCoach : null, NR = N && N.report;
  const nat = NR ? clubNatHtml(N) : '';                // src/ui-club-call.js
  // a list with nobody in it is not drawn ("make the UI cleaner", 27 Dec 2026), unless the page would have nothing on it
  const left = gone || thinking || !(right || club || nat) ? `<div class="hy-list"><p class="lbl">${T_('Retired')}</p>${gone ? `<ul>${gone}</ul>` : thinking ? '' : `<p class="hy-none">${T_('Nobody retired.')}</p>`}${thinking}</div>` : '';
  $('hy-body').innerHTML = `${left}${right}${club ? clubCloseHtml(hc) : ''}${nat}`;   // the money: a club's own part (Club 4, src/ui-club.js), kept out of the national job's words
  // the Under-20s a row each, youngest last, a Promote button beside each (Stage 6a)
  const rows = youth.slice().sort((a, b) => b.age - a.age || a.pos - b.pos || a.id - b.id).map(m => `<li class="hy-yrow"><button class="hy-player" data-player="${m.id}">${hyNow(m)}<span data-fit>${esc(hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age))}${hkPot(m)}${m.age >= HC.u20.out ? `<em class="hy-last">${T_('Last Chance')}</em>` : ''}</span></button><button class="btn hy-up" data-up="${m.id}" aria-pressed="${up.has(m.id)}"${!up.has(m.id) && !can ? ' disabled' : ''}>${up.has(m.id) ? T_('Promoted##the Promote button, pressed') : T_('Promote')}</button></li>`).join('');
  // who is to be released for those promoted (the swap), under the label; kept as the picks change (hkUpMark)
  const list = rows ? `<div class="hy-list hy-moves hy-u20s"><p class="lbl">${T_('Promote up to {0}', HC.u20.promote)}</p><p class="hy-none hy-rule hy-rel" id="hy-rel" data-fit="wrap" hidden></p><ul>${rows}</ul></div>` : '';
  // the academy, under the list (the review of Stage 6a: never told): an older save's close season, whose academy came at the close season
  // and is in the pool already, a row each as Kids has them; and while the pool would be short of HC.pool after the promotions, how many
  // Start Year's academy brings (hkUpMark keeps it as the picks change). Under the buttons, so Start Year stays in view at 568x320
  const fill = kids ? '' : hkFill(hc), acad = !kids && (young || HC.pool - hc.pool.length > 0)
    ? `<div class="hy-list hy-moves hy-acads"><p class="lbl">${T_('Academy')}</p><p class="hy-none hy-rule" id="hy-acad" data-fit="wrap"${fill ? '' : ' hidden'}>${esc(fill)}</p>${young ? `<ul>${young}</ul>` : ''}</div>` : '';
  // every man's year (Stage 3): his Overall now and its change with an arrow, the biggest riser first, and what his coaching gave; hidden
  // while no change is kept (a close season saved before Stage 3)
  const moved = hc.pool.filter(m => !(R.academy || []).includes(m.id) && Array.isArray(m.dl)).map(m => ({ m, d:hkYearChange(m), c:hkCoaching(m) }));
  const grew = moved.some(x => x.m.dl.some(Boolean));
  moved.sort((a, b) => b.d - a.d || hcOverall(b.m) - hcOverall(a.m) || a.m.id - b.m.id);
  const progress = grew ? `<div class="hy-list hy-moves"><p class="lbl">${T_('Progress##each player’s change over the year')}</p><ul>${moved.map(({ m, d, c }) => `<li><button class="hy-player" data-player="${m.id}"><b data-fit>${esc(hcName(m))}</b><span>${hcOverall(m)}${hkDelta(d) || `<span class="hk-dl">\u00b10</span>`}</span>${c ? `<small data-fit="wrap">${esc(c)}</small>` : ''}</button></li>`).join('')}</ul></div>` : '';
  // the rivals a year on (Stage 6b): who moved a point on the cards and a line of youth news, above Progress; none before Stage 6b's saves
  const world = (R.world || []).map(x => { const t = hcNationOf(x.id, hcCat(hc)); return t ? `<li class="hy-news"><span data-fit="wrap">${esc(T_(HC_WORLD_LINES[x.k], sideName(catSide(t, hcCat(hc))), x.v))}</span></li>` : ''; }).join('');
  const rivals = world ? `<div class="hy-list hy-rivals"><p class="lbl">${T_('Rivals##the other nations over the year')}</p><ul>${world}</ul></div>` : '';
  // the Under-20s and the Progress list under the buttons, so Start Year stays where it was, in view at every size with the ring on it (the
  // review of Stage 3, 21 Dec 2026: above them it pushed Start Year below the fold even at 844x390)
  $('hy-prog').innerHTML = list + acad + rivals + progress; $('hy-prog').hidden = !(list || acad || rivals || progress);
  if (club) clubCloseWire();                            // the club's money and contracts (Club 4, src/ui-club.js)
  for (const el of [$('hy-body'), $('hy-prog')]) for (const b of el.querySelectorAll ? el.querySelectorAll('.hy-player') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) hcManOpen(+b.dataset.player || 0, b.dataset.ret != null ? { to:'close', ret:+b.dataset.ret } : { to:'close' }); });
  for (const b of $('hy-prog').querySelectorAll ? $('hy-prog').querySelectorAll('.hy-up') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) hcPromoteTap(+b.dataset.up); });
  hkUpMark();
  const both = clubLinked();                          // both jobs: Start Season starts the club's season and the nation's year; the nation's Back is the club's close season (src/ui-club-call.js)
  hkResignOff(); $('hy-resign').hidden = club;          // a nation's close season alone
  $('hy-back').textContent = both && !club ? T_('Back') : T_('Back to Manage');
  if (nat) clubNatBind();
  $('hy-go').textContent = club || both ? T_('Start Season {0}', both ? clubJob.year : hc.year) : T_('Start Year {0}', hc.year + 1);   // a club's year is already the next (clubSeasonEnd)
  if (club || both) $('hy-go').innerHTML = esc($('hy-go').textContent) + clubGoHtml(club ? hc : clubJob);   // the club's own part: who leaves and the bids that end (src/ui-club.js), on the nation's screen too with both jobs, as it starts the club's season as well
  storeMark($('hy-go'), 'coach');
}
/* How many the close season can promote into this squad: HC.u20.promote, or fewer with the pool near HC.max (0 with it full). */
const hkRoom = hc => Math.max(0, Math.min(HC.u20.promote, HC.max - hc.pool.length));
/* The line for Start Year's academy: how many it adds, with the picks and the swaps so far, to bring the pool to HC.pool; '' with none to add. */
function hkFill(hc) {
  const R = hc.report || {}, n = HC.pool - hc.pool.length - (R.up || []).length + (R.rel || []).length;
  return n > 0 ? TN_(n, '{0} Joins at Start Year', '{0} Join at Start Year') : '';
}
/* Each Promote button as it stands: Promoted (pressed) for those picked, off for the rest once three are picked (with the pool full, Promote
   offers a swap); who is to be released for them; and the academy's line. In place, so the ring stays on the button pressed. */
function hkUpMark() {
  const hc = headCoach, up = new Set((hc && hc.report && hc.report.up) || []), can = !!hc && !!hc.report && up.size < HC.u20.promote;
  for (const b of $('hy-prog').querySelectorAll ? $('hy-prog').querySelectorAll('.hy-up') : []) {
    const on = up.has(+b.dataset.up);
    b.setAttribute('aria-pressed', String(on)); b.textContent = on ? T_('Promoted##the Promote button, pressed') : T_('Promote');
    b.disabled = !on && !can;
  }
  const a = hc && !hkKids() ? $('hy-acad') : null;
  if (a) { const t = hkFill(hc); a.textContent = t; a.hidden = !t; }
  const r = hc && !hkKids() ? $('hy-rel') : null;
  if (r) { const gone = ((hc.report && hc.report.rel) || []).map(p => hcMan(hc, p[1])).filter(Boolean).map(hcName), t = gone.length ? T_('Released at Start Year: {0}', gone.join(', ')) : ''; r.textContent = t; r.hidden = !t; }
}
/* Promote: picks him, or takes him back; with the squad full (24, the picks counted), Make Room comes up instead (the swap). */
function hcPromoteTap(id) {
  const hc = headCoach, R = hc && hc.report, up = (R && R.up) || [];
  if (hc && R && hc.stage === 'close' && !hkKids() && hcYouthMan(hc, id) && !up.includes(id) && up.length < HC.u20.promote && !hcYouthCan(hc)) return hcSwapOpen(id);
  if (!hcYouthPick(id)) return false;
  menuSound(((headCoach.report && headCoach.report.up) || []).includes(id) ? 'magnet' : 'message');
  hkUpMark();
  return true;
}

/* ---------- Make Room (the swap, the owner's decisions of 22 Dec 2026) ----------
   With the squad full, the youngster's Promote asks which senior to release: every senior a row (hcReleasable: the oldest first, then the
   weakest), his name, shirt, age and Overall, his special skills' stars (and an uncapped one's potential), and Thinking of Retiring where
   he is warned. A tap on a row releases him at Start Year and promotes the youngster; Cancel (a controller's B, Escape) leaves everything
   as it was. Each row held as the card comes up (careerTapEarly), so the tap that opened it never releases anyone. Tab stays in the card. */
let hkSwapFor = null, hkSwapAt = -Infinity, hkSwapBack = null;
function hcSwapOpen(id) {
  const hc = headCoach, kid = hc && hcYouthMan(hc, id);
  if (!kid || !$('m-hswap')) return false;
  hkSwapFor = id; hkSwapAt = performance.now(); hkSwapBack = $('hy-prog').querySelector ? $('hy-prog').querySelector(`.hy-up[data-up="${id}"]`) : null;
  $('hs-q').textContent = T_('Make Room for {0}', hcName(kid));
  $('hs-line').textContent = T_('The squad is full ({0}). Pick a player to release at Start Year.', HC.max);
  $('hs-list').innerHTML = hcReleasable(hc).map(m => {
    const stars = hcStarIds(m).length ? `<span class="hs-stars" role="img" aria-label="${esc(T_('Special Skill'))}">${hkStar.repeat(hcStarIds(m).length)}</span>` : '';
    return `<li><button class="hy-player hs-row" data-rel="${m.id}"><b data-fit>${esc(hcName(m))}</b><span data-fit="wrap">${esc(hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age) + ' · ' + T_('Overall {0}', hcOverall(m)))}${stars}${hkPot(m)}</span>${m.rt ? `<em class="hy-last">${T_('Thinking of Retiring')}</em>` : ''}</button></li>`;
  }).join('');
  for (const b of $('hs-list').querySelectorAll ? $('hs-list').querySelectorAll('[data-rel]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSwapAt)) hcSwapPick(+b.dataset.rel); });
  $('m-hswap').hidden = false; $('hs-list').scrollTop = 0;
  careerFit($('m-hswap'));
  const first = $('hs-list').querySelector ? $('hs-list').querySelector('[data-rel]') : null;
  if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(first); else if (first && first.focus) first.focus();
  menuSound('message');
  return true;
}
/* Back to the close season, on the Promote button that opened it. */
function hkSwapShut() {
  if (!$('m-hswap') || $('m-hswap').hidden) return false;
  $('m-hswap').hidden = true; setFocus(null);
  const b = hkSwapBack; hkSwapFor = null; hkSwapBack = null;
  if (b && !(b.closest && b.closest('[hidden]'))) { if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(b); else if (b.focus) b.focus(); }
  return true;
}
/* A senior picked: released at Start Year, the youngster promoted (hcYouthPick with him). */
function hcSwapPick(rel) {
  if (hkSwapFor == null || !hcYouthPick(hkSwapFor, rel)) return false;
  menuSound('magnet');
  hkSwapShut(); hkUpMark();
  return true;
}
/* Cancel: nobody promoted, nobody released. */
function hcSwapClose() { return hkSwapShut(); }
$('hs-cancel').addEventListener('click', e => { if (!careerTapEarly(e, hkSwapAt)) hcSwapClose(); });
/* While Make Room is open no key reaches the close season behind it: Escape is Cancel, and Tab goes round its rows and Cancel (as the Key). */
window.addEventListener('keydown', e => {
  if (!$('m-hswap') || $('m-hswap').hidden) return;
  if (e.stopPropagation) e.stopPropagation();
  if (e.key === 'Escape') hcSwapClose();
  else if (e.key === 'Tab') {
    const all = [...($('m-hswap').querySelectorAll ? $('m-hswap').querySelectorAll('button') : [])].filter(b => !b.disabled && !b.hidden);
    const at = all.indexOf(document.activeElement), to = all[at < 0 ? 0 : (at + (e.shiftKey ? -1 : 1) + all.length) % all.length];
    if (to && to.focus) to.focus();
  } else return;
  if (e.preventDefault) e.preventDefault();
}, true);
$('m-hswap').hidden = true;                                // closed until asked for (the test harness's stand-in elements start open)
function hcYearGo() {
  if (hcIsClub(hcJob())) return clubSeasonGo();         // a club's next season (src/ui-club.js)
  if (!storeHas('coach')) { storeOpen({ mode:'unlock', feature:'coach', then:hcYearGo, msg:STORE_MSG.coach, backTo:'Head Coach' }); return false; }
  if (!hcNewYear()) return false;
  hcHome(true);
  return true;
}
$('hy-go').addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) hcYearGo(); });   // held as it comes up: Skip Ahead's Continue tapped twice never starts the next year unseen
$('hy-back').addEventListener('click', e => { if (careerTapEarly(e, hkCloseAt)) return; if (clubLinked() && !hcClubMode) clubHubOpen(); else manageOpen(hcClubMode ? 'club' : 'nation'); });   // Back to Manage, a club's close season and a nation's, its job's card in focus (the review of Club 2: it went to the home)
$('hy-squad').addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) hcSquadOpen('view'); });
$('hy-resign').addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) hkResign('hy-resign'); });   // in its close season too, when its own page is not to be had

/* ---------- Skip Ahead ---------- */
/* The hub's Skip Ahead: two choices, each a button that goes at once (the owner, 25 Dec 2026: "it should only really be skip ahead either automatic
   and prompt for decisions and dilemmas and so on, or skip ahead next game"; until then a place to stop, 1 to 5 years and a list of stops to switch).
   Next Test, then its summary; or Test by Test, the window's Tests to its last screen, a result at a time (hcSkip's 'window', src/ui-coach-run.js; a
   club's plays on to whatever needs you first, src/ui-club.js). Every stop is on. */
let hkSkip = null, hkSkipAt = -Infinity, hkSkipped = null, hkSkipSquad = null;   // hkSkipSquad: opened from Squad's bar, and whether that was the club's squad (src/ui-squad.js)
const HK_SKIP_NAMES = 4;                               // the summary's names a row at most, the rest counted (+3); fewer where four do not fit (hcSkippedShow)
const HK_SKIP_ROWS = 6;                                // the summary's results: a year a row, six rows in 320 (five years and the one it started in; any earlier summed in the first)
function hcSkipOpen() {
  const hc = hcJob(); if (!hc || hc.live) { hcHome(); return; }
  const club = hcIsClub(hc);                           // a club's choices (src/ui-club.js)
  hkSkip = { to:club ? 'auto' : 'window' }; hkSkipSquad = null;
  hkSkipAt = performance.now();
  if (club) renderClubSkip(); else renderHcSkip();
  careerShow('s-coach-skip');
}
/* The two choices as cards: [{ id, to, name, say, chips }], what Next plays under its name, and what stops Automatic. free: whether it can still be
   played without the Full Game (storeMark). */
function hkSkipCards(list, free) {
  $('hf-opts').innerHTML = list.map(o => `<button class="btn cr-opt hf-opt" id="hf-${o.id}" data-to="${o.to}"><span class="nm" data-fit="wrap">${o.name}</span>${o.say ? `<span class="hf-say">${esc(o.say)}</span>` : ''}${o.chips.length ? `<span class="cr-chips">${o.chips.map(c => `<span class="cr-chip">${esc(c)}</span>`).join('')}</span>` : ''}</button>`).join('');
  for (const b of $('hf-opts').querySelectorAll ? $('hf-opts').querySelectorAll('.hf-opt') : []) { storeMark(b, 'coach', free); b.addEventListener('click', e => { if (!careerTapEarly(e, hkSkipAt)) hcSkipGo(b.dataset.to); }); }
  careerFit($('s-coach-skip'));
}
/* What Next plays, in a line: the other side, and where. */
const hkSkipNext = f => [T_('v {0}', sideName(f.teams[f.opp])), hkGround(f)].filter(Boolean).join(' · ');
function renderHcSkip() {
  const hc = hcJob(), f = hcAhead(hc);
  hcTitle('hf-title', T_('Skip Ahead'), hcWhose(hc));
  $('hf-help').setAttribute('data-help', 'nskip');
  hkSkipCards([{ id:'next', to:'test', name:T_('Next Test'), say:hc.stage === 'squad' || !f ? T_('Squad Picked for You') : hkSkipNext(f), chips:[] },
    { id:'auto', to:'window', name:T_('Test by Test##skip ahead'), say:'', chips:[T_(HC_WINDOWS[hc.win] || HC_WINDOWS.champ)] }]);
}
/* Skip Ahead: the skip run, its summary. Locked (past year 1's Championship without the Full Game): the Unlock card first, as Continue is. */
function hcSkipGo(to = hkSkip && hkSkip.to) {
  const hc = hcJob(); if (!hc || !to) return false;
  hkSkip = { to };
  if (hcIsClub(hc)) return clubSkipGo(to);             // a club's (src/ui-club.js)
  if (!storeCoachFree() && !storeHas('coach')) { storeOpen({ mode:'unlock', feature:'coach', then:() => hcSkipGo(to), msg:STORE_MSG.coach, backTo:'Head Coach' }); return false; }
  if (to === 'window') return hcRunGo(hcSkipRun(to, {}));   // Automatic: a result at a time (src/ui-coach-run.js)
  const out = hcSkip(to, {});                          // {}: every stop on
  if (!out) { hcHome(); return false; }
  hkSkipped = out; hkSkipAt = performance.now();
  hcSkippedShow();
  if (out.trophies.length) menuSound('applause', 1); else menuSound('message');
  return true;
}
$('hf-back').addEventListener('click', e => { if (careerTapEarly(e, hkSkipAt)) return; if (hkSkipSquad) { hcClubMode = hkSkipSquad.club; hcSquadOpen('view'); } else hcHubBack(); });   // where it was opened from: Squad, or the job's own page
/* The summary on the screen, a nation's or a club's, fitted so nothing scrolls (the review of Stage 6b, 23 Dec 2026: in French at 568x320
   more than half of the five-year summaries did): every name row at four names, else three, two or one, the rest counted; else the same
   again a few pixels closer (.hg-tight: every stop at once over a full cabinet). Where nothing fits (a phone upright), four and a scroll.
   Fitted again as the phone turns. */
function hcSkippedFit() {
  const s = $('s-coach-skipped'), render = hcIsClub(hcJob()) ? renderClubSkipped : renderHcSkipped;
  for (const beside of [false, true]) for (const tight of [false, true]) for (let n = HK_SKIP_NAMES; n > 0; n--) {   // beside: a club's, who left it in the other list
    s.classList.toggle('hg-tight', tight); render(n, beside);
    if (!(s.scrollHeight > s.clientHeight + 1)) return;
  }
  s.classList.remove('hg-tight'); render(HK_SKIP_NAMES);
}
function hcSkippedShow() { hcSkippedFit(); careerShow('s-coach-skipped'); hcSkippedFit(); }   // drawn before it shows, as every screen, then fitted: hidden, it has no height
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { if (hkSkipped && !$('s-coach-skipped').hidden) hcSkippedFit(); });
/* One row of the summary: its label and its names on one line, wrapping, n names at most and the rest counted. With nobody to name, none ("make the UI cleaner",
   27 Dec 2026), and hkSkipBox no box round none of them. */
const hkSkipLine = (lbl, list, n) => (list.length ? `<p class="hg-row"><span class="lbl">${lbl}</span> <span class="hg-names">${esc(list.slice(0, n).join(', ')) + (list.length > n ? ' +' + (list.length - n) : '')}</span></p>` : '');
const hkSkipBox = html => (html ? `<div class="hy-list">${html}</div>` : '');
/* The trophies' row: every kind won (three at most, so never counted), each one's years kept on one line. */
const hkSkipCups = (cups, lbl = T_('Trophies')) => hkSkipLine(lbl, cups, 9).replace(/[(（][^)）]*[)）]/g, y => `<span class="hg-yrs">${y}</span>`);
/* A trophy's years, in order: three or more running as a range (1, 3-5). */
const hkYears = ys => ys.reduce((a, y) => { const r = a[a.length - 1]; if (r && y === r[1] + 1) r[1] = y; else a.push([y, y]); return a; }, []).map(([a, b]) => (a === b ? a : b === a + 1 ? a + ', ' + b : a + '-' + b)).join(', ');
/* The summary: where it got to and why it stopped, the results by year with the trophies under them, the debuts, the retirements, the
   biggest risers. */
function renderHcSkipped(names = HK_SKIP_NAMES) {
  const hc = hcJob(), o = hkSkipped, me = hkMe(hc);
  hcTitle('hg-title', T_('Skip Ahead'), sideName(me) + ' · ' + (o.from.year === o.at.year ? T_('Year {0}', o.at.year) : T_('Year {0} to Year {1}', o.from.year, o.at.year)));
  const why = (o.stops && o.stops.length ? o.stops : o.stop ? [o.stop] : []).map(x => pressSay(x.line));   // every stop that came at once (hcSkip)
  $('hg-line').textContent = why.join(' · '); $('hg-line').hidden = !why.length; $('hg-go').textContent = T_('Continue'); $('hg-on').hidden = true; $('hg-body').hidden = false;
  const place = w => (w.place ? ordinal(w.place) : w.kind === 'summer' ? (w.won ? T_('Series Won') : T_('Series Lost')) : w.won ? T_('Winners') : w.finish ? T_(w.finish) : '');   // a World Cup's how far (Quarter-Finalists)
  const wdl = w => `${w.w}-${w.d}-${w.l}`, add = (a, w) => ({ w:a.w + w.w, d:a.d + w.d, l:a.l + w.l }), none = { w:0, d:0, l:0 };
  // the results a year a row (the review, 21 Dec 2026: a window a row ran past six, so a 5-year skip lost its first two years, and was too
  // wide in French at 568x320): the Championship's place, then how the Summer Tests or the World Cup ended (Series Won, Quarter-Finalists),
  // each named for a screen reader and amber where its target was missed, then the year's record. Past HK_SKIP_ROWS years the earlier ones
  // are summed in the first row (Year 1 to Year 2 · 16 Tests), so the summary always covers the whole skip.
  const years = [];
  for (const w of o.windows) { let y = years[years.length - 1]; if (!y || y.year !== w.year) years.push(y = { year:w.year, ws:[] }); y.ws.push(w); }
  const cell = w => (w ? `<td${w.met ? '' : ' class="miss"'} title="${esc(T_(HC_WINDOWS[w.kind]) + (w.met ? '' : ' · ' + T_('Target missed')))}">${esc(place(w))}</td>` : '<td></td>');
  const cut = years.length > HK_SKIP_ROWS ? years.slice(0, years.length - HK_SKIP_ROWS + 1) : [], shown = years.slice(cut.length);
  const sum = cut.flatMap(y => y.ws).reduce(add, none);
  const early = cut.length ? `<tr class="hg-early"><td colspan="3">${esc(T_('Year {0} to Year {1}', cut[0].year, cut[cut.length - 1].year) + ' · ' + TN_(sum.w + sum.d + sum.l, '{0} Test', '{0} Tests'))}</td><td>${wdl(sum)}</td></tr>` : '';
  const rows = early + shown.map(y => `<tr><td>${esc(T_('Year {0}', y.year))}</td>${cell(y.ws.find(w => w.kind === 'champ'))}${cell(y.ws.find(w => w.kind !== 'champ'))}<td>${wdl(y.ws.reduce(add, none))}</td></tr>`).join('');
  const one = o.one ? `<tr class="hg-one"><td colspan="3">${esc(hcResultSay(o.one) + ' · ' + T_('v {0}', sideName(o.one.opp)))}</td><td>${o.one.us} – ${o.one.them}</td></tr>` : '';   // "1 Test, 1-0-0" never said who or what (played through, 25 Dec 2026)
  const tests = one ? one : o.tests && !o.windows.length ? `<tr><td data-fit>${esc(TN_(o.tests, '{0} Test', '{0} Tests'))}</td><td></td><td></td><td>${wdl(o)}</td></tr>` : '';
  const line = (lbl, list) => hkSkipLine(lbl, list, names);
  const cups = HC_KINDS.map(k => o.trophies.filter(t => t.kind === k).map(t => t.year)).map((ys, i) => (ys.length ? TN_(ys.length, '{1} (Year {2})', '{1} (Years {2})', T_(['Championship', 'Triple Crown', 'World Cup'][i]), hkYears(ys)) : '')).filter(Boolean);   // Championship (Years 2, 5): never "Championship 5", which read as five of them; its years kept on one line
  $('hg-body').innerHTML = `<div class="hy-list"><p class="lbl">${T_('Results')}</p>${rows || tests ? `<table class="hg-res"><tbody>${rows ? rows + one : tests}</tbody></table>` : `<p class="hy-none">${T_('No Tests played.')}</p>`}${hkSkipCups(cups)}</div>
    ${hkSkipBox(line(T_('Debuts'), o.debuts) + line(T_('Retired'), o.retired.map(r => r.s)) + line(T_('Promoted##players moved up from the Under-20s'), o.promoted || []) + line(T_('Released##players let go to make room for the Under-20s'), o.released || []) + line(T_('Biggest Risers'), o.risers.map(r => r.s + '\u00a0+' + (r.to - r.from))))}`;
  careerFit($('s-coach-skipped'));
}
const hkSkipWindow = () => !!(hcClubMode && hkSkipped && hkSkipped.stop && hkSkipped.stop.id === 'window');   // stopped for a club's halfway window: Transfers, or on without them
$('hg-go').addEventListener('click', e => { if (careerTapEarly(e, hkSkipAt)) return; const all = hkSkipped, win = hkSkipWindow(); hkSkipped = null; if (win) clubMarketOpen(); else hxHome(all && all.to === 'auto' ? all : null, true); });
$('hg-on').addEventListener('click', e => { if (careerTapEarly(e, hkSkipAt) || !hkSkipWindow()) return; cbRun = hkSkipped; hkSkipped = null; clubSkipGo('auto'); });

/* ---------- the window's table ---------- */
function hcTableOpen() {
  const hc = hcJob(); if (hcIsClub(hc)) { clubLeaguesOpen(); return; }   // a club's: Leagues (src/ui-club-leagues.js)
  if (!hc || (!hc.season && !hc.tests && !hc.cup)) return;
  renderHcTable(); careerShow('s-coach-table');
}
function renderHcTable() {
  const hc = hcJob(), K = careerCups(), body = $('hkt-body');
  hcTitle('hkt-title', hcTableName(hc), hc.tests ? sideName(hkMe(hc)) + ' · ' + T_('Year {0}', hc.year) : hcWhose(hc));   // the title says Summer Tests: once
  const line = hc.cup ? careerCupLine({ cup:hc.cup }) : ''; $('hkt-line').textContent = line; $('hkt-line').hidden = !line;
  if (hc.season) {
    const c = hc.season, T = c.teams;
    body.innerHTML = `<div class="tbl"><table><thead><tr><th class="rk">#</th><th class="t">${T_('Team')}</th><th>${T_('P##played')}</th><th>${T_('W##won')}</th><th>${T_('D##drawn')}</th><th>${T_('L##lost')}</th><th>${T_('PD')}</th><th>${T_('BP')}</th><th>${T_('Pts')}</th></tr></thead><tbody>${careerTableRows({ season:c })}</tbody></table></div>
      <div class="results">${c.results.map((rd, k) => ({ rd, k })).reverse().map(({ rd, k }) => `<div class="rd"><p class="eyebrow">${T_('Round {0}', k + 1)}</p>${rd.map(r => `<div class="res${r.h === c.user || r.a === c.user ? ' me' : ''}"><span class="h">${esc(sideName(T[r.h]))}</span><span class="sc">${r.hs} – ${r.as}</span><span>${esc(sideName(T[r.a]))}</span></div>`).join('')}</div>`).join('')}</div>`;
  } else if (hc.tests) {
    const t = hc.tests, T = t.teams;
    body.innerHTML = `<div class="results hkt-tests">${t.fixtures.map(([h, a], i) => { const r = t.results[i];
      return `<div class="rd"><p class="eyebrow">${T_('Test {0} of {1}', i + 1, HC_SUMMER.tests)}</p><div class="res me"><span class="h">${esc(sideName(T[h]))}</span><span class="sc">${r ? r.hs + ' – ' + r.as : T_('V##fixture')}</span><span>${esc(sideName(T[a]))}</span></div></div>`; }).join('')}</div>`;
  } else if (hc.cup && K) {
    body.innerHTML = `<div class="cup-side"><div id="hkt-last">${K.cupLastHtml ? K.cupLastHtml(hc.cup) : ''}</div><div id="hkt-draw">${K.cupDrawHtml ? K.cupDrawHtml(hc.cup, 'hkt') : ''}</div></div>`;
    if (K.cupDrawBind) K.cupDrawBind(hc.cup, 'hkt', 'hkt-draw');
  }
  careerFit($('s-coach-table'));
}
$('hkt-back').addEventListener('click', () => hcHubBack());

/* the first controller press lands on the screen's main action */
Object.assign(DEFAULT_FOCUS, { 's-coach-new':() => $('hk-go'), 's-coach':() => $('hk-now'), 's-coach-squad':() => (hqBox ? $('hq-x') : $('hq-go').hidden ? $('hq-back') : $('hq-go')),
  's-coach-sheet':() => ($('hz-tray').hidden || hzView === 'formation' ? $('hz-kick') : (hkCmp && $('hz-go')) || (hkPick && hzCardOf(hkPick)) || $('hz-x')), 's-coach-result':() => $('hr-go'), 's-coach-end':() => $('hv-go'), 's-coach-close':() => $('hy-go'), 's-coach-player':() => ($('hn-name').hidden ? $('hn-back') : $('hn-go')), 'm-hkey':() => $('hk-keyclose'), 's-coach-table':() => $('hkt-back') });   // the sheet's ring starts on Kick Off, whatever the slider is on
Object.assign(DEFAULT_FOCUS, { 's-coach-skip':() => $('hf-auto') || $('hf-back'), 's-coach-skipped':() => $('hg-go') });   // Stage 2's screens
DEFAULT_FOCUS['m-hswap'] = () => ($('hs-list').querySelector ? $('hs-list').querySelector('[data-rel]') : null) || $('hs-cancel');   // the swap's Make Room: the first senior

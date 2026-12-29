/* =========================================================
   Fundraising, the last page of Finances (the owner, 25 Dec 2026; one list, 29 Dec 2026; the rules: src/club-events.js), on Staff & Ground's own screen
   (src/ui-club-works.js, its list and panel):
   - Next Home Game: an idea for it, a row each, the one picked saying so; one that rests says for how long. The panel says what it brings, what it does to morale and the
     crowd, and has the button that picks it, or drops it again.
   - Fundraising: a row for each event. The panel says what it raises and what it costs; Hold It takes two taps, as it is held at once and once a season, and what it raised is
     said there.
   ========================================================= */
const EV_NAMES = { cakes:K_('Cake Stall'), barbecue:K_('Barbecue'), reunion:K_('Old Players’ Day'), free:K_('Kids Go Free'), show:K_('Pre-Match Concert'), quiz:K_('Quiz Night'), run:K_('Sponsored Run'), auction:K_('Shirt Auction') };
let evPick = null, evArm = null, evArmAt = -Infinity, evSaid = '';   // the row picked, the event asked about, and what the last one raised
const evIsFund = id => CLUB_FUNDS.includes(id);
/* The page opened: the idea picked for the next home game, else the first that can be. */
function evOpen() { const j = clubJob; evArm = null; evSaid = ''; evPick = clubIdeaOn(j) || CLUB_IDEAS.find(id => !clubIdeaRest(j, id)) || CLUB_IDEAS[0]; }
/* Is there an idea to pick for the next home game: the dot on Fundraising and on Finances. */
const evToPick = job => !clubIdeaOn(job) && !clubEventsWhy(job) && clubNextHome(job) >= 0 && CLUB_IDEAS.some(id => !clubIdeaRest(job, id));
/* How many a full ground has no room for: on the result, on Capacity and, for a screen reader, on the Club page (the owner, 26 Dec 2026: a bigger ground had to be seen to do something). */
const clubTurnedSay = n => T_('{0} Turned Away##people a full ground has no room for', langNum(n));
/* A club's home day (clubRecordGame): who came, of how many the ground holds, and what the tickets, the sponsors and the idea picked for it brought. A coach could not tell what any of
   it was worth (played through, 25 Dec 2026). Here, not with the result's screen (src/ui-coach.js): a nation's job never speaks of money. */
const clubDaySay = (job, d) => (clubMoneyBand(job) !== 'full' ? '' : `<b>${esc(d.turned ? T_('Home Crowd {0}', langNum(d.crowd)) + ' · ' + clubTurnedSay(d.turned) : d.holds ? T_('Home Crowd {0} of {1}##of how many the ground holds', langNum(d.crowd), langNum(d.holds)) : T_('Home Crowd {0}', langNum(d.crowd)))}</b><span>` + [['gate', T_('Tickets')], ['ads', T_('Sponsors')], ['made', d.idea ? T_(EV_NAMES[d.idea]) : '']].filter(([k, l]) => l && d[k])
  .map(([k, l]) => `<i>${esc(l)} ${esc(clubMoneySigned(d[k]))}</i>`).join(' · ') + '</span>');   // nothing where money is not shown: a game left on the full game and opened on Kids
function evDraw(job) {
  const V = clubTickets(job), on = clubIdeaOn(job), home = clubNextHome(job) >= 0, head = say => `<li class="wk-lbl"><p class="lbl" data-hfit="11">${say}</p></li>`;
  const row = (id, say, cls = '') => `<li><button class="hy-player mk-row wk-row ev-row${say && !cls ? ' off' : ''}" data-id="${id}" aria-pressed="${evPick === id}"><span class="mk-top"><b class="mk-nm" data-hfit>${T_(EV_NAMES[id])}</b></span>${say ? `<span class="mk-cost"><span class="${cls}" data-fit>${say}</span></span>` : ''}</button></li>`;
  const idea = id => { const rest = clubIdeaRest(job, id); return on === id ? row(id, T_('Picked##an idea'), 'up') : row(id, rest && home ? TN_(rest, 'Again in {0} Home Game', 'Again in {0} Home Games') : ''); };
  const fund = id => { const w = clubFundWait(job, id); return row(id, w < 0 ? T_('Done This Season') : w ? TN_(w, 'In {0} Game', 'In {0} Games') : ''); };
  $('wk-list').innerHTML = head(home && V.opp ? esc(T_('Next Home Game: {0}', sideName(V.opp))) : T_('No Home Games Left')) + CLUB_IDEAS.map(idea).join('') + head(T_('Fundraising')) + CLUB_FUNDS.map(fund).join('');
  (evIsFund(evPick) ? evFundSide : evIdeaSide)(job, evPick, home);
  const b = $('wk-side').querySelector ? $('wk-side').querySelector('#ev-go') : null; if (b) b.addEventListener('click', e => { if (!careerTapEarly(e, wkAt) && !(evArm && careerTapEarly(e, evArmAt))) (evIsFund(evPick) ? evFundTap : evIdeaTap)(evPick); });
}
const evSide = (id, lines, btn) => { $('wk-side').innerHTML = `<div class="wk-line wk-head"><b data-fit="wrap">${T_(EV_NAMES[id])}</b></div>${lines.map(([l, v, cls]) => `<div class="wk-line"><span data-fit="wrap">${l}</span><b class="${cls || ''}" data-fit="wrap">${v}</b></div>`).join('')}${evSaid ? `<p class="mk-said">${esc(evSaid)}</p>` : ''}<div class="mk-btns">${btn}</div>`; };
function evIdeaSide(job, id, home) {
  const x = CLUBE.ideas[id], rest = clubIdeaRest(job, id), v = clubEventMoney(job, Math.abs(x.gain)), on = clubIdeaOn(job) === id;
  const grows = by => Math.round(clubTixCrowd(job, by*x.crowd)) > Math.round(clubTixCrowd(job, by));   // not where the ground is full already
  const lines = [x.gain > 0 ? [T_('Earns##a match-day idea'), '+' + clubCoin(v), 'up'] : [T_('Costs##a match-day idea'), '\u2212' + clubCoin(v), 'down'], ...(x.crowd && grows(clubByNow(job)*clubDerbyCrowd(job)) ? [[T_('Crowd'), T_('Up##morale'), 'up']] : []), ...(x.mood ? [[T_('Morale'), x.mood > 0 ? T_('Up##morale') : T_('Down##morale'), x.mood > 0 ? 'up' : 'down']] : [])];
  evSide(id, lines, !home || rest ? phOff(T_('Pick This'), !home ? T_('No Home Games Left') : TN_(rest, 'Again in {0} Home Game', 'Again in {0} Home Games')) : `<button class="btn${on ? '' : ' primary'}" id="ev-go"><span class="mk-go" data-hfit>${on ? T_('Drop It##a match-day idea') : T_('Pick This')}</span></button>`);
}
function evFundSide(job, id) {
  const x = CLUBE.funds[id], wait = clubFundWait(job, id), [a, b] = clubFundRange(job, id), arm = evArm === id && !wait;
  const lines = wait < 0 ? [] : [[a === b ? T_('Raises##a fundraising event') : T_('Raises up to##a fundraising event'), clubCoin(b), 'up'], ...(x.tired ? [[T_('Tired Players'), String(x.tired), 'down']] : a < 0 ? [[T_('Risk##a fundraising event'), T_('Can Lose a Little'), 'down']] : [])];
  evSide(id, lines, wait ? phOff(T_('Hold It##a fundraising event'), wait < 0 ? T_('Done This Season') : TN_(wait, 'In {0} Game', 'In {0} Games')) : `<button class="btn primary${arm ? ' armed' : ''}" id="ev-go"><span class="mk-go" data-hfit>${arm ? T_('Tap Again to Hold It') : T_('Hold It##a fundraising event')}</span></button>`);
}
function evPickTap(id) { evPick = id; evArm = null; evSaid = ''; renderClubWorks(); }   // only ever shows it
function evIdeaTap(id) {
  if (!clubIdeaPick(id)) return false;
  const on = clubIdeaOn(clubJob); evPick = id; menuSound('magnet'); wkAt = performance.now(); $('wk-live').textContent = T_(EV_NAMES[id]) + (on === id ? ': ' + T_('Next Home Game') : ': ' + T_('Dropped##an idea')); renderClubWorks();
  return true;
}
function evFundTap(id) {
  if (clubFundWait(clubJob, id)) return false;
  evPick = id; if (evArm !== id) { evArm = id; evArmAt = performance.now(); confirmArm(); renderClubWorks(); return false; }
  if (confirmSoon()) return false;
  evArm = null; const r = clubFundGo(id); if (!r) { renderClubWorks(); return false; }
  menuSound('magnet'); wkAt = performance.now();
  evSaid = (r.got < 0 ? T_('{0} lost {1}.', T_(EV_NAMES[id]), clubMoney(-r.got)) : T_('{0} raised {1}.', T_(EV_NAMES[id]), clubMoney(r.got))) + (r.tired.length ? ' ' + T_('Tired: {0}.', r.tired.join(', ')) : '');
  $('wk-live').textContent = evSaid; renderClubWorks();
  return true;
}

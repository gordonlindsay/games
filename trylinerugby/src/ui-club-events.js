/* =========================================================
   Match Day's two other views (the owner, 25 Dec 2026; the rules: src/club-events.js), beside Tickets on the Match Day screen, which is Staff & Ground's
   own (src/ui-club-works.js, its .wk-tix cards):
   - Ideas: a card for each, with what it brings, what it does to morale and the crowd, and how long it still rests. One tap picks it for the next home
     game, the same tap again drops it.
   - Fundraising: a card for each event, what it raises and what it costs. Two taps, as it is held at once and once a season; what it raised is said over the cards.
   ========================================================= */
const EV_NAMES = { cakes:K_('Cake Stall'), barbecue:K_('Barbecue'), reunion:K_('Old Players’ Day'), free:K_('Kids Go Free'), show:K_('Pre-Match Concert'), quiz:K_('Quiz Night'), run:K_('Sponsored Run'), auction:K_('Shirt Auction') };
let evArm = null, evArmAt = -Infinity, evSaid = '';     // the event asked about, and what the last one raised
const evLine = (cls, html) => `<span class="ev-l ${cls}" data-fit="wrap">${html}</span>`;
/* The price of a ticket, in words: Tickets: Normal. On the Club page while there is no idea to pick (the owner, 26 Dec 2026: "I found the existing ticket prices detail but could be more
   obvious"), as Money's button and Staff & Ground's tab have it a tap further in. */
const evPrice = job => T_('{0}: {1}##a label and what it holds', T_('Tickets'), T_(WK_PRICES[clubTix(job)]));
/* Match Day's figure on the Club page (clubTilesHtml): the idea picked for the next home game, or that one can be, or the price of a ticket. */
const evToPick = job => !clubIdeaOn(job) && !clubEventsWhy(job) && clubNextHome(job) >= 0 && CLUB_IDEAS.some(id => !clubIdeaRest(job, id));
const evStand = job => (evToPick(job) ? T_('Pick an Idea') : clubIdeaOn(job) ? T_(EV_NAMES[clubIdeaOn(job)]) : evPrice(job));
/* How many a full ground has no room for: on the result, on Capacity and, for a screen reader, on the Club page (the owner, 26 Dec 2026: a bigger ground had to be seen to do something). */
const clubTurnedSay = n => T_('{0} Turned Away##people a full ground has no room for', langNum(n));
/* A club's home day (clubRecordGame): who came, of how many the ground holds, and what the tickets, the sponsors and the idea picked for it brought. A coach could not tell what any of
   it was worth (played through, 25 Dec 2026). Here, not with the result's screen (src/ui-coach.js): a nation's job never speaks of money. */
const clubDaySay = (job, d) => (clubMoneyBand(job) !== 'full' ? '' : `<b>${esc(d.turned ? T_('Home Crowd {0}', langNum(d.crowd)) + ' · ' + clubTurnedSay(d.turned) : d.holds ? T_('Home Crowd {0} of {1}##of how many the ground holds', langNum(d.crowd), langNum(d.holds)) : T_('Home Crowd {0}', langNum(d.crowd)))}</b><span>` + [['gate', T_('Tickets')], ['ads', T_('Sponsors')], ['made', d.idea ? T_(EV_NAMES[d.idea]) : '']].filter(([k, l]) => l && d[k])
  .map(([k, l]) => `<i>${esc(l)} ${esc(clubMoneySigned(d[k]))}</i>`).join(' · ') + '</span>');   // nothing where money is not shown: a game left on the full game and opened on Kids
function evIdeas(job) {
  const V = clubTickets(job), on = clubIdeaOn(job), home = clubNextHome(job) >= 0;
  $('wk-tix').classList.add('ev-ideas');
  $('wk-tix').innerHTML = `<p class="lbl wk-for" data-fit>${home && V.opp ? esc(T_('Next Home Game: {0}', sideName(V.opp))) : T_('No Home Games Left')}</p>` + CLUB_IDEAS.map(id => {
    const x = CLUBE.ideas[id], rest = clubIdeaRest(job, id), no = !home || rest > 0, v = clubEventMoney(job, Math.abs(x.gain));
    const money = x.gain > 0 ? evLine('up', clubCoinIn(q => T_('Earns {0}##a dilemma', q), v)) : evLine('down', clubCoinIn(q => T_('Costs {0}##a dilemma', q), v));
    const grows = by => Math.round(clubTixCrowd(job, by*x.crowd)) > Math.round(clubTixCrowd(job, by));   // not where the ground is full already
    const more = (x.crowd && grows(clubByNow(job)*clubDerbyCrowd(job)) ? evLine('up', T_('Bigger Crowd')) : '') + (x.mood ? evLine(x.mood > 0 ? 'up' : 'down', x.mood > 0 ? T_('Morale Up') : T_('Morale Down')) : '');
    return `<button class="wk-price ev-card${no ? ' off' : ''}" data-idea="${id}" aria-pressed="${on === id}"${no ? ' aria-disabled="true"' : ''}><b class="wk-pn" data-hfit>${T_(EV_NAMES[id])}</b>${rest && home ? evLine('', TN_(rest, 'Again in {0} Home Game', 'Again in {0} Home Games')) : money + more}</button>`;
  }).join('');
}
function evFunds(job) {
  $('wk-tix').classList.remove('ev-ideas');
  $('wk-tix').innerHTML = (evSaid ? `<p class="lbl wk-for" data-fit>${esc(evSaid)}</p>` : '') + CLUB_FUNDS.map(id => {
    const x = CLUBE.funds[id], wait = clubFundWait(job, id), [a, b] = clubFundRange(job, id), arm = evArm === id && !wait;
    const brings = a === b ? clubCoinIn(q => T_('Raises {0}', q), a) : clubCoinIn(q => T_('Raises up to {0}', q), b);
    const cost = x.tired ? evLine('down', TN_(x.tired, '{0} Player Tired', '{0} Players Tired')) : a < 0 ? evLine('down', T_('Can Lose a Little')) : '';
    return `<button class="wk-price ev-card${wait ? ' off' : ''}${arm ? ' armed' : ''}" data-fund="${id}" aria-pressed="${arm}"${wait ? ' aria-disabled="true"' : ''}><b class="wk-pn" data-hfit>${T_(EV_NAMES[id])}</b>${wait < 0 ? evLine('', T_('Done This Season')) : evLine('up', brings) + cost + (arm ? evLine('ask', T_('Tap Again to Hold It')) : wait ? evLine('', TN_(wait, 'In {0} Game', 'In {0} Games')) : '')}</button>`;
  }).join('');
}
function evIdeaTap(id) {
  if (!clubIdeaPick(id)) return false;
  const on = clubIdeaOn(clubJob); menuSound('magnet'); $('wk-live').textContent = T_(EV_NAMES[id]) + (on === id ? ': ' + T_('Next Home Game') : ': ' + T_('Dropped##an idea')); renderClubWorks();
  return true;
}
function evFundTap(id) {
  if (clubFundWait(clubJob, id)) return false;
  if (evArm !== id) { evArm = id; evArmAt = performance.now(); confirmArm(); renderClubWorks(); return false; }
  if (confirmSoon()) return false;
  evArm = null; const r = clubFundGo(id); if (!r) { renderClubWorks(); return false; }
  menuSound('magnet'); wkAt = performance.now();
  evSaid = (r.got < 0 ? T_('{0} lost {1}.', T_(EV_NAMES[id]), clubMoney(-r.got)) : T_('{0} raised {1}.', T_(EV_NAMES[id]), clubMoney(r.got))) + (r.tired.length ? ' ' + T_('Tired: {0}.', r.tired.join(', ')) : '');
  $('wk-live').textContent = evSaid; renderClubWorks();
  return true;
}

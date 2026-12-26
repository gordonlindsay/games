/* =========================================================
   The transfer market's screen (Club 5; the rules: src/club-market.js). One screen, s-club-market:
   - Across the top the money, the wages against the limit and the signings left in this window; Contracts and Back beside them.
   - Three views: Free Agents, Other Clubs (with All, Front, Halves or Backs) and Bids (for your own players). A row a player: shirt, name,
     position, age, potential where the game shows it (hzPotOf), the fee and the wage, the Overall; one who cannot be signed says why on it.
   - A tap on a row shows the player beside your best at that shirt (the team sheet's numbers, hzStats) and Sign: a first tap says what is left
     after it, a second signs. A bid shows what you get and who is left at that shirt: Accept (two taps the same way) or Decline.
   - Each listed player has an initial (clubMarketIni): the same surname a window later is someone else.
   - With nothing picked, a line on what the market is for: the first-time help.
   Opened by Transfers on the hub's card, on the club's close season and on Contracts, and by Automatic's summary where it stopped for the halfway
   window; with no window open (clubWindow) it says after which round the next one opens. Nothing on Minis or Kids, and never for the national job.
   Back is the close season, or the hub.
   ========================================================= */
let mkAt = -Infinity, mkArmAt = -Infinity, mkView = 'free', mkGroup = null, mkPick = null, mkArmed = false, mkSaid = '';   // mkPick: a listing's id, or in Bids your player's; mkSaid: what has just been done
const MK_VIEWS = { free:K_('Free Agents'), clubs:K_('Other Clubs'), bids:K_('Bids##for your players') };
const MK_GROUPS = [[null, K_('All##the players')], ['front', K_('Front##the front row, a filter')], ['halves', K_('Halves##the scrum-half and fly-half')], ['backs', K_('Backs##the centre and wing, a filter')]];

function clubMarketOpen() {
  if (!clubJob || !clubHasMoney(clubJob)) { clubHubOpen(); return false; }
  if (clubMidTold(clubJob)) save();                    // the halfway window seen: Automatic need not stop for it now (src/club.js)
  mkView = 'free'; mkGroup = null; mkPick = null; mkArmed = false; mkSaid = ''; mkAt = performance.now();
  $('mk-list').innerHTML = '';                         // opened afresh: the list from its top
  renderClubMarket(); careerShow('s-club-market'); mkFit();
  return true;
}
/* Is the halfway window still to open this season: the round it opens after, or 0. */
const mkOpens = job => (job.stage === 'tests' && clubGames(job) < clubMidAt(job)[0] ? clubMidRounds(job).opens : 0);
/* When the transfers are open, in a word or two for the tile (clubDeskHtml, src/ui-club.js). */
function mkWhen(job) {
  const why = clubMarketWhy(job), on = !why || why === 'red';
  return on ? (job.stage === 'close' ? T_('Open##the market') : T_('Until Round {0}', clubMidRounds(job).shuts)) : why !== 'stage' ? T_('Shut##the market') : mkOpens(job) ? T_('From Round {0}', clubMidRounds(job).from) : T_('Opens in Summer');
}
/* Why no transfers can be made, in a line; '' when they can. */
function mkShutSay(why) {
  const r = why === 'stage' ? mkOpens(clubJob) : 0;
  return why === 'stage' ? (r ? T_('The transfer window opens after Round {0}.', r) : T_('The transfer window opens at the season’s end.')) : why === 'new' ? T_('The transfer window opens halfway through your first season here.')
    : why === 'red' ? T_('In the Red: Free Agents Only') : '';
}
/* Why a player cannot be signed, or a bid accepted, on its row (clubSignWhy, clubBidWhy). */
function mkWhySay(why, bid) {
  return !why ? '' : bid ? T_('Squad of {0} at Least', CLUBM.min) : why === 'most' ? T_('{0} Signed This Window', clubSignings(clubJob)) : why === 'squad' ? T_('Squad Full ({0})', HC.max)
    : why === 'limit' ? T_('Over the Wage Limit') : why === 'own' ? T_('Renew Your Own First') : why === 'money' ? T_('Not Enough Money') : T_('Club in the Red');
}
const mkFresh = m => ({ ...m, form:0, fit:0, knock:false });   // a rating as the player's own, not today's
/* Yours at a shirt as they stand, in the close season as next season would start, the best first (but: one not counted). */
const mkMen = (job, pos, but) => job.pool.filter(m => m.pos === pos && m.id !== but && ((m.c | 0) > 0 || m.rn > 0)).map(mkFresh).sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id);
const mkName = x => (x.ini ? x.ini + '.\u00a0' : '') + hcName(x.m);   // a listed player's initial and surname; one of yours, for a bid, as you know them
const mkClub = (job, id) => sideName(clubTeam(job, id));

function renderClubMarket() {
  const job = clubJob, V = clubMarket(job, mkGroup), shut = V.why === 'stage' || V.why === 'new', list = mkView === 'bids' ? V.bids : (a => [...a.filter(x => !x.why), ...a.filter(x => x.why)])(mkView === 'free' ? V.free : V.rivals);   // those who can be signed first: a small phone shows three, and all three could be over the wage limit
  const sum = (lbl, v, cls = '') => `<li class="${cls}"><span class="lbl" data-fit>${lbl}</span><b data-fit>${v}</b></li>`;   // v: HTML, a coin's amount or a plain number
  $('mk-eyebrow').textContent = sideName(clubSide(job));   // no season's number: the close season is between two (clubWhen, src/ui-club.js)
  $('mk-sums').innerHTML = sum(T_('Money'), clubCoin(V.money), V.money < 0 ? 'red' : '') + sum(V.cap != null ? T_('Wages / Limit') : T_('Wages'), clubCoin(V.bill) + (V.cap != null ? ' / ' + esc(clubMoneyNum(V.cap)) : '')) + (shut ? '' : sum(T_('Signings Left'), String(V.left)) + (V.window === 'mid' ? sum(T_('Window##when players can be signed'), esc(mkWhen(job)), 'mk-till') : ''));   // when it shuts, halfway through a season: in the summer it is the season's start
  const red = V.why === 'red', say = red && !V.free.some(x => !x.why) ? T_('In the Red: No Signings') : mkShutSay(V.why); for (const [id, on] of [['mk-shut', !red], ['mk-red', red]]) { $(id).textContent = on ? say : ''; $(id).hidden = !on || !say; }   // shut: all there is on the page; in the red: over the list alone, so the player beside it keeps the height
  $('mk-bar').hidden = $('mk-main').hidden = shut;
  if (shut) return;
  if (mkPick != null && !list.some(x => x.id === mkPick)) { mkPick = null; mkArmed = false; }
  const n = { free:V.free.length, clubs:clubMarketRivals(job).length, bids:V.bids.length };
  const keep = mkPlace();                              // the list is drawn again: the scroll, the keyboard's place and the controller's ring stay
  $('mk-bar').innerHTML = `<div class="seg mk-tabs" role="group" aria-label="${T_('Transfers')}">${Object.entries(MK_VIEWS).map(([k, l]) => `<button data-view="${k}" aria-pressed="${mkView === k}"><span data-hfit>${T_(l)}</span>${k === 'bids' && n.bids ? `<b class="mk-n">${n.bids}</b>` : ''}</button>`).join('')}</div>`
    + (mkView === 'clubs' ? `<div class="seg mk-groups" role="group" aria-label="${T_('Other Clubs')}">${MK_GROUPS.map(([k, l]) => `<button data-group="${k || ''}" aria-pressed="${mkGroup === k}"><span data-hfit>${T_(l)}</span></button>`).join('')}</div>` : '');
  const row = x => {
    const m = x.m, stars = hzPotOf(m), why = mkWhySay(x.why, mkView === 'bids');
    const cost = mkView === 'bids' ? `<span data-fit>${esc(mkClub(job, x.club))}</span><span data-fit>${clubCoinIn(q => T_('Bid {0}##an amount', q), x.amount)}</span>`
      : `${x.fee ? `<span data-fit>${clubCoinIn(q => T_('Fee {0}##a transfer', q), x.fee)}</span>` : ''}<span data-fit>${clubCoinIn(q => T_('Wage {0}##a season', q), x.wage)}</span>`;
    return `<li><button class="hy-player mk-row${why ? ' no' : ''}" data-id="${x.id}" aria-pressed="${mkPick === x.id}"><i class="mk-num" aria-hidden="true">${m.pos}</i><span class="mk-top"><b class="mk-nm" data-hfit>${esc(mkName(x))}</b>${stars ? hkPotStars(m) : ''}</span><span class="mk-at" data-hfit>${esc(hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age))}</span><span class="mk-cost">${cost}</span><em class="mk-ovr" aria-label="${T_('Overall {0}', hcOverall(m))}">${hcOverall(m)}</em>${why ? `<small class="mk-why">${esc(why)}</small>` : ''}</button></li>`;
  };
  $('mk-list').innerHTML = list.length ? list.map(row).join('') : `<li><p class="hy-none">${mkView === 'bids' ? (V.why === 'red' ? T_('In the Red: No Bids') : T_('No bids to answer.')) : T_('Nobody left here.')}</p></li>`;
  const tap = (el, sel, f) => { for (const b of $(el).querySelectorAll ? $(el).querySelectorAll(sel) : []) b.addEventListener('click', e => { if (!careerTapEarly(e, mkAt)) f(b); }); };
  tap('mk-bar', '[data-view]', b => mkTab(b.dataset.view)); tap('mk-bar', '[data-group]', b => mkTab('clubs', b.dataset.group || null));
  tap('mk-list', '.mk-row', b => mkPickTap(mkView === 'bids' ? +b.dataset.id : b.dataset.id));
  mkSide(V, list); mkFit(); mkPut(keep);
}
/* The player picked beside yours, with Sign, or Accept and Decline (why not, where it is refused, in the button's place); with nobody picked, what was just done. How it all works is behind the ? (src/page-help.js). */
function mkSide(V, list) {
  const job = clubJob, x = list.find(q => q.id === mkPick), side = $('mk-side');
  if (!x) {
    side.innerHTML = `<div class="mk-help">${mkSaid ? `<p class="mk-said">${esc(mkSaid)}</p>` : ''}${list.length ? `<p class="ph-tap">${T_('Tap a Player')}</p>` : ''}</div>`;
    return;
  }
  const bid = mkView === 'bids', A = mkFresh(x.m), men = mkMen(job, A.pos, A.id), B = men[0] || null, after = clubCoinIn(q => T_('Money After: {0}', q), job.funds + (bid ? x.amount : -x.fee));
  // both, line by line and always all of it (the owner, 26 Dec 2026: "Need to see age and other attributes of the next best squad member when selecting potential replacement transfer"): the age and the
  // potential had come up only where two of their skills were alike, and a wage and a contract never for one of yours
  const term = (y, now) => esc(y === 1 && now ? T_('Ending##contracts') : cdYears(y)), now = job.stage !== 'close', mine = m => term(m.c > 0 ? m.c : m.rn, now);
  const own = [[T_('Wage'), clubCoin(bid ? A.w : x.wage), B ? clubCoin(B.c > 0 ? B.w : B.ask) : ''], [T_('Contract'), bid ? mine(A) : term(x.years, V.window === 'mid'), B ? mine(B) : '']];   // one of yours whose contract has run out: what a new one asks, as Contracts has it
  const from = bid ? '' : x.club ? mkClub(job, x.club) : T_('Free Agent');   // over their name; over yours, which of yours it is
  const names = `<div class="mk-vs"><span class="lbl mk-from" data-hfit="11">${esc(from)}</span><span class="lbl" data-hfit>${B ? (bid ? (men.length > 1 ? T_('Next Best##at the same shirt') : T_('Only One Left##at the same shirt')) : T_('Your Best##at the same shirt')) : ''}</span><b data-hfit>${esc(mkName(x))}</b>${B ? `<b data-hfit>${esc(hcName(B))}</b>` : ''}</div>`;
  const left = men.length ? '' : bid ? T_('Nobody left at No. {0}.', A.pos) : T_('You have nobody at No. {0}.', A.pos);   // with somebody there, the best of them is beside him above
  const ends = bid ? clubPairLostLine(job, x.m) : '';   // a partnership it would end, in the place of who is left there (the best of them is named beside him above; nobody is still said): both, and Accept is off the panel
  const go = bid ? (mkArmed ? T_('Tap Again to Accept') : T_('Accept##a bid')) : mkArmed ? T_('Tap Again to Sign') : T_('Sign##a player');
  const risk = !bid && !x.why && clubRedAhead(job, x);   // the warning (the owner, 23 Dec 2026): on Sign, and again before the second tap. There it has a line, so of the two sums the one a signing moves most is kept: the money for a fee, the wages for a free agent
  const wages = bid ? '' : clubCoinIn(q => T_('Wages After: {0}', q), V.bill + clubWageNow(job, x));
  const under = (mkArmed ? (bid ? [after] : risk ? [x.fee ? after : wages] : [after, wages]) : bid ? [clubCoin(x.amount)] : x.drop ? [esc(T_('Wants More to Drop a Level'))] : []).map(q => `<span>${q}</span>`).join(' ') + (risk ? `<b class="mk-risk">${esc(T_('Season Likely to End in the Red'))}</b>` : '');
  side.innerHTML = `${names}${hzStats(A, B, A.pos, own)}${ends ? `<p class="mk-left mk-pair" data-fit="wrap">${esc(men.length ? ends : left + ' ' + ends)}</p>` : left ? `<p class="mk-left" data-fit="wrap">${esc(left)}</p>` : ''}
    <div class="mk-btns">${x.why ? phOff(bid ? T_('Accept##a bid') : T_('Sign##a player'), esc(mkWhySay(x.why, bid))) : `<button class="btn primary${mkArmed ? ' armed' : ''}" id="mk-go"><span class="mk-go" data-hfit>${go}</span>${under ? `<span class="hsub">${under}</span>` : ''}</button>`}${bid && !mkArmed ? `<button class="btn" id="mk-no">${T_('Decline##a bid')}</button>` : ''}</div>`;   // armed, Accept has the width: its words are long in French
  if (!x.why) $('mk-go').addEventListener('click', e => { if (!careerTapEarly(e, mkAt) && !(mkArmed && careerTapEarly(e, mkArmAt))) mkGo(); });
  if (bid && !mkArmed) $('mk-no').addEventListener('click', e => { if (!careerTapEarly(e, mkAt)) mkNo(); });
}
function mkFit() { if ($('s-club-market').hidden) return; careerFit($('s-club-market')); hzFitAll($('s-club-market')); }
/* Where the keyboard and the ring are, by what they are on, and how far down the list is; put back once drawn again (the next row for one that
   has gone). Shared with Contracts (src/ui-club-deals.js): scr the screen, list its list, keys what can be on. */
function listPlace(scr, list, keys) {
  const s = $(scr); if (!s.querySelector) return null;
  const by = el => (el.id ? '#' + el.id : ['id', 'view', 'group', 'years', 'add'].filter(k => el.dataset[k] != null).map(k => `${k === 'id' ? '.mk-row' : ''}[data-${k}="${el.dataset[k]}"]`)[0] || null);
  const at = el => (!el || !el.closest || !s.contains(el) || !el.matches(keys) || !by(el) ? null : { sel:by(el), i:el.classList.contains('mk-row') ? [...s.querySelectorAll('.mk-row')].indexOf(el) : 0 });
  return { y:$(list).scrollTop, key:at(document.activeElement), ring:at(typeof focusEl !== 'undefined' ? focusEl : null) };
}
function listPut(scr, list, p) {
  if (!p) return;
  const s = $(scr), rows = [...s.querySelectorAll('.mk-row')], find = q => q && (s.querySelector(q.sel) || rows[Math.min(q.i, rows.length - 1)] || s.querySelector('[data-view][aria-pressed="true"]'));
  $(list).scrollTop = p.y;
  const k = find(p.key), r = find(p.ring);
  if (k && k !== document.activeElement) k.focus({ preventScroll:true }); if (r) setFocus(r);
  const on = s.querySelector('.mk-row[aria-pressed="true"]'); if (on && on.scrollIntoView) on.scrollIntoView({ block:'nearest' });
}
const MK_KEYS = '.mk-row, #mk-go, #mk-no, [data-view], [data-group]';
const mkPlace = () => listPlace('s-club-market', 'mk-list', MK_KEYS), mkPut = p => listPut('s-club-market', 'mk-list', p);

/* A controller across the screen. Down from the views, or the shirts' filter, is the list's first player in view, and Up from the first player the
   view that is on: from those to the right no row is within the ring's reach (the review of Club 5: Down from Bids did nothing). Right from a row is Sign (or Accept, or Decline where it cannot be accepted), Left from there the row picked: the
   nearest that way would be the views above, which sit nearer the row than the buttons at the side's foot do (navMove, src/input-devices.js). */
/* Left and Right along a row of views, or of filters: the next one, not the wide list row that sits nearer (the review of Club 6: Right from Free
   Agents was a player). Past either end, the usual way. */
function tabStep(el, dx, bar, cands) {
  const row = [...bar.querySelectorAll('[data-view], [data-group]')], to = row[row.indexOf(el) + Math.sign(dx)];
  return to && Math.abs(to.getBoundingClientRect().top - el.getBoundingClientRect().top) < 4 && cands.includes(to) ? to : null;
}
function mkNav(el, dx, dy, cands) {
  if (!el || !el.classList) return null;
  if (dx && !dy && el.closest('#mk-bar')) { const to = tabStep(el, dx, $('mk-bar'), cands); if (to) return to; }
  if (dy && !dx) {
    const rows = cands.filter(c => c.classList.contains('mk-row')), top = $('mk-list').getBoundingClientRect().top, groups = [...$('mk-bar').querySelectorAll('[data-group]')];
    if (dy < 0) return el === rows[0] ? $('mk-bar').querySelector((groups.length ? '[data-group]' : '[data-view]') + '[aria-pressed="true"]') : null;
    if (!el.closest('#mk-bar')) return null;
    if (el.dataset.view && groups.length && groups[0].getBoundingClientRect().top >= el.getBoundingClientRect().bottom - 1) return null;   // upright, the filter is the row under the views
    return rows.find(r => r.getBoundingClientRect().top >= top - 1) || rows[0] || null;
  }
  if (dy || !dx) return null;
  const to = dx > 0 && el.classList.contains('mk-row') ? ['mk-go', 'mk-no'].map($).find(b => b && cands.includes(b)) : dx < 0 && (el.id === 'mk-go' || (el.id === 'mk-no' && !cands.includes($('mk-go')))) ? $('mk-list').querySelector('.mk-row[aria-pressed="true"]') : null;
  return to && cands.includes(to) ? to : null;
}

/* ---------- the taps ---------- */
function mkTab(view, group = null) {
  if (view === mkView && group === mkGroup) return;
  mkView = view; mkGroup = view === 'clubs' ? group : null; mkPick = null; mkArmed = false; mkSaid = '';
  $('mk-list').scrollTop = 0;
  renderClubMarket();
}
function mkPickTap(id) { mkPick = id; mkArmed = false; mkSaid = ''; renderClubMarket(); }
function mkSay(text, sound) { mkPick = null; mkArmed = false; mkSaid = text; $('mk-live').textContent = text; menuSound(sound); renderClubMarket(); }   // done: said beside the list, where no button is under the finger, and to a screen reader
/* Sign or Accept: armed by the first tap, saying what is left after it, done by the second (never the second of a double tap). */
function mkGo() {
  const job = clubJob, bid = mkView === 'bids', x = bid ? clubBids(job).find(b => b.id === mkPick) : clubMarketFind(job, mkPick);
  if (!x || (bid ? clubBidWhy(job) : clubSignWhy(job, x))) { renderClubMarket(); return false; }
  if (!mkArmed) { mkArmed = true; mkArmAt = performance.now(); confirmArm(); renderClubMarket(); return false; }
  if (confirmSoon()) return false;
  const name = mkName(x), ok = bid ? clubBidAccept(x.id) : clubSign(x.id);
  if (!ok) { mkArmed = false; renderClubMarket(); return false; }
  mkSay(bid ? T_('{0} sold for {1}.', name, clubMoney(x.amount)) : T_('{0} has signed.', name), bid ? 'message' : 'magnet');
  return true;
}
function mkNo() {                                      // Decline: nothing else changes
  const x = clubBids(clubJob).find(b => b.id === mkPick);
  if (!x || !clubBidDecline(x.id)) return false;
  mkSay(T_('Bid declined: {0} stays.', hcName(x.m)), 'message');
  return true;
}
clubTap('mk-back', () => mkAt, () => clubListBack());   // Squad, where it was opened from there (src/ui-club-deals.js)
clubTap('mk-deals', () => mkAt, () => clubDealsOpen());
CLUB_SCREENS.push('s-club-market');                    // Escape is its Back (src/ui-club.js)
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => mkFit());
Object.assign(DEFAULT_FOCUS, { 's-club-market':() => ($('s-club-market').querySelector('.mk-row') || $('mk-back')) });

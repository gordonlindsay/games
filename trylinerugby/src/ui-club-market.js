/* =========================================================
   Transfers (Club 5; made a scouting page all season, the owner, 26 Dec 2026: "Allow me to scout and shortlist players outside the window by searching for
   position for example"; shown pictures 1 to 4. The rules: src/club-market.js, src/club-scout.js, src/club-moves.js). One screen, s-club-market, open all year:
   - Across the top the money, the wages against the limit, and the signings left in this window, or with no window open when the next one is; ?, Contracts and
     Back beside them.
   - Three views: Search, Shortlist (how many are on it) and Bids (for your own players, how many are to answer). Search has three choices, Position, Where and
     Age, each opening a card (mkCard): the position card has your best's rating at each shirt, Where what opens each place and where you stand. They stay as they
     were left while you have the club. A row a player: shirt, name, club or country, age, potential where the game shows it (hzPotOf), the fee and the wage, the
     Overall; one who cannot be signed, or whom you could not pay for as things stand, is dimmed and says why. On the Shortlist a row says where he stands.
   - A tap on a row shows the player beside your best at that shirt (the team sheet's numbers, hzStats). With no window open Add to Shortlist is the page's yellow
     button, and once on it a dashed Sign says when, beside Take Off. With one open, Sign (a first tap says what is left after it, a second signs) beside Shortlist
     or Take Off. A bid shows what you get and who is left at that shirt: Accept (two taps the same way), Ask for More once, or Decline.
   - Each listed player has an initial (clubMarketIni, clubManOf): somebody else may have the surname.
   Opened by Transfers on the club's page, its close season, Squad and Contracts, by a shirt's name on Squad (Search at that shirt), and by Automatic's summary
   where it stopped for the halfway window. Nothing on Minis or Kids, and never for the national job. Back is Squad where it was opened from there, the close
   season, or the hub.
   ========================================================= */
let mkAt = -Infinity, mkArmAt = -Infinity, mkView = 'search', mkPick = null, mkArmed = false, mkSaid = '', mkRose = null;   // mkPick: a listing's id, or in Bids your player's; mkSaid: what has just been done; mkRose: a bid just asked up, [your player's id, by how much]
let mkSeek = { of:'', pos:0, where:'local', age:'any' };   // what Search looks for (pos 0: every shirt), and whose it is
const MK_VIEWS = { search:K_('Search##for players'), short:K_('Shortlist##of players'), bids:K_('Bids##for your players') };
const MK_AGES = { any:K_('Any##age'), young:K_('Under {0}##age'), prime:K_('{0} to {1}##ages'), old:K_('{0} and Over##age') };
const mkAgeSay = id => { const [lo, hi] = CLUB_AGES[id]; return T_(MK_AGES[id], id === 'young' ? hi + 1 : lo, hi); };
const mkPosSay = pos => (pos ? hkShirtName(pos) : T_('All##positions'));

/* pos: Search at that shirt, nothing else asked of it (a shirt's name on Squad). */
function clubMarketOpen(pos = 0) {
  const job = clubJob; if (!job || !clubHasMoney(job)) { clubHubOpen(); return false; }
  clubDealsReady(job);
  if (clubMidTold(job)) save();                        // the halfway window seen: Automatic need not stop for it now (src/club.js)
  const of = job.seed + job.id; if (mkSeek.of !== of) mkSeek = { of, pos:0, where:'local', age:'any' }; if (pos) mkSeek = { of, pos, where:'local', age:'any' };
  mkView = 'search'; mkPick = null; mkArmed = false; mkSaid = ''; mkRose = null; mkAt = performance.now();
  renderClubMarket(); careerShow('s-club-market'); $('mk-list').scrollTop = 0; mkFit();   // opened afresh: the list from its top, set once it is up (a browser gives a hidden list its old place back)
  return true;
}
/* Is the halfway window still to open this season: the round it opens after, or 0. */
const mkOpens = job => (job.stage === 'tests' && clubGames(job) < clubMidAt(job)[0] ? clubMidRounds(job).opens : 0);
/* When the transfers are open, in a word or two: for the tile (clubDeskHtml, src/ui-club.js), the page's head, and a Sign that has to wait. */
function mkWhen(job) {
  const why = clubMarketWhy(job), on = !why || why === 'red';
  return on ? (job.stage === 'close' ? T_('Open##the market') : T_('Until Round {0}', clubMidRounds(job).shuts)) : why === 'new' ? T_('Opens Halfway##through your first season') : why !== 'stage' ? T_('Shut##the market') : mkOpens(job) ? T_('From Round {0}', clubMidRounds(job).from) : T_('Opens in Summer');
}
/* Why a player cannot be signed, or a bid accepted, on its row (clubSignWhy, clubBidWhy). */
function mkWhySay(why, bid) {
  return !why ? '' : bid ? T_('Squad of {0} at Least', CLUBM.min) : why === 'most' ? T_('{0} Signed This Window', clubSignings(clubJob)) : why === 'squad' ? T_('Squad Full ({0})', HC.max)
    : why === 'limit' ? T_('Over the Wage Limit') : why === 'own' ? T_('Renew Your Own First') : why === 'money' ? T_('Not Enough Money') : why === 'red' ? T_('Club in the Red') : why === 'gone' ? T_('Signed Elsewhere') : mkWhen(clubJob);
}
const mkShut = why => why === 'stage' || why === 'new' || why === 'none';   // no window: nothing wrong with the player, only when
/* With no window open, whom you could not pay for as things stand, by the rules a signing goes by: 'money', 'limit' or ''. */
const mkFar = (job, x) => (x.fee > Math.max(0, job.funds) ? 'money' : clubMoneyBand(job) === 'full' && !clubIsFree(x) && clubBill(job, true) + clubWageNow(job, x) > clubWageCap(job) ? 'limit' : '');
const mkFresh = m => ({ ...m, form:0, fit:0, knock:false });   // a rating as the player's own, not today's
/* Yours at a shirt as they stand, in the close season as next season would start, the best first (but: one not counted). */
const mkMen = (job, pos, but) => job.pool.filter(m => m.pos === pos && m.id !== but && ((m.c | 0) > 0 || m.rn > 0)).map(mkFresh).sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id);
const mkName = x => (x.ini ? x.ini + '.\u00a0' : '') + hcName(x.m || { s:x.s });   // a listed player's initial and surname; one of yours, for a bid, as you know them. m: none for one who has retired
const mkClub = (job, id) => sideName(clubTeam(job, id));
const mkFrom = (job, x) => (x.club ? mkClub(job, x.club) : x.land ? clubLandName(x.land) : T_('Free Agent'));

function renderClubMarket() {
  const job = clubJob, V = clubMarket(job), shut = mkShut(V.why), places = clubPlaces(job), short = clubShort(job); if (!places.some(p => p.id === mkSeek.where && p.open)) mkSeek.where = 'local';   // a place can shut again: the reputation goes both ways
  const list = mkView === 'bids' ? V.bids : mkView === 'short' ? short : clubSearch(job, mkSeek);
  const sum = (lbl, v, cls = '') => `<li class="${cls}"><span class="lbl" data-fit>${lbl}</span><b data-fit>${v}</b></li>`, when = cls => sum(T_('Window##when players can be signed'), esc(mkWhen(job)), cls);   // v: HTML, a coin's amount or a plain number
  $('mk-eyebrow').textContent = sideName(clubSide(job));   // no season's number: the close season is between two (clubWhen, src/ui-club.js)
  $('mk-sums').innerHTML = sum(T_('Money'), clubCoin(V.money), V.money < 0 ? 'red' : '') + sum(V.cap != null ? T_('Wages / Limit') : T_('Wages'), clubCoin(V.bill) + (V.cap != null ? ' / ' + esc(clubMoneyNum(V.cap)) : '')) + (shut ? when('mk-when') : sum(T_('Signings Left'), String(V.left)) + (V.window === 'mid' ? when('mk-till') : ''));   // when it shuts, halfway through a season: in the summer it is the season's start
  const red = V.why === 'red'; $('mk-red').hidden = !red; $('mk-red').textContent = !red ? '' : V.free.some(x => !x.why) ? T_('In the Red: Free Agents Only') : T_('In the Red: No Signings');
  if (mkPick != null && !list.some(x => x.id === mkPick)) { mkPick = null; mkArmed = false; }
  const n = { short:short.length, bids:V.bids.length }, keep = mkPlace();   // the list is drawn again: the scroll, the keyboard's place and the controller's ring stay
  const chip = (id, lbl, v) => `<button class="btn mk-chip" data-ask="${id}" aria-haspopup="dialog"><span class="mk-ck"><span class="lbl">${lbl}</span><b data-hfit="11">${esc(v)}</b></span></button>`;
  $('mk-bar').innerHTML = `<div class="seg mk-tabs" role="group" aria-label="${T_('Transfers')}">${Object.entries(MK_VIEWS).map(([k, l]) => `<button data-view="${k}" aria-pressed="${mkView === k}"><span data-hfit>${T_(l)}</span>${n[k] ? `<b class="mk-n">${n[k]}</b>` : ''}</button>`).join('')}</div>`
    + (mkView === 'search' ? `<div class="mk-chips" role="group" aria-label="${T_('Search##for players')}">${chip('pos', T_('Position'), mkPosSay(mkSeek.pos))}${chip('where', T_('Where##to look for players'), T_(CLUB_WHERE[mkSeek.where]))}${chip('age', T_('Age'), mkAgeSay(mkSeek.age))}</div>` : '');
  const line = (t, cls = '') => `<span class="mk-c ${cls}" data-hfit="11">${t}</span>`, fee = x => (x.fee ? [line(clubCoinIn(q => T_('Fee {0}##a transfer', q), x.fee))] : []), pay = x => line(clubCoinIn(q => T_('Wage {0}##a season', q), x.wage));
  const row = x => {
    const m = x.m, bid = mkView === 'bids', stars = m ? hzPotOf(m) : 0, gone = x.why === 'gone', why = gone ? '' : mkWhySay(mkShut(x.why) ? mkFar(job, x) : x.why, bid), no = gone || why;
    const cost = bid ? [line(esc(x.back ? T_('{0} Are Back##with a better bid', mkClub(job, x.club)) : mkClub(job, x.club))), line(clubCoinIn(q => T_('Bid {0}##an amount', q), x.amount))]
      : x.say ? [line(esc(x.say), 'mk-st ' + x.state), ...(gone ? [] : x.note ? [line(esc(x.note))] : x.fee ? fee(x) : [pay(x)])] : [...fee(x), pay(x)];
    const at = [bid || !m ? hkShirtName(m ? m.pos : x.pos) : x.say && clubIsFree(x) ? hkShirtName(m.pos) : mkFrom(job, x), ...(m ? [T_('Age {0}', m.age)] : [])].join(' · ');
    const name = `<span class="mk-top"><b class="mk-nm" data-hfit>${esc(mkName(x))}</b>${stars ? hkPotStars(m) : ''}</span>`, whose = `<span class="mk-at" data-hfit="11">${esc(at)}</span>`;
    const said = bid || !!x.say, text = said ? `<span class="mk-l1">${name}${cost[0]}</span><span class="mk-l2">${whose}${cost[1] || ''}</span>` : `${name}${whose}<span class="mk-cost">${cost.join('')}</span>`;   // words beside the name, a club's in them: each line shares the width in its own way
    return `<li><button class="hy-player mk-row${said ? ' said' : ''}${no ? ' no' : ''}" data-id="${x.id}" aria-pressed="${mkPick === x.id}"><i class="mk-num" aria-hidden="true">${m ? m.pos : x.pos}</i>${text}${m ? `<em class="mk-ovr" aria-label="${T_('Overall {0}', hcOverall(m))}">${hcOverall(m)}</em>` : ''}${why ? `<small class="mk-why">${esc(why)}</small>` : ''}</button></li>`;
  };
  const none = mkView === 'search' ? T_('Nobody Found') : mkView === 'short' ? T_('Nobody Yet##on the shortlist') : red ? T_('In the Red: No Bids') : shut && mkOpens(job) ? T_('No Bids Until Round {0}', clubMidRounds(job).from) : shut ? (V.why === 'new' ? T_('No Bids Until Halfway##through your first season') : T_('No Bids Until Summer')) : T_('No bids to answer.');
  $('mk-list').innerHTML = list.length ? list.map(row).join('') : `<li><p class="hy-none">${esc(none)}</p></li>`;
  const tap = (el, sel, f) => { for (const b of $(el).querySelectorAll ? $(el).querySelectorAll(sel) : []) b.addEventListener('click', e => { if (!careerTapEarly(e, mkAt)) f(b); }); };
  tap('mk-bar', '[data-view]', b => mkTab(b.dataset.view)); tap('mk-bar', '[data-ask]', b => mkCard(b.dataset.ask));
  tap('mk-list', '.mk-row', b => mkPickTap(mkView === 'bids' ? +b.dataset.id : b.dataset.id));
  mkSide(V, list); mkFit(); mkPut(keep);
}
/* The player picked beside yours, with what can be done (why not, or when, in the button's place); with nobody picked, what was just done. How it all works is behind the ? (src/page-help.js). */
function mkSide(V, list) {
  const job = clubJob, x = list.find(q => q.id === mkPick), side = $('mk-side');
  if (!x) {
    side.innerHTML = `<div class="mk-help">${mkSaid ? `<p class="mk-said">${esc(mkSaid)}</p>` : ''}${list.length ? `<p class="ph-tap">${T_('Tap a Player')}</p>` : ''}</div>`;
    return;
  }
  const bid = mkView === 'bids', gone = x.why === 'gone', off = `<button class="btn" id="mk-off"><span data-hfit="11">${T_('Take Off##the shortlist')}</span></button>`;
  const on = (id, f) => { const b = $(id); if (b && b.addEventListener) b.addEventListener('click', e => { if (!careerTapEarly(e, mkAt) && !(mkArmed && careerTapEarly(e, mkArmAt))) f(); }); };
  if (!x.m) {                                          // retired since: all there is to do is take them off
    side.innerHTML = `<div class="mk-help"><p class="mk-said">${esc(mkName(x))}</p><p>${esc(x.say)}</p></div><div class="mk-btns">${off}</div>`;
    on('mk-off', () => mkShortGo(x)); return;
  }
  const A = mkFresh(x.m), men = mkMen(job, A.pos, bid ? A.id : null), B = men[0] || null, after = clubCoinIn(q => T_('Money After: {0}', q), job.funds + (bid ? x.amount : -x.fee));
  // both, line by line and always all of it (the owner, 26 Dec 2026: "Need to see age and other attributes of the next best squad member when selecting potential replacement transfer"): the age and the
  // potential had come up only where two of their skills were alike, and a wage and a contract never for one of yours
  const now = job.stage !== 'close', term = y => esc(y === 1 && now ? T_('Ending##contracts') : cdYears(y)), mine = m => term(m.c > 0 ? m.c : m.rn);
  const own = [[T_('Wage'), clubCoin(bid ? A.w : x.wage), B ? clubCoin(B.c > 0 ? B.w : B.ask) : ''], [T_('Contract'), bid ? mine(A) : x.years === 1 && now && !x.ending ? cdYears(1) : term(x.years), B ? mine(B) : '']];   // another club's player: Ending only where they can be had for no fee in the summer, as the shortlist has it, as the rest sign again; one of yours whose contract has run out: what a new one asks, as Contracts has it
  const from = bid ? '' : mkFrom(job, x);              // over their name; over yours, which of yours it is
  const names = `<div class="mk-vs"><span class="lbl mk-from" data-hfit="11">${esc(from)}</span><span class="lbl" data-hfit>${B ? (bid ? (men.length > 1 ? T_('Next Best##at the same shirt') : T_('One Left##at the same shirt')) : T_('Your Best##at the same shirt')) : ''}</span><b data-hfit>${esc(mkName(x))}</b>${B ? `<b data-hfit>${esc(hcName(B))}</b>` : ''}</div>`;
  const left = men.length ? '' : bid ? T_('Nobody left at No. {0}.', A.pos) : T_('You have nobody at No. {0}.', A.pos);   // with somebody there, the best of them is beside him above
  const ends = bid ? clubPairLostLine(job, x.m) : '';   // a partnership it would end, in the place of who is left there (the best of them is named beside him above; nobody is still said): both, and Accept is off the panel
  const go = bid ? (mkArmed ? T_('Tap Again to Accept') : T_('Accept##a bid')) : mkArmed ? T_('Tap Again to Sign') : T_('Sign##a player');
  const risk = !bid && !x.why && clubRedAhead(job, x);   // the warning (the owner, 23 Dec 2026): on Sign, and again before the second tap. There it has a line, so of the two sums the one a signing moves most is kept: the money for a fee, the wages for a free agent
  const wages = bid ? '' : clubCoinIn(q => T_('Wages After: {0}', q), V.bill + clubWageNow(job, x)), rose = bid && mkRose && mkRose[0] === x.id ? ' ' + clubCoinIn(q => T_('Up {0}##a bid, by an amount', q), mkRose[1]) : '';
  const brief = !bid && now && x.years === 1 ? [esc(T_('Until Season’s End##a contract'))] : [];   // signed halfway on a year's contract: it is over with the season, and said in the place of one of the two sums (the less moved), or with the warning of both
  const under = (mkArmed ? (bid ? [after] : [...brief, ...(risk && brief.length ? [] : risk || brief.length ? [x.fee ? after : wages] : [after, wages])]) : bid ? [clubCoin(x.amount) + rose] : x.drop && !risk ? [esc(T_('Wants More to Drop a Level'))] : []).map(q => `<span>${q}</span>`).join(' ') + (risk ? `<b class="mk-risk">${esc(T_('Season Likely to End in the Red'))}</b>` : '');
  const full = !x.short && clubShort(job).length >= CLUBX.most, yellow = !bid && mkShut(x.why) && !x.short;   // yellow: with no window open, the shortlist is what the page is for
  const add = yellow ? T_('Add to Shortlist') : T_('Shortlist##put a player on it');
  const list1 = bid || mkArmed ? '' : x.short ? off : full ? phOff(add, T_('Full ({0})##the shortlist', CLUBX.most)) : `<button class="btn${yellow ? ' primary' : ''}" id="mk-add"><span class="mk-go" data-hfit="11">${add}</span></button>`;
  const first = gone || yellow ? '' : x.why ? phOff(bid ? T_('Accept##a bid') : T_('Sign##a player'), esc(mkWhySay(x.why, bid))) : `<button class="btn primary${mkArmed ? ' armed' : ''}" id="mk-go"><span class="mk-go" data-hfit>${go}</span>${under ? `<span class="hsub">${under}</span>` : ''}</button>`;   // armed, it has the width: its words are long in French
  const answer = !bid || mkArmed ? '' : (x.asked ? '' : `<button class="btn" id="mk-ask"><span data-fit="wrap">${T_('Ask for More##of a club, for a player')}</span></button>`) + `<button class="btn" id="mk-no"><span data-hfit="11">${T_('Decline##a bid')}</span></button>`;
  side.innerHTML = `${names}${hzStats(A, B, A.pos, own)}${ends ? `<p class="mk-left mk-pair" data-fit="wrap">${esc(men.length ? ends : left + ' ' + ends)}</p>` : left ? `<p class="mk-left" data-fit="wrap">${esc(left)}</p>` : ''}
    <div class="mk-btns${answer && !x.asked ? ' three' : ''}">${first}${list1}${answer}</div>`;
  on('mk-go', mkGo); on('mk-no', mkNo); on('mk-ask', mkMore); on('mk-add', () => mkShortGo(x)); on('mk-off', () => mkShortGo(x));
}
function mkFit() { if ($('s-club-market').hidden) return; mkSumsFit(); careerFit($('s-club-market')); hzFitAll($('s-club-market')); }
/* The figures in the head as one group: one size, and their labels on one line, for all of them, down to MK_SUM together; still too wide, first without when the window shuts (the ? and Squad's
   Transfers have it), then closer together, and last (a long language on a small phone) with the labels broken onto two lines. The same whichever view is open. */
const MK_SUM = [16, 11, 14];                            // the least a figure and its label go to together; and a figure with the labels on two lines
function mkSumsFit() {
  const ul = $('mk-sums'); if (!ul.clientWidth || !ul.querySelector) return;
  const as = (...on) => { for (const c of ['one', 'less', 'tight', 'two']) ul.classList.toggle(c, on.includes(c)); };
  as(); for (const v of ['--sum', '--sum-l']) ul.style.setProperty(v, '');
  const fig = ul.querySelector('b'), lbl = ul.querySelector('.lbl'); if (!fig || !lbl) return;
  const most = parseFloat(getComputedStyle(fig).fontSize), mostL = Math.max(MK_SUM[1], parseFloat(getComputedStyle(lbl).fontSize));
  const wide = () => { const all = [...ul.children].filter(e => e.getClientRects().length); return all[all.length - 1].getBoundingClientRect().right - all[0].getBoundingClientRect().left > ul.getBoundingClientRect().width + 0.5; };
  const fits = (least, ...on) => { as('one', ...on); for (let px = most; px >= least; px--) { ul.style.setProperty('--sum', px + 'px'); ul.style.setProperty('--sum-l', Math.max(MK_SUM[1], mostL - (most - px)) + 'px'); if (!wide()) return true; } return false; };
  if (!fits(MK_SUM[0]) && !fits(MK_SUM[0], 'less') && !fits(MK_SUM[0], 'less', 'tight') && !fits(MK_SUM[2], 'less', 'tight', 'two')) as();
}
/* Where the keyboard and the ring are, by what they are on, and how far down the list is; put back once drawn again (the next row for one that
   has gone). Shared with Contracts (src/ui-club-deals.js): scr the screen, list its list, keys what can be on. */
function listPlace(scr, list, keys) {
  const s = $(scr); if (!s.querySelector) return null;
  const by = el => (el.id ? '#' + el.id : ['id', 'view', 'ask', 'group', 'years', 'add'].filter(k => el.dataset[k] != null).map(k => `${k === 'id' ? '.mk-row' : ''}[data-${k}="${el.dataset[k]}"]`)[0] || null);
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
const MK_KEYS = '.mk-row, .mk-btns button, [data-view], [data-ask]', MK_DO = ['mk-go', 'mk-add', 'mk-off', 'mk-ask', 'mk-no'];   // MK_DO: the panel's buttons, left to right
const MK_THEN = { '#mk-add':'#mk-off', '#mk-off':'#mk-add', '#mk-ask':'#mk-go' };   // a button that has done its work: the ring and the keyboard go on to what is there now
const mkPlace = () => listPlace('s-club-market', 'mk-list', MK_KEYS);
function mkPut(p) {
  if (p) for (const q of [p.key, p.ring]) if (q && MK_THEN[q.sel] && !$('mk-side').querySelector(q.sel) && $('mk-side').querySelector(MK_THEN[q.sel])) q.sel = MK_THEN[q.sel];
  listPut('s-club-market', 'mk-list', p);
}

/* A controller across the screen. Down from the views, or Search's three choices, is the list's first player in view, and Up from the first player the choices, or the
   view that is on: from those to the right no row is within the ring's reach (the review of Club 5: Down from Bids did nothing). Right from a row is the panel's
   first button that can be pressed, Left from there the row picked: the nearest that way would be the views above, which sit nearer the row than the buttons at
   the side's foot do (navMove, src/input-devices.js). */
/* Left and Right along a row of views, or of filters: the next one, not the wide list row that sits nearer (the review of Club 6: Right from Free
   Agents was a player). Past either end, the usual way. */
function tabStep(el, dx, bar, cands) {
  const row = [...bar.querySelectorAll('[data-view], [data-group], [data-ask]')], to = row[row.indexOf(el) + Math.sign(dx)];
  return to && Math.abs(to.getBoundingClientRect().top - el.getBoundingClientRect().top) < 4 && cands.includes(to) ? to : null;
}
function mkNav(el, dx, dy, cands) {
  if (!el || !el.classList) return null;
  const bar = $('mk-bar'), did = MK_DO.map($).filter(b => b && cands.includes(b));
  if (dx && !dy && el.closest('#mk-bar')) { const to = tabStep(el, dx, bar, cands); if (to) return to; }
  if (dy && !dx) {
    const rows = cands.filter(c => c.classList.contains('mk-row')), top = $('mk-list').getBoundingClientRect().top, chips = [...bar.querySelectorAll('[data-ask]')];
    if (dy < 0) return el === rows[0] ? chips[0] || bar.querySelector('[data-view][aria-pressed="true"]') : el.dataset.ask ? bar.querySelector('[data-view][aria-pressed="true"]') : null;
    if (!el.closest('#mk-bar')) return null;
    if (el.dataset.view && chips.length) return chips[Math.min(2, [...bar.querySelectorAll('[data-view]')].indexOf(el))];   // the choices are the row under the views
    return rows.find(r => r.getBoundingClientRect().top >= top - 1) || rows[0] || null;
  }
  if (dy || !dx) return null;
  const to = dx > 0 && el.classList.contains('mk-row') ? did[0] : dx < 0 && el === did[0] ? $('mk-list').querySelector('.mk-row[aria-pressed="true"]') : null;
  return to && cands.includes(to) ? to : null;
}

/* ---------- the three choices' card (m-mkask) ----------
   One card for the three, a button a choice, the one in use marked; a tap picks it and shuts the card. Position: your best's rating at each shirt. Where: what a place
   has where it is open, and the scout and the reputation it needs, beside yours, where it is not. Close, Escape and a controller's B leave the search as it was. */
let mkCardFor = '', mkCardAt = -Infinity;
function mkCard(what) {
  const job = clubJob, cell = (id, on, inside, off) => `<li><button class="btn mk-pick${off ? ' ph-off' : ''}" data-pick="${id}" aria-pressed="${on}"${off ? ' disabled' : ''}>${inside}</button></li>`;
  if (!job || !{ pos:1, where:1, age:1 }[what]) return false;
  mkCardFor = what; mkCardAt = performance.now();
  $('mka-q').textContent = what === 'pos' ? T_('Position') : what === 'where' ? T_('Where to Look##for players') : T_('Age');
  $('mka-list').className = 'mka-list ' + what;
  $('mka-list').innerHTML = what === 'pos' ? [0, 1, 2, 3, 4, 5, 6, 7].map(p => { const B = p ? mkMen(job, p)[0] : null; return cell(p, mkSeek.pos === p, `<span class="mka-nm">${p ? `<i>${p}</i>` : ''}<b data-hfit="11">${esc(mkPosSay(p))}</b></span>${p ? `<span class="mka-of">${T_('Your Best##at the same shirt')} <b>${B ? hcOverall(B) : '–'}</b></span>` : ''}`); }).join('')
    : what === 'age' ? Object.keys(CLUB_AGES).map(a => cell(a, mkSeek.age === a, `<span class="mka-nm"><b>${esc(mkAgeSay(a))}</b></span>`)).join('')
    : clubPlaces(job).map(p => cell(p.id, mkSeek.where === p.id, `<b class="mka-pl">${T_(CLUB_WHERE[p.id])}</b><span>${esc(p.open ? mkWhereSay(job, p.id) : T_('Scout Level {0} and Reputation {1}', ...p.need))}</span><em>${p.open ? T_('Open##a place to look') : T_('You: {0} and {1}##scout level and reputation', ...p.you)}</em>`, !p.open)).join('');
  for (const b of $('mka-list').querySelectorAll ? $('mka-list').querySelectorAll('[data-pick]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, mkCardAt)) mkLook({ [mkCardFor]:mkCardFor === 'pos' ? +b.dataset.pick : b.dataset.pick }); });
  $('m-mkask').hidden = false; careerFit($('m-mkask')); hzFitAll($('m-mkask'));
  const at = $('mka-list').querySelector ? $('mka-list').querySelector('[aria-pressed="true"]') : null; if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(at || $('mka-close')); else if (at && at.focus) at.focus();
  return true;
}
/* What a place has: Local the leagues there are beside yours. */
function mkWhereSay(job, id) {
  const i = clubLevel(job), up = !!job.chain[i + 1], down = !!job.chain[i - 1];
  return id === 'world' ? T_('Players from every country') : id === 'land' ? T_('The rest of your country, and countries near it') : up && down ? T_('Your league, the one above and the one below') : up ? T_('Your league and the one above') : down ? T_('Your league and the one below') : T_('Your league');
}
function mkCardShut() {
  if ($('m-mkask').hidden) return false;
  $('m-mkask').hidden = true; setFocus(null);
  const b = $('mk-bar').querySelector ? $('mk-bar').querySelector(`[data-ask="${mkCardFor}"]`) : null;   // back on the choice it was opened from, drawn again since
  if (b) { if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(b); else if (b.focus) b.focus(); }
  return true;
}
/* Look for something else: any of pos, where and age. */
function mkLook(o) {
  const next = { ...mkSeek, ...o }; if (![0, 1, 2, 3, 4, 5, 6, 7].includes(next.pos) || !CLUB_AGES[next.age] || !clubPlaces(clubJob).some(p => p.id === next.where && p.open)) return false;
  mkSeek = next; mkView = 'search'; mkPick = null; mkArmed = false; mkSaid = '';
  $('mk-list').scrollTop = 0; renderClubMarket(); mkCardShut();
  return true;
}
clubTap('mka-close', () => mkCardAt, () => mkCardShut());
/* While it is up no key reaches the page behind it: Escape is Close, and Tab goes round what can be picked and Close (as Make Room, src/ui-coach.js). */
window.addEventListener('keydown', e => {
  if ($('m-mkask').hidden) return;
  if (e.stopPropagation) e.stopPropagation();
  if (e.key === 'Escape') mkCardShut();
  else if (e.key === 'Tab') {
    const all = [...($('m-mkask').querySelectorAll ? $('m-mkask').querySelectorAll('button') : [])].filter(b => !b.disabled), at = all.indexOf(document.activeElement), to = all[at < 0 ? 0 : (at + (e.shiftKey ? -1 : 1) + all.length) % all.length];
    if (to && to.focus) to.focus();
  } else return;
  if (e.preventDefault) e.preventDefault();
}, true);
$('m-mkask').hidden = true;                                // closed until asked for (the test harness's stand-in elements start open)

/* ---------- the taps ---------- */
const mkNew = () => tapUp($('s-club-market'));             // the panel's buttons say new things under the finger: the second of a double tap there is held (tapMark, src/career-life.js)
function mkTab(view) {
  if (view === mkView || !MK_VIEWS[view]) return;
  mkView = view; mkPick = null; mkArmed = false; mkSaid = ''; mkRose = null;
  $('mk-list').scrollTop = 0;
  renderClubMarket();
}
function mkPickTap(id) { mkPick = id; mkArmed = false; mkSaid = ''; if (mkRose && mkRose[0] !== id) mkRose = null; renderClubMarket(); }
function mkTell(text, sound) { $('mk-live').textContent = text; menuSound(sound); }   // to a screen reader
function mkSay(text, sound) { mkPick = null; mkArmed = false; mkSaid = text; mkTell(text, sound); renderClubMarket(); mkNew(); }   // done: said beside the list, where no button is under the finger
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
/* Ask for More: a better bid, still to be answered, by how much on Accept; or they have gone. */
function mkMore() {
  const job = clubJob, x = clubBids(job).find(b => b.id === mkPick), r = x ? clubBidAsk(x.id) : null; if (!r) { renderClubMarket(); return false; }
  if (r.walked) { mkSay(T_('{0} walked away: {1} stays.##a club, from a bid', mkClub(job, x.club), hcName(x.m)), 'message'); return true; }
  mkRose = [x.id, r.amount - x.amount]; mkTell(T_('The bid is now {0}.', clubMoney(r.amount)), 'magnet'); renderClubMarket(); mkNew();
  return true;
}
/* On the shortlist, or off it. In Search they stay picked, with what can be done now; taken off the shortlist's own page they are gone from it. */
function mkShortGo(x) {
  const off = !!clubShortOf(clubJob, x.id), name = mkName(x); if (!(off ? clubShortDrop(x.id) : clubShortAdd(x.id))) { renderClubMarket(); return false; }
  const say = off ? T_('{0} is off your shortlist.', name) : T_('{0} is on your shortlist.', name);
  if (off && mkView === 'short') mkSay(say, 'press'); else { mkTell(say, off ? 'press' : 'magnet'); renderClubMarket(); mkNew(); }
  return true;
}
clubTap('mk-back', () => mkAt, () => clubListBack());   // Squad, where it was opened from there (src/ui-club-deals.js)
clubTap('mk-deals', () => mkAt, () => clubDealsOpen());
CLUB_SCREENS.push('s-club-market');                    // Escape is its Back (src/ui-club.js)
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => mkFit());
Object.assign(DEFAULT_FOCUS, { 'm-mkask':() => ($('mka-list').querySelector ? $('mka-list').querySelector('[aria-pressed="true"]') : null) || $('mka-close'), 's-club-market':() => ($('s-club-market').querySelector('.mk-row') || $('mk-back')) });

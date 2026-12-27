/* =========================================================
   Contracts (the owner, 25 Dec 2026: "The transfer or contract element also didn't seem obvious ... I released a couple of players by accident by
   pressing on them. So I think that needs to be reviewed and simplified."; the rules: src/club-money.js). One screen, s-club-deals, laid out as
   the Market is:
   - Across the top the money, the wages against the limit and how many are in the squad; Market and Back beside them.
   - Two views, Everyone and Ending (the contracts in their last year, or run out in the close season). A row a player: shirt, name, position, age,
     the seasons left, the wage, the Overall.
   - A tap on a row only shows the player beside it, with what can be done as buttons that say so: a year or two more in the last year of a
     contract; in the close season, for one that has run out, Let Go or 1, 2 or 3 Years, the choice standing until the season starts; or Release.
   - Release asks first, always: what it costs, what is left after, who is next at the shirt and what it ends. Keep is where the finger is, Release
     above it. Once done, Undo stands beside the views, whoever is looked at next, until the screen is left or something else is changed.
   Opened by Contracts on the hub's card and on the close season, and from the Market. Nothing on Minis or Kids, and never for the national job.
   ========================================================= */
let cdAt = -Infinity, cdView = 'all', cdPick = null, cdAsk = false, cdAskAt = -Infinity, cdSaid = '', cdNo = '', cdUndo = null;   // cdPick: a player's id; cdAsk: Release asked, not yet answered; cdNo: why the last choice was refused; cdUndo: the club as it was before the last release
let cdHost = 'deals';                                  // whose panel it is: this screen's, or a player's on the squad page (src/ui-squad.js)
const cdDraw = () => (cdHost === 'squad' ? hqAgain() : renderClubDeals());
const CD_VIEWS = { all:K_('Everyone##every contract'), end:K_('Ending##contracts') };

function clubDealsOpen(view = null) {
  const job = clubJob;
  if (!job || !clubHasMoney(job)) { clubHubOpen(); return false; }
  clubDealsReady(job);
  cdView = view === 'end' || (view == null && job.stage === 'close' && cdEnding(job).length) ? 'end' : 'all';
  cdHost = 'deals'; cdPick = null; cdAsk = false; cdSaid = ''; cdNo = ''; cdUndo = null; cdAt = performance.now();
  renderClubDeals(); careerShow('s-club-deals'); $('dl-list').scrollTop = 0; cdFit();   // opened afresh: the list from its top, set once it is up (a browser gives a hidden list its old place back)
  return true;
}
/* The contracts to see to: those in their last season, or in the close season those that have run out. */
const cdEnding = job => job.pool.filter(m => (job.stage === 'close' ? m.c === 0 : m.c === 1));
const cdBest = (a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id;
const cdMen = job => { const end = new Set(cdEnding(job)); return cdView === 'end' ? [...end].sort(cdBest) : job.pool.slice().sort((a, b) => end.has(b) - end.has(a) || cdBest(a, b)); };
/* How a contract stands: its seasons left, or what has been chosen for one that has run out. */
const cdTerm = (job, m) => (m.c > 0 && clubAskGoing(job, m.id) ? T_('Retires This Summer') : m.c === 0 ? (m.rn > 0 ? TN_(m.rn, 'Staying {0} Year', 'Staying {0} Years') : T_('Leaving##a contract')) : m.c === 1 && job.stage !== 'close' ? T_('Ends This Season##a contract') : TN_(m.c, '{0} Year Left', '{0} Years Left'));
const cdYears = n => TN_(n, '{0} Year', '{0} Years');

function renderClubDeals() {
  const job = clubJob, close = job.stage === 'close', full = clubMoneyBand(job) === 'full', end = cdEnding(job), men = cdMen(job);
  const sum = (lbl, v, cls = '') => `<li class="${cls}"><span class="lbl" data-fit>${lbl}</span><b data-fit>${v}</b></li>`;
  $('dl-eyebrow').textContent = sideName(clubSide(job));
  $('dl-sums').innerHTML = sum(T_('Money'), clubCoin(job.funds), job.funds < 0 ? 'red' : '') + sum(full ? T_('Wages / Limit') : T_('Wages'), clubCoin(clubBill(job, close)) + (full ? ' / ' + esc(clubMoneyNum(clubWageCap(job))) : '')) + sum(T_('Squad'), String(close ? clubStaying(job) : job.pool.length));
  if (cdPick != null && !hcMan(job, cdPick)) { cdPick = null; cdAsk = false; }
  const keep = listPlace('s-club-deals', 'dl-list', CD_KEYS);   // the list is drawn again: the scroll, the keyboard's place and the controller's ring stay
  $('dl-bar').innerHTML = `<div class="seg mk-tabs" role="group" aria-label="${T_('Contracts')}">${Object.entries(CD_VIEWS).map(([k, l]) => `<button data-view="${k}" aria-pressed="${cdView === k}"><span data-hfit>${T_(l)}</span>${k === 'end' && end.length ? `<b class="mk-n">${end.length}</b>` : ''}</button>`).join('')}</div>` + (cdUndo ? `<button class="btn dl-undo" id="dl-undo"><span data-hfit>${T_('Undo')}</span></button>` : '');
  const ends = new Set(end), row = m => {
    const stars = hzPotOf(m), at = ends.has(m);
    return `<li><button class="hy-player mk-row dl-row" data-id="${m.id}" aria-pressed="${cdPick === m.id}"><i class="mk-num" aria-hidden="true">${m.pos}</i><span class="mk-top"><b class="mk-nm" data-hfit>${esc(hcName(m))}</b>${stars ? hkPotStars(m) : ''}</span><span class="mk-at" data-hfit>${esc(hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age))}</span><span class="mk-cost"><span class="${at ? 'dl-end' + (m.c === 0 && !(m.rn > 0) ? ' off' : '') : ''}" data-fit>${esc(cdTerm(job, m))}</span><span data-fit>${m.c === 0 ? clubCoinIn(q => T_('Asks {0}', q), m.ask) : clubCoinIn(q => T_('Wage {0}##a season', q), m.w)}</span></span><em class="mk-ovr" aria-label="${T_('Overall {0}', hcOverall(m))}">${hcOverall(m)}</em></button></li>`;
  };
  $('dl-list').innerHTML = men.length ? men.map(row).join('') : `<li><p class="hy-none">${T_('No contracts end now.')}</p></li>`;
  const tap = (el, sel, f) => { for (const b of $(el).querySelectorAll ? $(el).querySelectorAll(sel) : []) b.addEventListener('click', e => { if (!careerTapEarly(e, cdAt)) f(b); }); };
  tap('dl-bar', '[data-view]', b => cdTab(b.dataset.view)); tap('dl-bar', '#dl-undo', cdUndoGo); tap('dl-list', '.dl-row', b => cdPickTap(+b.dataset.id));
  cdSide(job); cdFit(); listPut('s-club-deals', 'dl-list', keep);
}
/* The player picked, and what can be done; with nobody picked, what was just done and how the screen works. On the squad page's panel (side; more: its
   own button, beside Release) the name and the mood are said over it already. */
function cdSide(job, side = $('dl-side'), more = '') {
  const m = cdPick == null ? null : hcMan(job, cdPick), close = job.stage === 'close';
  const line = (l, v) => `<p class="dl-line"><span>${l}</span><b>${v}</b></p>`, on = (id, f) => { const b = $(id); if (b && b.addEventListener) b.addEventListener('click', e => { if (!careerTapEarly(e, cdAt) && !(cdAsk && careerTapEarly(e, cdAskAt))) f(); }); };
  if (!m) {
    const n = cdEnding(job).length, say = n && close ? TN_(n, '{0} Contract Has Run Out', '{0} Contracts Have Run Out') : '';
    side.innerHTML = `<div class="mk-help">${cdSaid ? `<p class="mk-said">${esc(cdSaid)}</p>` : ''}${say ? `<p>${esc(say)}</p>` : ''}<p class="ph-tap">${T_('Tap a Player')}</p></div>`;
    return;
  }
  const name = hcName(m), next = job.pool.filter(x => x.pos === m.pos && x.id !== m.id && ((x.c | 0) > 0 || x.rn > 0)).sort(cdBest)[0] || null;
  const head = more ? (cdSaid && !cdAsk ? `<p class="mk-said">${esc(cdSaid)}</p>` : '') : `<p class="dl-name" data-hfit>${esc(cdAsk ? T_('Release {0}?', name) : name)}</p>`, why = clubReleaseWhy(job, m);
  const put = (words, btns) => { side.innerHTML = more ? `<div class="hq-words">${words}</div>${btns}` : words + btns; };   // on the squad page the words give way, never the buttons: Keep has to come up where Release was
  if (cdAsk) {                                         // Release, asked first: what it costs and what it ends
    const cost = clubReleaseCost(job, m), left = job.funds - cost, pair = clubPairLostLine(job, m), shuts = clubShutsSay(job, cost).replace(/^ · /, '');
    put(head + line(T_('Cost##of a release'), clubCoin(cost)) + line(T_('Money After##a sum'), clubCoin(left)) + (left < 0 ? line(T_('Wages Saved'), clubCoin(clubReleaseSaves(job, m))).replace('dl-line', 'dl-line dl-saved') : '')
      + line(T_('Next Best##at the same shirt'), next ? esc(hcName(next)) + '\u00a0' + hcOverall(next) : T_('Nobody'))
      + (pair || shuts ? `<p class="mk-left mk-pair" data-fit="wrap">${esc([pair, shuts].filter(Boolean).join(' · '))}</p>` : ''),
      `<div class="mk-btns dl-two"><button class="btn warn" id="dl-yes">${T_('Release##let a player go')}</button><button class="btn primary" id="dl-keep"><span class="mk-go" data-hfit>${esc(T_('Keep {0}', name))}</span></button></div>`);
    on('dl-yes', cdRelease); on('dl-keep', cdKeep);
    return;
  }
  const n = clubGames(job), starts = !more && !close && n ? `<p class="dl-line dl-more-room"><span>${T_('Started##games')}</span><b>${T_('{0} of {1}', m.st | 0, n)}</b></p>` : '';   // the shirt, the age and the Overall are on the row beside it
  const half = (l, on = true) => (more && on ? l.replace('dl-line', 'dl-line dl-half') : l);   // on the squad page's panel two short lines share one
  let body = '', btns = '';
  const wont = clubMoodOut(job, m), feels = !more && clubMoodLow(job, m) ? line(T_('Mood'), T_(CLUB_MOODS[clubMoodOf(job, m)])).replace('dl-line', 'dl-line dl-mood') : '';   // only when it is low (src/club-mood.js)
  if (m.c === 0) {                                     // run out: who stays, changed as often as you like until the season starts
    const most = clubYearsMax(m), ends = m.rn > 0 ? '' : clubPairLostLine(job, m), opt = (y, l) => `<button data-years="${y}" aria-pressed="${(m.rn | 0) === y}"><span data-hfit="11">${l}</span></button>`;
    body = line(T_('Contract'), T_('Run Out##a contract')) + (wont ? '' : line(T_('Asks##for a season'), clubCoin(m.ask))) + feels + (wont ? '' : cdNo ? `<p class="mk-left dl-no">${esc(cdNo)}</p>` : ends ? `<p class="mk-left mk-pair" data-fit="wrap">${esc(ends)}</p>` : `<p class="mk-left" aria-hidden="true">\u00a0</p>`);   // the place a refusal comes up in is kept, so the years stay under the finger
    btns = (wont ? `<p class="mk-off">${T_('Won’t Sign a New Contract')}</p>` : `<div class="seg dl-years" role="group" aria-label="${T_('Contract')}">${opt(0, T_('Let Go'))}${[1, 2, 3].filter(y => y <= most).map(y => opt(y, cdYears(y))).join('')}</div>`) + (more ? `<div class="mk-btns">${more}</div>` : '');
  } else {
    const ext = clubExtendWhy(job, m), ask = clubExtendAsk(job, m);
    const asks = !ext || ext === 'limit';                // the rest sign nothing, so ask for nothing
    body = (ext === 'no' || more ? line(T_('Contract'), esc(cdTerm(job, m))).replace('<b>', m.c === 1 && !close ? '<b class="dl-end">' : '<b>') : '') + half(line(T_('Wage'), clubCoin(m.w)), asks);
    const no = ext === 'mood' ? T_('Won’t Sign a New Contract') : ext === 'last' ? T_('Retires This Summer') : T_('Over the Wage Limit');
    if (ext !== 'no') {
      body += (asks ? half(line(more ? T_('Asks##for a season') : T_('Asks to Stay'), clubCoin(ask))) : '') + feels;
      btns += ext ? (more && ext === 'last' ? '' : `<p class="mk-off">${no}</p>`) : `<div class="mk-btns dl-more">${[1, 2].filter(y => y <= clubExtendYears(m)).map(y => `<button class="btn" data-add="${y}"><span class="dl-add" data-hfit="11">${TN_(y, 'Add {0} Year', 'Add {0} Years')}</span></button>`).join('')}</div>`;
    }
    if (!more && ext === 'no' && m.c > 1 && !job.live) btns += `<div class="mk-btns">${phOff(T_('Add a Year##to a contract'), T_('In Its Final Season##of a contract'))}</div>`;   // on the squad page's panel there is no room for a button that does nothing: its years left say it
    const rel = why ? '' : `<button class="btn warn" id="dl-rel">${T_('Release##let a player go')}</button>`;
    const cannot = why === 'squad' ? T_('Squad of {0} at Least', CLUBM.min) : why === 'money' ? T_('Not Enough Money') : '', off = cannot ? phOff(T_('Release##let a player go'), esc(cannot)) : '';
    btns += rel || off || more ? `<div class="mk-btns">${rel}${off}${more}</div>` : '';
  }
  put(head + starts + body, btns);
  for (const b of side.querySelectorAll ? side.querySelectorAll('[data-years]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, cdAt)) cdRenew(+b.dataset.years); });
  for (const b of side.querySelectorAll ? side.querySelectorAll('[data-add]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, cdAt)) cdExtend(+b.dataset.add); });
  on('dl-rel', cdAskGo);
}
function cdFit() {
  const s = $('s-club-deals'); if (s.hidden) return;
  careerFit(s); hzFitAll(s);
  for (const q of ['.dl-years span', '.dl-add']) {     // a row of choices in one size, the smallest any of them needs
    const all = s.querySelectorAll ? [...s.querySelectorAll(q)] : [], least = Math.min(...all.map(e => parseFloat(getComputedStyle(e).fontSize)));
    if (all.length > 1 && least > 0) for (const e of all) e.style.fontSize = least + 'px';
  }
}
const CD_KEYS = '.dl-row, #dl-side button, #dl-undo, [data-view]';

/* ---------- the taps ---------- */
function cdTab(view) {
  if (view === cdView) return;
  cdView = view; cdPick = null; cdAsk = false; cdSaid = ''; cdNo = ''; $('dl-list').scrollTop = 0;
  renderClubDeals();
}
function cdPickTap(id) { cdPick = id; cdAsk = false; cdSaid = ''; cdNo = ''; renderClubDeals(); }   // only ever shows the player: nothing is signed or let go by a tap on a row
function cdSay(text, sound) { if (cdHost !== 'squad') cdPick = null; cdAsk = false; cdSaid = text; $(cdHost === 'squad' ? 'hq-live' : 'dl-live').textContent = text; menuSound(sound); cdDraw(); }   // on the squad page they stay up, the new contract on show
/* Let Go or 1 to 3 Years for a contract that has run out: done as it is tapped, and changed as easily. Refused, the panel says why. */
function cdRenew(years) {
  const job = clubJob, m = hcMan(job, cdPick); if (!m || m.c !== 0) return false;
  const ok = clubRenewSet(job, m.id, years); cdUndo = null;
  cdNo = ok ? '' : clubMoneyBand(job) === 'full' && clubBill(job, true) + m.ask > clubWageCap(job) ? T_('Over the Wage Limit') : T_('Squad Full ({0})', HC.max);
  if (ok) { hcSave(); menuSound('magnet'); }
  cdDraw();
  return ok;
}
function cdExtend(years) {
  const job = clubJob, m = hcMan(job, cdPick); if (!m || !clubExtend(m.id, years)) { cdDraw(); return false; }
  cdUndo = null; cdSay(T_('{0} signs for longer.', hcName(m)), 'magnet');
  return true;
}
/* Release asked: Keep comes up where the finger is; and Keep, nothing done. */
function cdAskGo() { cdAsk = true; cdAskAt = performance.now(); confirmArm(); cdDraw(); }
function cdKeep() { cdAsk = false; cdDraw(); if (cdHost === 'deals') tapUp($('s-club-deals')); }   // Release is where Keep was: a double tap on Keep asked again
/* Release, answered yes: never the second of a double tap, and undone by Undo until something else is done. */
function cdRelease() {
  const job = clubJob, m = hcMan(job, cdPick);
  if (!cdAsk || !m || confirmSoon()) return false;
  const was = JSON.stringify(job), name = hcName(m);
  if (!clubRelease(m.id)) { cdAsk = false; cdDraw(); return false; }
  cdUndo = was; cdSay(T_('{0} has left the club.', name), 'message');
  return true;
}
function cdUndoGo() {
  const job = clubJob; if (!cdUndo || !job || job.live || practice) return false;
  const was = JSON.parse(cdUndo); cdUndo = null;
  for (const k of Object.keys(job)) delete job[k];     // the same job, as it was: everything that holds it still does
  Object.assign(job, was); hcLast = null; hcSave();
  cdSay(T_('Undone. Nobody has left.'), 'magnet');
  return true;
}

/* A controller across the screen, as the Market's (mkNav): Down from the views is the first player in view and Up from the first player the view that
   is on; Right from a row is the panel's first button and Left from the panel the row picked. */
function cdNav(el, dx, dy, cands) {
  if (!el || !el.closest) return null;
  if (dx && !dy && el.closest('#dl-bar')) return tabStep(el, dx, $('dl-bar'), cands) || (dx > 0 && el.dataset.view === 'end' ? cands.find(c => c.id === 'dl-undo') : dx < 0 && el.id === 'dl-undo' ? $('dl-bar').querySelector('[data-view="end"]') : null) || null;
  const rows = cands.filter(c => c.classList.contains('dl-row')), side = cands.filter(c => c.closest && c.closest('#dl-side'));
  if (dy && !dx) {
    if (dy < 0) return el === rows[0] ? $('dl-bar').querySelector('[data-view][aria-pressed="true"]') : null;
    if (!el.closest('#dl-bar')) return null;
    const top = $('dl-list').getBoundingClientRect().top;
    return rows.find(r => r.getBoundingClientRect().top >= top - 1) || rows[0] || null;
  }
  if (dy || !dx) return null;
  if (dx > 0 && el.classList.contains('dl-row')) return side[0] || null;
  const row = dx < 0 && el.closest('#dl-side') && !side.some(b => b !== el && Math.abs(b.getBoundingClientRect().top - el.getBoundingClientRect().top) < 4 && b.getBoundingClientRect().left < el.getBoundingClientRect().left) ? $('dl-list').querySelector('.dl-row[aria-pressed="true"]') : null;
  return row && cands.includes(row) ? row : null;
}
let clubSquadUp = false;                               // Contracts or Transfers opened from Squad: Back from either is there (clubHubOpen forgets it)
const clubListBack = () => (clubSquadUp && clubJob && mbarUp(clubJob) ? hcSquadOpen('view') : clubHubOpen());   // else the club's page, or in the close season its own
clubTap('dl-back', () => cdAt, () => { cdUndo = null; clubListBack(); });
clubTap('dl-market', () => cdAt, () => { cdUndo = null; clubMarketOpen(); });
CLUB_SCREENS.push('s-club-deals');                     // Escape is its Back (src/ui-club.js)
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => cdFit());
$('s-club-deals').addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('button')) e.preventDefault(); });   // a key held down is one press
Object.assign(DEFAULT_FOCUS, { 's-club-deals':() => ($('s-club-deals').querySelector('.dl-row') || $('dl-back')) });

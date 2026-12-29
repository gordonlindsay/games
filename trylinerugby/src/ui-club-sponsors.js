/* =========================================================
   The sponsors' screen (the owner, 25 Dec 2026: "I wasn't involved in signing anything or anyone"; the rules: src/club-sponsors.js). One screen,
   s-club-sponsors, laid out as the transfers' (its .mk- styles):
   - Across the top what the sponsors bring a season as things stand; Back beside it. The money is on Money, where this is opened from.
   - A view each for the Shirt, the Ad Boards and the Ground's Name, with how many are still to sign. A free place lists its three offers, a row
     each: who, the kind, the seasons and the money. One signed lists its deal alone, across the page, unless there is something more to say of it.
   - A tap on an offer shows its terms, and under them Ask for More (three sizes, the chance of a yes on each; once an offer) and Sign, two taps, as it
     holds for as long as it says. What they answered is said in the asks' place.
   - Out of the time to sign (clubSponsorsWhy) it shows the deals and says when the next can be signed.
   - With nothing to sign the three places are the list, a row each, and the one picked has its deal beside them.
   A page of Finances (src/ui-manage-nav.js), and opened on the close season too. Nothing on Minis or Kids, never for the national job.
   ========================================================= */
let spAt = -Infinity, spArmAt = -Infinity, spView = 'shirt', spPick = null, spArmed = false, spSaid = '';
const SP_VIEWS = { shirt:K_('Shirt##a sponsor’s place'), boards:K_('Ad Boards'), ground:K_('Ground’s Name') };
const SP_KINDS = { steady:K_('Steady##a sponsor’s offer'), win:K_('Win Bonus'), finish:K_('Big Finish') };

function clubSponsorsOpen() {
  if (!clubJob || !clubHasMoney(clubJob)) { clubHubOpen(); return false; }
  clubDealsReady(clubJob);                             // Kids switched off since: the money and the staff first
  spView = CLUB_SLOTS.find(s => !clubSponsorOf(clubJob, s)) || 'shirt'; spPick = null; spArmed = false; spSaid = ''; spAt = performance.now();
  $('sp-list').innerHTML = '';
  renderClubSponsors(); careerShow('s-club-sponsors'); spFit();
  return true;
}
const spFree = job => (clubSponsorsWhy(job) ? 0 : CLUB_SLOTS.filter(s => !clubSponsorOf(job, s)).length);   // the places still to sign, while they can be
/* How the sponsors stand, for the tile: how many places are still to sign while they can be, else what they bring a season. */
function spStand(job) {
  const free = spFree(job);
  return free ? esc(TN_(free, '{0} to Sign', '{0} to Sign##sponsors')) : clubCoinIn(q => T_('{0} a Season', q), clubSponsorSure(job));
}
function renderClubSponsors() {
  const job = clubJob, why = clubSponsorsWhy(job), D = clubSponsorOf(job, spView), offers = D || why ? [] : clubSponsorOffers(job, spView);
  const sum = (lbl, v, cls = '') => `<li class="${cls}"><span class="lbl" data-fit>${lbl}</span><b data-fit>${v}</b></li>`;
  $('sp-sums').innerHTML = sum(T_('Sponsors a Season'), clubCoin(clubSponsorSure(job)));
  if (!D && !offers.some(o => o.id === spPick)) { spPick = offers.length ? offers[0].id : null; spArmed = false; }
  const keep = listPlace('s-club-sponsors', 'sp-list', SP_KEYS);
  const all = !spFree(job) && !spSaid; $('sp-bar').hidden = all; $('sp-main').classList.toggle('sp-all', all);   // all: nothing to sign, so the three places are the list
  if (all) { spPlaces(job); mnDraw('s-club-sponsors'); spFit(); listPut('s-club-sponsors', 'sp-list', keep); return; }
  $('sp-bar').innerHTML = `<div class="seg mk-tabs" role="group" aria-label="${T_('Sponsors')}">${CLUB_SLOTS.map(k => `<button data-view="${k}" aria-pressed="${spView === k}"><span data-hfit>${T_(SP_VIEWS[k])}</span>${!why && !clubSponsorOf(job, k) ? `<b class="mk-n" role="img" aria-label="${T_('To Sign')}">!</b>` : ''}</button>`).join('')}</div>`;
  const row = (o, on) => `<li><button class="hy-player mk-row wk-row sp-row" data-id="${o.id}" aria-pressed="${on}"><span class="mk-top"><b class="mk-nm" data-hfit>${esc(o.n)}</b></span><span class="mk-at" data-hfit>${esc(T_(SP_KINDS[o.k]) + ' · ' + (on && o.id === 'held' ? TN_(o.years, '{0} Season Left', '{0} Seasons Left') : TN_(o.years, '{0} Season', '{0} Seasons')))}</span><span class="mk-cost"><span data-fit>${clubCoinIn(q => T_('{0} a Season', q), o.v)}</span>${o.b ? `<span data-fit>+${clubCoinIn(q => (o.k === 'win' ? T_('{0} a Win', q) : T_('{0} for Top Half', q)), o.b)}</span>` : ''}</span></button></li>`;
  const held = D ? { id:'held', n:D.n, k:D.k, v:D.v, b:D.b, years:D.to - job.year + 1 } : null;
  $('sp-list').innerHTML = held ? row(held, true) : offers.length ? offers.map(o => row(o, o.id === spPick)).join('') : `<li><p class="hy-none">${T_('Nobody signed here yet.')}</p></li>`;
  const tap = (el, sel, f) => { for (const b of $(el).querySelectorAll ? $(el).querySelectorAll(sel) : []) b.addEventListener('click', e => { if (!careerTapEarly(e, spAt)) f(b); }); };
  tap('sp-bar', '[data-view]', b => spTab(b.dataset.view)); if (!held) tap('sp-list', '.sp-row', b => { spPick = b.dataset.id; spArmed = false; spSaid = ''; renderClubSponsors(); });
  spSide(job, held || offers.find(o => o.id === spPick), !!held); mnDraw('s-club-sponsors'); spFit(); listPut('s-club-sponsors', 'sp-list', keep);
}
/* Nothing to sign: a row each for the Shirt, the Ad Boards and the Ground's Name with what it brings, and beside them the deal picked. */
function spPlaces(job) {
  $('sp-list').innerHTML = CLUB_SLOTS.map(k => { const D = clubSponsorOf(job, k); return `<li><button class="hy-player mk-row wk-row sp-row" data-id="${k}" aria-pressed="${k === spView}"><span class="mk-top"><b class="mk-nm" data-hfit>${T_(SP_VIEWS[k])}</b></span><span class="mk-cost"><span data-fit>${D ? clubCoinIn(q => T_('{0} a Season', q), D.v) : T_('Signed in Summer##a sponsor')}</span></span></button></li>`; }).join('');
  for (const b of $('sp-list').querySelectorAll ? $('sp-list').querySelectorAll('.sp-row') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, spAt)) spTab(b.dataset.id); });
  const D = clubSponsorOf(job, spView), line = (l, v) => `<div class="wk-line"><span data-fit="wrap">${l}</span><b data-fit="wrap">${v}</b></div>`; $('sp-side').hidden = !D; if (!D) return;
  $('sp-side').innerHTML = `<div class="wk-line wk-head"><b data-fit="wrap">${esc(D.n)}</b></div>${line(T_(SP_KINDS[D.k]), clubCoinIn(q => T_('{0} a Season', q), D.v))}${D.b ? line(D.k === 'win' ? T_('Each Win##a sponsor pays') : T_('Top Half##a sponsor pays'), '+' + clubCoin(D.b)) : ''}${D.k === 'finish' ? line(T_('Top Three'), '+' + clubCoin(Math.round(D.b*CLUBSP.top))) : ''}${line(T_('Contract'), TN_(D.to - job.year + 1, '{0} Season Left', '{0} Seasons Left'))}`;
}
function spSide(job, o, held) {
  const line = (l, v) => `<div class="wk-line"><span data-fit="wrap">${l}</span><b data-fit="wrap">${v}</b></div>`;
  $('sp-side').hidden = held && !spSaid && o.k !== 'finish';   // its row has it all
  if (!o) { $('sp-side').innerHTML = `<div class="mk-help"><p class="ph-tap">${T_('Signed in Summer##a sponsor')}</p></div>`; return; }
  const terms = `<div class="wk-line wk-head"><b data-fit="wrap">${esc(o.n)}</b></div>${o.k === 'finish' ? line(T_('Top Three'), '+' + clubCoin(Math.round(o.b*CLUBSP.top))) : ''}`;   // the rest of its terms are on its row, and what each kind is behind the ? (src/page-help.js)
  const said = spSaid || (o.hag === 1 ? T_('They said yes: +{0}%.', Math.round(CLUBSP.ask[o.ask][0]*100)) : o.hag === 0 ? T_('They said no. The offer stands.') : '');
  const asks = held || o.hag != null || spSaid ? (said ? `<p class="mk-off calm sp-said">${esc(said)}</p>` : '') : `<p class="lbl sp-more">${T_('Ask for More, Once')}</p><div class="sp-asks">${CLUBSP.ask.map(([up, yes], a) => `<button class="btn" data-ask="${a}"><span data-hfit>+${Math.round(up*100)}%</span><span class="hsub">${T_('{0}% chance', Math.round(yes*100))}</span></button>`).join('')}</div>`;
  $('sp-side').innerHTML = `${terms}${asks}${held ? '' : `<div class="mk-btns"><button class="btn primary${spArmed ? ' armed' : ''}" id="sp-go"><span class="mk-go" data-hfit>${spArmed ? T_('Tap Again to Sign') : T_('Sign##a sponsor')}</span></button></div>`}`;
  if (!$('sp-side').querySelectorAll) return;
  for (const b of $('sp-side').querySelectorAll('[data-ask]')) b.addEventListener('click', e => { if (!careerTapEarly(e, spAt)) spAsk(+b.dataset.ask); });
  if (!held) $('sp-go').addEventListener('click', e => { if (!careerTapEarly(e, spAt) && !(spArmed && careerTapEarly(e, spArmAt))) spGo(); });
}
const SP_KEYS = '.mk-row, #sp-go, [data-view], [data-ask], [data-page]';
function spFit() { if ($('s-club-sponsors').hidden) return; careerFit($('s-club-sponsors')); hzFitAll($('s-club-sponsors')); }
function spTab(view) { if (view === spView || !SP_VIEWS[view]) return; spView = view; spPick = null; spArmed = false; spSaid = ''; $('sp-list').scrollTop = 0; renderClubSponsors(); }
/* Asked: yes, no, or gone. One gone is said where the next offer's asks would be, and nothing is under the finger for a moment. */
function spAsk(a) {
  const o = clubSponsorOffers(clubJob, spView).find(x => x.id === spPick), was = el => !!(el && el.dataset && el.dataset.ask), key = was(document.activeElement), ring = was(typeof focusEl !== 'undefined' ? focusEl : null);
  const r = o ? clubHaggle(o.id, a) : null; if (r == null) return false;
  spArmed = false; spSaid = r < 0 ? T_('{0} walked away.', o.n) : ''; spAt = performance.now();
  menuSound(r > 0 ? 'magnet' : 'message'); $('sp-live').textContent = r > 0 ? T_('They said yes: +{0}%.', Math.round(CLUBSP.ask[a][0]*100)) : r ? spSaid : T_('They said no. The offer stands.');
  renderClubSponsors();
  const row = key || ring ? $('sp-list').querySelector('.sp-row[aria-pressed="true"]') : null; if (row && key) row.focus({ preventScroll:true }); if (row && ring) setFocus(row);   // the ask is gone: the keyboard and the ring to its offer, never lost
  return true;
}
function spGo() {
  const o = clubSponsorOffers(clubJob, spView).find(x => x.id === spPick); if (!o) { renderClubSponsors(); return false; }
  if (!spArmed) { spArmed = true; spArmAt = performance.now(); confirmArm(); renderClubSponsors(); return false; }
  if (confirmSoon()) return false;
  spArmed = false; if (!clubSponsorSign(o.id)) { renderClubSponsors(); return false; }
  menuSound('magnet'); spAt = performance.now(); spSaid = T_('{0} has signed.', o.n); $('sp-live').textContent = spSaid;   // said on the card too: a deal done looked like nothing had happened
  renderClubSponsors();
  return true;
}
/* A controller: along the views, Down to the list, Right from an offer to its buttons and Left back to it. */
function spNav(el, dx, dy, cands) {
  if (!el || !el.classList) return null;
  if (dx && !dy && el.dataset.view) return tabStep(el, dx, $('sp-bar'), cands);
  if (dy > 0 && !dx && el.closest('#sp-bar')) return cands.find(c => c.classList.contains('sp-row')) || null;
  if (dy || !dx) return null;
  const side = [...$('sp-side').querySelectorAll('[data-ask], #sp-go')], i = side.indexOf(el);
  const to = dx > 0 && el.classList.contains('sp-row') ? $('sp-go') : dx < 0 && (el.id === 'sp-go' || i === 0) ? $('sp-list').querySelector('.sp-row[aria-pressed="true"]') : null;
  return to && cands.includes(to) ? to : null;
}
clubTap('sp-back', () => spAt, () => clubHubOpen());
$('s-club-sponsors').addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.mk-side')) e.preventDefault(); });
CLUB_SCREENS.push('s-club-sponsors');
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => spFit());
Object.assign(DEFAULT_FOCUS, { 's-club-sponsors':() => $('s-club-sponsors').querySelector('.sp-row') || $('sp-back') });

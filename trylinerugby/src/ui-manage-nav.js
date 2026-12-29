/* =========================================================
   Manage's menu (the owner, 29 Dec 2026: "It still feels a little bit complex with some extra buttons. I feel like we need to have club, squad, tactics,
   finances, something like that as top line menus"; the wireframe he picked, "Build the new menu"). Two rows and no other way about:
   - The bar along the foot, on every page of Manage: Menu, then Club (or Nation), Squad, Tactics and Finances (no Finances where there is no money), each always
     in its place, the one you are in lit. A tap on it is its first page. With both jobs the nation's own page has Club before them.
   - The row at the top, the pages of that section (MN_PAGES); the one you are on is pressed. A section with one page has no row, and its title instead.
     A dot on a tab or a page is something there that needs you: a bid, a contract ending, a sponsor's place free, a match-day idea to pick.
   - At the row's end only what the page itself needs: the money where it is spent, the wages against the limit on Contracts, Pick For Me on Team.
   Menu has Help with This Page (what its ? was), Settings and Main Menu. Back is no button here: Escape, a controller's B and Android's Back go to the
   Club page, and from there to the main menu, by the page's own [data-back], which nobody sees.
   The bar is not on Squad Day's picking, nor on a club's pages in its close season, which open from that screen and go Back to it: they keep their heads.
   ========================================================= */
const MN_CLUB = ['s-club-money', 's-club-leagues', 's-club-market', 's-club-deals', 's-club-sponsors', 's-club-works', 's-club-info'];   // a club's own, up from its page alone
const MN_ALL = ['s-club', 's-coach', 's-coach-squad', 's-coach-sheet', 's-club-train', ...MN_CLUB];
const mnMoney = () => !!clubJob && clubHasMoney(clubJob);
/* Has this page the bar now. */
function mnOn(id) {
  if (['s-club', 's-coach', 's-coach-sheet'].includes(id)) return true;
  if (MN_CLUB.includes(id)) return !!clubJob && mbarUp(clubJob);
  return !!hcJob() && mbarUp(hcJob()) && (id !== 's-coach-squad' || hkSquadMode !== 'pick');
}
/* Whose pages: a club's, or a nation's. With both jobs a nation's Squad and Tactics keep the first tab they came from (mbarHome). */
const mnNation = id => id === 's-coach' || (!MN_CLUB.includes(id) && id !== 's-club' && !hcIsClub(hcJob()));
/* Where a page is: [its section, itself]. */
const mnAt = id => ({ 's-club':['home', 'home'], 's-coach':['home', 'home'], 's-club-leagues':['home', 'leagues'], 's-club-works':wkView === 'works' ? ['home', 'works'] : ['fin', wkView], 's-club-info':['home', 'board'],
  's-coach-squad':['squad', 'players'], 's-club-market':['squad', 'market'], 's-club-deals':['squad', 'deals'], 's-club-train':['squad', 'train'], 's-coach-sheet':['team', hzView],
  's-club-money':['fin', 'money'], 's-club-sponsors':['fin', 'sponsors'] }[id]);
/* A section's pages: [its name here, its words, is it there, what needs you on it, how it opens]. */
const MN_PAGES = {
  home:[['home', () => T_('Home##the club page, first of its pages'), () => true, () => false, () => clubHubOpen()],
    ['leagues', () => T_('Leagues'), () => true, () => false, () => clubLeaguesOpen()],
    ['works', () => T_('Staff & Ground##a tile'), mnMoney, () => (clubJob.ready || []).length > 0 || (clubWanted(clubJob) && !clubBuildWhy(clubJob, 'cap')), () => clubWorksOpen()],
    ['board', () => T_('Board'), () => true, () => false, () => clubInfoOpen()]],   // how it feels is on Home
  squad:[['players', () => T_('Players'), () => true, () => false, () => mnSquad()],
    ['market', () => T_('Transfers'), mnMoney, () => clubBids(clubJob).length > 0, () => clubMarketOpen()],
    ['deals', () => T_('Contracts'), mnMoney, () => cdEnding(clubJob).length > 0, () => clubDealsOpen()],
    ['train', () => T_('Training##the button on the team page'), () => [null, 'done'].includes(trnWhy(hcJob())), () => false, () => clubTrainOpen()]],
  team:[],                                             // Tactics: Team, Formation and Scout are the team page's own three views (#hz-view, src/ui-coach-tactics.js)
  fin:[['money', () => T_('Money'), () => true, () => false, () => clubMoneyShow()],
    ['tix', () => T_('Tickets'), () => wkPriced(clubJob), () => false, () => clubWorksOpen('tix')],
    ['sponsors', () => T_('Sponsors'), () => true, () => spFree(clubJob) > 0, () => clubSponsorsOpen()],
    ['day', () => T_('Fundraising'), () => clubMoneyBand(clubJob) === 'full' && !clubEventsWhy(clubJob), () => evToPick(clubJob), () => clubWorksOpen('day')]] };
const mnPages = (sec, nat) => (MN_PAGES[sec] || []).filter(([k, , there]) => (nat ? ['players', 'train'].includes(k) : true) && there());
const mnNeeds = (sec, nat) => mnPages(sec, nat).some(p => p[3]());
/* Squad's first page. On a nation's Squad Day it is the picking. */
function mnSquad() { const id = mnUpNow(); hzClear(); hcSquadOpen(id === 's-coach' && !hkWaits() ? 'pick' : 'view'); }
const mnUpNow = () => MN_ALL.find(id => $(id).hidden === false) || '';

/* The page drawn round: called as any screen comes up (showScreen, src/ui-match.js), and when what a dot or the row's end says has changed. */
function mnDraw(id = mnUpNow()) {
  if (!MN_ALL.includes(id) || !hcJob()) return;
  const s = $(id), on = mnOn(id), [sec, page] = mnAt(id), nat = mnNation(id), row = s.querySelector ? s.querySelector('.mn-row') : null, all = on && !(id === 's-coach') ? mnPages(sec, nat) : [], many = all.length > 1;
  s.classList.toggle('has-bar', on); s.classList.toggle('mn-many', many || (id === 's-coach-sheet' && hzTacOn()));
  if (row) {
    row.hidden = !many;
    row.innerHTML = !many ? '' : `<div class="seg mn-seg" role="group" aria-label="${mnName(sec, nat)}">${all.map(([k, say, , needs]) => { const dot = needs(), w = say(); return `<button data-page="${k}" aria-pressed="${k === page}"${dot ? ` aria-label="${esc(T_('{0}: {1}##a label and what it holds', w, mnWhy(k)))}"` : ''}><span data-hfit="11">${w}</span>${dot ? '<i class="mb-dot" aria-hidden="true"></i>' : ''}</button>`; }).join('')}</div>${mnEnd(id)}`;
    for (const b of row.querySelectorAll ? row.querySelectorAll('[data-page]') : []) b.addEventListener('click', () => { if (b.dataset.page !== page) mnGo(sec, b.dataset.page); });
  }
  for (const b of s.querySelectorAll ? s.querySelectorAll('.mb-tab[data-sec]') : []) {
    const k = b.dataset.sec, dot = k !== 'home' && k !== sec && !nat && k !== 'team' && (k !== 'fin' || mnMoney()) && mnNeeds(k, nat), d = b.querySelector('.mb-dot');
    b.hidden = k === 'fin' && (nat || !mnMoney()); if (k === sec) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    d.hidden = !dot; if (dot) b.setAttribute('aria-label', T_('{0}: {1}##a label and what it holds', mnName(k, nat), T_('Needs You##something to see to'))); else b.removeAttribute('aria-label');
  }
  for (const p of Object.keys(MN_PRE)) if (MN_PRE[p] === id && id !== 's-club' && id !== 's-coach') $(p + '-homew').textContent = MN_CLUB.includes(id) ? T_("Club##the club's own page") : mbarHome();
}
const mnName = (sec, nat) => (sec === 'home' ? (nat ? T_('Nation') : T_("Club##the club's own page")) : { squad:T_('Squad'), team:T_('Tactics'), fin:T_('Finances') }[sec]);
/* A page's dot in words, for a screen reader. */
const mnWhy = k => { const j = clubJob, n = k === 'market' ? clubBids(j).length : k === 'deals' ? cdEnding(j).length : k === 'sponsors' ? spFree(j) : 0; return k === 'market' ? TN_(n, '{0} Bid', '{0} Bids##for your players') : k === 'deals' ? TN_(n, '{0} Ending', '{0} Ending##contracts') : k === 'sponsors' ? TN_(n, '{0} to Sign', '{0} to Sign##sponsors') : k === 'day' ? T_('Pick an Idea') : (j.ready || []).length ? T_('Finished: {0}', T_(WK_NAMES[j.ready[0]])) : T_('Ground Full'); };
/* The row's end. */
function mnEnd(id) {
  const j = clubJob, box = (l, v, cls = '') => `<p class="mn-end${cls}"><span class="hz-sr">${l}</span><b>${v}</b></p>`;
  if (id === 's-club-market' || (id === 's-club-works' && wkView !== 'tix')) return box(T_('Money'), clubCoin(j.funds), j.funds < 0 ? ' red' : '');
  if (id !== 's-club-deals') return '';
  const full = clubMoneyBand(j) === 'full'; return `<p class="mn-end"><span>${T_('Wages')}</span> <b>${clubCoin(clubBill(j, j.stage === 'close')) + (full ? ' / ' + esc(clubMoneyNum(clubWageCap(j))) : '')}</b></p>`;
}
function mnGo(sec, page) { const p = (MN_PAGES[sec] || []).find(x => x[0] === page); if (!p) return false; if (sec !== 'squad' || page !== 'train') if (!mnNation(mnUpNow())) hcClubMode = true; p[4](); return true; }

/* The tabs: each is held by its own place alone, as they were (barTap). */
const MN_PRE = { cb:'s-club', hk:'s-coach', hq:'s-coach-squad', hz:'s-coach-sheet', cm:'s-club-money', lg:'s-club-leagues', mk:'s-club-market', dl:'s-club-deals', sp:'s-club-sponsors', wk:'s-club-works', tn:'s-club-train', ci:'s-club-info' };
for (const [p, id] of Object.entries(MN_PRE)) {
  const club = MN_CLUB.includes(id) || id === 's-club';
  barTap(p + '-home', () => { if (id === 's-club' || id === 's-coach') return; if (club) clubHubOpen(); else hcHubBack(); });
  barTap(p + '-squad', () => { if (id === 's-coach-squad') return; if (club) hcClubMode = true; mnSquad(); });
  barTap(id === 's-club' || id === 's-coach' ? p + '-play' : p + '-team', () => { if (id === 's-coach-sheet') { hzViewSet('players'); return; } if (club) hcClubMode = true; manageTeam(); });
  if (id !== 's-coach') barTap(p + '-fin', () => { if (id === 's-club-money') return; hcClubMode = true; clubMoneyShow(); });
}
barTap('hk-club', () => clubHubOpen());

/* ---------- the two cards that come up from the bar: Menu, and Play, Watch or Instant ---------- */
let mnFrom = null;
/* What the page's ? was: its rows' id (PAGE_HELP, src/page-help.js), or 'key' for the players' marks. '' with nothing to say. */
const mnHelpId = id => ({ 's-coach-squad':'key', 's-club-market':'market', 's-club-deals':'deals', 's-club-train':'train', 's-club-leagues':'leagues', 's-club-works':wkView, 's-club-info':'board', 's-club-money':'money', 's-club-sponsors':'sponsors',
  's-coach-sheet':{ players:'key', formation:'tactics', scout:'scout' }[hzView] }[id] || '');
function mnPop(id, from) {
  mnFrom = from || null; $(id).hidden = false; careerFit($(id));
  const go = DEFAULT_FOCUS[id](); if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(go); else if (go && go.focus) go.focus({ preventScroll:true });
}
/* Put away. back: the keyboard and the ring to the button it came from. */
function mnShut(back = true) {
  const up = ['m-menu', 'm-how'].find(id => $(id).hidden === false); if (!up) return false;
  $(up).hidden = true; setFocus(null); const b = mnFrom; mnFrom = null;
  if (back && b && b.focus) { b.focus({ preventScroll:true }); if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(b); }
  return true;
}
function mnMenuOpen(from) { $('mn-help').hidden = !mnHelpId(mnUpNow()); mnPop('m-menu', from); }
for (const b of document.querySelectorAll ? document.querySelectorAll('[data-mn-menu]') : []) b.addEventListener('click', () => mnMenuOpen(b));
$('mn-help').addEventListener('click', () => { const from = mnFrom, h = mnHelpId(mnUpNow()); mnShut(false); if (h === 'key') hcKeyOpen(from); else if (h) phOpen(h, from); });
$('mn-set').addEventListener('click', () => { mnShut(false); goHome(); homeOpen('settings', null, 'game'); });
$('mn-main').addEventListener('click', () => { mnShut(false); goHome($('b-manage')); });
for (const id of ['mn-close', 'hz-howx']) $(id).addEventListener('click', () => mnShut());
$('hz-how').addEventListener('click', e => { if (!careerTapEarly(e, hkSheetAt)) mnPop('m-how', $('hz-how')); });
for (const id of ['m-menu', 'm-how']) { $(id).hidden = true; $(id).addEventListener('click', e => { if (e.target === $(id)) mnShut(); }); }   // a tap beside it
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !mnShut()) return; if (e.preventDefault) e.preventDefault(); }, true);
Object.assign(DEFAULT_FOCUS, { 'm-menu':() => ($('mn-help').hidden ? $('mn-set') : $('mn-help')), 'm-how':() => $(HZ_STOPS[hzLayer()]) });

document.addEventListener('keydown', e => {             // Tab stays on the card
  const up = e.key === 'Tab' && ['m-menu', 'm-how'].find(id => $(id).hidden === false); if (!up) return;
  const L = [...$(up).querySelectorAll('button')].filter(b => !b.hidden), i = L.indexOf(document.activeElement); e.preventDefault();
  L[i < 0 ? 0 : (i + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus();
}, true);

/* A controller along the page row, and from it down into the page. */
function mnNav(el, dx, dy, cands) {
  if (!el || !el.closest) return null;
  const row = el.closest('.mn-seg');
  if (row && dx && !dy) return tabStep(el, dx, row, cands) || el;
  if (dy && !dx && !$('s-club-info').hidden) {         // Board: its lists that scroll, between the row and History
    const list = cands.find(c => c.matches('.ci-hist'));
    if (list && ((dy < 0 && el === $('ci-history')) || (dy > 0 && row))) return list;
    if (el.matches('.ci-hist')) return dy > 0 ? $('ci-history') : cands.find(c => c.matches('.mn-seg [aria-pressed="true"]')) || el;
  }
  if (el.closest('.mbar') && dx && !dy) return navNearest(cands.filter(c => c.closest('.mbar')), el, dx, 0) || el;
  return null;
}

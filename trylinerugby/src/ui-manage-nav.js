/* =========================================================
   Manage's menu (the owner, 29 Dec 2026: "I feel like we need to have club, squad, tactics, finances, something like that as top line menus"; of the first
   build, which had this bar at the foot and a row of pages at the top, "that's duplicating the menu on the top. So you can get rid of that", and "You might
   need a settings cog there as well"; then wireframe A, "Build A"). One line along the top of every page of Manage, and no other way about:
   - Home, a house at the very left (the owner, 30 Dec 2026: "management game needs a home icon top left continually"): the Club page, or with a nation alone the
     nation's, one tap from anywhere. Lit on it, and in no tab's list.
   - Club, Squad, Tactics and Finances (no Finances where there is no money), each always in its place, the one you are in lit with its page's name
     under it. A tap on one brings its pages down under it (MN_PAGES); one with a single page opens it. With both jobs a nation's pages have Nation in Club's
     place, which is its own page; a nation alone has none, as Home is that.
     A dot on a tab is something on a page there that needs you; in the list the page it is on says what: a bid, a contract ending, a sponsor's place free.
   - The cog: Help with This Page (what its ? was), Settings and Main Menu.
   - At the right only what the page itself needs: Skip Ahead and Pick Team on Club, Pick For Me, Play, Watch or Instant and Kick Off on Tactics, the money where
     it is spent, the wages against the limit on Contracts, Undo on Squad.
   Back is no button here: Escape, a controller's B and Android's Back put a list away, or go to the Club page, and from there to the main menu, by the page's own
   [data-back], which nobody sees.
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
/* Whose pages: a club's, or a nation's. With both jobs a nation's Squad and Tactics have a Nation tab, for its own page. */
const mnNation = id => id === 's-coach' || (!MN_CLUB.includes(id) && id !== 's-club' && !hcIsClub(hcJob()));
/* Where a page is: [its section, itself]. */
const mnAt = id => ({ 's-club':['home', 'home'], 's-coach':['home', 'home'], 's-club-leagues':['home', 'leagues'], 's-club-works':wkView === 'works' ? ['home', 'works'] : ['fin', wkView], 's-club-info':['home', 'board'],
  's-coach-squad':['squad', 'players'], 's-club-market':['squad', 'market'], 's-club-deals':['squad', 'deals'], 's-club-train':['squad', 'train'], 's-coach-sheet':['team', hzView],
  's-club-money':['fin', 'money'], 's-club-sponsors':['fin', 'sponsors'] }[id]);
/* A section's pages: [its name here, its words, is it there, what needs you on it, how it opens]. */
const MN_PAGES = {
  home:[['leagues', () => T_('Leagues'), () => true, () => false, () => clubLeaguesOpen()],
    ['works', () => T_('Staff & Ground##a tile'), mnMoney, () => (clubJob.ready || []).length > 0 || (clubWanted(clubJob) && !clubBuildWhy(clubJob, 'cap')), () => clubWorksOpen()],
    ['board', () => T_('Board'), () => true, () => false, () => clubInfoOpen()]],   // how it feels is on Home
  squad:[['players', () => T_('Players'), () => true, () => false, () => mnSquad()],
    ['market', () => T_('Transfers'), mnMoney, () => clubBids(clubJob).length > 0, () => clubMarketOpen()],
    ['deals', () => T_('Contracts'), mnMoney, () => cdEnding(clubJob).length > 0, () => clubDealsOpen()],
    ['train', () => T_('Training##the button on the team page'), () => [null, 'done'].includes(trnWhy(hcJob())), () => false, () => clubTrainOpen()]],
  team:[['players', () => T_('Team'), () => mnTacs(), () => false, () => mnTeam('players')],   // Tactics: the team page's three views (hzView, src/ui-coach-tactics.js)
    ['formation', () => T_('Formation'), () => mnTacs(), () => false, () => mnTeam('formation')],
    ['scout', () => T_('Scout'), () => mnTacs(), () => false, () => mnTeam('scout')]],
  fin:[['money', () => T_('Money'), () => true, () => false, () => clubMoneyShow()],
    ['tix', () => T_('Tickets'), () => wkPriced(clubJob), () => false, () => clubWorksOpen('tix')],
    ['sponsors', () => T_('Sponsors'), () => true, () => spFree(clubJob) > 0, () => clubSponsorsOpen()],
    ['day', () => T_('Fundraising'), () => clubMoneyBand(clubJob) === 'full' && !clubEventsWhy(clubJob), () => evToPick(clubJob), () => clubWorksOpen('day')]] };
const mnPages = (sec, nat) => (MN_PAGES[sec] || []).filter(([k, , there]) => (nat && sec !== 'team' ? ['players', 'train'].includes(k) : true) && there());
const mnNeeds = (sec, nat, but) => !(nat && sec !== 'team' && !MN_CLUB.includes(mnUpNow())) && mnPages(sec, nat).some(p => p[0] !== but && p[3]());   // but: the page you are on
/* Squad's first page. On a nation's Squad Day it is the picking. */
function mnSquad() { const id = mnUpNow(); hzClear(); hcSquadOpen(id === 's-coach' && !hkWaits() ? 'pick' : 'view'); }
/* Is the next thing a team sheet, with its three views: not Squad Day's picking, nor Kids. */
const mnTacs = () => !hkKids() && (clubLinked() ? (clubNationDue() ? headCoach : clubJob) : hcJob()).stage === 'tests';
function mnTeam(v) { if ($('s-coach-sheet').hidden) manageTeam(); if (!$('s-coach-sheet').hidden) hzViewSet(v); }   // a club's question may come first (clubNextGo)
/* Home: the club's page, or a nation's where that is the only job (a nation and a club each begun by itself are two jobs, joined or not). */
const mnTop = id => { if (!mnNation(id) || clubJob) clubHubOpen(); else hcHubOpen(); }, mnTopIs = id => id === 's-club' || (id === 's-coach' && !clubJob);
const mnUpNow = () => MN_ALL.find(id => $(id).hidden === false) || '';

/* The bar drawn for a page: called as any screen comes up (showScreen, src/ui-match.js), and when what a dot or the bar's end says has changed. */
function mnDraw(id = mnUpNow()) {
  if (!MN_ALL.includes(id) || !hcJob()) return;
  const s = $(id), on = mnOn(id), [sec, page] = mnAt(id), nat = mnNation(id), end = s.querySelector ? s.querySelector('.mn-end') : null;
  s.classList.toggle('has-bar', on); if (!on) return;
  if (end) { const [html, cls] = mnEnd(id); end.hidden = !html; end.innerHTML = html; end.className = 'mn-end' + cls; }
  for (const p of Object.keys(MN_PRE)) if (MN_PRE[p] === id) {
    if (id !== 's-club' && id !== 's-coach') $(p + '-homew').textContent = mnName('home', nat);
    const h = $(p + '-hm'); if (mnTopIs(id)) h.setAttribute('aria-current', 'page'); else if (h.removeAttribute) h.removeAttribute('aria-current');
  }
  for (const b of s.querySelectorAll ? s.querySelectorAll('.mb-tab[data-sec]') : []) {
    const k = b.dataset.sec, all = mnPages(k, nat), lit = k === sec && !mnTopIs(id), here = lit && all.find(p => p[0] === page), dot = !nat && (k !== 'fin' || mnMoney()) && mnNeeds(k, nat, lit ? page : ''), pg = b.querySelector('.mb-pg');
    b.hidden = k === 'fin' ? nat || !mnMoney() : k === 'home' && nat && !clubJob; if (lit) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    if (all.length > 1) { b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false'); } else { b.removeAttribute('aria-haspopup'); b.removeAttribute('aria-expanded'); }
    pg.textContent = here && all.length > 1 ? here[1]() : ''; pg.style.fontSize = ''; if (pg.scrollWidth > pg.clientWidth) pg.style.fontSize = '11px'; if (pg.scrollWidth > pg.clientWidth) pg.textContent = '';   // too long for the smallest phone: whole or not at all
    b.querySelector('.mb-dot').hidden = !dot; const name = [mnName(k, nat), here && all.length > 1 ? here[1]() : ''].filter(Boolean).join(', ');
    if (dot || (here && !pg.textContent && all.length > 1)) b.setAttribute('aria-label', dot ? T_('{0}: {1}##a label and what it holds', name, T_('Needs You##something to see to')) : name); else b.removeAttribute('aria-label');
    if (lit || (k === 'home' && mnTopIs(id))) s.setAttribute('aria-label', mnTopIs(id) ? T_('Home##the club page') : name);       // the page's heading is a screen reader's by this: its head is away
  }
}
const mnName = (sec, nat) => (sec === 'home' ? (nat ? T_('Nation') : T_("Club##the club's own page")) : { squad:T_('Squad'), team:T_('Tactics'), fin:T_('Finances') }[sec]);
/* What needs you on a page, in words: in the list, beside its name. */
const mnWhy = k => { const j = clubJob, n = k === 'market' ? clubBids(j).length : k === 'deals' ? cdEnding(j).length : k === 'sponsors' ? spFree(j) : 0; return k === 'market' ? TN_(n, '{0} Bid', '{0} Bids##for your players') : k === 'deals' ? TN_(n, '{0} Ending', '{0} Ending##contracts') : k === 'sponsors' ? TN_(n, '{0} to Sign', '{0} to Sign##sponsors') : k === 'day' ? T_('Pick an Idea') : (j.ready || []).length ? T_('Finished: {0}', T_(WK_NAMES[j.ready[0]])) : T_('Ground Full'); };
/* The bar's end: [what it holds, its class]. */
function mnEnd(id) {
  const j = clubJob;
  if (id === 's-club-market' || (id === 's-club-works' && wkView !== 'tix')) return [`<span class="hz-sr">${T_('Money')}</span><b>${clubCoin(j.funds)}</b>`, j.funds < 0 ? ' red' : ''];
  if (id !== 's-club-deals') return ['', ''];
  return [`<span>${T_('Wages')}</span> <b>${clubCoin(clubBill(j, j.stage === 'close')) + (clubMoneyBand(j) === 'full' ? ' / ' + esc(clubMoneyNum(clubWageCap(j))) : '')}</b>`, ''];
}
function mnGo(sec, page) { if (page === 'home') { mnTop(mnUpNow()); return true; } const p = (MN_PAGES[sec] || []).find(x => x[0] === page); if (!p) return false; if (sec !== 'squad' || page !== 'train') if (!mnNation(mnUpNow())) hcClubMode = true; p[4](); return true; }

/* The tabs: each is held by its own place alone, as they were (barTap). */
const MN_PRE = { cb:'s-club', hk:'s-coach', hq:'s-coach-squad', hz:'s-coach-sheet', cm:'s-club-money', lg:'s-club-leagues', mk:'s-club-market', dl:'s-club-deals', sp:'s-club-sponsors', wk:'s-club-works', tn:'s-club-train', ci:'s-club-info' };
const MN_GO = { home:() => hcHubOpen(), squad:() => mnSquad(), team:() => manageTeam(), fin:() => clubMoneyShow() };
for (const [p, id] of Object.entries(MN_PRE)) barTap(p + '-hm', () => { mnShut(false); if (!mnTopIs(id)) mnTop(id); });
for (const [p, id] of Object.entries(MN_PRE)) for (const sec of ['home', 'squad', 'team', 'fin']) {
  const b = $(p + '-' + (sec === 'team' && (p === 'cb' || p === 'hk') ? 'play' : sec)); if (!b) continue;
  barTap(b.id, () => {
    const nat = mnNation(id);
    if (mnPages(sec, nat).length > 1) { mnListOpen(sec, b); return; }
    mnShut(false); if (mnAt(id)[0] === sec) return;    // its only page is this one
    if (!nat) hcClubMode = true; MN_GO[sec](id);
  });
}

/* ---------- the cards that come down from the bar: a tab's pages, the cog's, and Play, Watch or Instant ----------
   Each hangs under what brought it, and the bar over it stays live: another tab changes the list, the same one puts it away. */
const MN_POPS = ['m-pages', 'm-menu', 'm-how'];
let mnFrom = null, mnPopAt = -Infinity;
/* What the page's ? was: its rows' id (PAGE_HELP, src/page-help.js), or 'key' for the players' marks. '' with nothing to say. */
const mnHelpId = id => ({ 's-coach-squad':'key', 's-club-market':'market', 's-club-deals':'deals', 's-club-train':'train', 's-club-leagues':'leagues', 's-club-works':wkView, 's-club-info':'board', 's-club-money':'money', 's-club-sponsors':'sponsors',
  's-coach-sheet':{ players:'key', formation:'tactics', scout:'scout' }[hzView] }[id] || '');
function mnPop(id, from) {
  const same = mnFrom === from && $(id).hidden === false; mnShut(false); if (same) { if (from.focus) from.focus({ preventScroll:true }); return; }
  mnFrom = from || null; mnPopAt = performance.now(); $(id).hidden = false; careerFit($(id));
  if (from && from.getBoundingClientRect) {
    const c = $(id).querySelector('.card'), r = from.getBoundingClientRect(), w = c.offsetWidth, m = parseFloat(getComputedStyle($(id)).paddingLeft) || 8, n = parseFloat(getComputedStyle($(id)).paddingRight) || 8;
    c.style.marginLeft = Math.max(0, Math.min(id === 'm-how' ? r.right - w : r.left, innerWidth - n - w) - m) + 'px'; from.setAttribute('aria-expanded', 'true');
  }
  const go = DEFAULT_FOCUS[id](); if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(go); else if (go && go.focus) go.focus({ preventScroll:true });
}
/* Put away. back: the keyboard and the ring to the button it came from. */
function mnShut(back = true) {
  const up = MN_POPS.find(id => $(id).hidden === false); if (!up) return false;
  $(up).hidden = true; setFocus(null); const b = mnFrom; mnFrom = null; if (b && b.setAttribute) b.setAttribute('aria-expanded', 'false');
  if (back && b && b.focus) { b.focus({ preventScroll:true }); if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(b); }
  return true;
}
/* A tab's pages, each with what needs you there. */
function mnListOpen(sec, b) {
  const id = mnUpNow(), nat = mnNation(id), [at, page] = mnAt(id);
  $('mn-card').setAttribute('aria-label', mnName(sec, nat));
  $('mn-list').innerHTML = mnPages(sec, nat).map(([k, say, , needs]) => `<button class="btn" data-page="${k}"${at === sec && k === page ? ' aria-current="page"' : ''}><span>${say()}</span>${needs() ? `<span class="mn-why"><i class="mb-dot" aria-hidden="true"></i>${mnWhy(k)}</span>` : ''}</button>`).join('');
  for (const p of $('mn-list').querySelectorAll ? $('mn-list').querySelectorAll('[data-page]') : []) p.addEventListener('click', () => { const [s, q] = mnAt(mnUpNow()), here = s === sec && q === p.dataset.page; mnShut(here); if (!here) mnGo(sec, p.dataset.page); });
  mnPop('m-pages', b);
}
function mnMenuOpen(from) { $('mn-help').hidden = !mnHelpId(mnUpNow()); mnPop('m-menu', from); }
for (const b of document.querySelectorAll ? document.querySelectorAll('[data-mn-menu]') : []) b.addEventListener('click', () => mnMenuOpen(b));
$('mn-help').addEventListener('click', () => { const from = mnFrom, h = mnHelpId(mnUpNow()); mnShut(false); if (h === 'key') hcKeyOpen(from); else if (h) phOpen(h, from); });
$('mn-set').addEventListener('click', () => { mnShut(false); goHome(); homeOpen('settings', null, 'game'); });
$('mn-main').addEventListener('click', () => { mnShut(false); goHome($('b-manage')); });
for (const id of ['mn-close', 'mn-listx', 'hz-howx']) $(id).addEventListener('click', () => mnShut());
$('hz-how').addEventListener('click', e => { if (!careerTapEarly(e, hkSheetAt)) mnPop('m-how', $('hz-how')); });
/* The second of a double tap on what brought a card goes no further, as on every card and screen (src/career-life.js): the card stays. Another tab's tap counts. */
document.addEventListener('click', e => { if (mnFrom && MN_POPS.some(m => $(m).hidden === false) && e.target && e.target.closest && e.target.closest('.mbar .btn') === mnFrom && careerTapEarly(e, mnPopAt)) { e.stopPropagation(); e.preventDefault(); } }, true);
for (const e of document.querySelectorAll ? document.querySelectorAll('.mb-side') : []) e.addEventListener('click', ev => { if (!ev.target.closest('#hz-how')) mnShut(false); }, true);   // a button at the bar's end puts a list away and does its own
for (const id of MN_POPS) { $(id).hidden = true; $(id).addEventListener('click', e => { if (e.target === $(id)) mnShut(); }); }   // a tap beside it
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !mnShut()) return; if (e.preventDefault) e.preventDefault(); }, true);
Object.assign(DEFAULT_FOCUS, { 'm-pages':() => $('mn-list').querySelector('[aria-current]') || $('mn-list').querySelector('button'), 'm-menu':() => ($('mn-help').hidden ? $('mn-set') : $('mn-help')), 'm-how':() => $(HZ_STOPS[hzLayer()]) });

document.addEventListener('keydown', e => {             // Tab stays on the card
  const up = e.key === 'Tab' && MN_POPS.find(id => $(id).hidden === false); if (!up) return;
  const L = [...$(up).querySelectorAll('button:not(.mb-back)')].filter(b => !b.hidden), i = L.indexOf(document.activeElement); e.preventDefault();
  L[i < 0 ? 0 : (i + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus();
}, true);

/* A controller along the bar. Off it into the page, and up to it, is the usual rule (navMove, src/input-devices.js), which comes up on the tab you are in. */
function mnNav(el, dx, dy, cands) {
  if (!el || !el.closest) return null;
  const bar = el.closest('nav.mbar');
  if (bar && dx && !dy) return navNearest(cands.filter(c => c.closest('nav.mbar')), el, dx, 0) || el;
  if (bar && dy < 0) return el;
  if (dy && !dx && !$('s-club-info').hidden) {         // Board: its lists that scroll, between the bar and History
    const list = cands.find(c => c.matches('.ci-hist'));
    if (list && ((dy < 0 && el === $('ci-history')) || (dy > 0 && bar))) return list;
    if (el.matches('.ci-hist')) return dy > 0 ? $('ci-history') : cands.find(c => c.matches('.mb-tab[aria-current]')) || el;
  }
  return null;
}

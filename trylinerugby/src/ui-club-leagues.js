/* =========================================================
   Leagues, a club's table page (the owner, 26 Dec 2026: "I'm in national league 2 north it's unclear what the structure look like. Let me see the league above and
   what's happening nationally so I can see what progress can look like"; the picture he approved). One screen, s-club-leagues, opened by Table on the Club page, on the
   club's own page and at the season's end:
   - On the left the ladder, the top league first: each league's place on it, who leads and how many go up, and yours in gold with where you stand. Every league of the
     job's chain, the ones under yours too. It scrolls inside itself, and opens with yours in view.
   - On the right the one tapped, yours to start with: its whole table (it scrolls inside itself, your own opened with your row in view) as it stands after as many rounds as yours has played, a line under the
     places that go up and one over those that go down, each with its word, your row in gold; and under it what the league brings: the rating of its clubs (clubNorm, on
     the scale of the shirts' numbers), its usual crowd (clubUsualCrowd) and its usual income a season (clubUsual). No money on Minis or Kids.
   - On yours, Results in the page's head has the season's games in the table's place, the latest first.
   Up and down are clubMoves' (src/club.js): none go up from the top league, none down from the lowest. A league of fewer rounds than yours ends first and says Final Table; with
   your season over they all have, as the ups and downs are settled by them (clubSeasonEnd). Every table is the game's own (clubTable: the fixtures' seeds), worked out as the
   page opens and kept while it is up; what a league brings is worked out when it is first shown. Nothing here is saved or drawn by chance.
   A nation's table is Head Coach's own page (s-coach-table, src/ui-coach.js).
   ========================================================= */
let lgAt = -Infinity, lgPick = 0, lgView = 'table', lgTables = new Map();   // the league shown, by its place in the chain; 'table' or 'results' (yours alone)

/* A league as it stands now: { rounds (played), of, over, rows }. */
function lgOf(i) {
  if (!lgTables.has(i)) {
    const job = clubJob, of = clubFixtures(job, i).length, rounds = job.stage === 'done' ? of : Math.min(clubLastRound(job), of);
    lgTables.set(i, { rounds, of, over:rounds === of, rows:clubTable(job, i, rounds) });
  }
  return lgTables.get(i);
}
const lgRating = k => overallOf(clubNorm(k));          // the league's clubs, as the number on a shirt reads
const lgTeam = id => clubTeam({ ...clubJob, cat:'men' }, id), lgName = id => sideName(lgTeam(id));   // a club by its own name: over a women's league every one of them would say Women, as the page's head does
/* Who leads it, or where you are in yours. */
function lgSays(i) {
  const L = lgOf(i), mine = i === clubYour(clubJob), k = mine ? L.rows.findIndex(r => r.id === clubJob.id) : 0, r = L.rows[k], n = r.Pts;
  if (!L.rounds) return TN_(L.rows.length, '{0} Club', '{0} Clubs');
  if (!mine) return L.over ? TN_(n, '{1} won it, {0} point', '{1} won it, {0} points', lgName(r.id)) : TN_(n, '{1} lead, {0} point', '{1} lead, {0} points', lgName(r.id));
  if (!k) return L.over ? TN_(n, 'You won it, {0} point', 'You won it, {0} points') : TN_(n, 'You lead, {0} point', 'You lead, {0} points');
  return L.over ? TN_(n, 'You finished {1}, {0} point', 'You finished {1}, {0} points', ordinal(k + 1)) : TN_(n, 'You are {1}, {0} point', 'You are {1}, {0} points', ordinal(k + 1));
}
const lgRound = i => { const L = lgOf(i); return !L.rounds ? T_('Before Round 1') : L.over ? T_('Final Table') : T_('After Round {0}', L.rounds); };

function clubLeaguesOpen() {
  if (!clubJob) return false;
  lgTables = new Map(); lgPick = Math.max(0, clubYour(clubJob)); lgView = 'table'; lgAt = performance.now();
  renderClubLeagues(); careerShow('s-club-leagues'); lgFit();
  const on = lgRung(lgPick), box = $('lg-ladder'); if (on && on.getBoundingClientRect) box.scrollTop += on.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom + 2;   // yours at the foot of the ladder, the leagues over it in view
  lgMine();
  return true;
}
const lgRung = i => ($('lg-ladder').querySelector ? $('lg-ladder').querySelector(`[data-lg="${i}"]`) : null);
/* Your row in the middle of your own table, where it is not in view: once the page is up and the names are fitted. */
function lgMine() {
  const box = $('lg-list'), me = box && box.querySelector ? box.querySelector('li.me') : null; if (!me || !me.getBoundingClientRect) return;
  const a = box.getBoundingClientRect(), r = me.getBoundingClientRect(); if (r.top < a.top || r.bottom > a.bottom) box.scrollTop += (r.top + r.bottom - a.top - a.bottom)/2;
}
function lgFit() { if (!$('s-club-leagues').hidden) hzFitAll($('s-club-leagues')); }
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', lgFit);

function renderClubLeagues() {
  const job = clubJob, you = clubYour(job), n = job.chain.length;
  $('lg-eyebrow').textContent = sideName(clubSide(job)) + ' · ' + T_('Season {0}', job.year);
  $('lg-ladder').innerHTML = job.chain.map((c, i) => {
    const up = clubMoves(job, i).up, mine = i === you;
    return `<li><button class="lg-rung${mine ? ' me' : ''}" data-lg="${i}" aria-pressed="${i === lgPick}"><i class="lg-n">${n - i}</i><b data-hfit="12">${esc(clubDivName(c.k))}</b><span class="lg-say" data-hfit="11">${esc(lgSays(i))}</span><em>${mine ? `<span>${T_('You##your league')}</span>` : ''}<span>${up ? T_('{0} up##clubs', up) : T_('Top##the highest league')}</span></em></button></li>`;
  }).reverse().join('');
  lgSide();
}
/* The league picked: its head, its table or your results, and what it brings. */
function lgSide() {
  const job = clubJob, i = lgPick, mine = i === clubYour(job), k = job.chain[i].k, L = lgOf(i), res = mine && lgView === 'results';
  $('lg-views').hidden = !mine || !L.rounds;
  for (const b of $('lg-views').querySelectorAll ? $('lg-views').querySelectorAll('[data-view]') : []) b.setAttribute('aria-pressed', String(b.dataset.view === lgView));
  const facts = [[T_('Average Rating'), lgRating(k)], [T_('Usual Crowd'), langNum(clubPeople(job, clubUsualCrowd(job, i)))], ...(clubHasMoney(job) ? [[T_('Money a Season'), clubCoin(clubUsual(job, i).income)]] : [])];
  $('lg-side').innerHTML = `<div class="lg-top"><b data-hfit="13">${esc(clubDivName(k))}</b><span>${esc(lgRound(i))}</span></div><ol class="lg-list" id="lg-list" data-scroll tabindex="0" aria-label="${esc(clubDivName(k) + ', ' + (res ? T_('Results') : T_('Table##league')))}">${res ? lgResults() : lgRows(i)}</ol>
    <div class="lg-bring">${facts.map(([l, v]) => `<div><small data-hfit="11">${l}</small><b>${v}</b></div>`).join('')}</div>`;
}
const lgBar = t => `<i class="lg-kit" style="--k:${HEX.test(t.kit) ? t.kit : '#888888'}"></i>`;
function lgRows(i) {
  const job = clubJob, L = lgOf(i), go = clubMoves(job, i), n = L.rows.length;
  return L.rows.map((r, k) => {
    const t = lgTeam(r.id), line = !L.rounds ? '' : k === go.up - 1 ? 'up' : k === n - go.down ? 'down' : '';
    return `<li class="${[r.id === job.id ? 'me' : '', line].filter(Boolean).join(' ')}"><span class="lg-r">${L.rounds ? k + 1 : '–'}</span>${lgBar(t)}<span class="lg-nm" data-hfit="11">${esc(sideName(t))}</span><span class="lg-w">${T_('{0} won##games', r.W)}</span><b>${r.Pts}</b>${line ? `<em>${line === 'up' ? T_('Up##promotion') : T_('Down##relegation')}</em>` : ''}</li>`;
  }).join('');
}
/* Your games in the league so far, the latest first: the other club, the round and where, and how it went, your score first. */
function lgResults() {
  const job = clubJob, i = clubYour(job), fx = clubFixtures(job, i), out = [];
  for (let r = lgOf(i).rounds - 1; r >= 0; r--) {
    const f = fx[r].findIndex(p => p.includes(job.id)); if (f < 0) continue;
    const g = clubResult(job, i, r, f, fx), home = g.h === job.id, us = home ? g.hs : g.as, them = home ? g.as : g.hs, t = lgTeam(home ? g.a : g.h);
    out.push(`<li class="lg-res${us > them ? ' won' : ''}"><span class="lg-r">${r + 1}</span>${lgBar(t)}<span class="lg-nm" data-hfit="11">${esc(sideName(t))}</span><span class="lg-w">${home ? T_('Home') : T_('Away')}</span><span class="lg-w">${us > them ? T_('Won') : us < them ? T_('Lost') : T_('Drawn')}</span><b>${us} – ${them}</b></li>`);
  }
  return out.join('');
}

/* ---------- the taps ---------- */
function lgTap(i) {
  if (!clubJob || !clubJob.chain[i] || i === lgPick) return;
  lgPick = i; lgView = 'table';
  for (const b of $('lg-ladder').querySelectorAll ? $('lg-ladder').querySelectorAll('[data-lg]') : []) b.setAttribute('aria-pressed', String(+b.dataset.lg === i));
  lgSide(); lgFit(); lgMine();
}
function lgTab(view) { if (!['table', 'results'].includes(view) || view === lgView || lgPick !== clubYour(clubJob) || !lgOf(lgPick).rounds) return; lgView = view; lgSide(); lgFit(); lgMine(); }
$('lg-ladder').addEventListener('click', e => { const b = e.target.closest('[data-lg]'); if (b && !careerTapEarly(e, lgAt)) lgTap(+b.dataset.lg); });
$('lg-views').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b && !careerTapEarly(e, lgAt)) lgTab(b.dataset.view); });
clubTap('lg-back', () => lgAt, () => hcHubBack());

/* A controller: the ladder is one column, so Up and Down go rung by rung; across to the table (it scrolls), and back to the league it is of. Over both, the head. */
function lgNav(el, dx, dy, cands) {
  if (!el || !el.closest) return null;
  const S = $('s-club-leagues'), on = S.querySelector('.lg-rung[aria-pressed="true"]'), list = $('lg-list'), tab = $('lg-views').querySelector('[aria-pressed="true"]'), can = b => (b && cands.includes(b) ? b : null);
  if (el.classList.contains('lg-rung')) {
    const all = [...S.querySelectorAll('.lg-rung')], at = all.indexOf(el);
    return dy ? all[at + dy] || (dy < 0 ? $('lg-back') : el) : dx > 0 ? can(list) || can(tab) || $('lg-back') : el;
  }
  if (el === list) return dx < 0 ? on : dx > 0 ? el : dy < 0 ? can(tab) || $('lg-back') : el;
  if (dy > 0) return can(list) || on;
  return dy < 0 ? el : null;                           // along the head as anywhere
}
CLUB_SCREENS.push('s-club-leagues');                   // Escape is its Back (src/ui-club.js)
DEFAULT_FOCUS['s-club-leagues'] = () => lgRung(lgPick) || $('lg-back');

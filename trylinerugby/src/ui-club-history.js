/* =========================================================
   The club's history on screen (the rules: src/club-history.js; the wireframes the owner approved, 24 Dec 2026):
   - History, a button on the club's page: Records (the players' and the club's own) and Hall of Fame (a column a shirt, the best three at
     each), Back to the club's page. The fees are left out where the club has no money (Minis and Kids).
   - The season-end paper, Career's Touchline Gazette: once, after the board's verdict and before the close season. The top player in the
     club's colours, the headline, the finish, and, where there is one, the season's record and who left. Continue goes on.
   ========================================================= */
let hlAt = -Infinity, cpAt = -Infinity, hlView = 'rec';
const hlCount = (of, n) => (of === 'tries' ? TN_(n, '{0} try', '{0} tries') : of === 'tackles' ? TN_(n, '{0} tackle', '{0} tackles') : TN_(n, '{0} goal', '{0} goals'));
const hlScore = (a, b) => a + '\u2013' + b;
const hlRow = (label, what, more = '') => `<li><span data-fit>${label}</span><b data-fit>${what}${more ? ` <small>${more}</small>` : ''}</b></li>`;
const HL_NONE = '\u2013';

let hlHub = false;                                     // opened from the Club page itself, so Back is there; else the board's page
function clubHistOpen(hub = false) { hlHub = hub === true; hlView = 'rec'; hlAt = performance.now(); renderClubHist(); careerShow('s-club-history'); }
function clubHistTab(view) { if (view === hlView) return; hlView = view; renderClubHist(); careerFit($('s-club-history')); }
function renderClubHist() {
  const job = clubJob;
  $('hl-eyebrow').textContent = clubLeague(job) + ' · ' + T_('Season {0}', job.year);
  $('hl-rec').setAttribute('aria-pressed', String(hlView === 'rec')); $('hl-hall').setAttribute('aria-pressed', String(hlView === 'hall'));
  $('hl-line').hidden = hlView !== 'hall' || clubHist(job).hall.length > 0; $('hl-line').textContent = T_('The best three at each shirt, from players who leave with {0} games or more.', HALL.games);
  $('hl-body').className = hlView === 'rec' ? 'hy-lists hl-recs' : 'hl-hall';
  $('hl-body').innerHTML = hlView === 'rec' ? hlRecords(job) : hlHall(job);
}
function hlRecords(job) {
  const H = clubHist(job), season = y => (y ? esc(T_('Season {0}', y)) : '');
  const who = r => { const m = r.id && hcMan(job, r.id); return esc(m ? hcName(m) : r.s); };   // a player still here by the name he goes by now
  const men = CLUB_REC.map(k => (H.p[k] ? hlRow(T_(CLUB_REC_NAMES[k]), who(H.p[k]), H.p[k].n) : hlRow(T_(CLUB_REC_NAMES[k]), HL_NONE))).join('');
  const fee = k => hlRow(T_(CLUB_REC_NAMES[k]), H[k] ? clubCoin(H[k].n) : HL_NONE);
  const club = hlRow(T_(CLUB_REC_NAMES.win), H.win ? hlScore(H.win.us, H.win.them) : HL_NONE, H.win ? season(H.win.y) : '')
    + hlRow(T_(CLUB_REC_NAMES.run), H.run.n ? esc(TN_(H.run.n, '{0} game', '{0} games')) : HL_NONE)
    + hlRow(T_('Highest Finish'), H.fin ? ordinal(H.fin.place) : HL_NONE, H.fin ? season(H.fin.y) : '') + (H.fin ? `<li class="hl-lg"><span data-fit="wrap">${esc(clubDivName(H.fin.k))}</span></li>` : '')   // the league it was in: 8th a level up is above 1st below it
    + (clubHasMoney(job) ? fee('paid') + fee('got') : '');
  return `<div class="hy-list"><p class="lbl">${T_('Players')}</p><ul class="ci-rows">${men}</ul></div><div class="hy-list"><p class="lbl">${T_('Club##the club’s own records')}</p><ul class="ci-rows">${club}</ul></div>`;
}
function hlHall(job) {
  const hall = clubHist(job).hall, shirt = jersey(clubSide(job));
  return [1, 2, 3, 4, 5, 6, 7].map(pos => {
    const at = clubHallAt(hall, pos), name = hkShirtName(pos);
    const tile = x => (x ? `<li>${shirt}<b data-fit>${esc(x.s)}</b><span data-fit>${esc(TN_(x.g, '{0} game', '{0} games'))}</span></li>` : '<li class="none" aria-hidden="true"></li>');
    return `<div class="hl-col"><p class="lbl" data-fit="wrap">${esc(name)}</p><ul aria-label="${esc(name)}">${Array.from({ length:HALL.keep }, (_, i) => tile(at[i])).join('')}</ul></div>`;
  }).join('');
}

/* ---------- the season-end paper ---------- */
const clubPaperWaiting = job => job.stage === 'close' && !!(job.hist && job.hist.news);
function clubPaperOpen(sound = false) {
  cpAt = performance.now(); renderClubPaper(); careerShow('s-club-paper');
  if (squadFacesOn()) drawPressPortrait($('cp-paper'), { photo:clubPaperPhoto(clubJob) });
  if (sound) menuSound('press');
}
/* The picture: the season's top player, with the face his team sheet has (squadFaceOf, src/squad-face.js); a paper saved before it kept his id, the
   skin and hair that shirt has on the pitch (lookOf, src/looks.js). An adult's photo: on Juniors, Minis and the Kids level the club's shirt stands
   there, as on the team sheet (squadFacesOn). */
function clubPaperPhoto(job) {
  const N = clubHist(job).news, me = clubSide(job), n = N.top ? N.top.pos : 7, name = String(me.key || me.name || me.id), h = lookHash(name), deal = tag => (Math.floor(lookDeal(name, tag, n)*6/7) + h) % 6;
  const id = N.top && N.top.id, f = id ? squadFaceOf(hcMan(job, id) || { id }, job) : null;
  if (f) return { ...pressPortrait(me, { g:job.cat === 'women' ? 1 : 0, skin:0, hair:f.hair }, n, N.top.s), cell:f.cell };
  return pressPortrait(me, { g:job.cat === 'women' ? 1 : 0, skin:deal('skin'), hair:deal('hair') }, n, N.top ? N.top.s : '');
}
function renderClubPaper() {
  const job = clubJob, N = clubHist(job).news, me = clubSide(job), side = sideName(me), P = clubPaperPhoto(job);
  const told = N.rec && (clubHasMoney(job) || !['paid', 'got'].includes(N.rec.k));   // Kids switched on with a fee's paper waiting: no fee
  const rec = told && T_(CLUB_REC_NAMES[N.rec.k]), num = N.rec && (N.rec.k === 'win' ? hlScore(N.rec.n, N.rec.m) : ['paid', 'got'].includes(N.rec.k) ? clubCoin(N.rec.n) : N.rec.n), R = told && clubHist(job).p[N.rec.k];   // a player's record names him: Most Goals 56 under another man's name read as the top player's
  const rows = hlRow(T_('Finished##a place in the table'), esc(T_('{0} of {1}##a place in the table', ordinal(N.place), N.n)))
    + (N.top ? hlRow(T_('Top Player'), esc(N.top.s), esc(hlCount(N.top.of, N.top.n))) : '')
    + (rec ? hlRow(T_('New Record'), rec, (R ? esc(R.s) + ' ' : '') + num).replace('<b data-fit>', R ? '<b data-fit="wrap">' : '<b data-fit>') : '')
    + (N.left ? hlRow(T_('Left the Club##a player who has gone'), esc(N.left.s), esc(TN_(N.left.g, '{0} game for you', '{0} games for you'))) : '');
  $('cp-paper').innerHTML = `<p class="cp-mast">The Touchline Gazette</p><div class="cp-photo" style="--club:${P.kit};--stripe:${P.trim}">${squadFacesOn() ? '<canvas class="press-model" width="380" height="252" aria-hidden="true"></canvas>' : `<div class="cp-kit">${careerShirt(me, N.top ? N.top.pos : null, 'big')}</div>`}${N.top ? `<span>${esc(N.top.s)} · #${N.top.pos}</span>` : ''}</div>`
    + `<div class="cp-story"><h2 id="cp-title">${esc(T_(CLUB_PAPER[N.say], side, ordinal(N.place)))}</h2><ul>${rows}</ul></div>`;
}
function clubPaperGo() { if (!clubJob) return; clubHistRead(clubJob); save(); clubHubOpen(true); }

clubTap('ci-history', () => ciAt, () => clubHistOpen());
clubTap('hl-back', () => hlAt, () => (hlHub ? clubHubOpen() : clubInfoOpen()));
clubTap('hl-rec', () => hlAt, () => clubHistTab('rec'));
clubTap('hl-hall', () => hlAt, () => clubHistTab('hall'));
clubTap('cp-go', () => cpAt, () => clubPaperGo());
CLUB_SCREENS.push('s-club-history', 's-club-paper');   // Escape is their Back; the paper's is its Continue (src/ui-club.js)
Object.assign(DEFAULT_FOCUS, { 's-club-history':() => $(hlView === 'rec' ? 'hl-rec' : 'hl-hall'), 's-club-paper':() => $('cp-go') });

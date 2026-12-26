/* =========================================================
   Club 3's screens (src/club-call.js): the Call, the two-card hub and the hub's Next across both jobs, the Union Watch bar.
   - The Call (s-club-call): a full screen in the nation's kit colours, its shirt and no flag. "{Nation} want you as Head Coach. Take the
     job alongside {Club}?" Take Both Jobs, or Not Yet, and what Not Yet does (Union Watch to 60, the Call again at 100: the owner, 26 Dec 2026);
     a union with no side of its own picks one of the twelve on it. Its Back leaves it
     waiting, for the next time the hub opens.
   - The hub with both jobs: two cards, the club's and the nation's, each with its next fixture (the club's opens the club's own page, the
     nation's the national hub), and one Next for whichever comes first in the calendar: Pick Team for a club game, Pick Squad or Pick
     Team for the nation's Squad Day or Test, a window's end straight on its own screen. Squad and Table are the job's whose turn it is, as
     the title over them is; the club's are on its own page too (Club), whoever is next.
   - One close season: the club's, with the nation's in a few lines beside it and a button to the nation's own, where its Under-20s are
     promoted (Stage 6a) and its rivals' news is (Stage 6b). Start Season on either starts both.
   - Without the national job: a Union Watch bar under the club's card (a national job started on its own shows there instead), its rule
     on the club's own page.
   Every button is held for a moment as its screen comes up (careerTapEarly); Back is data-back, so Escape and a controller's B reach it.
   ========================================================= */
let ccAt = -Infinity, ccPick = null;

/* ---------- the hub ---------- */
/* Next on the hub: the club's game, or the nation's step where it comes first. */
function clubNextGo() {
  if (clubNationDue()) {
    hcClubMode = false;                                // the national job's screens (hcJob)
    const hc = headCoach;
    if (hc.stage === 'squad') hcSquadOpen('pick'); else if (hc.stage === 'tests') hcSheetOpen(); else hcHubOpen();   // a window's end or the close season: the nation's own screen
    return;
  }
  hcSheetOpen();
}
/* At the club's season's end with both jobs: is the nation's summer still to come before the close season? Its Squad Day is what Continue
   brings (the review of Club 3: the button said Close Season). */
const clubNatBeforeClose = job => clubLinked() && headCoach.stage === 'squad' && clubKeyLess(hcKeyOf(headCoach, job), [job.year, 99]);
/* What the club runs sits under the club's card (clubDeskHtml, src/ui-club.js: its money, contracts and the rest, a tile each), never on the nation's.
   A job's card in the two-card hub: its shirt, which job, its name, where it stands and its next fixture. */
function clubJobCard(id, side, lbl, sub, next) {
  return `<button class="cb-job" id="${id}">${jersey(side)}<span class="cb-jt"><span class="lbl" data-fit>${lbl}</span><b data-fit>${esc(sideName(side))}</b><span class="cb-js" data-fit="wrap">${esc(sub)}</span>${next ? `<span class="cb-jn" data-fit="wrap">${esc(next)}</span>` : ''}</span></button>`;
}
/* When the nation's step is not the next one: who, and after which of the club's rounds, never "Round 1 v Wales" ten rounds ahead of it (played through,
   25 Dec 2026). The Summer Tests and the World Cup come after the league. */
function clubNatWhen(job, hc) {
  if (clubNationDue() || job.stage !== 'tests' || hc.stage === 'close' || hc.stage === 'done') return hcFix(hc);
  const [S, w] = hcKeyOf(hc, job), f = hcAhead(hc), when = S > job.year ? T_('Next Season') : w >= 80 ? T_('After the League') : T_('After Round {0}', Math.ceil(w));
  return (f ? T_('v {0}', listName(f.teams[f.opp])) + ' · ' : '') + when;
}
function clubTwoHtml(job, hc) {
  const place = job.stage === 'tests' && clubGames(job) ? ' · ' + ordinal(clubPlaceNow(job)) : '';
  const nat = catSide(hcNation(hc), hcCat(hc));
  return `<div class="cb-two">${clubJobCard('cb-jclub', clubSide(job), T_("Club##the club's own page"), clubLeague(job) + place, clubFix(job))}${clubDeskHtml(job)}${clubJobCard('cb-jnat', nat, T_('Nation'), T_(HC_WINDOWS[hc.win] || HC_WINDOWS.champ) + ' · ' + T_('Year {0}', hc.year), clubNatWhen(job, hc))}</div>`;
}
/* Under the club's card without the national job: Union Watch's bar, or a national job held on its own. */
function clubNationRow(job) {
  if (headCoach && hcNation(headCoach)) {
    const nat = catSide(hcNation(headCoach), hcCat(headCoach));
    return `<button class="cb-uw" id="cb-uw"><span class="lbl" data-fit>${T_('Nation')}</span><b data-fit>${esc(sideName(nat))}</b></button>`;
  }
  const v = clamp(job.uw | 0, 0, CLUB_UW.max);
  return `<button class="cb-uw" id="cb-uw" aria-label="${esc(T_('Union Watch {0} of 100', v))}"><span class="lbl" data-fit>${T_('Union Watch')}</span><span class="cb-bar" aria-hidden="true"><i style="width:${v}%"></i></span><b aria-hidden="true">${v}</b></button>`;
}
/* The hub's left side and its Next, as the calendar has them (renderClubHub, src/ui-club.js). */
function clubHubCall(job) {
  const two = clubLinked();
  if (two) {
    $('cb-card').innerHTML = clubTwoHtml(job, headCoach);
    $('cb-jclub').addEventListener('click', e => { if (!careerTapEarly(e, cbAt)) clubInfoOpen(); });
    $('cb-jnat').addEventListener('click', e => { if (!careerTapEarly(e, cbAt)) hcHubOpen(); });
  } else {
    $('cb-card').insertAdjacentHTML('beforeend', clubNationRow(job));
    $('cb-uw').addEventListener('click', e => { if (careerTapEarly(e, cbAt)) return; if (headCoach) hcHubOpen(); else clubInfoOpen(); });
  }
  $('s-club').classList.toggle('cb-both', two);
  $('cb-table').textContent = clubNationDue() ? hcTableName(headCoach) : T_('Table##league');
  if (!clubNationDue()) { $('cb-play').textContent = T_('Pick Team'); return; }
  const hc = headCoach, f = hcAhead(hc);
  $('cb-eyebrow').textContent = hcEyebrow(hc);
  $('cb-title').textContent = hc.stage === 'squad' ? T_('Squad Day') : f ? f.label : T_('Year {0}', hc.year);
  $('cb-line').textContent = ''; $('cb-line').hidden = true;
  $('cb-next').innerHTML = f ? careerFixtureHtml(f).replace(/data-fit>([^<]*)</g, (x, n) => `data-fit="wrap">${hkWbr(n)}<`) : '';
  $('cb-play').textContent = hc.stage === 'squad' ? T_('Pick Squad') : T_('Pick Team');
}

/* ---------- one close season for both jobs ---------- */
/* On the club's close season (renderHcClose, src/ui-coach.js): the nation's in a few lines, who retired and who is thinking of it, who of its
   Under-20s has a last chance, and a way into the nation's own (its Under-20s to promote, the swap, its rivals, its Progress), where Start
   Season starts both as it does here, and Back comes back. */
function clubNatHtml(N) {
  const R = N.report || {}, kids = hkKids(), names = list => list.map(hcName).join(', ');
  const row = (say, cls = '') => `<p class="hy-none${cls}" data-fit="wrap">${esc(say)}</p>`;
  const rt = kids ? [] : N.pool.filter(m => m.rt).sort((a, b) => b.caps - a.caps || a.id - b.id), last = kids ? [] : (N.youth || []).filter(m => m.age >= HC.u20.out);
  const young = kids ? (R.academy || []).map(id => hcMan(N, id)).filter(Boolean) : [];
  return `<div class="hy-list hy-nat"><div class="hy-nt"><p class="lbl" data-fit>${esc(sideName(hkMe(N)) + ' · ' + T_('Year {0}', N.year))}</p>${row((R.retired || []).length ? T_('Retired: {0}', R.retired.map(x => x.s).join(', ')) : T_('Nobody retired.'))}${rt.length ? row(T_('Thinking of Retiring: {0}', names(rt)), ' hy-rt') : ''}${young.length ? row(T_('Academy: {0}', names(young))) : ''}${last.length ? row(T_('Last Chance: {0}', names(last))) : ''}</div><button class="btn" id="hy-natgo">${kids ? T_('Nation') : T_('Under-20s')}</button></div>`;
}
function clubNatBind() { const b = $('hy-natgo'); if (b) b.addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) clubNatClose(); }); }
const clubNatClosing = () => clubLinked() && !hcClubMode && headCoach.stage === 'close' && clubJob.stage === 'close';
/* The nation's own close season, from the club's. */
function clubNatClose() {
  if (!clubLinked() || headCoach.stage !== 'close') return false;
  hcClubMode = false;                                  // the national job's screens (hcJob); Back is the club's hub, which sets it again
  hkCloseAt = performance.now(); renderHcClose(); careerShow('s-coach-close');
  return true;
}

/* ---------- the Call ---------- */
function clubCallOpen() {
  const opts = clubCallNations(clubJob);
  ccPick = opts[0] ? opts[0].id : null;
  ccAt = performance.now(); renderClubCall(); careerShow('s-club-call');
  menuSound('applause', 1);
}
function renderClubCall() {
  const job = clubJob, opts = clubCallNations(job), own = !!hcNationOf(job.union, job.cat), t = opts.find(x => x.id === ccPick) || opts[0];
  if (!t) return;
  const side = catSide(t, job.cat), el = $('s-club-call');
  el.style.setProperty('--k', HEX.test(side.kit) ? side.kit : '#2050b0'); el.style.setProperty('--t', HEX.test(side.trim) ? side.trim : '#f2efe6');
  $('cc-eyebrow').textContent = T_('The Call');
  $('cc-title').innerHTML = careerWbr(esc(own ? T_('{0} want you as Head Coach.', sideName(side)) : T_('Pick a Nation to Coach')));   // Japanese breaks after a particle, never mid-word
  $('cc-line').innerHTML = `${esc(T_('Take the job alongside {0}?', sideName(clubSide(job))))}<span class="cc-later">${esc(T_('Not Yet drops Union Watch to {0}. The Call comes again at {1}.', CLUB_UW.back, CLUB_UW.max))}</span>`;   // what Not Yet does, before it is tapped (the owner, 26 Dec 2026)
  $('cc-body').innerHTML = own ? `<span class="cc-shirt">${jerseyRated(side)}</span>`
    : `<div class="cc-nats" role="group" aria-label="${esc(T_('Pick a Nation to Coach'))}">${opts.map(n => { const s = catSide(n, job.cat); return `<button class="team cc-nat" data-n="${n.id}" aria-pressed="${n.id === t.id}">${jersey(s)}<span class="tname" data-fit>${esc(listName(s))}</span></button>`; }).join('')}</div>`;   // England for a women's club too: twelve names of Women ran out of their boxes at 568x320
  for (const b of $('cc-body').querySelectorAll ? $('cc-body').querySelectorAll('[data-n]') : []) b.addEventListener('click', e => { if (careerTapEarly(e, ccAt)) return; ccPick = b.dataset.n; renderClubCall(); });
  careerFit(el);
}
function clubCallGo() {                                // Take Both Jobs
  if (!clubCallTake(ccPick)) return false;
  menuSound('cheer');
  clubHubOpen(true);
  return true;
}
function clubCallLater() {                             // Not Yet
  if (!clubCallNotYet()) return false;
  clubHubOpen();
  return true;
}
clubTap('cc-take', () => ccAt, clubCallGo);
clubTap('cc-not', () => ccAt, clubCallLater);
clubTap('cc-back', () => ccAt, () => manageOpen('club'));
CLUB_SCREENS.push('s-club-call');                      // Escape is its Back (src/ui-club.js)
Object.assign(DEFAULT_FOCUS, { 's-club-call':() => $('cc-take') });

/* =========================================================
   Club 3's screens (src/club-call.js): the Call, the two-card hub and the hub's Next across both jobs, the Union Watch bar.
   - The Call (s-club-call): a full screen in the nation's kit colours, its shirt and no flag. "{Nation} want you as Head Coach. Take the
     job alongside {Club}?" Take Both Jobs, or Not Yet, and what Not Yet does (Union Watch to 60, the Call again at 100: the owner, 26 Dec 2026);
     a union with no side of its own picks one of the twelve on it. Its Back leaves it
     waiting, for the next time the hub opens.
   - The Club page with both jobs: the nation is its sixth tile, with when it plays next (the national hub), and what comes next is said under the
     club's name. Team is whichever comes first in the calendar: a club game, or the nation's Squad Day or Test, a window's end straight on its own
     screen. Squad and Table are the club's, as the page is; the nation's are on its own page.
   - One close season: the club's, with the nation's in a few lines beside it and a button to the nation's own, where its Under-20s are
     promoted (Stage 6a) and its rivals' news is (Stage 6b). Start Season on either starts both.
   - Without the national job: Union Watch there (a national job started on its own shows there instead), its rule on the club's own page.
   Every button is held for a moment as its screen comes up (careerTapEarly); Back is data-back, so Escape and a controller's B reach it.
   ========================================================= */
let ccAt = -Infinity, ccPick = null;

/* ---------- the hub ---------- */
/* Team, with a club: its game, or the nation's step where it comes first. */
function clubNextGo() {
  if (clubNationDue()) {
    hcClubMode = false; hkNatHub = true;               // the national job's screens (hcJob), and its page the first of the three: the bar says whose match this is
    const hc = headCoach;
    if (hc.stage === 'squad') hcSquadOpen('pick'); else if (hc.stage === 'tests') hcSheetOpen(); else hcHubOpen();   // a window's end or the close season: the nation's own screen
    return;
  }
  if (clubJob.stage !== 'tests') { clubHubOpen(); return; }   // sacked, or the season over: what the club's page shows
  hcClubMode = true; hkNatHub = false;                 // from the nation's page too: the club's from here (the reviewer of 1.16: its squad stood under a Nation tab)
  if (clubAskOpen()) return;                           // a dilemma waiting comes first, whichever page this was opened from: from the nation's it went by unseen (the same)
  hcSheetOpen();
}
/* Both jobs: a Test week's club game still to play as a hub opens. Automatic was stopped on that week's Test, or the app closed there: every other way
   a Test is played, its week's club game goes into the book with it and is told on its card. It plays itself now, and its own result is up first, as if
   Instant had been pressed for it: never into the book without a word (the review of 26 Dec 2026). Its Next comes back to the hub. */
function clubWeekFirst() {
  const c = clubLinked() && clubWeekSweep(1)[0]; if (!c) return false;
  hcClubMode = true; hcLast = c; hkFix = null;         // the club's card (hcJob), until its Next
  hcResultShow();
  return true;
}
/* At the club's season's end with both jobs: is the nation's summer still to come before the close season? Its Squad Day is what Continue
   brings (the review of Club 3: the button said Close Season). */
const clubNatBeforeClose = job => clubLinked() && headCoach.stage === 'squad' && clubKeyLess(hcKeyOf(headCoach, job), [job.year, 99]);
/* When the nation's step is not the next one: who, and after which of the club's rounds, never "Round 1 v Wales" ten rounds ahead of it (played through,
   25 Dec 2026). The Summer Tests and the World Cup come after the league. */
function clubNatWhen(job, hc) {
  if (clubNationDue() || job.stage !== 'tests' || hc.stage === 'close' || hc.stage === 'done') return hcFix(hc);
  const [S, w] = hcKeyOf(hc, job), f = hcAhead(hc), when = S > job.year ? T_('Next Season') : w >= 80 ? T_('After the League') : T_('After Round {0}', Math.ceil(w));
  return (f ? T_('v {0}', listName(f.teams[f.opp])) + ' · ' : '') + when;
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

/* =========================================================
   Head Coach's screens (Stage 1; the rules are in src/coach.js and src/coach-squad.js, and nothing here draws a random number except
   through them). The owner, 2026-12-20: "Start with international only. Slightly different approach with squad management rather than
   financial transfer", then "Yes, build it". Phone first: each screen has one obvious main action, and fits 667x375 in every language.
   - Manage (the owner, 20 Dec 2026: the home's five modes, src/ui-menus.js): the home's Manage tile is Head Coach's only way in. With a
     job saved it opens the hub; with none, New (s-coach-new): the category (Men | Women) and the nation, the union's own side first
     (hcDefaultNation), and Take the Job starts it. Its note is the job's fixture (renderManageHome). Career is the Player career alone,
     as before Head Coach; until 20 Dec 2026 Career's New screen was Player | Head Coach and a chooser sat in front of both.
   - The hub (s-coach): the next fixture, one button (Pick Squad on Squad Day, then Pick Team for each Test), Squad and Table under it,
     and the job on the left: the nation, the year, the target and the record. A window's end (s-coach-end) and the close season
     (s-coach-close) take the hub's place while they are due.
   - Squad Day (s-coach-squad): the pool by shirt, the 12 already picked (Pick For Me's), each man's tick box picking or dropping him, a
     tap anywhere else on his row opening his sheet, Announce Squad at 12. The same screen from the hub's Squad shows the pool, and a tap
     opens his sheet.
   - A man's sheet (s-coach-player, Head Coach v2 Stage 1, the owner, 2026-12-21): his rating as five parts that add up to it (hcBreakdown),
     today's number and why it differs (hcReasons), his second shirt, his special skills (hcTraitsOf: earned lit, his shirt's close ones
     dimmed with what they need), his stage (Growing, Prime, Declining) and a young man's potential, Make Captain where he is in the next
     Test's seven, and his name to change behind Rename. It opens from a Squad Day row, the shirt picker's info buttons, the player of the
     match and the close season's names, and Back returns to where it was opened (hkManFrom).
   - The Key (m-hkey): every mark on the job's screens named, from the ? on Squad Day, the team sheet and a man's sheet; a one-line legend
     under the team sheet.
   - The team sheet (s-coach-sheet): seven shirt cards, Pick For Me's already, and the goal kicker's card. A shirt whose man is Tired or
     Spent, or who stands in for a first choice who is (or has a knock), is amber. A tap on a shirt lists the two or three who can wear it,
     each with an info button to his sheet, and Make Captain for the man in it; the captain's card alone wears the Captain armband (until
     Head Coach v2 every card had a C to tap); a gold star marks a man with a special skill; the kicker's card lists the best kickers in the
     seven. Play, and a smaller Sim.
   - The result (s-coach-result): the score, the player of the match, at most two news lines, Next.
   - Kids (kidsLevel): Pick For Me is on: the 12 and the seven are shown, not changed, and Pick For Me's buttons are gone. No knocks and
     nobody Spent (coach-squad.js), and no line here names a man left out.
   - The store: the job is the Full Game's ('coach'), year 1's Championship free (storeCoachFree), as Career's first season is. A locked
     job stays saved, Manage marked locked, and Manage opens the Unlock card, as a locked Career does; a new job is always free. The
     card closes Back to Head Coach.
   - Stage 2 (21 Dec 2026): the team sheet's Play and Instant (Sim renamed), the one last pressed in yellow (hc.layer). A Test quit, or
     closed with the app, is finished without you: its card says so, after the quit or as Manage next opens. The hub's Skip Ahead
     (s-coach-skip: where to, and the stops) and its summary (s-coach-skipped).
   - Stage 3 (the owner's decisions of 21 Dec 2026): after a Test you played right through, the result's Full-Time Talk beside the score
     (Praise, Demand More, A Quiet Word with one of the seven, or Next to say nothing) and the reaction in a line; a man's sheet shows last
     year's change in each skill with arrows and "From Your Coaching: +1 Pace"; the close season lists every man's change with arrows
     (Progress). The half-time talk is on the break card (src/half-review.js).
   - Stage 6a (the owner's decisions of 21 Dec 2026: the Under-20s and retirement): the close season's second list is the Under-20s
     (their season in a line, their player of the year, and the rule), with the list itself and a Promote button for each under the
     buttons, above Progress, so Start Year stays where it was; a 21-year-old's row says Last Chance. Promote picks him (Promoted, pressed)
     and a second tap takes it back; past three the others are off. The Retired list adds who is thinking of retiring next season, and his
     sheet says so. An Under-20's sheet opens from his row. On Kids the close season is as it was (Academy).
   - The swap (the owner's decisions of 22 Dec 2026, "Offer a swap"): with the squad full (24, the picks counted), Promote opens Make Room
     (m-hswap): every senior a row, the oldest first and then the weakest, with his shirt, age, Overall, special skills' stars and Thinking
     of Retiring; a tap on one releases him at Start Year and promotes the youngster, Cancel (B, Escape) leaves everything as it was. Who is
     to be released is said under the list, and a second tap on Promoted takes back both. Skip Ahead's summary lists those released.
   ========================================================= */
let hkDraft = null, hkSel = null, hkSquadMode = 'view', hkShirt = 0, hkManId = null, hkResetArmed = false, hkFix = null;
let hkManFrom = null, hkMan = null, hkManAt = -Infinity, hkPanelAt = -Infinity, hkResultAt = -Infinity, hkCloseAt = -Infinity, hkKeyAt = -Infinity, hkKeyBack = null;   // the sheet's caller and its man (a retired one is not in the pool); when each screen or panel last came up (careerTapEarly)
let hkHubAt = -Infinity, hkSheetAt = -Infinity, hkEndAt = -Infinity;   // when the hub, the team sheet and a window's end last came up: a double tap on whatever opened them (Continue, Back, Pick Team) never lands on their own buttons (careerTapEarly)
const hkKids = () => typeof kidsLevel === 'function' && kidsLevel();
const hkMe = hc => (hcIsClub(hc) ? clubSide(hc) : catSide(hcNation(hc), hcCat(hc)));   // the side as shown: named for its category (a club's: src/club.js)
/* Back to the hub of the job in use: a club's (src/ui-club.js) while club mode's screens are up, else the nation's. */
const hcHome = advanced => (hcClubMode ? clubHubOpen(advanced) : hcHubOpen(advanced));
const hkFitWord = m => T_(HC_FIT_NAMES[clamp(m.fit, 0, 2)]);
/* Form as a small arrow, its words for a screen reader (never a glyph from the arrows' block: tools/career.mjs). */
function hkForm(m) {
  if (!m || !m.form) return '';
  const up = m.form > 0;
  return `<svg class="hk-form ${up ? 'up' : 'dn'}" viewBox="0 0 10 10" role="img" aria-label="${up ? T_('In Form') : T_('Out of Form')}"><path d="${up ? 'M5 1 9.5 8.5H.5z' : 'M5 9 9.5 1.5H.5z'}"/></svg>`;
}
/* An uncapped man's potential: one to three stars, fuzzy (his id shifts it), as a scout would guess it. */
const hkPotOf = m => { if (Number.isFinite(m.pz)) return hcYouthStars(m); const x = m.pot + ((m.id*37) % 21) - 10; return x >= 90 ? 3 : x >= 70 ? 2 : 1; };   // the young come in at 60 to 100 (coach-squad.js): a scout's three bands of them; one from the Under-20s keeps his scout's stars (Stage 6a)
function hkPot(m) {
  if (!m || m.caps) return '';
  const n = hkPotOf(m);
  return `<span class="hk-pot" role="img" aria-label="${T_('Potential {0} of 3', n)}">${'<i class="on">★</i>'.repeat(n)}${'<i>★</i>'.repeat(3 - n)}</span>`;
}
const hkShirtName = s => T_(SEVEN[s][0]);
/* A change as an arrow and a number (never a glyph from the arrows' block: tools/career.mjs), its words for a screen reader; '' for none. */
function hkDelta(d) {
  if (!d) return '';
  const up = d > 0;
  return `<span class="hk-dl ${up ? 'up' : 'dn'}" role="img" aria-label="${esc(up ? T_('Up {0}', d) : T_('Down {0}', -d))}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="${up ? 'M5 1 9.5 8.5H.5z' : 'M5 9 9.5 1.5H.5z'}"/></svg>${Math.abs(d)}</span>`;
}
/* His Overall's change over the last close season (dl: each skill's), or 0 with none kept. */
const hkYearChange = m => (m && m.sk && Array.isArray(m.dl) && m.dl.some(Boolean) ? hcOverall(m) - hcOverall({ ...m, sk:m.sk.map((v, i) => clamp(v - (m.dl[i] | 0), 1, 99)) }) : 0);
/* "From Your Coaching: +1 Pace": the part of last year's growth his coaching gave (dc), the biggest first; '' with none. */
function hkCoaching(m) {
  const name = Object.fromEntries(careerSkills()), dc = m && Array.isArray(m.dc) ? m.dc : [];
  const parts = HC_KEYS.map((k, i) => ({ k, v:dc[i] | 0, i })).filter(p => p.v > 0).sort((a, b) => b.v - a.v || a.i - b.i);
  return parts.length ? T_('From Your Coaching: {0}', parts.map(p => '+' + p.v + '\u00a0' + T_(name[p.k])).join(', ')) : '';
}
/* A women's side's name in Japanese may go over two lines only before 女子 (イングランド / 女子): the rest is kept whole (word-break:keep-all,
   styles.css) and made smaller, never broken mid-word (イングラン / ド女子, the review, 2026-12-20). n: the name, already escaped. */
const hkWbr = n => String(n).replace(/(.)女子$/, '$1<wbr>女子');

/* ---------- Manage, on the home ---------- */
/* Manage's note: the job's fixture while one is saved (Continue · Round 2 v Wales), read out with the tile's name, fitted as Play's and
   Career's are (homeNotesFit, src/ui-menus.js). Its lock: storeMark (src/ui-store.js). */
function renderManageHome() {                          // the nation's fixture, or with only a club the club's (the review of Club 2: a club alone showed none)
  const note = $('manage-note'), fix = headCoach ? hcFix(headCoach) : typeof clubJob !== 'undefined' && clubJob && typeof clubFix === 'function' ? clubFix(clubJob) : null;
  homeNoteSet(note, fix, '');
  homeSay($('b-manage'), 'Label', fix ? T_('Manage') + ', ' + note.textContent : T_('Manage'));
}
$('b-manage').addEventListener('click', () => { ac(); manageOpen(); });   // Manage: Coach a Club or Coach a Nation (src/ui-club.js)
/* The fixture's label in English (Round 2 of 5, Test 1 of 3, Pool A), as the home's notes take it (homeVs). */
function hcFixLabel(hc) {
  if (hc.season) return 'Round ' + (hc.season.round + 1) + ' of 5';
  if (hc.tests) return 'Test ' + (hc.tests.round + 1) + ' of ' + HC_SUMMER.tests;
  const K = careerCups(), x = hc.cup && K ? K.cupFixture(hc.cup) : null;
  return x ? x.label : '';
}
/* What the job says on Manage's tile: Round 2 v Wales; once a window's Tests are played, how it ended; the close season. */
function hcFix(hc) {
  if (hc.stage === 'close') return T_('Close Season');
  if (hc.stage === 'done') return hcResultWord(hc, hcOutcome(hc));
  const f = hcAhead(hc);
  return f ? homeVs(hcFixLabel(hc), f.teams[f.opp]) : T_('Year {0}', hc.year);
}
/* A finished window in a word or two: the championship's own (Champions, Runners-Up, Triple Crown), Series Won or Lost for the Summer
   Tests, Winners or how far the World Cup went. */
function hcResultWord(hc, out) {
  if (!out) return T_('Season Over');
  if (out.kind === 'champ' && hc.season) return T_(chaseTitle(hc.season, standings(hc.season)));
  if (out.kind === 'summer') return out.won ? T_('Series Won') : T_('Series Lost');
  const K = careerCups();
  return out.won ? T_('Winners') : K && K.cupFinish && hc.cup ? T_(K.cupFinish(hc.cup)) : T_('Knocked Out');
}

/* ---------- New: the category and the nation ---------- */
/* Manage with no job: its own screen, the union's side first (hcDefaultNation) in the profile's category. */
function hcNewOpen() {
  const cat = typeof profileCareerCat === 'function' ? profileCareerCat() : 'men', t = hcDefaultNation(cat);
  hkDraft = { cat, nat:t ? t.id : 'ENG' };
  renderHcNew(); careerShow('s-coach-new');
}
function renderHcNew() {
  const d = hkDraft;
  [...$('hk-cat').children].forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === (d.cat === 'women'))));
  $('hk-nations').innerHTML = hcNations(d.cat).map(t => { const s = catSide(t, d.cat); return `<button class="team hk-nat" data-n="${t.id}" aria-pressed="${t.id === d.nat}">${jerseyRated(s)}<span class="tname" data-fit="wrap">${hkWbr(esc(sideName(t)))}</span></button>`; }).join('');
  for (const b of $('hk-nations').querySelectorAll ? $('hk-nations').querySelectorAll('[data-n]') : []) b.addEventListener('click', () => { hkDraft.nat = b.dataset.n; for (const x of $('hk-nations').querySelectorAll('[data-n]')) x.setAttribute('aria-pressed', String(x === b)); });
  if (!$('s-coach-new').hidden) careerFit($('s-coach-new'));
}
[...$('hk-cat').children].forEach((b, i) => b.addEventListener('click', () => {
  const cat = i === 1 ? 'women' : 'men'; if (!hkDraft || hkDraft.cat === cat) return;
  hkDraft.cat = cat; if (!hcNations(cat).some(t => t.id === hkDraft.nat)) hkDraft.nat = (hcDefaultNation(cat) || {}).id;   // Tonga or Samoa have no Women's side here: the union's own instead
  renderHcNew();
}));
$('hj-back').addEventListener('click', () => manageOpen('nation'));   // Back to Manage: Manage's choice, Coach a Nation in focus (Club 2)
function hcNewGo() {                                   // Take the Job: the job as picked, its first Squad Day
  if (!hkDraft || headCoach || !hcStart({ nat:hkDraft.nat, cat:hkDraft.cat })) return false;
  hkDraft = null;
  hcHubOpen(true);
  return true;
}
$('hk-go').addEventListener('click', hcNewGo);

/* ---------- the hub ---------- */
function hcHubOpen(advanced = false) {
  hcClubMode = false;                                  // the national job's screens: the job in use is the nation's (hcJob)
  const hc = headCoach;
  if (!hc) { hcNewOpen(); return; }   // a new job is always free (storeCoachFree)
  if (!storeCoachFree() && !storeGate('coach', hcHubOpen)) return;   // year 1's Championship is free, the rest the Full Game's; a job under way stays saved
  const fixed = hcRepair(hc), kids = hcKids(hc);       // a window dropped on load: drawn again now; Kids switched on: its rules now
  if (fixed || kids) save();
  if (hc.live && hc.live.w && !hwShown() && hcResolveLive(hc)) hcLeftNew = true;   // a Test left mid-Watch: finished as watching on would (Stage 5), its card first
  if (hcLeftNew) {                                     // a Test left when the app closed, finished without you as it loaded (hcLiveLoad): its card first
    hcLeftNew = false;
    if (hcLast && hcLast.left) { hkFix = null; hkResultAt = performance.now(); renderHcResult(); careerShow('s-coach-result'); return; }
  }
  hkShirt = 0; hkResetArmed = false;
  if (hc.stage === 'done') { hkEndAt = performance.now(); renderHcEnd(); careerShow('s-coach-end'); return; }
  if (hc.stage === 'close') {
    hkCloseAt = performance.now(); renderHcClose(); careerShow('s-coach-close');
    if (advanced === true && hc.report?.retired?.length) menuSound('applause', 1);
    return;
  }
  renderHc(); careerShow('s-coach'); hkHubAt = performance.now();
  if (advanced === true && hc.stage === 'squad' && hc.target) menuSound('message');
}
const hcEyebrow = hc => sideName(hkMe(hc)) + ' · ' + (hcIsClub(hc) ? clubLeague(hc) : T_(HC_WINDOWS[hc.win] || HC_WINDOWS.champ));
/* The window's own draw: a Championship's table, the Summer Tests' three, or the World Cup's pools and knockouts. */
const hcTableName = hc => (hc.cup ? careerDrawName(hc.cup) : hc.tests ? T_('Summer Tests') : T_('Table##league'));
function hcCardHtml(hc) {
  const me = hkMe(hc), T = hc.totals, ovr = overallOf(hcSevenSide(hc) || me);   // the seven you have picked, as the team sheet's shirt shows it (the nation's own row until Head Coach v2)
  const stat = (lbl, v) => `<span class="hk-stat"><span class="lbl" data-fit>${lbl}</span><b>${v}</b></span>`;
  return `<div class="cr-id"><span class="cr-shirt">${jersey(me)}</span>
      <div class="cr-who"><p class="eyebrow" data-fit="wrap">${T_('Head Coach')} · ${T_('Year {0}', hc.year)}</p><h3 data-fit="wrap">${esc(sideName(me))}</h3>${careerCabinetHtml({ trophies:hc.trophies })}</div>
      <span class="cr-ovr" aria-label="${T_('Overall {0}', ovr)}"><b>${ovr}</b><span>${T_('Overall')}</span></span></div>
    ${hc.target ? `<div class="hk-target"><span class="lbl">${T_('Target')}</span><b data-fit="wrap">${esc(hcTargetText(hc.target))}</b></div>` : ''}
    <div class="hk-stats">${stat(T_('Tests'), T.tests)}${stat(T_('Won'), T.won)}${stat(T_('Drawn'), T.drawn)}${stat(T_('Lost'), T.lost)}</div>`;
}
function renderHc() {
  const hc = hcJob(), f = hcAhead(hc), squad = hc.stage === 'squad';
  $('hk-card').innerHTML = hcCardHtml(hc);
  $('hk-eyebrow').textContent = hcEyebrow(hc);
  $('hk-title').textContent = squad ? T_('Squad Day') : f ? f.label : T_('Year {0}', hc.year);
  const line = hc.cup ? careerCupLine({ cup:hc.cup }) : hc.season && hc.season.round ? ordinal(careerPlace(hc.season)) : '';
  $('hk-line').textContent = line; $('hk-line').hidden = !line;
  $('hk-next').innerHTML = f ? careerFixtureHtml(f).replace(/data-fit>([^<]*)</g, (x, n) => `data-fit="wrap">${hkWbr(n)}<`) : '';   // smaller on one line first, イングランド whole, then two lines (at 女子 only, hkWbr)
  $('hk-play').textContent = squad ? T_('Pick Squad') : T_('Pick Team');
  $('hk-table').textContent = hcTableName(hc);
  $('hk-reset').textContent = T_('Start Fresh'); hkResetArmed = false;
}
/* Every button of the hub held for a moment after it comes up (hkHubAt): a double tap on Next, Continue or Announce Squad never lands on
   Pick Team, Squad, Skip Ahead or Back (the review of Head Coach v2, 21 Dec 2026: Skip Ahead's Continue tapped twice opened the team sheet). */
const hkHub = f => e => { if (!careerTapEarly(e, hkHubAt)) f(e); };
$('hk-play').addEventListener('click', hkHub(() => { if (hcJob() && hcJob().stage === 'squad') hcSquadOpen('pick'); else hcSheetOpen(); }));
$('hk-squad').addEventListener('click', hkHub(() => hcSquadOpen('view')));
$('hk-table').addEventListener('click', hkHub(hcTableOpen));
$('hk-skip').addEventListener('click', hkHub(hcSkipOpen));
$('hk-back').addEventListener('click', hkHub(() => manageOpen('nation')));   // back on Manage's choice, Coach a Nation in focus, as New's Back
$('hk-reset').addEventListener('click', e => {          // a second tap ends the job, as Career's Start Fresh
  if (careerTapEarly(e, hkHubAt)) return;
  if (!hkResetArmed) { hkResetArmed = true; confirmArm(); $('hk-reset').textContent = T_('Tap Again to Start Fresh'); return; }
  if (confirmSoon()) return;
  hkResetArmed = false; hcEnd(); goHome();
});

/* ---------- Squad Day, and the squad ---------- */
/* mode 'pick' on Squad Day: the 12 picked, each man's tick box in or out, Announce Squad at 12; a tap anywhere else on his row opens his
   sheet (the owner, 2026-12-21). 'view' from the hub: the pool, a tap opens a man. */
let hkSquadAt = -Infinity;                             // when the squad screen last came up: a double tap on Pick Squad takes nobody out (careerTapEarly, src/career-life.js)
function hcSquadOpen(mode) {
  const hc = hcJob(); if (!hc) return;
  if (hcKids(hc)) save();
  hkSquadMode = mode === 'pick' && hc.stage === 'squad' ? 'pick' : 'view';
  hkSel = hkSquadMode === 'pick' ? new Set(hc.squad || hcSquadPick(hc)) : null;
  hkSquadAt = performance.now();
  renderHcSquad(); careerShow('s-coach-squad');
}
function renderHcSquad() {
  const hc = hcJob(), pick = hkSquadMode === 'pick', kids = hkKids(), squad = new Set(hc.squad || []);
  $('hq-eyebrow').textContent = hc.stage === 'close' ? sideName(hkMe(hc)) + ' · ' + T_('Close Season') : hcEyebrow(hc);
  $('hq-title').textContent = pick ? T_('Squad Day') : T_('Squad');
  $('hq-line').textContent = pick ? T_('{0} of {1} picked', hkSel.size, HC.squad) : ''; $('hq-line').hidden = !pick;
  $('hq-auto').hidden = !pick || kids; $('hq-go').hidden = !pick;
  $('hq-go').disabled = pick && hkSel.size !== HC.squad;
  const cols = [];
  for (let s = 1; s <= HC.xi; s++) {
    const men = hc.pool.filter(m => m.pos === s).sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id);
    cols.push(`<div class="hq-col"><p class="hq-head"><b>${s}</b><span class="lbl" data-fit>${hkShirtName(s)}</span></p>${men.map(m => {
      const on = pick ? hkSel.has(m.id) : squad.has(m.id), tired = !pick && (m.fit > 0 || m.knock), name = esc(hcName(m));
      const row = `<span class="nm" data-fit>${name}</span><span class="hq-meta"><b>${hcOverall(m)}</b>${hkForm(m)}${hkPot(m)}${tired ? `<em>${m.knock ? T_('Knock') : hkFitWord(m)}</em>` : ''}</span>`;
      if (!pick) return `<button class="hq-man hq-row${on ? ' in' : ''}${tired ? ' amber' : ''}" data-id="${m.id}">${row}</button>`;
      return `<div class="hq-man hq-pick${on ? ' in' : ''}"><button class="hq-row" data-id="${m.id}">${row}</button><button class="hq-tick" data-tick="${m.id}" aria-pressed="${on}" aria-label="${esc(T_('Pick {0}', hcName(m)))}"${kids ? ' disabled' : ''}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg></button></div>`;
    }).join('')}</div>`);
  }
  $('hq-cols').innerHTML = cols.join('');
  for (const b of $('hq-cols').querySelectorAll ? $('hq-cols').querySelectorAll('[data-id]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) hcManOpen(+b.dataset.id, { to:pick ? 'squad' : 'view' }); });
  for (const b of $('hq-cols').querySelectorAll ? $('hq-cols').querySelectorAll('[data-tick]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) hcSquadTap(+b.dataset.tick); });
  careerFit($('s-coach-squad'));
}
/* A man's tick box on Squad Day: in or out of the 12 (from the hub's Squad, where there is none, his sheet). */
function hcSquadTap(id) {
  if (hkSquadMode !== 'pick') { hcManOpen(id, { to:'view' }); return; }
  if (hkKids()) return;
  if (hkSel.has(id)) hkSel.delete(id); else hkSel.add(id);
  if (hkSel.size === HC.squad) hcSquadSet([...hkSel]);   // kept as it is picked, so leaving and coming back finds it
  menuSound('magnet');
  renderHcSquad();
}
$('hq-auto').addEventListener('click', e => { const hc = hcJob(); if (!hc || hkSquadMode !== 'pick' || careerTapEarly(e, hkSquadAt)) return; hkSel = new Set(hcSquadPick(hc)); hcSquadSet([...hkSel]); renderHcSquad(); });
$('hq-go').addEventListener('click', e => {
  if (careerTapEarly(e, hkSquadAt) || hkSquadMode !== 'pick' || !hkSel || hkSel.size !== HC.squad || !hcAnnounce([...hkSel])) return;
  hcHome();
  menuSound('teamsheet');
});
$('hq-back').addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) hcHome(); });

/* ---------- a man's sheet, and his name ---------- */
/* Open a man's sheet. from: where Back goes ({ to:'squad' | 'view' | 'sheet' | 'result' | 'close', shirt }): Squad Day as it was left (the
   12 being picked kept), the hub's Squad, the team sheet with its shirt picker open, the result, the close season. A retired man (the close
   season's list, not in the pool) by his place in the list: { to:'close', ret:i }. */
function hcManOpen(id, from) {
  const hc = hcJob(); if (!hc) return false;
  const f = from && typeof from === 'object' ? from : { to:'view' }, R = hc.report;
  const m = f.ret != null ? (R && R.retired && R.retired[f.ret] ? hkRetiredMan(R.retired[f.ret]) : null) : hcMan(hc, id) || hcYouthMan(hc, id);   // an Under-20 too (Stage 6a)
  if (!m) return false;
  const was = HK_MAN_FROM.find(id => !$(id).hidden);   // the screen he was opened from, and how far down it was (Back puts it there again)
  hkManFrom = { ...f, y:was ? $(was).scrollTop || 0 : 0 }; hkMan = m; hkManId = m.retired ? null : m.id; hkManAt = performance.now();
  $('hn-s').value = m.r || m.s; $('hn-k').value = m.k || ''; $('hn-note').hidden = true;
  hcRenameShow(false);
  renderHcMan(m);
  careerShow('s-coach-player');
  return true;
}
/* A retired man as the sheet reads one: the close season's entry, fresh and level, with no potential left (an older save's entry has no
   skills, so no breakdown). */
const hkRetiredMan = r => ({ id:0, s:r.s, age:r.age, pos:r.pos, alt:r.alt || 0, sk:Array.isArray(r.sk) ? r.sk.slice() : null, caps:r.caps, pot:0, form:0, fit:0, knock:false, st:0, retired:true });
/* The shirt his numbers are read at: the one he was opened from in the shirt picker, else his shirt in the next Test's seven, else his own. */
function hkManShirt(m) {
  const f = hkManFrom || {}, hc = hcJob();
  if (f.shirt >= 1 && f.shirt <= HC.xi) return f.shirt;
  const s = !m.retired && hc && hc.stage === 'tests' && hcAhead(hc) ? hcSheet(hc) : null, at = s ? s.xi.indexOf(m.id) : -1;
  return at >= 0 ? at + 1 : m.pos;
}
const hkSign = d => (d > 0 ? '+' : '\u2212') + Math.abs(d);   // +1, −3 (a minus sign, never a dash)
const HK_REASON = { out:K_('Out of Position') };
const HK_STAGE = { grow:K_('Growing'), prime:K_('Prime'), decline:K_('Declining') };
/* Each special skill in a line (traits.js has the numbers behind them). */
const HK_TRAIT_SAY = { burst:K_('A sudden burst of pace.'), crunch:K_('Big hits in the tackle.'), handoff:K_('Fends off tacklers.'),
  safe:K_('Rarely drops a pass.'), boot:K_('Longer kicks, wider goal kicks.'), engine:K_('Tires slowly.') };
/* A young man's potential on his sheet: the stars for every man under HC.peak, capped or not (Squad Day shows them on the uncapped). */
const hkPotStars = m => { const n = hkPotOf(m); return `<span class="hk-pot" role="img" aria-label="${T_('Potential {0} of 3', n)}">${'<i class="on">★</i>'.repeat(n)}${'<i>★</i>'.repeat(3 - n)}</span>`; };
function renderHcMan(m) {
  const hc = hcJob(), retired = !!m.retired, skillName = Object.fromEntries(careerSkills()), shirt = hkManShirt(m), young = !retired && !!hcYouthMan(hc, m.id);
  $('hn-eyebrow').textContent = T_('No. {0}##shirt', m.pos) + ' · ' + hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age) + (retired ? ' · ' + T_('Retired##a player who has stopped playing') : young ? ' · ' + T_('Under-20s') : '');
  $('hn-title').textContent = hcName(m);
  $('hn-rename').hidden = retired;
  const ovr = m.sk ? hcOverall(m) : null, chip = (lbl, v) => `<span class="hk-stat"><span class="lbl" data-fit="wrap">${lbl}</span><b data-fit>${v}</b></span>`;
  // the left column: his Overall, today's number and why, the counts (his fitness among them unless it is already a reason, with its
  // points), his stage, the armband. Everything else goes to the middle, so the column fits 568x320 with three reasons (the review, 21 Dec 2026)
  const why = !retired && ovr != null ? hcReasons(m, shirt) : null, fitWhy = !!why && why.parts.some(p => p.id === 'fit');
  const reason = p => `<li><span data-fit>${esc(p.id === 'out' ? T_(HK_REASON.out) : p.id === 'form' ? (m.form > 0 ? T_('In Form') : T_('Out of Form')) : m.knock ? T_('Knock') : hkFitWord(m))}</span><b>${hkSign(p.d)}</b></li>`;
  const years = Math.max(1, hc.year - (m.yr || 1) + (hc.stage === 'close' ? 0 : 1));
  const stage = hcStageOf(m), s = !retired && hc.stage === 'tests' && hcAhead(hc) ? hcSheet(hc) : null, inXi = !!s && s.xi.includes(m.id), cap = !!s && s.c === m.id;
  const capBtn = inXi && !hkKids() ? (cap ? `<span class="hk-arm hn-arm">${T_('Captain')}</span>` : `<button class="btn hn-cap" id="hn-cap">${T_('Make Captain')}</button>`) : '';
  const left = `<div class="hn-top">${ovr != null ? `<span class="cr-ovr hn-ovr" aria-label="${T_('Overall {0}', ovr)}"><b>${ovr}</b><span>${T_('Overall')}</span></span>` : ''}
      ${why ? `<div class="hn-today"><p class="hn-tn" data-fit>${T_('Today {0}', why.today)}</p>${why.parts.length ? `<ul>${why.parts.map(reason).join('')}</ul>` : ''}</div>` : ''}</div>
    <div class="hk-stats">${chip(hcIsClub(hc) ? T_('Games') : T_('Caps'), m.caps)}${retired || young ? '' : chip(hcIsClub(hc) ? T_('Starts This Season') : T_('Starts This Year'), m.st)}${retired || young ? '' : chip(hcIsClub(hc) ? T_('Seasons at the Club') : T_('Years in Squad'), years)}${retired || fitWhy || young ? '' : chip(T_('Fitness'), m.knock ? T_('Knock') : hkFitWord(m))}</div>
    ${retired ? '' : `<p class="hn-line${m.rt && !young && !hkKids() ? ' hn-warned' : ''}"><b data-fit>${T_(HK_STAGE[stage])}</b>${m.age < HC.peak ? hkPotStars(m) : ''}${m.rt && !young && !hkKids() ? `<span class="hn-rt" data-fit="wrap">${T_('Thinking of Retiring')}</span>` : ''}</p>`}
    ${capBtn}`;
  const alt = m.alt && m.sk ? `<p class="hn-line hn-alt" data-fit="wrap">${esc(T_('Also plays {0}##a second position', hkShirtName(m.alt)))}\u00a0· <b>${hcRating({ ...m, form:0, fit:0 }, m.alt)}</b></p>` : '';   // his second shirt, under how his first is made
  // the middle: how his Overall is made, five parts adding up to it, biggest first, and the skill his shirt leans on
  const parts = m.sk ? hcBreakdown(m, m.pos) : null, tot = ovr || 1;
  const grew = !retired && Array.isArray(m.dl) && m.dl.some(Boolean), coaching = grew ? hkCoaching(m) : '';   // last close season's change (Stage 3): hidden while none is kept
  const mid = parts ? `<p class="lbl hn-h" data-fit>${T_('How the {0} Is Made', ovr)}</p>
    <div class="hn-bar" role="img" aria-label="${esc(parts.map(p => T_(skillName[p.k]) + ' ' + p.add).join(', '))}">${parts.map(p => `<i style="--k:${CAREER_COL[p.k]};flex:${p.add} 1 0"></i>`).join('')}</div>
    <ul class="hn-parts${grew ? ' grew' : ''}">${parts.map(p => `<li style="--k:${CAREER_COL[p.k]}"><span class="lbl" data-fit>${T_(skillName[p.k])}</span><span class="hn-v">${p.v}</span>${grew ? `<span class="hn-dl">${hkDelta(m.dl[HC_KEYS.indexOf(p.k)])}</span>` : ''}<b>+${p.add}</b></li>`).join('')}</ul>
    <p class="hn-lean" data-fit="wrap">${esc(T_('At {0}, {1} counts most.', hkShirtName(m.pos), T_(skillName[hcShirtLean(m.pos)])))}</p>${alt}${grew ? `<p class="hn-line hn-last" data-fit="wrap">${esc(T_('Last Year##a player’s change over the last close season'))} ${hkDelta(hkYearChange(m)) || `<span class="hk-dl">${T_('No Change')}</span>`}${coaching ? `<span class="hn-coach">${esc(coaching)}</span>` : ''}</p>` : ''}` : `<p class="hn-lean">${esc(hcIsClub(hc) ? TN_(m.caps, 'Retired after {0} game.', 'Retired after {0} games.') : TN_(m.caps, 'Retired after {0} cap.', 'Retired after {0} caps.'))}</p>`;
  // the right: his special skills as his card has them (in the next Test's seven, as hcStarsOf shares them out), earned lit, one another
  // man in the seven holds dimmed with his name, his shirt's close ones dimmed with what they need; then what earns each of his shirt's
  // others (the centre's Hand-Off is Power's, the front row's Engine Stamina's: the review, 21 Dec 2026)
  const seven = inXi ? hcSheetMen(hc, s).xi : null, here = inXi ? s.xi.indexOf(m.id) + 1 : m.pos;
  const traits = m.sk ? hcTraitsOf(m, seven) : [];
  const say = t => (t.on ? esc(T_(HK_TRAIT_SAY[t.tr.id])) + (t.shirt !== here ? ' ' + esc(T_('At {0}.##the shirt a special skill belongs to', hkShirtName(t.shirt))) : '')
    : t.held != null ? esc(T_('{0} has it in this seven.##a special skill', hcName(hcMan(hc, t.held) || { s:'' })))
    : esc(T_('{0} {1}, needs {2}', T_(skillName[t.tr.skill]), t.v, HC.star)));
  const trait = t => `<li class="hn-trait${t.on ? '' : ' off'}" style="--k:${CAREER_COL[t.tr.skill]}"><span class="cr-trait${t.on ? '' : ' off'}"><b data-fit>${T_(t.tr.name)}</b></span>
      <span class="hn-say" data-fit="wrap">${say(t)}</span></li>`;
  const rest = retired ? [] : TRAITS.filter(tr => tr.shirts.includes(m.pos) && !traits.some(t => t.tr === tr));
  const right = !m.sk ? '' : `<p class="lbl hn-h" data-fit>${T_('Special Skills')}</p>${traits.length ? `<ul class="hn-traits">${traits.map(trait).join('')}</ul>` : `<p class="hn-none">${retired ? T_('None.##special skills') : T_('None yet.##special skills')}</p>`}
    ${rest.length ? `<p class="hn-rule">${rest.map(tr => `<span data-fit="wrap">${esc(T_('{0}: earned with {1} {2}.', T_(tr.name), T_(skillName[tr.skill]), HC.star))}</span>`).join('')}</p>` : ''}`;
  $('hn-card').innerHTML = `<div class="hn-col hn-id">${left}</div><div class="hn-col hn-bd${grew ? ' grew' : ''}">${mid}</div>${right ? `<div class="hn-col hn-tr">${right}</div>` : ''}`;
  const cb = $('hn-cap'); if (cb) cb.addEventListener('click', e => { if (!careerTapEarly(e, hkManAt)) hcManCaptain(); });
  if (!$('s-coach-player').hidden) careerFit($('s-coach-player'));
}
/* Make Captain on his sheet: the armband to him for the next Test (hcCaptainSet), and the sheet says so. Not on Kids (Pick For Me's
   captain), and not for the man who has it. */
function hcManCaptain() {
  const m = hkMan, s = hcJob() && hcJob().stage === 'tests' ? hcSheet(hcJob()) : null;
  if (!m || m.retired || hkKids() || !s || s.c === m.id || !hcCaptainSet(m.id)) return false;
  menuSound('magnet');
  renderHcMan(m); careerFit($('s-coach-player'));
  return true;
}
/* Rename behind its own button: the name fields in place of the sheet, Save Name back to the sheet with the new name. */
function hcRenameShow(on) {
  $('hn-name').hidden = !on; $('hn-card').hidden = on;
  $('hn-rename').setAttribute('aria-pressed', String(!!on));
  if (!$('s-coach-player').hidden) careerFit($('s-coach-player'));
}
function hcManSave() {
  if (!hkMan || hkMan.retired) return false;
  const ok = hcRename(hkManId, $('hn-s').value, $('hn-k').value);
  if (!ok) { $('hn-note').textContent = T_(NAME_SAY); $('hn-note').hidden = false; return false; }
  hkMan = hcMan(hcJob(), hkManId) || hcYouthMan(hcJob(), hkManId) || hkMan;
  hcRenameShow(false); renderHcMan(hkMan);
  return true;
}
/* Back: to where the sheet was opened from, scrolled as it was (the review, 21 Dec 2026: at 568x320 Squad Day came back at its top, the
   wingers he was opened from out of sight). */
const HK_MAN_FROM = ['s-coach-squad', 's-coach-sheet', 's-coach-result', 's-coach-close'];
function hcManBack() {
  const f = hkManFrom || { to:'view' }, hc = hcJob();
  hkManFrom = null; hkMan = null;
  if (!hc) { goHome(); return; }
  const at = id => { if (f.y && !$(id).hidden) $(id).scrollTop = f.y; };
  if (f.to === 'squad' && hc.stage === 'squad' && hkSquadMode === 'pick' && hkSel) { hkSquadAt = performance.now(); renderHcSquad(); careerShow('s-coach-squad'); at('s-coach-squad'); return; }   // Squad Day as it was left: the 12 being picked kept
  if (f.to === 'sheet' && hc.stage === 'tests' && hcAhead(hc)) { hcSheetOpen(f.shirt || 0); at('s-coach-sheet'); return; }
  if (f.to === 'result' && hcLast) { hkResultAt = performance.now(); renderHcResult(); careerShow('s-coach-result'); at('s-coach-result'); return; }
  if (f.to === 'close' && hc.stage === 'close') { hkCloseAt = performance.now(); renderHcClose(); careerShow('s-coach-close'); at('s-coach-close'); return; }
  if (f.to === 'view' || f.to === 'squad') { hcSquadOpen(f.to === 'squad' ? 'pick' : 'view'); at('s-coach-squad'); return; }
  hcHome();
}
$('hn-go').addEventListener('click', e => { if (!careerTapEarly(e, hkManAt)) hcManSave(); });
$('hn-back').addEventListener('click', e => { if (!careerTapEarly(e, hkManAt)) hcManBack(); });
$('hn-rename').addEventListener('click', e => { if (careerTapEarly(e, hkManAt) || !hkMan || hkMan.retired) return; hcRenameShow($('hn-name').hidden); if (!$('hn-name').hidden) $('hn-note').hidden = true; });
$('hn-key').addEventListener('click', e => { if (!careerTapEarly(e, hkManAt)) hcKeyOpen($('hn-key')); });
for (const id of ['hn-s', 'hn-k']) { $(id).addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); }); $(id).addEventListener('input', () => { $('hn-note').hidden = true; }); }

/* ---------- the Key ---------- */
/* Every mark on the job's screens, named in the game's language: the armband, the kicker's boot, form's arrows, a special skill's star, a
   young man's potential, and fitness's amber. From the ? on Squad Day, the team sheet and a man's sheet; Close (or a controller's B) back. */
const hkBoot = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2h4v4.5h4.2a1.3 1.3 0 0 1 0 2.6H2z"/></svg>`;
const hkStar = `<svg class="hk-star" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8 7.6 4.2 11.3 4.6 8.5 7.1 9.3 10.8 6 8.9 2.7 10.8 3.5 7.1.7 4.6 4.4 4.2z"/></svg>`;
function hcKeyHtml() {
  const row = (mark, name, say) => `<li><span class="hk-km">${mark}</span><span class="hk-kt"><b data-fit>${name}</b><span>${say}</span></span></li>`;
  return [row(`<span class="hk-arm">${T_('Captain')}</span>`, T_('Captain'), T_('Lifts the whole side a little. Make Captain on a player’s sheet or in the shirt picker.')),
    row(`<span class="hz-k">${hkBoot}</span>`, T_('Goal Kicker'), T_('Takes the conversions and penalties.')),
    row(`<svg class="hk-form up" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1 9.5 8.5H.5z"/></svg><svg class="hk-form dn" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 9 9.5 1.5H.5z"/></svg>`, T_('Form'), T_('In form, a little better; out of form, a little worse.')),
    row(hkStar, T_('Special Skill'), T_('Earned with {0} in the skill it needs, in a shirt that has it.', HC.star)),
    row(`<span class="hk-pot"><i class="on">★</i><i class="on">★</i><i>★</i></span>`, T_('Potential'), T_('How good a young player could become.')),
    row(`<em class="hk-amber">${T_('Tired')}</em>`, T_('Fitness'), hcIsClub(hcJob()) ? T_('Tired and Spent play below their best. A Knock misses the next game.') : T_('Tired and Spent play below their best. A Knock misses the next Test.'))].join('');
}
function hcKeyOpen(from) {
  hkKeyBack = from || null; hkKeyAt = performance.now();
  $('hk-keylist').innerHTML = hcKeyHtml();
  $('m-hkey').hidden = false;
  careerFit($('m-hkey'));
  if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus($('hk-keyclose')); else { const c = $('hk-keyclose'); if (c && c.focus) c.focus(); }
  return true;
}
function hcKeyClose() {
  if ($('m-hkey').hidden) return false;
  $('m-hkey').hidden = true; setFocus(null);
  const b = hkKeyBack; hkKeyBack = null;
  if (b && b.focus && !(b.closest && b.closest('[hidden]'))) b.focus();
  return true;
}
$('hk-keyclose').addEventListener('click', e => { if (!careerTapEarly(e, hkKeyAt)) hcKeyClose(); });
/* While the Key is open no key reaches the screen behind it: Escape closes it, and Tab stays on its Close (the review, 21 Dec 2026: Escape
   left it open, and Tab went on to the sheet's buttons behind it), as the language card (src/ui-lang.js) and the Kids checks do. */
window.addEventListener('keydown', e => {
  if ($('m-hkey').hidden) return;
  if (e.stopPropagation) e.stopPropagation();
  if (e.key === 'Escape') hcKeyClose();
  else if (e.key === 'Tab') { const c = $('hk-keyclose'); if (c && c.focus) c.focus(); }
  else return;
  if (e.preventDefault) e.preventDefault();
}, true);
$('m-hkey').hidden = true;                                 // closed until asked for (the test harness's stand-in elements start open)
for (const id of ['hq-key', 'hz-key']) $(id).addEventListener('click', e => { if (!careerTapEarly(e, id === 'hq-key' ? hkSquadAt : hkSheetAt)) hcKeyOpen($(id)); });

/* ---------- the team sheet ---------- */
function hcSheetOpen(open = 0) {                       // open: a shirt's picker left open (Back from a man's sheet opened from it)
  const hc = hcJob(); if (!hc || hc.stage !== 'tests' || !hcAhead(hc)) { hcHome(); return; }
  if (hcKids(hc)) save();
  hkShirt = Number.isInteger(open) && open >= 0 && open <= 8 && !hkKids() ? open : 0; hkSheetAt = performance.now(); renderHcSheet(); careerShow('s-coach-sheet');
}
/* The man Pick For Me would start at each shirt were everyone fresh: where he is Tired, Spent or knocked and another stands in, the shirt
   says so (In for Ashdown), never on Kids. */
function hcFirstChoice(hc) {
  const men = hcSquadMen(hc), copy = men.map(m => ({ ...m, fit:0, knock:false }));
  return hcPickSeven(copy).map(c => (c ? men.find(m => m.id === c.id) : null));
}
function renderHcSheet() {
  const hc = hcJob(), f = hcAhead(hc), s = hcSheet(hc), men = hcSheetMen(hc, s), me = f.teams[f.user], kids = hkKids();
  const first = kids ? [] : hcFirstChoice(hc);
  $('hz-eyebrow').textContent = hcIsClub(hc) ? f.label : T_(HC_WINDOWS[hc.win]) + ' · ' + f.label;   // a club's round alone: its league is on the hub, and a long one (División de Honor B Grupo A) would push the sheet past the screen
  $('hz-title').textContent = T_('v {0}', sideName(f.teams[f.opp]));
  $('hz-title').classList.toggle('hz-long', hcIsClub(hc) && $('hz-title').textContent.length > 16);   // a club's long name (Vitoria-Gasteiz) a size down, so the sheet's buttons stay on its line
  $('hz-vs').innerHTML = `${jerseyRated(hcSideFor(hc, f, s))}<span class="fx-v">${T_('V##fixture')}</span>${jerseyRated(f.teams[f.opp])}`;
  $('hz-auto').hidden = kids;
  const stars = hcStarsOf(men.xi), skillName = Object.fromEntries(careerSkills());
  const card = n => {
    const m = men.xi[n - 1]; if (!m) return '';
    const fc = first[n - 1], cover = fc && fc !== m && (fc.fit > 0 || fc.knock) && !men.xi.includes(fc), amber = m.fit > 0 || cover;
    const note = cover ? T_('In for {0}', hcName(fc)) : m.fit > 0 ? hkFitWord(m) : '';
    const cap = s.c === m.id, kick = s.k === m.id, star = (stars.get(n) || []).map(id => T_(TRAIT_BY[id].name)).join(', ');
    return `<div class="hz-card${amber ? ' amber' : ''}${hkShirt === n ? ' open' : ''}">
      <button class="hz-shirt" data-s="${n}"${kids ? ' disabled' : ''}>${careerShirt(me, n)}<span class="hz-txt"><span class="lbl" data-fit="wrap">${hkShirtName(n)}</span><span class="nm" data-fit>${esc(hcName(m))}</span><span class="hz-meta"><b>${hcRating(m, n)}</b>${hkForm(m)}${note ? `<em data-fit>${esc(note)}</em>` : ''}</span></span></button>
      ${cap ? `<span class="hk-arm hz-arm">${T_('Captain')}</span>` : ''}
      ${kick ? `<span class="hz-k" role="img" aria-label="${T_('Goal Kicker')}" title="${T_('Goal Kicker')}">${hkBoot}</span>` : ''}
      ${star ? `<span class="hz-star" role="img" aria-label="${esc(T_('Special Skill: {0}', star))}" title="${esc(star)}">${hkStar}</span>` : ''}
    </div>`;
  };
  const k = men.k, kv = k ? (hcKickers(men.xi).find(x => x.m === k) || {}).v : '';   // his Kicking as he kicks today (form, fitness, shirt), as the kick reads it
  const kicker = `<div class="hz-card hz-kick${hkShirt === 8 ? ' open' : ''}"><button class="hz-shirt" data-s="8"${kids ? ' disabled' : ''}><span class="hz-txt"><span class="lbl" data-fit>${T_('Goal Kicker')}</span><span class="nm" data-fit>${esc(k ? hcName(k) : '')}</span><span class="hz-meta"><span data-fit>${T_('Kicking')} <b>${kv ?? ''}</b></span></span></span></button></div>`;
  $('hz-grid').innerHTML = [1, 2, 3].map(card).join('') + kicker + [4, 5, 6, 7].map(card).join('');
  for (const b of $('hz-grid').querySelectorAll ? $('hz-grid').querySelectorAll('[data-s]') : []) b.addEventListener('click', e => { if (careerTapEarly(e, hkSheetAt)) return; hkShirt = hkShirt === +b.dataset.s ? 0 : +b.dataset.s; if (hkShirt) hkPanelAt = performance.now(); renderHcSheet(); });
  $('hz-legend').innerHTML = `<span><span class="hk-arm hk-mini" aria-hidden="true"></span>${T_('Captain')}</span><span><span class="hz-k">${hkBoot}</span>${T_('Goal Kicker')}</span><span><svg class="hk-form up" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1 9.5 8.5H.5z"/></svg>${T_('Form')}</span><span>${hkStar}${T_('Special Skill')}</span>`;
  renderHcPanel(s, men);
  const lay = HC_LAYERS.includes(hc.layer) ? hc.layer : 'play';   // the button last pressed is the yellow one (hc.layer)
  $('hz-play').classList.toggle('primary', lay === 'play'); $('hz-watch').classList.toggle('primary', lay === 'watch'); $('hz-sim').classList.toggle('primary', lay === 'instant');
  careerFit($('s-coach-sheet'));
}
/* The open shirt's choices: the two or three who can wear it (the man in it first), or the seven's best kickers. Done shuts it. */
function renderHcPanel(s, men) {
  const hc = hcJob(), open = hkShirt > 0, panel = $('hz-panel');
  panel.hidden = !open; $('hz-acts').hidden = open;
  if (!open) { panel.innerHTML = ''; return; }
  let head, opts;
  if (hkShirt === 8) {
    head = T_('Goal Kicker');
    opts = hcKickers(men.xi).slice(0, 3).map(x => ({ m:x.m, on:x.m.id === s.k, v:x.v, sub:T_('Kicking') }));   // best first by Kicking today, as Pick For Me picks
  } else {
    const cur = men.xi[hkShirt - 1], others = hcShirtOptions(hkShirt, hc).filter(o => o.id !== (cur && cur.id)).slice(0, 2);
    head = T_('No. {0}##shirt', hkShirt) + ' · ' + hkShirtName(hkShirt);
    opts = [cur, ...others.map(o => hcMan(hc, o.id))].filter(Boolean).map(m => {
      const at = s.xi.indexOf(m.id);
      return { m, on:m === cur, v:hcRating(m, hkShirt), sub:m === cur ? '' : at >= 0 ? T_('No. {0}##shirt', at + 1) : m.fit > 0 ? hkFitWord(m) : '' };
    });
  }
  const cur = hkShirt === 8 ? null : men.xi[hkShirt - 1], capOk = !!cur && s.c !== cur.id;   // Make Captain: the man in this shirt (the armband moves to him)
  panel.innerHTML = `<p class="lbl hz-ph" data-fit>${esc(head)}</p><div class="hz-opts">${opts.map(o => `<div class="hz-optw"><button class="btn hz-opt" data-id="${o.m.id}" aria-pressed="${o.on}"><span class="nm" data-fit>${esc(hcName(o.m))}</span><span class="hz-meta"><b>${o.v}</b>${hkForm(o.m)}${s.c === o.m.id ? `<span class="hk-arm hk-mini" role="img" aria-label="${T_('Captain')}"></span>` : ''}${o.sub ? `<em data-fit>${esc(o.sub)}</em>` : ''}</span></button><button class="btn hz-info" data-player="${o.m.id}" aria-label="${esc(T_('Player Sheet: {0}', hcName(o.m)))}"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="3.6" r="1.6"/><path d="M6 6.6h3v6.2h1.6V15H5.4v-2.2H7V8.8H6z"/></svg></button></div>`).join('')}</div>
    <div class="hz-pacts">${capOk ? `<button class="btn hz-cap" id="hz-cap" data-cap="${cur.id}">${T_('Make Captain')}</button>` : ''}<button class="btn hz-done" id="hz-done">${T_('Done')}</button></div>`;
  for (const b of panel.querySelectorAll ? panel.querySelectorAll('[data-id]') : []) b.addEventListener('click', e => {
    if (careerTapEarly(e, hkPanelAt)) return;
    const id = +b.dataset.id, was = hkShirt === 8 ? s.k : s.xi[hkShirt - 1];
    const picked = hkShirt === 8 ? hcKickerSet(id) : hcSwap(hkShirt, id);
    if (picked && id !== was) menuSound('magnet');
    hkShirt = 0; renderHcSheet();
  });
  for (const b of panel.querySelectorAll ? panel.querySelectorAll('[data-player]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkPanelAt)) hcManOpen(+b.dataset.player, { to:'sheet', shirt:hkShirt }); });
  const cb = $('hz-cap'); if (cb) cb.addEventListener('click', e => {
    if (careerTapEarly(e, hkPanelAt)) return;
    const id = +cb.dataset.cap;
    if (!hcCaptainSet(id)) return;
    menuSound('magnet');
    hkShirt = 0; renderHcSheet();
  });
  $('hz-done').addEventListener('click', e => { if (careerTapEarly(e, hkPanelAt)) return; hkShirt = 0; renderHcSheet(); });
}
$('hz-auto').addEventListener('click', e => { if (!careerTapEarly(e, hkSheetAt) && hcAuto()) { hkShirt = 0; renderHcSheet(); } });   // Pick For Me: its captain and kicker too, yours forgotten
$('hz-back').addEventListener('click', e => { if (!careerTapEarly(e, hkSheetAt)) hcHome(); });   // held as the sheet comes up: a double tap on a man's sheet's Back never takes the team sheet away too
/* Play and Instant: locked (the Full Game's past year 1's Championship), the Unlock card, then on. */
function hcGate(then) {
  if (hcOpen()) return true;
  const club = hcIsClub(hcJob());                      // a club's: its six free league games over, Back to Manage (the club's own hub)
  storeOpen({ mode:'unlock', feature:'coach', then, msg:club ? STORE_MSG.club : STORE_MSG.coach, backTo:club ? 'Club' : 'Head Coach' });   // Back to Head Coach: the card closes onto Head Coach's screen (as careerOn's Back to Career)
  return false;
}
function hcFixNow() { const hc = hcJob(), f = hcAhead(hc); return f ? { me:f.teams[f.user], opp:f.teams[f.opp] } : null; }
function hcPlayGo() {
  if (!hcGate(hcPlayGo)) return false;
  hkFix = hcFixNow(); hcLast = null;
  return hcPlay();
}
function hcSimGo() {                                  // Instant (Sim until Stage 2)
  if (!hcGate(hcSimGo)) return false;
  hkFix = hcFixNow();
  const card = hcSim();
  if (!card) return false;
  if (settings.last !== 'coach') { settings.last = 'coach'; save(); }   // a simmed Test is the job played last too (hcArm marks a played one; kept only so the save round-trips: the home reads it nowhere since 20 Dec 2026)
  hkResultAt = performance.now(); renderHcResult(); careerShow('s-coach-result');
  if (card.res) menuSound(card.res > 0 ? 'cheer' : 'groan');   // only the Test the user just simulated, including a tie-break
  return true;
}
$('hz-play').addEventListener('click', e => { if (!careerTapEarly(e, hkSheetAt)) hcPlayGo(); });   // a double tap on Pick Team never kicks off or plays the Test
$('hz-sim').addEventListener('click', e => { if (!careerTapEarly(e, hkSheetAt)) hcSimGo(); });

/* ---------- the result ---------- */
/* Back from a played Test (exitMatch, by hcBack): its card when it was played through or, quit, finished without you; else the hub. */
function hcAfterMatch() {
  if (hcLast && (!hcLast.sim || hcLast.left) && hcJob()) { hkResultAt = performance.now(); renderHcResult(); careerShow('s-coach-result'); return; }
  if (hcJob()) hcHome(); else goHome();
}
function renderHcResult() {
  const r = hcLast, fx = r.sides ? { me:r.sides[0], opp:r.sides[1] } : hkFix || {}, won = r.us > r.them, lost = r.us < r.them, settled = !won && !lost && r.by;   // a knockout simmed level: through or out on tries or the toss
  $('hr-eyebrow').textContent = (r.kind === 'club' ? r.league : T_(HC_WINDOWS[r.kind] || HC_WINDOWS.champ)) + ' · ' + r.label;   // a club's: its league
  $('hr-title').textContent = won ? T_('Won') : lost ? T_('Lost') : settled ? (r.res > 0 ? T_('Through##qualified') : T_('Out##eliminated')) : T_('Drawn');
  $('hr-title').classList.toggle('gold', won);
  const side = (t, name) => `<span class="fx-team">${t ? jersey(t) : ''}<span data-fit="wrap">${esc(t ? sideName(t) : name)}</span></span>`;
  $('hr-score').innerHTML = `<div class="fixture hr-fix">${side(fx.me, '')}<span class="hr-sc">${r.us} – ${r.them}</span>${side(fx.opp, r.opp).replace('class="fx-team"', 'class="fx-team r"')}</div>`;
  const how = settled && hcJob() && hcJob().cup && typeof cupVerdict === 'function' ? cupVerdict(hcJob().cup, r.round).text : '';   // Through to the Semi-Finals on Tries, Out on the Toss
  const lines = [r.pom, ...(r.news || [])].filter(Boolean).slice(0, 1 + HC_NEWS - (how ? 1 : 0) - (r.left ? 1 : 0));
  const pomMan = r.pomId && hcJob() ? hcMan(hcJob(), r.pomId) : null;   // your man: his sheet opens from the line
  $('hr-news').innerHTML = (r.left ? `<p class="hr-line hr-left">${T_('Finished without you')}</p>` : '') + (how ? `<p class="hr-line">${esc(how)}</p>` : '') + lines.map((l, i) => (i === 0 && r.pom && pomMan ? `<button class="hr-pom hr-player" data-player="${pomMan.id}">${esc(pressSay(l))}</button>` : `<p class="${i === 0 && r.pom ? 'hr-pom' : 'hr-line'}">${esc(pressSay(l))}</p>`)).join('');
  for (const b of $('hr-news').querySelectorAll ? $('hr-news').querySelectorAll('[data-player]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkResultAt)) hcManOpen(+b.dataset.player, { to:'result' }); });
  renderHcTalk();
  careerFit($('s-coach-result'));
}
$('hr-go').addEventListener('click', e => { if (careerTapEarly(e, hkResultAt)) return; hcLast = null; hkWord = false; hcHome(); });

/* ---------- full-time words (Stage 3) ---------- */
/* The result's Full-Time Talk, beside the score, after a Test you played right through (Kids too; never Instant, nor one finished without
   you): Praise, Demand More and A Quiet Word, which lists the seven to pick one (Back, Escape or a controller's B closes the list). Next
   says nothing. Once said, the reaction in a line, and a repeat's note. Each step's buttons are held for a moment as it comes up
   (careerTapEarly), so a double tap on Next's way in, or on A Quiet Word, never says something unseen. */
let hkWord = false, hkTalkAt = -Infinity, hkTalkFor = null;
function renderHcTalk() {
  const el = $('hr-talk'), C = hcLast && hcLast.talk, hc = hcJob(), on = !!(C && hc);
  if (C !== hkTalkFor) { hkTalkFor = C; hkWord = false; }   // a new Test's card: its talk from the start
  el.hidden = !on; $('s-coach-result').classList.toggle('hr-talking', on);
  if (!on) { el.innerHTML = ''; return; }
  let body;
  if (C.said) body = hcTalkLines(C.said, false).map((l, i) => `<p class="hr-said${i ? ' dim' : ''}" role="status">${esc(pressSay(l))}</p>`).join('');
  else if (hkWord) body = `<div class="hr-who">${C.xi.map(id => hcMan(hc, id)).filter(Boolean).map(m => `<button class="btn hr-who-b" data-word="${m.id}"><span data-fit>${esc(hcName(m))}</span></button>`).join('')}<button class="btn hr-who-b" id="hr-word-back" data-back>${T_('Back')}</button></div>`;
  else body = `<div class="hr-say">${Object.keys(HC_SAY).map(k => `<button class="btn" data-say="${k}"><span data-fit>${T_(HC_SAY[k])}</span></button>`).join('')}</div>`;
  el.innerHTML = `<p class="lbl" data-fit>${hkWord && !C.said ? T_(HC_SAY.word) : T_('Full-Time Talk')}</p>${body}`;
  const at = () => Math.max(hkResultAt, hkTalkAt), each = (sel, f) => { for (const b of el.querySelectorAll ? el.querySelectorAll(sel) : []) b.addEventListener('click', e => { if (!careerTapEarly(e, at())) f(b); }); };
  each('[data-say]', b => hcTalkTap(b.dataset.say));
  each('[data-word]', b => hcTalkWord(+b.dataset.word));
  each('#hr-word-back', () => hcTalkWordClose());
  if (!$('s-coach-result').hidden) careerFit($('s-coach-result'));
}
/* After a step: a controller's ring (or the keyboard's focus) on the next thing to press: the first of the seven, A Quiet Word again after
   Back, or Next. */
function hkTalkFocus(back) {
  const el = $('hr-talk'), q = sel => (el.querySelector ? el.querySelector(sel) : null);
  const to = (hkWord && q('[data-word]')) || (back && q('[data-say="word"]')) || $('hr-go');
  if (typeof focusEl !== 'undefined' && focusEl) setFocus(to);
  else if (typeof lastPress !== 'undefined' && lastPress === 'key' && to && to.focus) to.focus();
}
function hcTalkTap(kind) {
  if (!hcCommentOn() || !HC_SAY[kind]) return false;
  if (kind === 'word') { hkWord = true; hkTalkAt = performance.now(); renderHcTalk(); hkTalkFocus(); return true; }
  const r = hcComment(kind); if (!r) return false;
  menuSound(r.out < 0 ? 'groan' : 'message');
  hkTalkAt = performance.now(); renderHcTalk(); hkTalkFocus();
  return true;
}
function hcTalkWordClose() {                          // Back on the list of the seven: Escape, a controller's B, or its own Back
  if (!hkWord) return false;
  hkWord = false; hkTalkAt = performance.now(); renderHcTalk(); hkTalkFocus(true);
  return true;
}
/* Escape closes the list of the seven, as B does (navBack): on menus the keyboard's Escape is not routed to Back for one player. */
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || !hkWord || $('s-coach-result').hidden || (typeof navLayer === 'function' && navLayer() !== $('s-coach-result'))) return;
  if (e.preventDefault) e.preventDefault();
  hcTalkWordClose();
});
function hcTalkWord(id) {
  const r = hcComment('word', id); if (!r) return false;
  menuSound(r.out < 0 ? 'groan' : 'message');
  hkWord = false; hkTalkAt = performance.now(); renderHcTalk(); hkTalkFocus();
  return true;
}

/* ---------- a window's end ---------- */
function renderHcEnd() {
  const hc = hcJob(), out = hcOutcome(hc), me = hkMe(hc);
  if (!out) return;
  $('hv-shirt').innerHTML = `<span class="cr-shirt big">${jersey(me)}</span>`;
  $('hv-eyebrow').textContent = sideName(me) + ' · ' + T_('Year {0}', hc.year);
  $('hv-title').textContent = hcResultWord(hc, out);
  $('hv-title').classList.toggle('gold', out.won || out.triple);
  $('hv-line').textContent = out.press.length ? pressSay(out.press[0]) : ''; $('hv-line').hidden = !out.press.length;
  const tiles = (out.place ? careerTile(T_('Place##table'), ordinal(out.place)) : '') + careerTile(T_('Won'), out.w) + careerTile(T_('Drawn'), out.d) + careerTile(T_('Lost'), out.l);
  $('hv-body').innerHTML = `<div class="cr-tiles" style="--n:${out.place ? 4 : 3}">${tiles}</div>${out.press[1] ? `<p class="hv-press">${esc(pressSay(out.press[1]))}</p>` : ''}`;
  const cal = hcCalendar(hc.year), at = cal.indexOf(hc.win), next = at >= 0 && at < cal.length - 1 ? T_(HC_WINDOWS[cal[at + 1]]) : T_('Close Season');
  $('hv-go').innerHTML = `${T_('Continue')}<span class="hsub">${esc(next)}</span>`;
  storeMark($('hv-go'), 'coach');
  $('hv-table').textContent = hcTableName(hc);
}
function hcOn() {                                      // Continue at a window's end: past year 1's Championship, the Full Game's
  if (!storeHas('coach')) { storeOpen({ mode:'unlock', feature:'coach', then:hcOn, msg:STORE_MSG.coach, backTo:'Head Coach' }); return false; }
  if (!hcAdvance()) return false;
  hcHome(true);
  return true;
}
$('hv-go').addEventListener('click', e => { if (!careerTapEarly(e, hkEndAt)) hcOn(); });   // held as it comes up: Skip Ahead's Continue tapped twice never skips the window's end
$('hv-back').addEventListener('click', e => { if (!careerTapEarly(e, hkEndAt)) manageOpen('nation'); });   // Back to Manage, as the hub's (the review of Club 2)
$('hv-table').addEventListener('click', e => { if (!careerTapEarly(e, hkEndAt)) hcTableOpen(); });

/* ---------- the close season ---------- */
function renderHcClose() {
  const hc = hcJob(), R = hc.report || { year:hc.year, retired:[], academy:[] }, me = hkMe(hc), club = hcIsClub(hc), kids = hkKids() || club;   // a club's: seasons and games, and its own academy (src/club.js), no Under-20s yet, as on Kids
  $('hy-shirt').innerHTML = `<span class="cr-shirt big">${jersey(me)}</span>`;
  $('hy-eyebrow').textContent = sideName(me) + ' · ' + (club ? T_('Season {0}', R.year) : T_('Year {0}', R.year));
  $('hy-line').textContent = T_('Everyone is a year older.');
  const gone = R.retired.map((r, i) => `<li><button class="hy-player" data-ret="${i}"><b data-fit>${esc(r.s)}</b><span data-fit>${esc(hkShirtName(r.pos) + ' · ' + T_('Age {0}', r.age) + ' · ' + (club ? TN_(r.caps, '{0} game', '{0} games') : TN_(r.caps, '{0} cap', '{0} caps')))}</span></button></li>`).join('');
  // Stage 6a: who is thinking of retiring at the end of next season, under the Retired list (never on Kids, which has no warnings)
  const warned = kids ? [] : hc.pool.filter(m => m.rt).sort((a, b) => b.caps - a.caps || a.id - b.id).map(hcName);
  const thinking = warned.length ? `<p class="hy-rt" data-fit="wrap">${esc(T_('Thinking of Retiring: {0}', warned.join(', ')))}</p>` : '';
  const youth = kids ? [] : (hc.youth || []), up = new Set(R.up || []), can = !kids && up.size < HC.u20.promote;   // past the squad's room, Promote offers a swap
  let right;
  const young = (R.academy || []).map(id => hcMan(hc, id)).filter(Boolean).map(m => `<li><button class="hy-player" data-player="${m.id}"><b data-fit>${esc(hcName(m))}</b><span data-fit>${esc(hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age))}${hkPot(m)}</span></button></li>`).join('');
  if (kids) {                                          // Kids as it was: the academy's new players
    right = `<div class="hy-list"><p class="lbl">${T_('Academy')}</p>${young ? `<ul>${young}</ul>` : `<p class="hy-none">${T_('Nobody new this year.')}</p>`}</div>`;
  } else {                                             // the Under-20s: their season, their player of the year, and the rule; the list is under the buttons
    const U = R.u20, season = U ? `<p class="hy-u20" data-fit="wrap">${esc(T_('Won {0} of {1}##the Under-20s’ season', U.w, HC_U20_GAMES) + ' · ' + T_('Player of the Year: {0}', U.s))}</p>` : '';
    // the rule as it stands for this squad (the review of Stage 6a: with the pool full every Promote was off and the line still said up to 3;
    // since the swap, 22 Dec 2026, past the room each one promoted means releasing a player)
    const room = hkRoom(hc), say = room >= HC.u20.promote ? T_('Promote up to 3 below. At 21, any not promoted leave.') : room > 0 ? T_('The squad has room for {0} more, then each promotion means releasing a player. At 21, any not promoted leave.', room) : T_('The squad is full ({0}): each promotion means releasing a player. At 21, any not promoted leave.', HC.max);
    const rule = youth.length ? `<p class="hy-none hy-rule" data-fit="wrap">${esc(say)}</p>` : `<p class="hy-none">${T_('Nobody in the Under-20s.')}</p>`;
    right = `<div class="hy-list"><p class="lbl">${T_('Under-20s')}</p>${season}${rule}</div>`;
  }
  $('hy-body').innerHTML = `<div class="hy-list"><p class="lbl">${T_('Retired')}</p>${gone ? `<ul>${gone}</ul>` : `<p class="hy-none">${T_('Nobody retired.')}</p>`}${thinking}</div>${right}`;
  // the Under-20s a row each, youngest last, a Promote button beside each (Stage 6a)
  const rows = youth.slice().sort((a, b) => b.age - a.age || a.pos - b.pos || a.id - b.id).map(m => `<li class="hy-yrow"><button class="hy-player" data-player="${m.id}"><b data-fit>${esc(hcName(m))}</b><span data-fit>${esc(hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age))}${hkPot(m)}${m.age >= HC.u20.out ? `<em class="hy-last">${T_('Last Chance')}</em>` : ''}</span></button><button class="btn hy-up" data-up="${m.id}" aria-pressed="${up.has(m.id)}"${!up.has(m.id) && !can ? ' disabled' : ''}>${up.has(m.id) ? T_('Promoted##the Promote button, pressed') : T_('Promote')}</button></li>`).join('');
  // who is to be released for those promoted (the swap), under the label; kept as the picks change (hkUpMark)
  const list = rows ? `<div class="hy-list hy-moves hy-u20s"><p class="lbl">${T_('Promote up to {0}', HC.u20.promote)}</p><p class="hy-none hy-rule hy-rel" id="hy-rel" data-fit="wrap" hidden></p><ul>${rows}</ul></div>` : '';
  // the academy, under the list (the review of Stage 6a: never told): an older save's close season, whose academy came at the close season
  // and is in the pool already, a row each as Kids has them; and while the pool would be short of HC.pool after the promotions, how many
  // Start Year's academy brings (hkUpMark keeps it as the picks change). Under the buttons, so Start Year stays in view at 568x320
  const fill = kids ? '' : hkFill(hc), acad = !kids && (young || HC.pool - hc.pool.length > 0)
    ? `<div class="hy-list hy-moves hy-acads"><p class="lbl">${T_('Academy')}</p><p class="hy-none hy-rule" id="hy-acad" data-fit="wrap"${fill ? '' : ' hidden'}>${esc(fill)}</p>${young ? `<ul>${young}</ul>` : ''}</div>` : '';
  // every man's year (Stage 3): his Overall now and its change with an arrow, the biggest riser first, and what his coaching gave; hidden
  // while no change is kept (a close season saved before Stage 3)
  const moved = hc.pool.filter(m => !(R.academy || []).includes(m.id) && Array.isArray(m.dl)).map(m => ({ m, d:hkYearChange(m), c:hkCoaching(m) }));
  const grew = moved.some(x => x.m.dl.some(Boolean));
  moved.sort((a, b) => b.d - a.d || hcOverall(b.m) - hcOverall(a.m) || a.m.id - b.m.id);
  const progress = grew ? `<div class="hy-list hy-moves"><p class="lbl">${T_('Progress##each player’s change over the year')}</p><ul>${moved.map(({ m, d, c }) => `<li><button class="hy-player" data-player="${m.id}"><b data-fit>${esc(hcName(m))}</b><span>${hcOverall(m)}${hkDelta(d) || `<span class="hk-dl">\u00b10</span>`}</span>${c ? `<small data-fit="wrap">${esc(c)}</small>` : ''}</button></li>`).join('')}</ul></div>` : '';
  // the rivals a year on (Stage 6b): who moved a point on the cards and a line of youth news, above Progress; none before Stage 6b's saves
  const world = (R.world || []).map(x => { const t = hcNationOf(x.id, hcCat(hc)); return t ? `<li class="hy-news"><span data-fit="wrap">${esc(T_(HC_WORLD_LINES[x.k], sideName(catSide(t, hcCat(hc))), x.v))}</span></li>` : ''; }).join('');
  const rivals = world ? `<div class="hy-list hy-rivals"><p class="lbl">${T_('Rivals##the other nations over the year')}</p><ul>${world}</ul></div>` : '';
  // the Under-20s and the Progress list under the buttons, so Start Year stays where it was, in view at every size with the ring on it (the
  // review of Stage 3, 21 Dec 2026: above them it pushed Start Year below the fold even at 844x390)
  $('hy-prog').innerHTML = list + acad + rivals + progress; $('hy-prog').hidden = !(list || acad || rivals || progress);
  for (const el of [$('hy-body'), $('hy-prog')]) for (const b of el.querySelectorAll ? el.querySelectorAll('.hy-player') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) hcManOpen(+b.dataset.player || 0, b.dataset.ret != null ? { to:'close', ret:+b.dataset.ret } : { to:'close' }); });
  for (const b of $('hy-prog').querySelectorAll ? $('hy-prog').querySelectorAll('.hy-up') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) hcPromoteTap(+b.dataset.up); });
  hkUpMark();
  $('hy-go').textContent = club ? T_('Start Season {0}', hc.year) : T_('Start Year {0}', hc.year + 1);   // a club's year is already the next (clubSeasonEnd)
  storeMark($('hy-go'), 'coach');
}
/* How many the close season can promote into this squad: HC.u20.promote, or fewer with the pool near HC.max (0 with it full). */
const hkRoom = hc => Math.max(0, Math.min(HC.u20.promote, HC.max - hc.pool.length));
/* The line for Start Year's academy: how many it adds, with the picks and the swaps so far, to bring the pool to HC.pool; '' with none to add. */
function hkFill(hc) {
  const R = hc.report || {}, n = HC.pool - hc.pool.length - (R.up || []).length + (R.rel || []).length;
  return n > 0 ? T_('The academy adds {0} at Start Year, to make {1}.', n, HC.pool) : '';
}
/* Each Promote button as it stands: Promoted (pressed) for those picked, off for the rest once three are picked (with the pool full, Promote
   offers a swap); who is to be released for them; and the academy's line. In place, so the ring stays on the button pressed. */
function hkUpMark() {
  const hc = headCoach, up = new Set((hc && hc.report && hc.report.up) || []), can = !!hc && !!hc.report && up.size < HC.u20.promote;
  for (const b of $('hy-prog').querySelectorAll ? $('hy-prog').querySelectorAll('.hy-up') : []) {
    const on = up.has(+b.dataset.up);
    b.setAttribute('aria-pressed', String(on)); b.textContent = on ? T_('Promoted##the Promote button, pressed') : T_('Promote');
    b.disabled = !on && !can;
  }
  const a = hc && !hkKids() ? $('hy-acad') : null;
  if (a) { const t = hkFill(hc); a.textContent = t; a.hidden = !t; }
  const r = hc && !hkKids() ? $('hy-rel') : null;
  if (r) { const gone = ((hc.report && hc.report.rel) || []).map(p => hcMan(hc, p[1])).filter(Boolean).map(hcName), t = gone.length ? T_('Released at Start Year: {0}', gone.join(', ')) : ''; r.textContent = t; r.hidden = !t; }
}
/* Promote: picks him, or takes him back; with the squad full (24, the picks counted), Make Room comes up instead (the swap). */
function hcPromoteTap(id) {
  const hc = headCoach, R = hc && hc.report, up = (R && R.up) || [];
  if (hc && R && hc.stage === 'close' && !hkKids() && hcYouthMan(hc, id) && !up.includes(id) && up.length < HC.u20.promote && !hcYouthCan(hc)) return hcSwapOpen(id);
  if (!hcYouthPick(id)) return false;
  menuSound(((headCoach.report && headCoach.report.up) || []).includes(id) ? 'magnet' : 'message');
  hkUpMark();
  return true;
}

/* ---------- Make Room (the swap, the owner's decisions of 22 Dec 2026) ----------
   With the squad full, the youngster's Promote asks which senior to release: every senior a row (hcReleasable: the oldest first, then the
   weakest), his name, shirt, age and Overall, his special skills' stars (and an uncapped one's potential), and Thinking of Retiring where
   he is warned. A tap on a row releases him at Start Year and promotes the youngster; Cancel (a controller's B, Escape) leaves everything
   as it was. Each row held as the card comes up (careerTapEarly), so the tap that opened it never releases anyone. Tab stays in the card. */
let hkSwapFor = null, hkSwapAt = -Infinity, hkSwapBack = null;
function hcSwapOpen(id) {
  const hc = headCoach, kid = hc && hcYouthMan(hc, id);
  if (!kid || !$('m-hswap')) return false;
  hkSwapFor = id; hkSwapAt = performance.now(); hkSwapBack = $('hy-prog').querySelector ? $('hy-prog').querySelector(`.hy-up[data-up="${id}"]`) : null;
  $('hs-q').textContent = T_('Make Room for {0}', hcName(kid));
  $('hs-line').textContent = T_('The squad is full ({0}). Pick a player to release at Start Year.', HC.max);
  $('hs-list').innerHTML = hcReleasable(hc).map(m => {
    const stars = hcStarIds(m).length ? `<span class="hs-stars" role="img" aria-label="${esc(T_('Special Skill'))}">${hkStar.repeat(hcStarIds(m).length)}</span>` : '';
    return `<li><button class="hy-player hs-row" data-rel="${m.id}"><b data-fit>${esc(hcName(m))}</b><span data-fit="wrap">${esc(hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age) + ' · ' + T_('Overall {0}', hcOverall(m)))}${stars}${hkPot(m)}</span>${m.rt ? `<em class="hy-last">${T_('Thinking of Retiring')}</em>` : ''}</button></li>`;
  }).join('');
  for (const b of $('hs-list').querySelectorAll ? $('hs-list').querySelectorAll('[data-rel]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSwapAt)) hcSwapPick(+b.dataset.rel); });
  $('m-hswap').hidden = false; $('hs-list').scrollTop = 0;
  careerFit($('m-hswap'));
  const first = $('hs-list').querySelector ? $('hs-list').querySelector('[data-rel]') : null;
  if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(first); else if (first && first.focus) first.focus();
  menuSound('message');
  return true;
}
/* Back to the close season, on the Promote button that opened it. */
function hkSwapShut() {
  if (!$('m-hswap') || $('m-hswap').hidden) return false;
  $('m-hswap').hidden = true; setFocus(null);
  const b = hkSwapBack; hkSwapFor = null; hkSwapBack = null;
  if (b && !(b.closest && b.closest('[hidden]'))) { if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(b); else if (b.focus) b.focus(); }
  return true;
}
/* A senior picked: released at Start Year, the youngster promoted (hcYouthPick with him). */
function hcSwapPick(rel) {
  if (hkSwapFor == null || !hcYouthPick(hkSwapFor, rel)) return false;
  menuSound('magnet');
  hkSwapShut(); hkUpMark();
  return true;
}
/* Cancel: nobody promoted, nobody released. */
function hcSwapClose() { return hkSwapShut(); }
$('hs-cancel').addEventListener('click', e => { if (!careerTapEarly(e, hkSwapAt)) hcSwapClose(); });
/* While Make Room is open no key reaches the close season behind it: Escape is Cancel, and Tab goes round its rows and Cancel (as the Key). */
window.addEventListener('keydown', e => {
  if (!$('m-hswap') || $('m-hswap').hidden) return;
  if (e.stopPropagation) e.stopPropagation();
  if (e.key === 'Escape') hcSwapClose();
  else if (e.key === 'Tab') {
    const all = [...($('m-hswap').querySelectorAll ? $('m-hswap').querySelectorAll('button') : [])].filter(b => !b.disabled && !b.hidden);
    const at = all.indexOf(document.activeElement), to = all[at < 0 ? 0 : (at + (e.shiftKey ? -1 : 1) + all.length) % all.length];
    if (to && to.focus) to.focus();
  } else return;
  if (e.preventDefault) e.preventDefault();
}, true);
$('m-hswap').hidden = true;                                // closed until asked for (the test harness's stand-in elements start open)
function hcYearGo() {
  if (hcIsClub(hcJob())) return clubSeasonGo();         // a club's next season (src/ui-club.js)
  if (!storeHas('coach')) { storeOpen({ mode:'unlock', feature:'coach', then:hcYearGo, msg:STORE_MSG.coach, backTo:'Head Coach' }); return false; }
  if (!hcNewYear()) return false;
  hcHome(true);
  return true;
}
$('hy-go').addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) hcYearGo(); });   // held as it comes up: Skip Ahead's Continue tapped twice never starts the next year unseen
$('hy-back').addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) manageOpen(hcClubMode ? 'club' : 'nation'); });   // Back to Manage, a club's close season and a nation's, its job's card in focus (the review of Club 2: it went to the home)
$('hy-squad').addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) hcSquadOpen('view'); });

/* ---------- Skip Ahead ---------- */
/* The hub's Skip Ahead: where to (the next Test, the window's end, the year's end, or 1 to 5 years) and the stops, each a tap; Skip Ahead
   runs it (hcSkip) and shows its summary. The choices are the job's (hc.skip), kept for next time. */
let hkSkip = null, hkSkipAt = -Infinity, hkSkipped = null;
const HK_TO = { test:K_('Next Test'), window:K_('End of Window'), year:K_('End of Year') };
const HK_SKIP_NAMES = 4;                               // the summary's names a row at most, the rest counted (+3); fewer where four do not fit (hcSkippedShow)
const HK_SKIP_ROWS = 6;                                // the summary's results: a year a row, six rows in 320 (five years and the one it started in; any earlier summed in the first)
function hcSkipOpen() {
  const hc = hcJob(); if (!hc || hc.live) { hcHome(); return; }
  const club = hcIsClub(hc);                           // a club's choices (src/ui-club.js)
  hkSkip = club ? clubSkipClean(hc.skip) : hcSkipClean(hc.skip);
  hkSkipAt = performance.now();
  if (club) renderClubSkip(); else renderHcSkip();
  careerShow('s-coach-skip');
}
function renderHcSkip() {
  const hc = hcJob(), d = hkSkip, tap = (sel, f) => { for (const b of $(sel).querySelectorAll ? $(sel).querySelectorAll('button') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSkipAt)) f(b); }); };
  $('hf-eyebrow').textContent = hcEyebrow(hc);
  $('hf-line').textContent = T_('Pick For Me picks and Instant plays every Test.'); $('hf-ylbl').textContent = T_('Years##how many to skip ahead');   // a club's say games and seasons (renderClubSkip)
  $('hf-to').innerHTML = Object.entries(HK_TO).map(([k, l]) => `<button class="btn hf-opt" data-to="${k}" aria-pressed="${d.to === k}"><span data-fit="wrap">${T_(l)}</span></button>`).join('');
  $('hf-yrs').innerHTML = [1, 2, 3, 4, 5].map(n => `<button class="btn hf-opt" data-to="${n}" aria-pressed="${d.to === n}" aria-label="${esc(TN_(n, '{0} Year', '{0} Years'))}">${n}</button>`).join('');
  $('hf-stops').innerHTML = Object.entries(HC_STOPS).map(([k, l]) => `<button class="btn hf-stop" data-stop="${k}" aria-pressed="${d.stops[k]}"><i aria-hidden="true"></i><span data-fit="wrap">${T_(l)}</span></button>`).join('');
  tap('hf-to', b => { hkSkip.to = b.dataset.to; renderHcSkip(); });
  tap('hf-yrs', b => { hkSkip.to = +b.dataset.to; renderHcSkip(); });
  tap('hf-stops', b => { const k = b.dataset.stop; hkSkip.stops[k] = !hkSkip.stops[k]; renderHcSkip(); });
  storeMark($('hf-go'), 'coach');
  careerFit($('s-coach-skip'));
}
/* Skip Ahead: the job's choices kept, the skip run, its summary. Locked (past year 1's Championship without the Full Game): the Unlock card
   first, as Continue is. */
function hcSkipGo() {
  const hc = hcJob(); if (!hc || !hkSkip) return false;
  if (hcIsClub(hc)) return clubSkipGo();               // a club's (src/ui-club.js)
  if (!storeCoachFree() && !storeHas('coach')) { storeOpen({ mode:'unlock', feature:'coach', then:hcSkipGo, msg:STORE_MSG.coach, backTo:'Head Coach' }); return false; }
  const out = hcSkip(hkSkip.to, hkSkip.stops);
  if (!out) { hcHome(); return false; }
  hkSkipped = out; hkSkipAt = performance.now();
  hcSkippedShow();
  if (out.trophies.length) menuSound('applause', 1); else menuSound('message');
  return true;
}
$('hf-go').addEventListener('click', e => { if (!careerTapEarly(e, hkSkipAt)) hcSkipGo(); });
$('hf-back').addEventListener('click', e => { if (!careerTapEarly(e, hkSkipAt)) hcHome(); });
/* The summary on the screen, a nation's or a club's, fitted so nothing scrolls (the review of Stage 6b, 23 Dec 2026: in French at 568x320
   more than half of the five-year summaries did): every name row at four names, else three, two or one, the rest counted; else the same
   again a few pixels closer (.hg-tight: every stop at once over a full cabinet). Where nothing fits (a phone upright), four and a scroll.
   Fitted again as the phone turns. */
function hcSkippedFit() {
  const s = $('s-coach-skipped'), render = hcIsClub(hcJob()) ? renderClubSkipped : renderHcSkipped;
  for (const tight of [false, true]) for (let n = HK_SKIP_NAMES; n > 0; n--) {
    s.classList.toggle('hg-tight', tight); render(n);
    if (!(s.scrollHeight > s.clientHeight + 1)) return;
  }
  s.classList.remove('hg-tight'); render(HK_SKIP_NAMES);
}
function hcSkippedShow() { hcSkippedFit(); careerShow('s-coach-skipped'); hcSkippedFit(); }   // drawn before it shows, as every screen, then fitted: hidden, it has no height
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { if (hkSkipped && !$('s-coach-skipped').hidden) hcSkippedFit(); });
/* One row of the summary: its label and its names on one line, wrapping, n names at most and the rest counted. */
const hkSkipLine = (lbl, list, none, n) => `<p class="hg-row"><span class="lbl">${lbl}</span> ${list.length ? `<span class="hg-names">${esc(list.slice(0, n).join(', ')) + (list.length > n ? ' +' + (list.length - n) : '')}</span>` : `<span class="hy-none">${none}</span>`}</p>`;
/* The trophies' row: every kind won (three at most, so never counted), each one's years kept on one line. */
const hkSkipCups = cups => hkSkipLine(T_('Trophies'), cups, T_('None this time.'), 9).replace(/[(（][^)）]*[)）]/g, y => `<span class="hg-yrs">${y}</span>`);
/* A trophy's years, in order: three or more running as a range (1, 3-5). */
const hkYears = ys => ys.reduce((a, y) => { const r = a[a.length - 1]; if (r && y === r[1] + 1) r[1] = y; else a.push([y, y]); return a; }, []).map(([a, b]) => (a === b ? a : b === a + 1 ? a + ', ' + b : a + '-' + b)).join(', ');
/* The summary: where it got to and why it stopped, the results by year with the trophies under them, the debuts, the retirements, the
   biggest risers. */
function renderHcSkipped(names = HK_SKIP_NAMES) {
  const hc = hcJob(), o = hkSkipped, me = hkMe(hc);
  $('hg-eyebrow').textContent = sideName(me) + ' · ' + (o.from.year === o.at.year ? T_('Year {0}', o.at.year) : T_('Year {0} to Year {1}', o.from.year, o.at.year));
  const why = (o.stops && o.stops.length ? o.stops : o.stop ? [o.stop] : []).map(x => pressSay(x.line));   // every stop that came at once (hcSkip)
  $('hg-line').textContent = why.join(' · '); $('hg-line').hidden = !why.length;
  const place = w => (w.place ? ordinal(w.place) : w.kind === 'summer' ? (w.won ? T_('Series Won') : T_('Series Lost')) : w.won ? T_('Winners') : w.finish ? T_(w.finish) : '');   // a World Cup's how far (Quarter-Finalists)
  const wdl = w => `${w.w}-${w.d}-${w.l}`, add = (a, w) => ({ w:a.w + w.w, d:a.d + w.d, l:a.l + w.l }), none = { w:0, d:0, l:0 };
  // the results a year a row (the review, 21 Dec 2026: a window a row ran past six, so a 5-year skip lost its first two years, and was too
  // wide in French at 568x320): the Championship's place, then how the Summer Tests or the World Cup ended (Series Won, Quarter-Finalists),
  // each named for a screen reader and amber where its target was missed, then the year's record. Past HK_SKIP_ROWS years the earlier ones
  // are summed in the first row (Year 1 to Year 2 · 16 Tests), so the summary always covers the whole skip.
  const years = [];
  for (const w of o.windows) { let y = years[years.length - 1]; if (!y || y.year !== w.year) years.push(y = { year:w.year, ws:[] }); y.ws.push(w); }
  const cell = w => (w ? `<td${w.met ? '' : ' class="miss"'} title="${esc(T_(HC_WINDOWS[w.kind]) + (w.met ? '' : ' · ' + T_('Target missed')))}">${esc(place(w))}</td>` : '<td></td>');
  const cut = years.length > HK_SKIP_ROWS ? years.slice(0, years.length - HK_SKIP_ROWS + 1) : [], shown = years.slice(cut.length);
  const sum = cut.flatMap(y => y.ws).reduce(add, none);
  const early = cut.length ? `<tr class="hg-early"><td colspan="3">${esc(T_('Year {0} to Year {1}', cut[0].year, cut[cut.length - 1].year) + ' · ' + TN_(sum.w + sum.d + sum.l, '{0} Test', '{0} Tests'))}</td><td>${wdl(sum)}</td></tr>` : '';
  const rows = early + shown.map(y => `<tr><td>${esc(T_('Year {0}', y.year))}</td>${cell(y.ws.find(w => w.kind === 'champ'))}${cell(y.ws.find(w => w.kind !== 'champ'))}<td>${wdl(y.ws.reduce(add, none))}</td></tr>`).join('');
  const tests = o.tests && !o.windows.length ? `<tr><td data-fit>${esc(TN_(o.tests, '{0} Test', '{0} Tests'))}</td><td></td><td></td><td>${wdl(o)}</td></tr>` : '';
  const line = (lbl, list, none) => hkSkipLine(lbl, list, none, names);
  const cups = HC_KINDS.map(k => o.trophies.filter(t => t.kind === k).map(t => t.year)).map((ys, i) => (ys.length ? TN_(ys.length, '{1} (Year {2})', '{1} (Years {2})', T_(['Championship', 'Triple Crown', 'World Cup'][i]), hkYears(ys)) : '')).filter(Boolean);   // Championship (Years 2, 5): never "Championship 5", which read as five of them; its years kept on one line
  $('hg-body').innerHTML = `<div class="hy-list"><p class="lbl">${T_('Results')}</p>${rows || tests ? `<table class="hg-res"><tbody>${rows || tests}</tbody></table>` : `<p class="hy-none">${T_('No Tests played.')}</p>`}${hkSkipCups(cups)}</div>
    <div class="hy-list">${line(T_('Debuts'), o.debuts, T_('None this time.'))}${line(T_('Retired'), o.retired.map(r => r.s), T_('Nobody retired.'))}${line(T_('Promoted##players moved up from the Under-20s'), o.promoted || [], T_('None this time.'))}${o.released && o.released.length ? line(T_('Released##players let go to make room for the Under-20s'), o.released, '') : ''}${line(T_('Biggest Risers'), o.risers.map(r => r.s + '\u00a0+' + (r.to - r.from)), T_('None this time.'))}</div>`;
  careerFit($('s-coach-skipped'));
}
$('hg-go').addEventListener('click', e => { if (!careerTapEarly(e, hkSkipAt)) { hkSkipped = null; hcHome(true); } });

/* ---------- the window's table ---------- */
function hcTableOpen() {
  const hc = hcJob(); if (hcIsClub(hc)) { clubTableOpen(); return; }   // a club's league (src/ui-club.js)
  if (!hc || (!hc.season && !hc.tests && !hc.cup)) return;
  renderHcTable(); careerShow('s-coach-table');
}
function renderHcTable() {
  const hc = hcJob(), K = careerCups(), body = $('hkt-body');
  $('hkt-eyebrow').textContent = hcEyebrow(hc);
  $('hkt-title').textContent = hcTableName(hc);
  const line = hc.cup ? careerCupLine({ cup:hc.cup }) : ''; $('hkt-line').textContent = line; $('hkt-line').hidden = !line;
  if (hc.season) {
    const c = hc.season, T = c.teams;
    body.innerHTML = `<div class="tbl"><table><thead><tr><th class="rk">#</th><th class="t">${T_('Team')}</th><th>${T_('P##played')}</th><th>${T_('W##won')}</th><th>${T_('D##drawn')}</th><th>${T_('L##lost')}</th><th>${T_('PD')}</th><th>${T_('BP')}</th><th>${T_('Pts')}</th></tr></thead><tbody>${careerTableRows({ season:c })}</tbody></table></div>
      <div class="results">${c.results.map((rd, k) => ({ rd, k })).reverse().map(({ rd, k }) => `<div class="rd"><p class="eyebrow">${T_('Round {0}', k + 1)}</p>${rd.map(r => `<div class="res${r.h === c.user || r.a === c.user ? ' me' : ''}"><span class="h">${esc(sideName(T[r.h]))}</span><span class="sc">${r.hs} – ${r.as}</span><span>${esc(sideName(T[r.a]))}</span></div>`).join('')}</div>`).join('')}</div>`;
  } else if (hc.tests) {
    const t = hc.tests, T = t.teams;
    body.innerHTML = `<div class="results hkt-tests">${t.fixtures.map(([h, a], i) => { const r = t.results[i];
      return `<div class="rd"><p class="eyebrow">${T_('Test {0} of {1}', i + 1, HC_SUMMER.tests)}</p><div class="res me"><span class="h">${esc(sideName(T[h]))}</span><span class="sc">${r ? r.hs + ' – ' + r.as : T_('V##fixture')}</span><span>${esc(sideName(T[a]))}</span></div></div>`; }).join('')}</div>`;
  } else if (hc.cup && K) {
    body.innerHTML = `<div class="cup-side"><div id="hkt-last">${K.cupLastHtml ? K.cupLastHtml(hc.cup) : ''}</div><div id="hkt-draw">${K.cupDrawHtml ? K.cupDrawHtml(hc.cup, 'hkt') : ''}</div></div>`;
    if (K.cupDrawBind) K.cupDrawBind(hc.cup, 'hkt', 'hkt-draw');
  }
  careerFit($('s-coach-table'));
}
$('hkt-back').addEventListener('click', () => hcHome());

/* the first controller press lands on the screen's main action */
Object.assign(DEFAULT_FOCUS, { 's-coach-new':() => $('hk-go'), 's-coach':() => $('hk-play'), 's-coach-squad':() => ($('hq-go').hidden ? $('hq-back') : $('hq-go')),
  's-coach-sheet':() => ($('hz-panel').hidden ? (hcJob() && hcJob().layer === 'instant' ? $('hz-sim') : $('hz-play')) : $('hz-done')), 's-coach-result':() => $('hr-go'), 's-coach-end':() => $('hv-go'), 's-coach-close':() => $('hy-go'), 's-coach-player':() => ($('hn-name').hidden ? $('hn-back') : $('hn-go')), 'm-hkey':() => $('hk-keyclose'), 's-coach-table':() => $('hkt-back') });
Object.assign(DEFAULT_FOCUS, { 's-coach-skip':() => $('hf-go'), 's-coach-skipped':() => $('hg-go') });   // Stage 2's screens
DEFAULT_FOCUS['m-hswap'] = () => ($('hs-list').querySelector ? $('hs-list').querySelector('[data-rel]') : null) || $('hs-cancel');   // the swap's Make Room: the first senior

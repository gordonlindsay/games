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
   - Squad Day (s-coach-squad): the pool by shirt, the 12 already picked (Pick For Me's), a tap in or out, Announce Squad at 12. The same
     screen from the hub's Squad shows the pool, and a tap opens a man's page (s-coach-player): his skills, and his name to change.
   - The team sheet (s-coach-sheet): seven shirt cards, Pick For Me's already, and the goal kicker's card. A shirt whose man is Tired or
     Spent, or who stands in for a first choice who is (or has a knock), is amber. A tap on a shirt lists the two or three who can wear it;
     C moves the captain's armband; the kicker's card lists the best kickers in the seven. Play, and a smaller Sim.
   - The result (s-coach-result): the score, the player of the match, at most two news lines, Next.
   - Kids (kidsLevel): Pick For Me is on: the 12 and the seven are shown, not changed, and Pick For Me's buttons are gone. No knocks and
     nobody Spent (coach-squad.js), and no line here names a man left out.
   - The store: the job is the Full Game's ('coach'), year 1's Championship free (storeCoachFree), as Career's first season is. A locked
     job stays saved, Manage marked locked, and Manage opens the Unlock card, as a locked Career does; a new job is always free. The
     card closes Back to Head Coach.
   - Stage 2 (21 Dec 2026): the team sheet's Play and Instant (Sim renamed), the one last pressed in yellow (hc.layer). A Test quit, or
     closed with the app, is finished without you: its card says so, after the quit or as Manage next opens. The hub's Skip Ahead
     (s-coach-skip: where to, and the stops) and its summary (s-coach-skipped).
   ========================================================= */
let hkDraft = null, hkSel = null, hkSquadMode = 'view', hkShirt = 0, hkManId = null, hkResetArmed = false, hkFix = null;
const hkKids = () => typeof kidsLevel === 'function' && kidsLevel();
const hkMe = hc => catSide(hcNation(hc), hcCat(hc));   // the side as shown: named for its category
const hkFitWord = m => T_(HC_FIT_NAMES[clamp(m.fit, 0, 2)]);
/* Form as a small arrow, its words for a screen reader (never a glyph from the arrows' block: tools/career.mjs). */
function hkForm(m) {
  if (!m || !m.form) return '';
  const up = m.form > 0;
  return `<svg class="hk-form ${up ? 'up' : 'dn'}" viewBox="0 0 10 10" role="img" aria-label="${up ? T_('In Form') : T_('Out of Form')}"><path d="${up ? 'M5 1 9.5 8.5H.5z' : 'M5 9 9.5 1.5H.5z'}"/></svg>`;
}
/* An uncapped man's potential: one to three stars, fuzzy (his id shifts it), as a scout would guess it. */
const hkPotOf = m => { const x = m.pot + ((m.id*37) % 21) - 10; return x >= 90 ? 3 : x >= 70 ? 2 : 1; };   // the young come in at 60 to 100 (coach-squad.js): a scout's three bands of them
function hkPot(m) {
  if (!m || m.caps) return '';
  const n = hkPotOf(m);
  return `<span class="hk-pot" role="img" aria-label="${T_('Potential {0} of 3', n)}">${'<i class="on">★</i>'.repeat(n)}${'<i>★</i>'.repeat(3 - n)}</span>`;
}
const hkShirtName = s => T_(SEVEN[s][0]);
/* A women's side's name in Japanese may go over two lines only before 女子 (イングランド / 女子): the rest is kept whole (word-break:keep-all,
   styles.css) and made smaller, never broken mid-word (イングラン / ド女子, the review, 2026-12-20). n: the name, already escaped. */
const hkWbr = n => String(n).replace(/(.)女子$/, '$1<wbr>女子');

/* ---------- Manage, on the home ---------- */
/* Manage's note: the job's fixture while one is saved (Continue · Round 2 v Wales), read out with the tile's name, fitted as Play's and
   Career's are (homeNotesFit, src/ui-menus.js). Its lock: storeMark (src/ui-store.js). */
function renderManageHome() {
  const note = $('manage-note'), fix = headCoach ? hcFix(headCoach) : null;
  homeNoteSet(note, fix, '');
  homeSay($('b-manage'), 'Label', fix ? T_('Manage') + ', ' + note.textContent : T_('Manage'));
}
$('b-manage').addEventListener('click', () => { ac(); hcHubOpen(); });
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
$('hj-back').addEventListener('click', () => goHome($('b-manage')));   // back on Manage, the box that opened it (a bare goHome took the click for the focus: the page's body had it)
function hcNewGo() {                                   // Take the Job: the job as picked, its first Squad Day
  if (!hkDraft || headCoach || !hcStart({ nat:hkDraft.nat, cat:hkDraft.cat })) return false;
  hkDraft = null;
  hcHubOpen(true);
  return true;
}
$('hk-go').addEventListener('click', hcNewGo);

/* ---------- the hub ---------- */
function hcHubOpen(advanced = false) {
  const hc = headCoach;
  if (!hc) { hcNewOpen(); return; }   // a new job is always free (storeCoachFree)
  if (!storeCoachFree() && !storeGate('coach', hcHubOpen)) return;   // year 1's Championship is free, the rest the Full Game's; a job under way stays saved
  const fixed = hcRepair(hc), kids = hcKids(hc);       // a window dropped on load: drawn again now; Kids switched on: its rules now
  if (fixed || kids) save();
  if (hcLeftNew) {                                     // a Test left when the app closed, finished without you as it loaded (hcLiveLoad): its card first
    hcLeftNew = false;
    if (hcLast && hcLast.left) { hkFix = null; renderHcResult(); careerShow('s-coach-result'); return; }
  }
  hkShirt = 0; hkResetArmed = false;
  if (hc.stage === 'done') { renderHcEnd(); careerShow('s-coach-end'); return; }
  if (hc.stage === 'close') {
    renderHcClose(); careerShow('s-coach-close');
    if (advanced === true && hc.report?.retired?.length) menuSound('applause', 1);
    return;
  }
  renderHc(); careerShow('s-coach'); hkHubAt = performance.now();
  if (advanced === true && hc.stage === 'squad' && hc.target) menuSound('message');
}
const hcEyebrow = hc => sideName(hkMe(hc)) + ' · ' + T_(HC_WINDOWS[hc.win] || HC_WINDOWS.champ);
/* The window's own draw: a Championship's table, the Summer Tests' three, or the World Cup's pools and knockouts. */
const hcTableName = hc => (hc.cup ? careerDrawName(hc.cup) : hc.tests ? T_('Summer Tests') : T_('Table##league'));
function hcCardHtml(hc) {
  const me = hkMe(hc), T = hc.totals;
  const stat = (lbl, v) => `<span class="hk-stat"><span class="lbl" data-fit>${lbl}</span><b>${v}</b></span>`;
  return `<div class="cr-id"><span class="cr-shirt">${jersey(me)}</span>
      <div class="cr-who"><p class="eyebrow" data-fit="wrap">${T_('Head Coach')} · ${T_('Year {0}', hc.year)}</p><h3 data-fit="wrap">${esc(sideName(me))}</h3>${careerCabinetHtml({ trophies:hc.trophies })}</div>
      <span class="cr-ovr" aria-label="${T_('Overall {0}', overallOf(me))}"><b>${overallOf(me)}</b><span>${T_('Overall')}</span></span></div>
    ${hc.target ? `<div class="hk-target"><span class="lbl">${T_('Target')}</span><b data-fit="wrap">${esc(hcTargetText(hc.target))}</b></div>` : ''}
    <div class="hk-stats">${stat(T_('Tests'), T.tests)}${stat(T_('Won'), T.won)}${stat(T_('Drawn'), T.drawn)}${stat(T_('Lost'), T.lost)}</div>`;
}
function renderHc() {
  const hc = headCoach, f = hcAhead(hc), squad = hc.stage === 'squad';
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
$('hk-play').addEventListener('click', () => { if (headCoach && headCoach.stage === 'squad') hcSquadOpen('pick'); else hcSheetOpen(); });
$('hk-squad').addEventListener('click', () => hcSquadOpen('view'));
$('hk-table').addEventListener('click', hcTableOpen);
let hkHubAt = -Infinity;                               // when the hub last came up: a double tap on Next or Continue never lands on Skip Ahead (careerTapEarly)
$('hk-skip').addEventListener('click', e => { if (!careerTapEarly(e, hkHubAt)) hcSkipOpen(); });
$('hk-back').addEventListener('click', () => goHome($('b-manage')));   // back on Manage, as New's Back
$('hk-reset').addEventListener('click', () => {         // a second tap ends the job, as Career's Start Fresh
  if (!hkResetArmed) { hkResetArmed = true; confirmArm(); $('hk-reset').textContent = T_('Tap Again to Start Fresh'); return; }
  if (confirmSoon()) return;
  hkResetArmed = false; hcEnd(); goHome();
});

/* ---------- Squad Day, and the squad ---------- */
/* mode 'pick' on Squad Day: the 12 picked, a tap in or out, Announce Squad at 12. 'view' from the hub: the pool, a tap opens a man. */
let hkSquadAt = -Infinity;                             // when the squad screen last came up: a double tap on Pick Squad takes nobody out (careerTapEarly, src/career-life.js)
function hcSquadOpen(mode) {
  const hc = headCoach; if (!hc) return;
  if (hcKids(hc)) save();
  hkSquadMode = mode === 'pick' && hc.stage === 'squad' ? 'pick' : 'view';
  hkSel = hkSquadMode === 'pick' ? new Set(hc.squad || hcSquadPick(hc)) : null;
  hkSquadAt = performance.now();
  renderHcSquad(); careerShow('s-coach-squad');
}
function renderHcSquad() {
  const hc = headCoach, pick = hkSquadMode === 'pick', kids = hkKids(), squad = new Set(hc.squad || []);
  $('hq-eyebrow').textContent = hc.stage === 'close' ? sideName(hkMe(hc)) + ' · ' + T_('Close Season') : hcEyebrow(hc);
  $('hq-title').textContent = pick ? T_('Squad Day') : T_('Squad');
  $('hq-line').textContent = pick ? T_('{0} of {1} picked', hkSel.size, HC.squad) : ''; $('hq-line').hidden = !pick;
  $('hq-auto').hidden = !pick || kids; $('hq-go').hidden = !pick;
  $('hq-go').disabled = pick && hkSel.size !== HC.squad;
  const cols = [];
  for (let s = 1; s <= HC.xi; s++) {
    const men = hc.pool.filter(m => m.pos === s).sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id);
    cols.push(`<div class="hq-col"><p class="hq-head"><b>${s}</b><span class="lbl" data-fit>${hkShirtName(s)}</span></p>${men.map(m => {
      const on = pick ? hkSel.has(m.id) : squad.has(m.id), tired = !pick && (m.fit > 0 || m.knock);
      return `<button class="hq-man${on ? ' in' : ''}${tired ? ' amber' : ''}" data-id="${m.id}"${pick ? ` aria-pressed="${on}"` : ''}${pick && kids ? ' disabled' : ''}><span class="nm" data-fit>${esc(hcName(m))}</span><span class="hq-meta"><b>${hcOverall(m)}</b>${hkForm(m)}${hkPot(m)}${tired ? `<em>${m.knock ? T_('Knock') : hkFitWord(m)}</em>` : ''}</span></button>`;
    }).join('')}</div>`);
  }
  $('hq-cols').innerHTML = cols.join('');
  for (const b of $('hq-cols').querySelectorAll ? $('hq-cols').querySelectorAll('[data-id]') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) hcSquadTap(+b.dataset.id); });
  careerFit($('s-coach-squad'));
}
function hcSquadTap(id) {
  if (hkSquadMode !== 'pick') { hcManOpen(id); return; }
  if (hkKids()) return;
  if (hkSel.has(id)) hkSel.delete(id); else hkSel.add(id);
  if (hkSel.size === HC.squad) hcSquadSet([...hkSel]);   // kept as it is picked, so leaving and coming back finds it
  menuSound('magnet');
  renderHcSquad();
}
$('hq-auto').addEventListener('click', e => { const hc = headCoach; if (!hc || hkSquadMode !== 'pick' || careerTapEarly(e, hkSquadAt)) return; hkSel = new Set(hcSquadPick(hc)); hcSquadSet([...hkSel]); renderHcSquad(); });
$('hq-go').addEventListener('click', e => {
  if (careerTapEarly(e, hkSquadAt) || hkSquadMode !== 'pick' || !hkSel || hkSel.size !== HC.squad || !hcAnnounce([...hkSel])) return;
  hcHubOpen();
  menuSound('teamsheet');
});
$('hq-back').addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) hcHubOpen(); });

/* ---------- a man, and his name ---------- */
function hcManOpen(id) {
  const m = hcMan(headCoach, id); if (!m) return;
  hkManId = id;
  renderHcMan(m);
  $('hn-s').value = m.r || m.s; $('hn-k').value = m.k || ''; $('hn-note').hidden = true;
  careerShow('s-coach-player');
}
function renderHcMan(m) {
  $('hn-eyebrow').textContent = T_('No. {0}##shirt', m.pos) + ' · ' + hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age);
  $('hn-title').textContent = hcName(m);
  const chip = (lbl, v) => `<span class="hk-stat"><span class="lbl" data-fit="wrap">${lbl}</span><b data-fit>${v}</b></span>`;   // Forme physique, Condizione: on two lines
  $('hn-card').innerHTML = `<div class="cr-skills">${careerSkills().map(([k, l]) => {
      const v = m.sk[HC_KEYS.indexOf(k)];
      return `<div class="cr-sk" style="--k:${CAREER_COL[k] || 'var(--chalk)'}"><span class="lbl">${T_(l)}</span><span class="bar" aria-hidden="true"><i style="width:${v}%"></i></span><b>${v}</b><em></em></div>`;
    }).join('')}</div>
    <div class="hk-stats">${chip(T_('Overall'), hcOverall(m))}${chip(T_('Caps'), m.caps)}${chip(T_('Fitness'), m.knock ? T_('Knock') : hkFitWord(m))}${m.caps ? '' : chip(T_('Potential'), hkPot(m))}</div>
    ${m.alt ? `<p class="hn-alt">${esc(T_('Also plays {0}##a second position', hkShirtName(m.alt)))}</p>` : ''}`;
}
function hcManSave() {
  const ok = hcRename(hkManId, $('hn-s').value, $('hn-k').value);
  if (!ok) { $('hn-note').textContent = T_(NAME_SAY); $('hn-note').hidden = false; return false; }
  hcSquadOpen('view');
  return true;
}
$('hn-go').addEventListener('click', hcManSave);
$('hn-back').addEventListener('click', () => hcSquadOpen('view'));
for (const id of ['hn-s', 'hn-k']) { $(id).addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); }); $(id).addEventListener('input', () => { $('hn-note').hidden = true; }); }

/* ---------- the team sheet ---------- */
function hcSheetOpen() {
  const hc = headCoach; if (!hc || hc.stage !== 'tests' || !hcAhead(hc)) { hcHubOpen(); return; }
  if (hcKids(hc)) save();
  hkShirt = 0; renderHcSheet(); careerShow('s-coach-sheet');
}
/* The man Pick For Me would start at each shirt were everyone fresh: where he is Tired, Spent or knocked and another stands in, the shirt
   says so (In for Ashdown), never on Kids. */
function hcFirstChoice(hc) {
  const men = hcSquadMen(hc), copy = men.map(m => ({ ...m, fit:0, knock:false }));
  return hcPickSeven(copy).map(c => (c ? men.find(m => m.id === c.id) : null));
}
function renderHcSheet() {
  const hc = headCoach, f = hcAhead(hc), s = hcSheet(hc), men = hcSheetMen(hc, s), me = f.teams[f.user], kids = hkKids();
  const first = kids ? [] : hcFirstChoice(hc);
  $('hz-eyebrow').textContent = T_(HC_WINDOWS[hc.win]) + ' · ' + f.label;
  $('hz-title').textContent = T_('v {0}', sideName(f.teams[f.opp]));
  $('hz-vs').innerHTML = `${jerseyRated(hcSideFor(hc, f, s))}<span class="fx-v">${T_('V##fixture')}</span>${jerseyRated(f.teams[f.opp])}`;
  $('hz-auto').hidden = kids;
  const card = n => {
    const m = men.xi[n - 1]; if (!m) return '';
    const fc = first[n - 1], cover = fc && fc !== m && (fc.fit > 0 || fc.knock) && !men.xi.includes(fc), amber = m.fit > 0 || cover;
    const note = cover ? T_('In for {0}', hcName(fc)) : m.fit > 0 ? hkFitWord(m) : '';
    const cap = s.c === m.id, kick = s.k === m.id;
    return `<div class="hz-card${amber ? ' amber' : ''}${hkShirt === n ? ' open' : ''}">
      <button class="hz-shirt" data-s="${n}"${kids ? ' disabled' : ''}>${careerShirt(me, n)}<span class="hz-txt"><span class="lbl" data-fit="wrap">${hkShirtName(n)}</span><span class="nm" data-fit>${esc(hcName(m))}</span><span class="hz-meta"><b>${hcRating(m, n)}</b>${hkForm(m)}${note ? `<em data-fit>${esc(note)}</em>` : ''}</span></span></button>
      <button class="hz-c${cap ? ' on' : ''}" data-c="${m.id}" aria-pressed="${cap}" aria-label="${T_('Captain')}" title="${T_('Captain')}"${kids ? ' disabled' : ''}>C</button>
      ${kick ? `<span class="hz-k" role="img" aria-label="${T_('Goal Kicker')}" title="${T_('Goal Kicker')}"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2h4v4.5h4.2a1.3 1.3 0 0 1 0 2.6H2z"/></svg></span>` : ''}
    </div>`;
  };
  const k = men.k, kv = k ? (hcKickers(men.xi).find(x => x.m === k) || {}).v : '';   // his Kicking as he kicks today (form, fitness, shirt), as the kick reads it
  const kicker = `<div class="hz-card hz-kick${hkShirt === 8 ? ' open' : ''}"><button class="hz-shirt" data-s="8"${kids ? ' disabled' : ''}><span class="hz-txt"><span class="lbl" data-fit>${T_('Goal Kicker')}</span><span class="nm" data-fit>${esc(k ? hcName(k) : '')}</span><span class="hz-meta"><span data-fit>${T_('Kicking')} <b>${kv ?? ''}</b></span></span></span></button></div>`;
  $('hz-grid').innerHTML = [1, 2, 3].map(card).join('') + kicker + [4, 5, 6, 7].map(card).join('');
  for (const b of $('hz-grid').querySelectorAll ? $('hz-grid').querySelectorAll('[data-s]') : []) b.addEventListener('click', () => { hkShirt = hkShirt === +b.dataset.s ? 0 : +b.dataset.s; renderHcSheet(); });
  for (const b of $('hz-grid').querySelectorAll ? $('hz-grid').querySelectorAll('[data-c]') : []) b.addEventListener('click', () => {
    const id = +b.dataset.c;
    if (!hcCaptainSet(id)) return;
    if (id !== s.c) menuSound('magnet');
    renderHcSheet();
  });
  renderHcPanel(s, men);
  const inst = hc.layer === 'instant';                 // the button last pressed is the yellow one (hc.layer)
  $('hz-play').classList.toggle('primary', !inst); $('hz-sim').classList.toggle('primary', inst);
  careerFit($('s-coach-sheet'));
}
/* The open shirt's choices: the two or three who can wear it (the man in it first), or the seven's best kickers. Done shuts it. */
function renderHcPanel(s, men) {
  const hc = headCoach, open = hkShirt > 0, panel = $('hz-panel');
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
  panel.innerHTML = `<p class="lbl hz-ph" data-fit>${esc(head)}</p><div class="hz-opts">${opts.map(o => `<button class="btn hz-opt" data-id="${o.m.id}" aria-pressed="${o.on}"><span class="nm" data-fit>${esc(hcName(o.m))}</span><span class="hz-meta"><b>${o.v}</b>${hkForm(o.m)}${o.sub ? `<em data-fit>${esc(o.sub)}</em>` : ''}</span></button>`).join('')}</div><button class="btn hz-done" id="hz-done">${T_('Done')}</button>`;
  for (const b of panel.querySelectorAll ? panel.querySelectorAll('[data-id]') : []) b.addEventListener('click', () => {
    const id = +b.dataset.id, was = hkShirt === 8 ? s.k : s.xi[hkShirt - 1];
    const picked = hkShirt === 8 ? hcKickerSet(id) : hcSwap(hkShirt, id);
    if (picked && id !== was) menuSound('magnet');
    hkShirt = 0; renderHcSheet();
  });
  $('hz-done').addEventListener('click', () => { hkShirt = 0; renderHcSheet(); });
}
$('hz-auto').addEventListener('click', () => { if (hcAuto()) { hkShirt = 0; renderHcSheet(); } });   // Pick For Me: its captain and kicker too, yours forgotten
$('hz-back').addEventListener('click', () => hcHubOpen());
/* Play and Instant: locked (the Full Game's past year 1's Championship), the Unlock card, then on. */
function hcGate(then) {
  if (hcOpen()) return true;
  storeOpen({ mode:'unlock', feature:'coach', then, msg:STORE_MSG.coach, backTo:'Head Coach' });   // Back to Head Coach: the card closes onto Head Coach's screen (as careerOn's Back to Career)
  return false;
}
function hcFixNow() { const hc = headCoach, f = hcAhead(hc); return f ? { me:f.teams[f.user], opp:f.teams[f.opp] } : null; }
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
  renderHcResult(); careerShow('s-coach-result');
  if (card.res) menuSound(card.res > 0 ? 'cheer' : 'groan');   // only the Test the user just simulated, including a tie-break
  return true;
}
$('hz-play').addEventListener('click', hcPlayGo);
$('hz-sim').addEventListener('click', hcSimGo);

/* ---------- the result ---------- */
/* Back from a played Test (exitMatch, by hcBack): its card when it was played through or, quit, finished without you; else the hub. */
function hcAfterMatch() {
  if (hcLast && (!hcLast.sim || hcLast.left) && headCoach) { renderHcResult(); careerShow('s-coach-result'); return; }
  if (headCoach) hcHubOpen(); else goHome();
}
function renderHcResult() {
  const r = hcLast, fx = r.sides ? { me:r.sides[0], opp:r.sides[1] } : hkFix || {}, won = r.us > r.them, lost = r.us < r.them, settled = !won && !lost && r.by;   // a knockout simmed level: through or out on tries or the toss
  $('hr-eyebrow').textContent = T_(HC_WINDOWS[r.kind] || HC_WINDOWS.champ) + ' · ' + r.label;
  $('hr-title').textContent = won ? T_('Won') : lost ? T_('Lost') : settled ? (r.res > 0 ? T_('Through##qualified') : T_('Out##eliminated')) : T_('Drawn');
  $('hr-title').classList.toggle('gold', won);
  const side = (t, name) => `<span class="fx-team">${t ? jersey(t) : ''}<span data-fit="wrap">${esc(t ? sideName(t) : name)}</span></span>`;
  $('hr-score').innerHTML = `<div class="fixture hr-fix">${side(fx.me, '')}<span class="hr-sc">${r.us} – ${r.them}</span>${side(fx.opp, r.opp).replace('class="fx-team"', 'class="fx-team r"')}</div>`;
  const how = settled && headCoach && headCoach.cup && typeof cupVerdict === 'function' ? cupVerdict(headCoach.cup, r.round).text : '';   // Through to the Semi-Finals on Tries, Out on the Toss
  const lines = [r.pom, ...(r.news || [])].filter(Boolean).slice(0, 1 + HC_NEWS - (how ? 1 : 0) - (r.left ? 1 : 0));
  $('hr-news').innerHTML = (r.left ? `<p class="hr-line hr-left">${T_('Finished without you')}</p>` : '') + (how ? `<p class="hr-line">${esc(how)}</p>` : '') + lines.map((l, i) => `<p class="${i === 0 && r.pom ? 'hr-pom' : 'hr-line'}">${esc(pressSay(l))}</p>`).join('');
  careerFit($('s-coach-result'));
}
$('hr-go').addEventListener('click', () => { hcLast = null; hcHubOpen(); });

/* ---------- a window's end ---------- */
function renderHcEnd() {
  const hc = headCoach, out = hcOutcome(hc), me = hkMe(hc);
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
  hcHubOpen(true);
  return true;
}
$('hv-go').addEventListener('click', hcOn);
$('hv-back').addEventListener('click', goHome);
$('hv-table').addEventListener('click', hcTableOpen);

/* ---------- the close season ---------- */
function renderHcClose() {
  const hc = headCoach, R = hc.report || { year:hc.year, retired:[], academy:[] }, me = hkMe(hc);
  $('hy-shirt').innerHTML = `<span class="cr-shirt big">${jersey(me)}</span>`;
  $('hy-eyebrow').textContent = sideName(me) + ' · ' + T_('Year {0}', R.year);
  $('hy-line').textContent = T_('Everyone is a year older.');
  const gone = R.retired.map(r => `<li><b data-fit>${esc(r.s)}</b><span data-fit>${esc(hkShirtName(r.pos) + ' · ' + T_('Age {0}', r.age) + ' · ' + TN_(r.caps, '{0} cap', '{0} caps'))}</span></li>`).join('');
  const young = R.academy.map(id => hcMan(hc, id)).filter(Boolean).map(m => `<li><b data-fit>${esc(hcName(m))}</b><span data-fit>${esc(hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age))}${hkPot(m)}</span></li>`).join('');
  $('hy-body').innerHTML = `<div class="hy-list"><p class="lbl">${T_('Retired')}</p>${gone ? `<ul>${gone}</ul>` : `<p class="hy-none">${T_('Nobody retired.')}</p>`}</div>
    <div class="hy-list"><p class="lbl">${T_('Academy')}</p>${young ? `<ul>${young}</ul>` : `<p class="hy-none">${T_('Nobody new this year.')}</p>`}</div>`;
  $('hy-go').textContent = T_('Start Year {0}', hc.year + 1);
  storeMark($('hy-go'), 'coach');
}
function hcYearGo() {
  if (!storeHas('coach')) { storeOpen({ mode:'unlock', feature:'coach', then:hcYearGo, msg:STORE_MSG.coach, backTo:'Head Coach' }); return false; }
  if (!hcNewYear()) return false;
  hcHubOpen(true);
  return true;
}
$('hy-go').addEventListener('click', hcYearGo);
$('hy-back').addEventListener('click', goHome);
$('hy-squad').addEventListener('click', () => hcSquadOpen('view'));

/* ---------- Skip Ahead ---------- */
/* The hub's Skip Ahead: where to (the next Test, the window's end, the year's end, or 1 to 5 years) and the stops, each a tap; Skip Ahead
   runs it (hcSkip) and shows its summary. The choices are the job's (hc.skip), kept for next time. */
let hkSkip = null, hkSkipAt = -Infinity, hkSkipped = null;
const HK_TO = { test:K_('Next Test'), window:K_('End of Window'), year:K_('End of Year') };
const HK_SKIP_ROWS = 6;                                // the summary's results: the last six windows (three years) in 375, every one of a shorter skip
function hcSkipOpen() {
  const hc = headCoach; if (!hc || hc.live) { hcHubOpen(); return; }
  hkSkip = hcSkipClean(hc.skip);
  hkSkipAt = performance.now();
  renderHcSkip(); careerShow('s-coach-skip');
}
function renderHcSkip() {
  const hc = headCoach, d = hkSkip, tap = (sel, f) => { for (const b of $(sel).querySelectorAll ? $(sel).querySelectorAll('button') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSkipAt)) f(b); }); };
  $('hf-eyebrow').textContent = hcEyebrow(hc);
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
  const hc = headCoach; if (!hc || !hkSkip) return false;
  if (!storeCoachFree() && !storeHas('coach')) { storeOpen({ mode:'unlock', feature:'coach', then:hcSkipGo, msg:STORE_MSG.coach, backTo:'Head Coach' }); return false; }
  const out = hcSkip(hkSkip.to, hkSkip.stops);
  if (!out) { hcHubOpen(); return false; }
  hkSkipped = out; hkSkipAt = performance.now();
  renderHcSkipped(); careerShow('s-coach-skipped');
  if (out.trophies.length) menuSound('applause', 1); else menuSound('message');
  return true;
}
$('hf-go').addEventListener('click', e => { if (!careerTapEarly(e, hkSkipAt)) hcSkipGo(); });
$('hf-back').addEventListener('click', e => { if (!careerTapEarly(e, hkSkipAt)) hcHubOpen(); });
/* The summary: where it got to and why it stopped, the results by window, the trophies, the debuts, the retirements, the biggest risers. */
function renderHcSkipped() {
  const hc = headCoach, o = hkSkipped, me = hkMe(hc);
  $('hg-eyebrow').textContent = sideName(me) + ' · ' + (o.from.year === o.at.year ? T_('Year {0}', o.at.year) : T_('Year {0} to Year {1}', o.from.year, o.at.year));
  $('hg-line').textContent = o.stop ? pressSay(o.stop.line) : ''; $('hg-line').hidden = !o.stop;
  const place = w => (w.place ? ordinal(w.place) : w.kind === 'summer' ? (w.won ? T_('Series Won') : T_('Series Lost')) : w.won ? T_('Winners') : '');
  const wdl = w => `${w.w}-${w.d}-${w.l}`;
  const rows = o.windows.slice(-HK_SKIP_ROWS).map(w => `<tr${w.met ? '' : ` class="miss" title="${esc(T_('Target missed'))}"`}><td data-fit>${esc(T_('Year {0}', w.year))}</td><td data-fit>${esc(T_(HC_WINDOWS[w.kind]))}</td><td data-fit>${esc(place(w))}</td><td>${wdl(w)}</td></tr>`).join('');
  const tests = o.tests && !o.windows.length ? `<tr><td data-fit>${esc(TN_(o.tests, '{0} Test', '{0} Tests'))}</td><td></td><td></td><td>${wdl(o)}</td></tr>` : '';
  const line = (lbl, list, none) => `<p class="hg-row"><span class="lbl">${lbl}</span> ${list.length ? `<span class="hg-names">${esc(list.slice(0, 4).join(', ')) + (list.length > 4 ? ' +' + (list.length - 4) : '')}</span>` : `<span class="hy-none">${none}</span>`}</p>`;   // the label and its names on one line, wrapping
  const cups = o.trophies.map(t => T_(t.kind === 'league' ? 'Championship' : t.kind === 'world' ? 'World Cup' : 'Triple Crown') + ' ' + t.year);
  $('hg-body').innerHTML = `<div class="hy-list"><p class="lbl">${T_('Results')}</p>${rows || tests ? `<table class="hg-res"><tbody>${rows || tests}</tbody></table>` : `<p class="hy-none">${T_('No Tests played.')}</p>`}</div>
    <div class="hy-list">${line(T_('Trophies'), cups, T_('None this time.'))}${line(T_('Debuts'), o.debuts, T_('None this time.'))}${line(T_('Retired'), o.retired.map(r => r.s), T_('Nobody retired.'))}${line(T_('Biggest Risers'), o.risers.map(r => r.s + ' +' + (r.to - r.from)), T_('None this time.'))}</div>`;
  careerFit($('s-coach-skipped'));
}
$('hg-go').addEventListener('click', e => { if (!careerTapEarly(e, hkSkipAt)) { hkSkipped = null; hcHubOpen(true); } });

/* ---------- the window's table ---------- */
function hcTableOpen() {
  const hc = headCoach; if (!hc || (!hc.season && !hc.tests && !hc.cup)) return;
  renderHcTable(); careerShow('s-coach-table');
}
function renderHcTable() {
  const hc = headCoach, K = careerCups(), body = $('hkt-body');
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
$('hkt-back').addEventListener('click', () => hcHubOpen());

/* the first controller press lands on the screen's main action */
Object.assign(DEFAULT_FOCUS, { 's-coach-new':() => $('hk-go'), 's-coach':() => $('hk-play'), 's-coach-squad':() => ($('hq-go').hidden ? $('hq-back') : $('hq-go')),
  's-coach-sheet':() => ($('hz-panel').hidden ? (headCoach && headCoach.layer === 'instant' ? $('hz-sim') : $('hz-play')) : $('hz-done')), 's-coach-result':() => $('hr-go'), 's-coach-end':() => $('hv-go'), 's-coach-close':() => $('hy-go'), 's-coach-player':() => $('hn-go'), 's-coach-table':() => $('hkt-back') });
Object.assign(DEFAULT_FOCUS, { 's-coach-skip':() => $('hf-go'), 's-coach-skipped':() => $('hg-go') });   // Stage 2's screens

/* =========================================================
   Club mode's screens (Club 2, src/club.js): Manage's choice of job, a new club, the club's hub, the season's end, the club's own page,
   the club's money and contracts (Club 4, src/club-money.js), and after the sack the three clubs that ask you. The team sheet, the squad, a man's sheet, a game's result and its talks, the close
   season, the table and Skip Ahead are Head Coach's own screens (src/ui-coach.js), reading the club through hcJob() while hcClubMode is on.
   Every button is held for a moment as its screen comes up (careerTapEarly), so a double tap on whatever opened it never presses it; every
   screen has a Back that Escape and a controller's B reach (data-back).
   ========================================================= */
let cnDraft = null, cnAt = -Infinity, cbAt = -Infinity, ceAt = -Infinity, ciAt = -Infinity, mgAt = -Infinity, cbResetArmed = false;
const clubTap = (el, at, f) => $(el).addEventListener('click', e => { if (!careerTapEarly(e, at())) f(e); });

/* ---------- Manage: Coach a Club or Coach a Nation ---------- */
/* Manage on the home opens the choice: each job's card with its fixture where one is saved, its lock while it is locked (storeMark). focus:
   the card to land on ('club' or 'nation', the one Back came from). */
function manageOpen(focus) {
  hcClubMode = false;
  renderManage();
  mgAt = performance.now();
  careerShow('s-manage');
  if (focus === 'club' || focus === 'nation') setFocus($(focus === 'club' ? 'mg-club' : 'mg-nation'));
}
function renderManage() {
  const card = (title, side, note) => `${side ? jersey(side) : '<span class="jw"><span class="jersey mg-blank"></span></span>'}<span class="mg-txt"><b data-fit>${title}</b><span class="mg-sub" data-fit="wrap">${esc(note)}</span></span>`;
  const c = clubJob, h = headCoach, nat = h && hcNation(h) ? catSide(hcNation(h), hcCat(h)) : null;
  $('mg-club').innerHTML = card(T_('Coach a Club'), c ? clubSide(c) : null, c ? sideName(clubSide(c)) + ' · ' + clubFix(c) : T_('Start near the bottom and climb the leagues.'));
  $('mg-nation').innerHTML = card(T_('Coach a Nation'), nat, nat ? sideName(nat) + ' · ' + hcFix(h) : T_('Pick a nation and win its Tests.'));
  storeMark($('mg-club'), 'coach', storeClubFree());
  storeMark($('mg-nation'), 'coach', storeCoachFree());
  careerFit($('s-manage'));
}
clubTap('mg-club', () => mgAt, () => clubHubOpen());
clubTap('mg-nation', () => mgAt, () => hcHubOpen());
$('mg-back').addEventListener('click', () => goHome($('b-manage')));

/* ---------- a new club ---------- */
/* The union (its own pyramid where the game has one, else England's), Men or Women, the league to start in (the union's floors, the
   county's own first), then one of three clubs from its bottom half, or a club of your own in place of its weakest. Sacked: the three
   clubs a level down that ask you, and nothing else. */
const clubCounty = () => { const t = typeof myClubTeam === 'function' ? myClubTeam() : null; return (t && typeof CLUB_COUNTY !== 'undefined' && CLUB_COUNTY[t.id]) || null; };
const cnFloors = union => clubFloors(clubPyramidOf(union)).filter(d => clubStartOk(d.k)).sort((a, b) => (T_(a.name) < T_(b.name) ? -1 : 1));
function clubNewOpen() {
  const union = typeof unionId === 'string' && unionOf(unionId) ? unionId : 'ENG', county = clubCounty();
  cnDraft = { mode:'new', union, county, cat:typeof profileCareerCat === 'function' ? profileCareerCat() : 'men', floor:clubFloorFor({ union, county }), pick:null, own:false,
    made:{ name:'', code:'', kit:'#2050b0', trim:'#f2efe6', design:'plain' }, seed:Math.floor(rnd()*4294967296) >>> 0 };
  if (cnDraft.cat !== 'women') cnDraft.cat = 'men';
  cnDraft.pick = clubOffersAt(cnDraft.floor, cnDraft.seed)[0] || null;
  $('cw-name').value = ''; $('cw-code').value = ''; $('cw-note').hidden = true;
  cnAt = performance.now(); renderClubNew(); careerShow('s-club-new');
}
function clubSackedOpen() {
  const job = clubJob;
  cnDraft = { mode:'sacked', pick:(job.offers || [])[0] || null, own:false };
  cnAt = performance.now(); renderClubNew(); careerShow('s-club-new');
}
/* After the sack: are the three clubs a level below the one you coached last season? Not at the very bottom, where they are its own (the
   review of Club 2: sacked in the bottom league, the screen said "A level down" over three clubs of that same league). */
function cnSackedDown() {
  const job = clubJob, h = (job.history || []).slice(-1)[0], id = (job.offers || [])[0];
  const at = id ? job.chain.findIndex(c => c.ids.includes(id)) : -1;
  return !h || at < 0 || at < h.i;
}
const cnOffers = () => (cnDraft.mode === 'sacked' ? clubJob.offers || [] : clubOffersAt(cnDraft.floor, cnDraft.seed));
/* A club as the start screen shows it: its shirt, name, and rating, and the target its board would set (Win Promotion, Top Half, Stay Up),
   ranked against its own division as it stands now. The rating is the seven you would get, the same squad from the same seed, as the hub
   then shows it: from the club's row it was often one lower on the card (the testers, 24 Dec 2026). */
let cnSevens = { key:'', by:new Map() };
function cnClubSide(id) {
  const d = cnDraft, sacked = d.mode === 'sacked', at = !sacked && typeof clubJoinAt === 'function' ? clubJoinAt() : null;
  const key = JSON.stringify(sacked ? [clubJob.seed, clubJob.year, clubJob.cat] : [d.union, d.county, d.cat, d.floor, d.seed, at, hcKidsOn()]);
  if (cnSevens.key !== key) cnSevens = { key, by:new Map() };
  if (!cnSevens.by.has(id)) {
    let job;
    if (sacked) { job = { ...clubJob, id, stage:'close' }; clubSquadNew(job); }   // a copy: yours is as it was
    else job = clubNew({ union:d.union, county:d.county, cat:d.cat, floor:d.floor, seed:d.seed, id, ...at });
    cnSevens.by.set(id, job ? clubSevenSide(job) : catSide(clubWorld().byId.get(id), d.cat));
  }
  return cnSevens.by.get(id);
}
function cnTarget(id) {
  const sacked = cnDraft.mode === 'sacked', ids = sacked ? clubJob.chain.find(c => c.ids.includes(id)).ids : clubDiv(cnDraft.floor).ids;
  const rate = x => rateOf(sacked ? clubRowOf(clubJob, x) : clubBaseOf(clubWorld(), x)), rank = 1 + ids.filter(x => x !== id && rate(x) >= rate(id) - CLUBJ.near).length;   // ties above, as the board ranks (clubTargetFor)
  return rank <= CLUB.up ? CLUB_TARGET.up : rank <= Math.ceil(ids.length/2) ? CLUB_TARGET.half : CLUB_TARGET.stay;
}
function renderClubNew() {
  const d = cnDraft, sacked = d.mode === 'sacked', own = !sacked && d.own;
  $('cw-eyebrow').textContent = sacked ? sideName(clubSide(clubJob)) + ' · ' + T_('Sacked') : T_('Coach a Club');
  $('cw-title').textContent = own ? T_('Create Your Own Club') : sacked ? T_('Three Clubs Ask You') : T_('Pick Your Club');
  $('cw-line').textContent = sacked ? (cnSackedDown() ? T_('A level down. Pick one to start again.') : T_('No league below this one. Pick one to start again.')) : ''; $('cw-line').hidden = !sacked;
  $('cw-top').hidden = sacked || own;
  $('cw-clubs').hidden = own; $('cw-own').hidden = !own;
  $('cw-go').textContent = own ? T_('Found the Club') : T_('Take the Job');
  $('cw-back').textContent = own ? T_('Back') : T_('Back to Manage');
  if (!sacked) {
    const u = unionOf(d.union) || UNIONS[0];
    $('cw-uname').textContent = u.name;
    [...$('cw-cat').children].forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === (d.cat === 'women'))));
    $('cw-lname').textContent = clubDivName(d.floor);
    const one = cnFloors(d.union).length < 2; $('cw-lprev').disabled = $('cw-lnext').disabled = one;
  }
  const ids = cnOffers(), at = id => { const c = sacked ? clubJob.chain.find(x => x.ids.includes(id)) : null; return clubDivName(c ? c.k : d.floor); };
  $('cw-clubs').innerHTML = ids.map(id => { const s = cnClubSide(id); return `<button class="team cn-club" data-id="${id}" aria-pressed="${!d.own && d.pick === id}">${jerseyRated(s)}<span class="tname" data-fit="wrap">${esc(sideName(s))}</span>${sacked ? `<span class="cn-sub" data-fit="wrap">${esc(at(id))}</span>` : ''}<span class="cn-sub cn-tgt" data-fit="wrap">${esc(T_('Target') + ': ' + T_(cnTarget(id)))}</span></button>`; }).join('')
    + (sacked ? '' : `<button class="team cn-club cn-make" data-id="own" aria-pressed="false">${jersey(d.made)}<span class="tname" data-fit="wrap">${T_('Create Your Own Club')}</span><span class="cn-sub" data-fit="wrap">${T_('Starts at the very bottom')}</span></button>`);
  for (const b of $('cw-clubs').querySelectorAll ? $('cw-clubs').querySelectorAll('[data-id]') : []) b.addEventListener('click', e => {
    if (careerTapEarly(e, cnAt)) return;
    if (b.dataset.id === 'own') { cnDraft.own = true; cnAt = performance.now(); renderClubNew(); return; }
    cnDraft.pick = b.dataset.id; cnDraft.own = false; renderClubNew();
  });
  if (own) renderClubOwn();
  if (!$('s-club-new').hidden) careerFit($('s-club-new'));
}
/* Create Your Own Club: its name and short name (Create Team's checks), its shirt and trim and design. It starts at the floor's foot, in the
   weakest club's place, rated as that club is. */
function renderClubOwn() {
  const m = cnDraft.made;
  $('cw-jersey').innerHTML = jersey(m);
  $('cw-dname').textContent = T_(KIT_DESIGN_NAMES[m.design] || KIT_DESIGN_NAMES.plain);
  for (const [id, key] of [['cw-kit', 'kit'], ['cw-trim', 'trim']]) for (const b of $(id).querySelectorAll ? $(id).querySelectorAll('.sw') : []) b.setAttribute('aria-pressed', String(b.dataset.c === m[key]));
  let shown = 0;
  for (const b of $('cw-design').children) { const dd = b.dataset.design; b.setAttribute('aria-pressed', String(dd === m.design)); b.innerHTML = jersey({ kit:m.kit, trim:m.trim, design:dd, hoops:dd === 'hoops' }); b.hidden = !(KITS.on || dd === 'plain' || dd === 'hoops'); shown += !b.hidden; }
  $('cw-design').style.setProperty('--n', shown);
}
function cnUnion(step) {
  const i = UNIONS.findIndex(u => u.id === cnDraft.union), u = UNIONS[(i + step + UNIONS.length) % UNIONS.length];
  cnDraft.union = u.id; cnDraft.floor = clubFloorFor({ union:u.id, county:clubPyramidOf(u.id) === 'eng' ? cnDraft.county : null });
  cnDraft.pick = clubOffersAt(cnDraft.floor, cnDraft.seed)[0] || null;
  renderClubNew();
}
function cnLeague(step) {
  const fl = cnFloors(cnDraft.union), i = fl.findIndex(x => x.k === cnDraft.floor);
  cnDraft.floor = fl[(Math.max(0, i) + step + fl.length) % fl.length].k;
  cnDraft.pick = clubOffersAt(cnDraft.floor, cnDraft.seed)[0] || null;
  renderClubNew();
}
clubTap('cw-uprev', () => cnAt, () => cnUnion(-1));
clubTap('cw-unext', () => cnAt, () => cnUnion(1));
clubTap('cw-lprev', () => cnAt, () => cnLeague(-1));
clubTap('cw-lnext', () => cnAt, () => cnLeague(1));
[...$('cw-cat').children].forEach((b, i) => b.addEventListener('click', e => { if (careerTapEarly(e, cnAt) || !cnDraft) return; cnDraft.cat = i === 1 ? 'women' : 'men'; renderClubNew(); }));
for (const id of ['cw-kit', 'cw-trim']) $(id).innerHTML = KIT_COLOURS.map(([n, h]) => `<button class="sw" style="--k:${h}" data-c="${h}" aria-label="${T_(n)}"></button>`).join('');
for (const [id, key] of [['cw-kit', 'kit'], ['cw-trim', 'trim']]) for (const b of $(id).querySelectorAll ? $(id).querySelectorAll('.sw') : []) b.addEventListener('click', e => { if (careerTapEarly(e, cnAt) || !cnDraft) return; cnDraft.made[key] = b.dataset.c; renderClubOwn(); });
$('cw-design').innerHTML = KIT_DESIGNS.map(d => `<button data-design="${d}" aria-label="${T_(KIT_DESIGN_NAMES[d])}"></button>`).join('');
for (const b of $('cw-design').children || []) b.addEventListener('click', e => { if (careerTapEarly(e, cnAt) || !cnDraft) return; cnDraft.made.design = b.dataset.design; renderClubOwn(); });
$('cw-name').addEventListener('input', () => { if (!cnDraft) return; cnDraft.made.name = $('cw-name').value; $('cw-note').hidden = true; if (!cnDraft.codeTouched) $('cw-code').value = clubCode($('cw-name').value.trim() || 'Club') || ''; });
$('cw-code').addEventListener('input', () => { if (!cnDraft) return; cnDraft.codeTouched = true; $('cw-note').hidden = true; const v = $('cw-code').value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3); if ($('cw-code').value !== v) $('cw-code').value = v; });
for (const id of ['cw-name', 'cw-code']) $(id).addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
/* Take the Job (or Found the Club): the club as picked and its first season; sacked, the club taken. */
function clubNewGo() {
  const d = cnDraft; if (!d) return false;
  if (d.mode === 'sacked') { if (!d.pick || !clubTake(d.pick)) return false; cnDraft = null; clubHubOpen(true); return true; }
  if (clubJob) return false;
  let o = { union:d.union, county:d.county, cat:d.cat, floor:d.floor, seed:d.seed };
  if (d.own) {
    const name = $('cw-name').value.replace(/\s+/g, ' ').trim(), code = clubCode(name, $('cw-code').value);
    if (!name || !nameOk(name) || !code) {               // why not, brought into view: on a short phone it sits above the fold (the review of Club 2)
      const n = $('cw-note'); n.textContent = T_(NAME_SAY); n.hidden = false;
      if (n.scrollIntoView) n.scrollIntoView({ block:'center' });   // the name field above it in view too
      return false;
    }
    o = { ...o, made:{ name, id:code, kit:d.made.kit, trim:d.made.trim, design:d.made.design } };
  } else if (d.pick) o.id = d.pick; else return false;
  if (!clubStart(o)) return false;
  cnDraft = null;
  clubHubOpen(true);
  return true;
}
clubTap('cw-go', () => cnAt, clubNewGo);
$('cw-back').addEventListener('click', e => {           // Create Your Own Club's Back: to the three clubs; else to Manage's choice
  if (careerTapEarly(e, cnAt)) return;
  if (cnDraft && cnDraft.own) { cnDraft.own = false; cnAt = performance.now(); renderClubNew(); return; }
  cnDraft = null; manageOpen('club');
});

/* ---------- the hub ---------- */
function clubHubOpen(advanced = false) {
  hcClubMode = true; hkNatHub = false;                 // the job in use is the club's (hcJob) on every screen from here
  const job = clubJob;
  if (!job) { clubNewOpen(); return; }                 // a new club is always free (storeClubFree)
  if (!clubOpen()) {                                   // season 1's first six league games are free, the rest the Full Game's; the club stays saved (clubOpen: the one reader of the store's purchase)
    manageOpen('club');                                // the card over Manage's choice, whatever opened the hub (the sixth game's Next, Skip Ahead's Continue): its Back to Manage is Manage
    storeOpen({ mode:'unlock', feature:'coach', then:clubHubOpen, msg:STORE_MSG.club, backTo:'Club' });
    return;
  }
  if (clubLeftNew) {                                   // a game left when the app closed, finished without you as it loaded (clubLiveLoad): its card first
    clubLeftNew = false;
    if (hcLast && hcLast.left) { hkFix = null; hkResultAt = performance.now(); renderHcResult(); careerShow('s-coach-result'); return; }
  }
  if (clubLinked() && hcLeftNew) {                     // both jobs: the nation's Test left when the app closed, its card first, as the national hub's (Club 3)
    hcLeftNew = false;
    if (hcLast && hcLast.left && hcLast.kind !== 'club') { hcClubMode = false; hkFix = null; hkResultAt = performance.now(); renderHcResult(); careerShow('s-coach-result'); return; }
  }
  if (hcKids(job)) save();
  if (clubLinked() && hcRepair(headCoach)) save();     // both jobs: a window of the nation's dropped on load, drawn again now, as its own hub does (Next did nothing without one)
  hzClear(); cbResetArmed = false;
  if (clubPaperWaiting(job)) { clubPaperOpen(advanced === true); return; }   // the season's paper, once, before whatever comes next (src/ui-club-history.js)
  clubWeekSweep();                                     // both jobs: a Test week's club game played since, by itself (Club 3, src/club-call.js)
  if (clubNationDue()) {                               // the nation's step first: its window's end on its own screen, else the hub with its Next
    if (headCoach.stage === 'done') { hcClubMode = false; hkEndAt = performance.now(); renderHcEnd(); careerShow('s-coach-end'); return; }
    renderClubHub(); careerShow('s-club'); cbAt = performance.now();
    if (advanced === true) menuSound('message');
    return;
  }
  if (job.stage === 'sacked') { clubSackedOpen(); return; }
  if (job.stage === 'done') { ceAt = performance.now(); renderClubEnd(); careerShow('s-club-end'); if (advanced === true) menuSound('message'); return; }
  if (clubCallWaiting(job)) { clubCallOpen(); return; }   // the Call, before the close season (Club 3)
  if (job.stage === 'close') {
    hkCloseAt = performance.now(); renderHcClose(); careerShow('s-coach-close');
    if (advanced === true && job.report?.retired?.length) menuSound('applause', 1);
    return;
  }
  if (clubAskOpen()) { if (advanced === true) menuSound('message'); return; }   // a dilemma before the next game (src/ui-club-ask.js)
  renderClubHub(); careerShow('s-club'); cbAt = performance.now();
  if (advanced === true) menuSound('message');
}
function clubCardHtml(job) {
  const me = clubSide(job), T = clubTotals(job), ovr = overallOf(clubSevenSide(job) || me), mood = clubMood(job), t = job.board && job.board.target;
  const stat = (lbl, v) => `<span class="hk-stat"><span class="lbl" data-fit>${lbl}</span><b>${v}</b></span>`;
  return `<div class="cr-id"><span class="cr-shirt">${jersey(me)}</span>
      <div class="cr-who"><p class="eyebrow" data-fit="wrap">${T_('Season {0}', job.year)}</p><h3 data-fit="wrap">${esc(sideName(me))}</h3>${careerCabinetHtml({ trophies:job.trophies })}</div>
      <span class="cr-ovr" aria-label="${T_('Overall {0}', ovr)}"><b>${ovr}</b><span>${T_('Overall')}</span></span></div>
    <div class="cb-board">${t ? `<div class="hk-target"><span class="lbl">${T_('Target')}</span><b data-fit="wrap">${esc(clubTargetText(t))}</b></div>` : ''}
      <div class="hk-target cb-mood ${mood}"><span class="lbl">${T_('Board')}</span><b data-fit>${T_(CLUB_MOOD[mood])}</b></div>${clubCashHtml(job)}</div>
    <div class="hk-stats">${stat(T_('Played'), T.p)}${stat(T_('Won'), T.w)}${stat(T_('Drawn'), T.d)}${stat(T_('Lost'), T.l)}</div>`;
}
/* The money on the hub's card (Club 4): the club's money and how it has moved this season, a button to the Money screen (on the card, not
   a fifth tile in the hub's row, which had no room in French or Italian at 667x375); nothing with no money (Minis, Kids). */
function clubCashHtml(job) {
  if (!clubHasMoney(job)) return '';
  const moved = clubLedgerNet(job.ledger);
  return `<button class="hk-target cb-cash${job.funds < 0 ? ' red' : ''}" id="cb-money"><span class="lbl">${T_('Money')}</span><b data-fit>${clubCoin(job.funds)}</b>${moved ? `<span class="cb-moved${moved < 0 ? ' down' : ''}" aria-label="${esc(T_('This Season') + ' ' + clubMoneySigned(moved))}">${esc(clubMoneySigned(moved))}</span>` : ''}</button>${clubMoneyBand(job) === 'full' ? `<button class="hk-target cb-cash cb-tix" id="cb-tix"><span class="lbl" data-fit>${T_('Tickets')}</span><b data-fit>${T_(WK_PRICES[clubTix(job)])}</b></button>` : ''}`;   // no change yet, no figure; beside it the ticket price (src/ui-club-works.js)
}
/* This season's record: your games in the results so far. */
function clubTotals(job) {
  const i = clubYour(job), row = i >= 0 ? clubTable(job, i, clubLastRound(job)).find(r => r.id === job.id) : null;
  return row ? { p:row.P, w:row.W, d:row.D, l:row.L } : { p:0, w:0, d:0, l:0 };
}
function renderClubHub() {
  const job = clubJob, f = clubAhead(job);
  $('cb-card').innerHTML = clubCardHtml(job);
  $('cb-eyebrow').textContent = clubLeague(job);
  $('cb-title').textContent = f ? f.label : T_('Season {0}', job.year);
  const place = clubGames(job) ? clubPlaceNow(job) : 0;
  $('cb-line').textContent = place ? ordinal(place) : ''; $('cb-line').hidden = !place;
  $('cb-next').innerHTML = f ? careerFixtureHtml(f).replace(/data-fit>/g, 'data-fit="wrap">') : '';   // a long name on two lines, never over the next (Old Caterhamians Women)
  $('cb-reset').textContent = clubLinked() ? T_('Start Fresh: Club') : T_('Start Fresh'); cbResetArmed = false;
  clubHubCall(job);                                    // Club 3: the two cards, Union Watch, and Next across both jobs (src/ui-club-call.js)
  storeMark($('cb-play'), 'coach', storeClubFree());
  storeMark($('cb-skip'), 'coach', storeClubFree());
}
clubTap('cb-play', () => cbAt, () => clubNextGo());
clubTap('cb-squad', () => cbAt, () => hcSquadOpen('view'));
clubTap('cb-table', () => cbAt, () => clubTableOpen());
clubTap('cb-info', () => cbAt, () => clubInfoOpen());
$('cb-card').addEventListener('click', e => { if (e.target.closest('#cb-money') && !careerTapEarly(e, cbAt)) clubMoneyShow('hub'); else if (e.target.closest('#cb-tix') && !careerTapEarly(e, cbAt)) clubWorksOpen('hub'); });   // the card's money and tickets (drawn with it)
clubTap('cb-skip', () => cbAt, () => hcSkipOpen());
clubTap('cb-back', () => cbAt, () => manageOpen('club'));
$('cb-reset').addEventListener('click', e => {          // a second tap ends the club, as Head Coach's Start Fresh
  if (careerTapEarly(e, cbAt)) return;
  if (!cbResetArmed) { cbResetArmed = true; confirmArm(); $('cb-reset').textContent = T_('Tap Again to Start Fresh'); return; }
  if (confirmSoon()) return;
  cbResetArmed = false; clubEnd(); manageOpen('club');
});

/* ---------- the table ---------- */
/* The league as it stands after the rounds you have played (Head Coach's table screen): the places that go up and down marked, your row
   gold, at most about 12 rows in view and the rest a scroll away; then your results, the latest first. */
function clubTableOpen() { renderClubTable(); careerShow('s-coach-table'); }
function renderClubTable() {
  const job = clubJob, i = clubYour(job), last = clubLastRound(job), rows = clubTable(job, i, last), n = rows.length, top = i === job.chain.length - 1;
  $('hkt-eyebrow').textContent = sideName(clubSide(job)) + ' · ' + T_('Season {0}', job.year);
  $('hkt-title').textContent = clubLeague(job);
  const line = T_('{0} up, {1} down', top ? 0 : CLUB.up, CLUB.down); $('hkt-line').textContent = line; $('hkt-line').hidden = false; $('hkt-line').classList.add('keep');   // in words at every height, not by the rows' colour alone
  const mark = k => (!top && k < CLUB.up ? ' up' : k >= n - CLUB.down ? ' down' : '');
  const team = id => clubTeam(job, id);
  const body = rows.map((r, k) => { const t = team(r.id); return `<tr class="${r.id === job.id ? 'me' : ''}${last ? mark(k) : ''}"><td class="rk">${last ? k + 1 : '–'}</td><td class="t"><span class="chip" style="--k:${HEX.test(t.kit) ? t.kit : '#888888'}"></span>${esc(sideName(t))}</td><td>${r.P}</td><td>${r.W}</td><td>${r.D}</td><td>${r.L}</td><td>${r.PD > 0 ? '+' : ''}${r.PD}</td><td>${r.BP}</td><td class="pts">${r.Pts}</td></tr>`; }).join('');
  const fx = clubFixtures(job, i), res = [];
  for (let r = last - 1; r >= 0 && res.length < 12; r--) {
    const f = fx[r].findIndex(x => x.includes(job.id)); if (f < 0) continue;
    const g = clubResult(job, i, r, f), p = fx[r][f];
    if (g) res.push(`<div class="res me"><span class="h">${esc(sideName(team(p[0])))}</span><span class="sc">${g.hs} – ${g.as}</span><span>${esc(sideName(team(p[1])))}</span></div>`);
  }
  $('hkt-body').innerHTML = `<div class="tbl cb-tbl" data-scroll tabindex="0" role="region" aria-label="${esc(clubLeague(job))}"><table><thead><tr><th class="rk">#</th><th class="t">${T_('Team')}</th><th>${T_('P##played')}</th><th>${T_('W##won')}</th><th>${T_('D##drawn')}</th><th>${T_('L##lost')}</th><th>${T_('PD')}</th><th>${T_('BP')}</th><th>${T_('Pts')}</th></tr></thead><tbody>${body}</tbody></table></div>`
    + (res.length ? `<div class="results" data-scroll tabindex="0" role="region" aria-label="${T_('Results')}"><div class="rd"><p class="eyebrow">${T_('Results')}</p>${res.join('')}</div></div>` : '');
  careerFit($('s-coach-table'));
}

/* ---------- the club's own page ---------- */
/* The board (its target, its mood and the rule it judges by), the seasons so far (the league, the place, up or down), the trophies and the
   clubs you have coached. Each list at most about 12 rows in view, the rest a scroll away. */
function clubInfoOpen() { ciAt = performance.now(); renderClubInfo(); careerShow('s-club-info'); }
function renderClubInfo() {
  const job = clubJob, me = clubSide(job), b = job.board || {}, own = clubOwn(job);
  $('ci-eyebrow').textContent = clubLeague(job) + ' · ' + T_('Season {0}', job.year);
  $('ci-title').textContent = sideName(me);
  const kids = clubKindBoard(job), warn = !kids && !own && b.strikes > 0;
  // Club 3: the nation you coach as well, or Union Watch and its rule
  const nat = headCoach && hcNation(headCoach) ? sideName(catSide(hcNation(headCoach), hcCat(headCoach))) : '';
  const uw = nat ? `<li><span data-fit>${T_('Nation')}</span><b data-fit>${esc(nat)}</b></li>` : `<li><span data-fit>${T_('Union Watch')}</span><b data-fit>${clamp(job.uw | 0, 0, CLUB_UW.max)}/${CLUB_UW.max}</b></li>`;
  const uwRule = nat ? '' : `<p class="ci-rule" data-fit="wrap">${esc(T_('Promotion, titles and targets met fill it. At 100 a national team asks you to coach it.'))}</p>`;
  const rule = kids ? T_('On Minis the board only cheers.') : own ? T_('Your own club: the board never sacks you.') : warn ? T_('A warning stands: miss badly again and you are out.') : clubMoneyBand(job) === 'full' ? T_('Miss a target badly, or end a season in the red, twice and you are out.') : T_('Miss the target badly twice and you are out.');
  const board = `<div class="hy-list"><p class="lbl">${T_('Board')}</p><ul class="ci-rows">
      <li><span data-fit>${T_('Target')}</span><b data-fit>${esc(clubTargetText(b.target) || '–')}</b></li>
      <li><span data-fit>${T_('Mood')}</span><b data-fit>${T_(CLUB_MOOD[clubMood(job)])}</b></li>${!kids && clubMoneyBand(job) === 'full' ? `<li><span data-fit>${T_('Money')}</span><b data-fit>${T_(CLUB_MONEY_TARGET)}</b></li>` : ''}${uw}</ul><p class="ci-rule${warn ? ' warn' : ''}" data-fit="wrap">${esc(rule)}</p>${uwRule}</div>`;
  const hist = (job.history || []).slice().reverse().map(h => `<li><span>${esc(T_('Season {0}', h.year))}</span><span class="ci-l" data-fit>${esc(clubDivName(h.k))}</span><b>${h.place ? ordinal(h.place) : '–'}${h.move > 0 ? ' ▲' : h.move < 0 ? ' ▼' : ''}</b></li>`).join('');
  const cups = (job.trophies || []).slice().reverse().map(t => `<li><span>${esc(T_('Season {0}', t.year))}</span><b data-fit>${esc(T_(t.name))}</b></li>`).join('');
  const jobs = [...(job.jobs || []).map(j => ({ name:j.name, from:j.from, to:j.to })), { name:sideName(me), from:job.from || 1, to:null }].reverse().map(j => `<li><span data-fit>${esc(j.name)}</span><b data-fit>${esc(j.to ? T_('Seasons {0} to {1}', j.from, j.to) : T_('From Season {0}', j.from))}</b></li>`).join('');
  const list = (lbl, rows) => `<ul class="ci-rows ci-hist" data-scroll tabindex="0" aria-label="${lbl}">${rows}</ul>`;   // each a scroll away past about 12 rows: a controller's ring and the keyboard's Tab land on it to scroll it
  $('ci-body').innerHTML = `${board}<div class="hy-list"><p class="lbl">${T_('Seasons')}</p>${hist ? list(T_('Seasons'), hist) : `<p class="hy-none">${T_('Your first season.')}</p>`}</div>
    <div class="hy-list"><p class="lbl">${T_('Trophies')}</p>${cups ? list(T_('Trophies'), cups) : `<p class="hy-none">${T_('None yet.##trophies')}</p>`}<p class="lbl ci-h2">${T_('Clubs Coached')}</p>${list(T_('Clubs Coached'), jobs)}</div>`;
  careerFit($('s-club-info'));
}
clubTap('ci-back', () => ciAt, () => clubHubOpen());

/* ---------- the season's end ---------- */
/* The place and the record, promoted, relegated or champions, the target met or missed and what the board makes of it; Continue to the
   close season (or, sacked, the three clubs that ask you). Past season 1's sixth game, the Full Game's (as a game is). */
function renderClubEnd() {
  const job = clubJob, out = clubOutcome(job), me = clubSide(job);
  if (!out) return;
  $('cv-shirt').innerHTML = `<span class="cr-shirt big">${jersey(me)}</span>`;
  $('cv-eyebrow').textContent = sideName(me) + ' · ' + T_('Season {0}', job.year);
  $('cv-title').textContent = clubOutcomeWord(out);
  $('cv-title').classList.toggle('gold', out.champion || out.up);
  $('cv-line').textContent = T_(CLUB_VERDICT[out.verdict]);
  $('cv-line').classList.toggle('warn', out.verdict === 'warn' || out.verdict === 'sack');
  const tiles = careerTile(T_('Place##table'), ordinal(out.place)) + careerTile(T_('Won'), out.w) + careerTile(T_('Drawn'), out.d) + careerTile(T_('Lost'), out.l);
  const cash = out.money == null ? '' : `<p class="hv-press cv-cash${out.red ? ' warn' : ''}">${clubCoinIn(q => T_('Money: {0} · This Season {1}', q, clubMoneySigned(clubLedgerNet(job.ledger) + clubPrize(job, out.i, out.place, out.n))), out.money)}</p>`;
  $('cv-body').innerHTML = `<p class="hv-press">${esc(out.league + (out.up && clubOutcomeWord(out) !== T_('Promoted') ? ' · ' + T_('Promoted') : out.down && clubOutcomeWord(out) !== T_('Relegated') ? ' · ' + T_('Relegated') : ''))}</p><div class="cr-tiles" style="--n:4">${tiles}</div><p class="hv-press">${esc(out.press.map(p => pressSay(p)).join(' · '))}</p>${cash}`;   // the place and the money targets on one line, so Continue stays in view
  $('cv-go').innerHTML = `${T_('Continue')}<span class="hsub">${esc(out.verdict === 'sack' ? T_('Find a New Club') : clubNatBeforeClose(job) ? T_('Squad Day') : T_('Close Season'))}</span>`;
  storeMark($('cv-go'), 'coach', clubOpen());
  careerFit($('s-club-end'));
}
function clubOnGo() {                                  // Continue at the season's end: the Full Game's past season 1's six free games
  if (!clubOpen()) { storeOpen({ mode:'unlock', feature:'coach', then:clubOnGo, msg:STORE_MSG.club, backTo:'Club' }); return false; }
  const sacked = clubOutcome(clubJob)?.verdict === 'sack';
  if (!clubAdvance()) return false;
  if (sacked) menuSound('groan');
  clubHubOpen(true);
  return true;
}
clubTap('cv-go', () => ceAt, clubOnGo);
clubTap('cv-back', () => ceAt, () => manageOpen('club'));
clubTap('cv-table', () => ceAt, () => clubTableOpen());
/* Start Season N on the close season's screen (Head Coach's, hcYearGo): the Full Game's, as Continue is. */
function clubSeasonGo() {
  if (!clubOpen()) { storeOpen({ mode:'unlock', feature:'coach', then:clubSeasonGo, msg:STORE_MSG.club, backTo:'Club' }); return false; }
  if (!clubNewSeason()) return false;
  clubHubOpen(true);
  return true;
}

/* ---------- Skip Ahead (Head Coach's screens, a club's choices) ---------- */
const CB_TO = { game:K_('Next Game##the next league game'), season:K_('End of Season') };   // its own Next Game: the Skill Games' is a mini-game in French
function renderClubSkip() {
  const job = clubJob, d = hkSkip, tap = (sel, f) => { for (const b of $(sel).querySelectorAll ? $(sel).querySelectorAll('button') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSkipAt)) f(b); }); };
  $('hf-eyebrow').textContent = hcEyebrow(job);
  $('hf-line').textContent = T_('Pick For Me picks and Instant plays every game.');
  $('hf-ylbl').textContent = T_('Seasons##how many to skip ahead');
  $('hf-to').innerHTML = Object.entries(CB_TO).map(([k, l]) => `<button class="btn hf-opt" data-to="${k}" aria-pressed="${d.to === k}"><span data-fit="wrap">${T_(l)}</span></button>`).join('');
  $('hf-yrs').innerHTML = [1, 2, 3, 4, 5].map(n => `<button class="btn hf-opt" data-to="${n}" aria-pressed="${d.to === n}" aria-label="${esc(TN_(n, '{0} Season', '{0} Seasons'))}">${n}</button>`).join('');
  // both jobs: the nation's own three as well (eight switches with the contract's, Club 4, and the market's, Club 5), and what always stops it under the seasons, so
  // they fit at 568x320 (the layout: styles.css, Club 4)
  const both = clubLinked(), always = clubMoneyBand(job) === 'full' ? T_('Always stops for the Call, a warning, the sack, a season in the red or the Full Game.') : T_('Always stops for the Call, a warning, the sack or the Full Game.');
  const stops = [...Object.entries(CLUB_STOPS).filter(([k]) => !['deal', 'market'].includes(k) || clubHasMoney(job)), ...(both ? CLUB_NAT_STOPS.map(k => [k, HC_STOPS[k]]) : [])];
  $('hf-always').textContent = always; $('hf-always').hidden = false; $('s-coach-skip').classList.toggle('hf-both', true);   // a club's, one job or both: laid out to fit at 568x320
  $('hf-stops').innerHTML = stops.map(([k, l]) => `<button class="btn hf-stop" data-stop="${k}" aria-pressed="${d.stops[k]}"><i aria-hidden="true"></i><span data-fit="wrap">${T_(l)}</span></button>`).join('');
  tap('hf-to', b => { hkSkip.to = b.dataset.to; renderClubSkip(); });
  tap('hf-yrs', b => { hkSkip.to = +b.dataset.to; renderClubSkip(); });
  tap('hf-stops', b => { const k = b.dataset.stop; hkSkip.stops[k] = !hkSkip.stops[k]; renderClubSkip(); });
  storeMark($('hf-go'), 'coach', storeClubFree());
  careerFit($('s-coach-skip'));
}
function clubSkipGo() {
  if (!clubOpen()) { storeOpen({ mode:'unlock', feature:'coach', then:hcSkipGo, msg:STORE_MSG.club, backTo:'Club' }); return false; }
  const out = clubSkip(hkSkip.to, hkSkip.stops);
  if (!out) { clubHubOpen(); return false; }
  hkSkipped = out; hkSkipAt = performance.now();
  hcSkippedShow();
  if (out.trophies.length) menuSound('applause', 1); else menuSound('message');
  return true;
}
function renderClubSkipped(names = HK_SKIP_NAMES, beside = false) {   // beside: who left the club in the second list, where the first has no room for them (hcSkippedFit)
  const job = clubJob, o = hkSkipped, me = clubSide(job);
  $('hg-eyebrow').textContent = sideName(me) + ' · ' + (o.from.year === o.at.year ? T_('Season {0}', o.at.year) : T_('Season {0} to Season {1}', o.from.year, o.at.year));
  const why = o.stops.map(x => pressSay(x.line));
  $('hg-line').textContent = why.join(' · '); $('hg-line').hidden = !why.length;
  const rows = o.seasons.slice(-HK_SKIP_ROWS).map(s => `<tr><td>${esc(T_('Season {0}', s.year))}</td><td class="cb-lg">${esc(s.league)}</td><td${s.met ? '' : ' class="miss"'}>${ordinal(s.place)}${s.up ? ' ▲' : s.down ? ' ▼' : ''}</td><td>${s.w}-${s.d}-${s.l}</td></tr>`).join('');
  const games = o.tests && !o.seasons.length ? `<tr><td data-fit>${esc(TN_(o.tests, '{0} Game', '{0} Games'))}</td><td></td><td></td><td>${o.w}-${o.d}-${o.l}</td></tr>` : '';
  const N = o.nat || { tests:0 }, nat = N.tests && headCoach && hcNation(headCoach) ? `<tr><td>${esc(TN_(N.tests, '{0} Test', '{0} Tests'))}</td><td class="cb-lg">${esc(sideName(catSide(hcNation(headCoach), hcCat(headCoach))))}</td><td></td><td>${N.w}-${N.d}-${N.l}</td></tr>` : '';   // both jobs: the nation's Tests (Club 3)
  const line = (lbl, list, none) => hkSkipLine(lbl, list, none, names);
  const cup = (name, list) => (list.length ? [TN_(list.length, '{1} (Season {2})', '{1} (Seasons {2})', name, hkYears(list.map(t => t.year)))] : []);
  // the club's, then the nation's with both jobs in a row of its own by name: in French and Italian a league and the Championship are the same word
  const cups = cup(T_('League'), o.trophies.filter(t => !t.nat)), natCups = HC_KINDS.flatMap((k, i) => cup(T_(['Championship', 'Triple Crown', 'World Cup'][i]), o.trophies.filter(t => t.nat && t.kind === k)));
  const won = (cups.length || !natCups.length ? hkSkipCups(cups) : '') + (natCups.length ? hkSkipCups(natCups, T_('Trophies') + ' · ' + esc(hcNation(headCoach) ? sideName(catSide(hcNation(headCoach), hcCat(headCoach))) : '')) : '');
  const signed = (o.signed || []).length ? line(T_('Signed##free agents signed to keep the squad at 14'), o.signed, '') : '';   // Club 5: to keep 14 (clubMarketKeep)
  const left = (o.left || []).length ? line(T_('Left the Club##contracts not renewed'), o.left, '') : '';   // contracts not renewed as each season started (Club 4)
  $('hg-body').innerHTML = `<div class="hy-list"><p class="lbl">${T_('Results')}</p>${rows || games || nat ? `<table class="hg-res"><tbody>${(rows || games) + nat}</tbody></table>` : `<p class="hy-none">${T_('No games played.')}</p>`}${beside ? '' : left + signed}</div>
    <div class="hy-list">${won}${line(T_('Debuts##first game for the club'), o.debuts, T_('None this time.'))}${line(T_('Retired'), o.retired.map(r => r.s), T_('Nobody retired.'))}${beside ? left + signed : ''}${(o.promoted || []).length ? line(T_('Promoted##players moved up from the Under-20s'), o.promoted, '') : ''}${(o.released || []).length ? line(T_('Released##players let go to make room for the Under-20s'), o.released, '') : ''}${line(T_('Biggest Risers'), o.risers.map(r => r.s + '\u00a0+' + (r.to - r.from)), T_('None this time.'))}</div>`;
  careerFit($('s-coach-skipped'));
}

/* ---------- the money (Club 4) ---------- */
/* The club's money: what it has and how this season has gone, line by line (tickets, ad boards and prize money in; wages, players released
   early, the staff and the ground's upkeep out); every contract (the wage, the seasons left), each a tap: at the close season a run-out
   contract's Renew 1, 2 or 3 Years or Let Go, the assistant's choice ready; otherwise Release, the cost and the money after shown first and a
   second tap to do it; last season's lines and the ad boards round the ground. from: 'hub' or 'close' (Back goes there). Each list at most
   about 12 rows in view, the rest a scroll away. */
let cmAt = -Infinity, cmFrom = 'hub', cmArmed = null, cmOver = null, cmWhy = '';   // cmOver: the run-out contract just refused, its row saying why (cmWhy: the wage limit, or a squad already full after signings, Club 5)
function clubMoneyShow(from = 'hub') {
  if (!clubJob || !clubHasMoney(clubJob)) { clubHubOpen(); return; }
  $('cm-body').innerHTML = '';                         // opened afresh: the list from its top
  clubDealsReady(clubJob);
  cmFrom = from === 'close' ? 'close' : 'hub'; cmArmed = null; cmOver = null; cmAt = performance.now(); renderClubMoney(); careerShow('s-club-money');
}
/* When it is, over the Money screen: Close Season between seasons, where the season just played and the one to come both have a claim to the
   number (the review of Club 5: Season 1 on the Close Season, Season 2 here and on the Market, which has the club's name alone), else the season. */
const clubWhen = job => (job.stage === 'close' ? T_('Close Season') : T_('Season {0}', job.year));
const clubLedgerNet = L => (L ? CLUB_LEDGER_IN.reduce((a, k) => a + (L[k] | 0), 0) - CLUB_LEDGER_OUT.reduce((a, k) => a + (L[k] | 0), 0) : 0);
function clubLedgerRows(L) {
  const always = ['gate', 'ads', 'prize', 'wages', 'staff', 'upkeep'];
  const row = k => { const v = L[k] | 0, out = CLUB_LEDGER_OUT.includes(k); return `<li><span data-fit>${T_(CLUB_LEDGER_NAMES[k])}</span><b data-fit>${esc(clubMoneySigned(out ? -v : v))}</b></li>`; };
  return CLUB_LEDGER.filter(k => always.includes(k) || (L[k] | 0)).map(row).join('') + `<li class="cm-total"><span data-fit>${T_('Total')}</span><b data-fit>${clubCoin(clubLedgerNet(L), clubMoneySigned(clubLedgerNet(L)))}</b></li>`;
}
/* A release that would take the club into the red shuts the market, and the bids with it: said before the second tap (the review of Club 5: the
   market's own "let someone go" did it without a word). */
function clubShutsSay(job, cost) {
  if (clubMarketWhy(job) || clubMoneyBand(job) !== 'full' || job.funds - cost >= 0) return '';
  return ' · ' + (clubBids(job).length ? T_('Shuts the Market and Ends the Bids') : T_('Shuts the Market'));
}
/* What a sale or a release would end (clubPairLost, src/club-pairs.js): ['Ends a Trusted Pair', 'Half-backs, with Norbury']. */
function clubPairLostSay(L) {
  const names = L.with.map(hcName);
  return L.k === 'h' ? [L.step > 1 ? T_('Ends a Trusted Pair') : T_('Ends a Settled Pair'), T_('Half-backs, with {0}', names[0])]
    : [L.step > 1 ? T_('Ends a Trusted Front Row') : T_('Ends a Settled Front Row'), T_('With {0} and {1}', names[0], names[1])];
}
const clubPairLostLine = (job, m) => { const L = clubPairLost(job, m); return L ? T_('{0}: {1}##a label and what it holds', ...clubPairLostSay(L)) : ''; };
function clubManDeal(job, m) {                         // a contract's line, as HTML (its amounts carry the coin): its wage, and the seasons left (or what a run-out one asks)
  const ovr = esc(T_('Overall') + ' ' + hcOverall(m)) + ' · ';   // who to keep is chosen here, so how good each one is says so here (the review of Club 4)
  if (m.c === 0) return ovr + clubCoinIn(q => T_('Asks {0}', q), m.ask) + ' · ' + esc((m.rn > 0 ? TN_(m.rn, 'Staying {0} Year', 'Staying {0} Years') : T_('Leaving##a contract') + (cmOver !== m.id && clubPairLost(job, m) ? ' · ' + clubPairLostLine(job, m) : '')) + (cmOver === m.id ? ' · ' + (cmWhy === 'squad' ? T_('Squad Full ({0})', HC.max) : T_('Over the Wage Limit')) : ''));
  if (cmArmed === m.id) {
    const why = clubReleaseWhy(job, m), cost = clubReleaseCost(job, m), release = clubCoinIn(q => T_('Release for {0}', q), cost);
    if (why === 'squad') return esc(T_('The squad needs at least {0} players.', CLUBM.min));
    if (why === 'money') return release + ' · ' + esc(T_('Not enough money.'));
    return release + ' · ' + clubCoinIn(q => T_('Money After: {0}', q), job.funds - cost) + (job.funds - cost < 0 ? ' · ' + clubCoinIn(q => T_('Saves {0} by the Season’s End##wages', q), clubReleaseSaves(job, m)) : '') + esc(clubShutsSay(job, cost)) + ' · ' + (clubPairLost(job, m) ? esc(clubPairLostLine(job, m)) + ' · ' : '') + esc(T_('Tap Again to Release'));
  }
  return (clubMarketDid(job).gone.some(g => g[1] === m.id) ? esc(T_('New Signing')) + ' · ' : '') + ovr + clubCoinIn(q => T_('Wage {0}##a season', q), m.w) + ' · ' + esc(TN_(m.c, '{0} Year Left', '{0} Years Left'));
}
function renderClubMoney() {
  const job = clubJob, me = clubSide(job), band = clubMoneyBand(job), close = job.stage === 'close';
  $('cm-eyebrow').textContent = sideName(me) + ' · ' + clubWhen(job);
  $('cm-line').textContent = band === 'simple' ? T_('On Juniors the money never runs out.') : T_('The board wants the club out of the red at every season’s end.');
  $('cm-back').textContent = cmFrom === 'close' ? T_('Back') : T_('Back to Club##the club’s hub');
  const bill = clubBill(job, close), cap = band === 'full' ? clubWageCap(job) : null;
  const top = `<ul class="ci-rows"><li class="cm-funds${job.funds < 0 ? ' red' : ''}"><span data-fit>${T_('Money')}</span><b data-fit>${clubCoin(job.funds, clubMoney(job.funds))}</b></li>`   // the one place the coin is named beside its picture
    + `<li><span data-fit>${T_('Wage Bill')}</span><b data-fit>${clubCoinIn(q => T_('{0} a Season', q), bill)}</b></li>${cap != null ? `<li><span data-fit>${T_('Wage Limit')}</span><b data-fit>${clubCoin(cap)}</b></li>` : ''}</ul>${cap != null ? `<p class="ci-rule cm-caprule" data-fit="wrap">${esc(clubFirstFree(job) ? T_('Only your first free agent can go over the wage limit.') : T_('No signing or renewal can take wages over the limit.'))}</p>` : ''}`;   // the limit explained (the owner, 23 Dec 2026)
  const now = clubGames(job) || Object.values(job.ledger || {}).some(Boolean) ? `<ul class="ci-rows">${clubLedgerRows(job.ledger)}</ul>` : `<p class="hy-none">${T_('No games yet.')}</p>`;
  const men = job.pool.slice().sort((a, b) => (close ? (a.c === 0) === (b.c === 0) ? 0 : a.c === 0 ? -1 : 1 : 0) || (b.w | 0) - (a.w | 0) || a.pos - b.pos || a.id - b.id);
  const deals = men.map(m => `<li><button class="hy-player cm-pl${cmArmed === m.id ? ' armed' : ''}${m.c === 0 ? ' ending' : ''}${cmOver === m.id ? ' over' : ''}" data-id="${m.id}"><b data-fit>${esc(hcName(m))}</b><span data-fit="wrap">${esc(hkShirtName(m.pos) + ' · ' + T_('Age {0}', m.age))}</span><small data-fit="wrap">${clubManDeal(job, m)}</small></button></li>`).join('');
  const ending = close ? clubEnding(job).length : 0, going = close ? clubLeaving(job).length : 0;
  const L = job.last, last = L ? `<ul class="ci-rows">${clubLedgerRows(L)}</ul>` : `<p class="hy-none">${job.year > (job.from || 1) ? '–' : T_('Your first season.')}</p>`;   // none kept: a season with no money (Kids), or a club from before Club 4
  const boards = clubBoardsOf(job).map(n => `<li class="cm-board"><span>${esc(n)}</span></li>`).join('');
  const was = $('cm-body').querySelector ? $('cm-body').querySelector('.cm-deals') : null, top0 = was ? was.scrollTop : 0;   // a tap draws the list again: it stays where it was scrolled to
  // and so do the keyboard's place and the controller's ring, on the same player, or on the next once one is released: a Release's second
  // press must find the row its first one armed
  const rows = was ? [...was.querySelectorAll('.cm-pl')] : [], put = el => { const i = el ? rows.indexOf(el) : -1; return i < 0 ? null : { id:el.dataset.id, i }; }, key = put(document.activeElement), ring = put(typeof focusEl !== 'undefined' ? focusEl : null);
  $('cm-body').innerHTML = `<div class="hy-list"><p class="lbl">${T_('Money')}</p>${top}<p class="lbl ci-h2">${T_('This Season')}</p>${now}</div>
    <div class="hy-list"><p class="lbl cm-count">${T_('Contracts')}${ending ? ' · ' + esc(TN_(ending, '{0} Ending', '{0} Ending##contracts')) : ''}${going ? ' · ' + esc(TN_(going, '{0} Leaving', '{0} Leaving##players')) : ''}</p><p class="ci-rule cm-how" data-fit="wrap">${esc(ending ? T_('Tap a player to renew, let go or release.') : T_('Tap a player to see what a release costs.'))}</p><ul class="ci-rows cm-deals" data-scroll tabindex="0" aria-label="${T_('Contracts')}">${deals}</ul></div>
    <div class="hy-list"><p class="lbl">${T_('Previous Season')}</p>${last}<p class="lbl ci-h2">${T_('Ad Boards')}</p><ul class="ci-rows cm-boards">${boards}</ul></div>`;
  for (const b of $('cm-body').querySelectorAll ? $('cm-body').querySelectorAll('.cm-pl') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, cmAt)) clubMoneyTap(+b.dataset.id); });
  careerFit($('s-club-money'));
  const list = was && $('cm-body').querySelector('.cm-deals'); if (list) list.scrollTop = top0;
  if (list && (key || ring)) {
    const now = [...list.querySelectorAll('.cm-pl')], find = p => p && (now.find(b => b.dataset.id === p.id) || now[Math.min(p.i, now.length - 1)]), k = find(key), r = find(ring);
    if (k) k.focus({ preventScroll:true }); if (r) setFocus(r);
  }
  const at = $('cm-body').querySelector && $('cm-body').querySelector('.cm-pl.armed, .cm-pl.over'); if (at && at.scrollIntoView) at.scrollIntoView({ block:'nearest' });   // the row just tapped grew a line: whole, not cut at the list's foot
}
/* A tap on a contract: at the close season a run-out one's next choice; otherwise Release, armed by the first tap and done by the second. */
function clubMoneyTap(id) {
  const job = clubJob, m = job && hcMan(job, id); if (!m) return false;
  cmOver = null;
  if (m.c === 0) { const ok = clubRenewNext(job, id); if (!ok) { cmOver = id; cmWhy = clubMoneyBand(job) === 'full' && clubBill(job, true) + m.ask > clubWageCap(job) ? 'limit' : 'squad'; } cmArmed = null; hcSave(); renderClubMoney(); return ok; }
  if (cmArmed !== id) { cmArmed = id; confirmArm(); renderClubMoney(); return false; }
  if (confirmSoon() || clubReleaseWhy(job, m)) return false;
  cmArmed = null;
  const ok = clubRelease(id);
  if (ok) menuSound('message');
  renderClubMoney();
  return ok;
}
clubTap('cm-market', () => cmAt, () => { cmArmed = null; clubMarketOpen('money'); });
clubTap('cm-works', () => cmAt, () => { cmArmed = null; clubWorksOpen('money'); });   // staff and the ground (Club 6)
clubTap('cm-back', () => cmAt, () => { cmArmed = null; clubHubOpen(); });   // the hub, or at the close season its screen (clubHubOpen opens it)
/* The close season's money (Head Coach's screen, renderHcClose, src/ui-coach.js): the money, last season's result, the contracts that have
   run out and how many of those players leave as things stand, Contracts to see them and change it, and the Market (Club 5), saying how many bids wait. Start Season says how many leave too
   (clubGoHtml; the review of Club 4: only the contracts ending were counted, and seven players went without a word). Nothing with no money. */
function clubCloseHtml(job) {
  if (!clubHasMoney(job)) return '';
  clubDealsReady(job);
  const L = job.last, n = clubEnding(job).length, going = clubLeaving(job).length, bids = clubBids(job).length;
  return `<div class="hy-list cm-close"><ul class="ci-rows"><li class="cm-funds${job.funds < 0 ? ' red' : ''}"><span data-fit>${T_('Money')}</span><b data-fit>${clubCoin(job.funds)}</b></li>`
    + (L ? `<li><span data-fit>${T_('Previous Season')}</span><b data-fit>${clubCoin(clubLedgerNet(L), clubMoneySigned(clubLedgerNet(L)))}</b></li>` : '')
    + (going ? `<li class="cm-going"><span data-fit>${esc(TN_(n, '{0} Ending', '{0} Ending##contracts'))}</span><b data-fit>${esc(TN_(going, '{0} Leaving', '{0} Leaving##players'))}</b></li></ul>` : `<li><span data-fit>${T_('Contracts Ending')}</span><b data-fit>${n}</b></li></ul>`) + `<div class="cm-btns"><button class="btn" id="hy-market">${T_('Market')}${bids ? `<span class="hsub">${esc(TN_(bids, '{0} Bid', '{0} Bids##for your players'))}</span>` : ''}</button><button class="btn" id="hy-money">${T_('Contracts')}</button><button class="btn" id="hy-works">${T_('Staff & Ground')}</button></div></div>`;
}
/* What Start Season does to the squad, under its words: how many leave. '' with nobody leaving, or no money. */
function clubGoHtml(job) {
  const on = job.stage === 'close' && clubHasMoney(job), n = on ? clubLeaving(job).length : 0, bids = on ? clubBids(job).length : 0;   // and the bids not answered, which end with the summer (the owner, 23 Dec 2026)
  const say = [n ? TN_(n, '{0} Player Leaves', '{0} Players Leave') : '', bids ? TN_(bids, '{0} Bid Ends', '{0} Bids End') : ''].filter(Boolean);
  return say.length ? `<span class="hsub">${esc(say.join(' · '))}</span>` : '';
}
function clubCloseWire() {
  const b = $('hy-money'); if (b) b.addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) clubMoneyShow('close'); });
  const w = $('hy-works'); if (w) w.addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) clubWorksOpen('close'); });   // Club 6
  const k = $('hy-market'); if (k) k.addEventListener('click', e => { if (!careerTapEarly(e, hkCloseAt)) clubMarketOpen(); });
}

/* Escape is Back on club mode's own screens and on Head Coach's screens (a club's and a nation's), as a controller's B is (navBack): the one
   Back in view (the review of Club 2: on the table, Skip Ahead, the team sheet and the squad Escape did nothing, though B went back). In the
   club's name fields it leaves the field first; a card over the screen (the store's, the grown-up check, the Key) keeps its own Escape. A
   game's result and Skip Ahead's summary have no Back: Escape there is left alone (the talks' list of the seven takes it, src/ui-coach.js). The team sheet
   has its own: what is picked up put down first, then Back (src/ui-coach.js). */
const CLUB_SCREENS = ['s-manage', 's-club-new', 's-club', 's-club-end', 's-club-info', 's-club-money'];
const HC_BACK_SCREENS = ['s-coach-new', 's-coach', 's-coach-squad', 's-coach-end', 's-coach-close', 's-coach-player', 's-coach-skip', 's-coach-table'];
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return;
  const on = [...CLUB_SCREENS, ...HC_BACK_SCREENS].find(id => $(id) && $(id).hidden === false); if (!on || [...document.querySelectorAll('.modal')].some(m => m.hidden === false)) return;
  const a = document.activeElement;
  if (a && (a.id === 'cw-name' || a.id === 'cw-code')) { if (e.preventDefault) e.preventDefault(); if (a.blur) a.blur(); return; }
  const back = [...$(on).querySelectorAll('[data-back]')].find(b => !b.hidden && !(b.closest && b.closest('[hidden]')));
  if (back) { if (e.preventDefault) e.preventDefault(); back.click(); }
});

/* the first controller press lands on the screen's main action */
Object.assign(DEFAULT_FOCUS, { 's-manage':() => $(clubJob || !headCoach ? 'mg-club' : 'mg-nation'), 's-club-new':() => (cnDraft && cnDraft.own ? $('cw-name') : $('cw-go')), 's-club':() => $('cb-play'),
  's-club-end':() => $('cv-go'), 's-club-info':() => $('ci-back'), 's-club-money':() => $('s-club-money').querySelector('.cm-pl.ending') || $('cm-back') });

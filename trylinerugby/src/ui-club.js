/* =========================================================
   Club mode's screens (Club 2, src/club.js): Manage's choice of job, a new club, the club's hub, the season's end, the club's own page,
   the club's money and contracts (Club 4, src/club-money.js), and after the sack the three clubs that ask you. The team sheet, the squad, a man's sheet, a game's result and its talks, the close
   season, the table and Skip Ahead are Head Coach's own screens (src/ui-coach.js), reading the club through hcJob() while hcClubMode is on.
   Every button is held for a moment as its screen comes up (careerTapEarly), so a double tap on whatever opened it never presses it; every
   screen has a Back that Escape and a controller's B reach (data-back).
   ========================================================= */
let cnDraft = null, cnAt = -Infinity, cbAt = -Infinity, ceAt = -Infinity, ciAt = -Infinity, mgAt = -Infinity, mgArmed = '';
const clubTap = (el, at, f) => $(el).addEventListener('click', e => { if (!careerTapEarly(e, at())) f(e); });

/* ---------- Manage: Coach a Club or Coach a Nation ---------- */
/* Manage on the home opens the choice: each job's card with its fixture where one is saved, its lock while it is locked (storeMark). focus:
   the card to land on ('club' or 'nation', the one Back came from). */
function manageOpen(focus) {
  hcClubMode = false; cbRun = null;                    // Automatic, waiting on an answer, ends here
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
  manageFresh();
  careerFit($('s-manage'));
}
/* Start Fresh, under the card of each job you have, and not on its hub (the owner, 26 Dec 2026, of a career's: "Strange place to have it constantly
   able to quit"): the second tap ends that job and no other, and the choice of a job stays up. One tapped puts the other back as it was. */
function manageFresh() { mgArmed = ''; for (const [id, job] of [['cb-reset', clubJob], ['hk-reset', headCoach]]) { $(id).textContent = T_('Start Fresh'); $(id).hidden = !job; } }
function manageEnd(id, end, at) {
  if (mgArmed !== id) { manageFresh(); mgArmed = id; confirmArm(); $(id).textContent = T_('Tap Again to Start Fresh'); return; }
  if (confirmSoon()) return;
  end(); manageOpen(at);
}
clubTap('cb-reset', () => mgAt, () => manageEnd('cb-reset', clubEnd, 'club'));
clubTap('hk-reset', () => mgAt, () => manageEnd('hk-reset', hcEnd, 'nation'));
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
   review of Club 2: sacked in the bottom league, the screen said "A level down" over three clubs of that same league). How many levels:
   relegated and sacked, they are two below the league you were in. */
function cnSackedDown() {
  const job = clubJob, h = (job.history || []).slice(-1)[0], id = (job.offers || [])[0];
  const at = id ? job.chain.findIndex(c => c.ids.includes(id)) : -1;
  return !h || at < 0 ? 1 : at > 0 && at >= h.i ? -1 : Math.max(0, h.i - at);   // -1: promoted, but sacked for the money: the three are in the league he has just won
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
  $('cw-line').textContent = sacked ? (cnSackedDown() > 1 ? T_('Two levels down. Pick one to start again.') : cnSackedDown() < 0 ? T_('The league you were in. Pick one to start again.') : cnSackedDown() ? T_('A level down. Pick one to start again.') : T_('No league below this one. Pick one to start again.')) : ''; $('cw-line').hidden = !sacked;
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
      const n = $('cw-note'); n.textContent = name ? T_(NAME_SAY) : T_('Type a name first.'); n.hidden = false;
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
  hcClubMode = true; hkNatHub = hkFromClub = clubSquadUp = false; cbRun = null;   // the job in use is the club's (hcJob) on every screen from here; Automatic is over once the hub is up
  const job = clubJob;
  if (!job) { clubNewOpen(); return; }                 // a new club is always free (storeClubFree)
  if (hcLeftFirst(true)) return;                       // a game left when the app closed, finished without you as it loaded (clubLiveLoad): its card first, before the store's; with both jobs the nation's too (src/ui-coach.js)
  if (!clubOpen()) {                                   // season 1's first six league games are free, the rest the Full Game's; the club stays saved (clubOpen: the one reader of the store's purchase)
    manageOpen('club');                                // the card over Manage's choice, whatever opened the hub (the sixth game's Next, Skip Ahead's Continue): its Back to Manage is Manage
    storeOpen({ mode:'unlock', feature:'coach', then:clubHubOpen, msg:STORE_MSG.club, backTo:'Club' });
    return;
  }
  if (hcKids(job)) save();
  if (clubLinked() && hcRepair(headCoach)) save();     // both jobs: a window of the nation's dropped on load, drawn again now, as its own hub does (Next did nothing without one)
  hzClear();
  if (clubPaperWaiting(job)) { clubPaperOpen(advanced === true); return; }   // the season's paper, once, before whatever comes next (src/ui-club-history.js)
  if (clubWeekFirst()) return;                         // both jobs: a Test week's club game still to play, by itself (Club 3), its result first (src/ui-club-call.js)
  if (clubNationDue()) {                               // the nation's step first: its window's end on its own screen, else the hub with its Next
    if (headCoach.stage === 'done') { hcClubMode = false; hkEndAt = performance.now(); renderHcEnd(); careerShow('s-coach-end'); return; }
    clubHubShow();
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
  clubHubShow();
  if (advanced === true) menuSound('message');
}
/* The Club page, first of the three along the foot (the owner, 26 Dec 2026: "Screen menu should have club, team, squad along the bottom to free up screen
   space for each submenu"; shown wireframes): what you run, three across and two deep, each with how it stands in large type and a line that says more, and
   each the way into its own screen. Money with what the season has done to it, the sponsors, the staff and the ground with what is being built, the next home
   day, the board with its target, and Union Watch, or the nation you coach as well. The players' contracts and transfers are on Squad, the next match on
   Team. Where there is no money (Minis, Kids) the board, Union Watch and the season's record. Contracts, transfers and the rest in the close season: clubDeskHtml. */
function clubTilesHtml(job) {
  const money = clubHasMoney(job), full = clubMoneyBand(job) === 'full', mood = clubMood(job), t = job.board && job.board.target;
  const tile = (id, lbl, v, sub = '', cls = '', more = '') => `<button class="hk-target cb-big cb-tile${cls}" id="cb-${id}"${CLUB_DESK[id] ? ` data-desk="${id}"` : ''}><span class="lbl" data-hfit="10">${lbl}</span><b data-hfit="13">${v}</b>${more}${sub ? `<span class="cb-sub" data-hfit="10">${sub}</span>` : ''}</button>`;
  const out = [];
  if (money) {
    const summer = job.stage === 'close', moved = clubLedgerNet(summer ? job.last || {} : job.ledger), to = clubSponsorsWhy(job) ? 0 : CLUB_SLOTS.filter(s => !clubSponsorOf(job, s)).length, signed = CLUB_SLOTS.filter(s => clubSponsorOf(job, s)).length, left = clubYourGames(job).length - clubGames(job);
    const sites = (job.sites || []).map(s => clubSite(job, s[0])), soon = Math.min(...sites), ready = job.ready || [], homes = clubHomes(job), h = clubNextHome(job, homes);
    out.push(tile('money', T_('Money'), clubCoin(job.funds), moved ? `<span class="cb-moved${moved < 0 ? ' down' : ''}">${esc(clubMoneySigned(moved))}</span> ${esc(summer ? T_('Previous Season') : T_('This Season'))}` : '', job.funds < 0 ? ' red' : ''));
    out.push(tile('sponsors', T_('Sponsors'), spStand(job), esc(to ? T_('Before the First Game') : signed ? T_('{0} of {1} Signed##sponsors', signed, CLUB_SLOTS.length) : ''), to ? ' cm-going' : ''));
    // how full the ground is: the next home crowd against what it holds, and who a full one has no room for (the owner, 26 Dec 2026: "You're upgrading the stadium, you're not really seeing much change because of it")
    const S = full ? clubSeats(job) : null, holds = clubHolds(job);
    out.push(tile('works', T_('Staff & Ground##a tile'), esc(T_('Reputation') + ' ' + clubRep(job, true) + '/5'), esc(ready.length ? T_('Finished: {0}', T_(WK_NAMES[ready[0]])) : sites.length ? (soon > left ? T_('Building##under way') : TN_(soon, 'Building: {0} Game Left', 'Building: {0} Games Left')) : !S ? T_('Scout Level {0}', clubLv(job, 'sc')) : S.turned ? T_('Ground Full') + ' · ' + clubTurnedSay(S.turned) : T_('Crowd {0} of {1}##the next home crowd, and what the ground holds', langNum(S.crowd), langNum(holds))), !sites.length && !ready.length && clubWanted(job) ? ' cb-wanted' : '', S ? `<span class="cb-bar" aria-hidden="true"><i style="width:${Math.round(100*Math.min(1, S.crowd/holds))}%"></i></span>` : ''));
    if (full) out.push(tile('tix', T_('Match Day'), esc(evStand(job)), evStand(job) !== evPrice(job) ? `<span class="cb-moved">${esc(evPrice(job))}</span>` : esc(h >= 0 ? T_('Next Home Game: Round {0}', homes[h].r + 1) : summer ? T_('Next Season') : T_('No More Home Games'))));
  }
  out.push(tile('info', T_('Board'), T_(CLUB_MOOD[mood]), t ? esc(T_('Target: {0}', clubTargetText(t))) : '', ` cb-mood ${mood}`));
  if (clubLinked()) {
    const due = clubNationDue();
    out.push(tile('jnat', T_('Nation'), esc(sideName(hkMe(headCoach))), esc(clubNatWhen(job, headCoach)), due ? ' cm-going' : ''));
  } else if (headCoach && hcNation(headCoach)) out.push(tile('uw', T_('Nation'), esc(sideName(hkMe(headCoach))), esc(T_(HC_WINDOWS[headCoach.win] || HC_WINDOWS.champ) + ' · ' + T_('Year {0}', headCoach.year))));
  else { const v = clamp(job.uw | 0, 0, CLUB_UW.max), i = clubYour(job), n = job.chain.length; out.push(tile('uw', T_('Union Watch'), `${v}/${CLUB_UW.max}`, esc(i === n - 1 ? T_('Finish in the Top {0}', CLUB_UW.show) : T_('Top {0} in the Top League', CLUB_UW.show)), '', `<span class="cb-bar" aria-hidden="true"><i style="width:${v}%"></i><u style="left:${clubUwMost(i, n)}%"></u></span>`)); }   // what brings a nation's call (src/club-call.js); u: how far this league can fill it
  if (!money) { const T = clubTotals(job), stat = (lbl, v) => `<span class="hk-stat"><span class="lbl" data-hfit="10">${lbl}</span><b>${v}</b></span>`; out.push(`<div class="hk-stats">${stat(T_('Played'), T.p)}${stat(T_('Won'), T.w)}${stat(T_('Drawn'), T.d)}${stat(T_('Lost'), T.l)}</div>`); }
  return `<div class="cb-desk cb-tiles">${out.join('')}</div>`;
}
/* What you run, on the close season's strip (the owner, 25 Dec 2026: contracts and transfers "didn't seem obvious", under Money until then): a tile each,
   with how it stands, that opens its screen. The money with what the last season did to it, the contracts with how many leave as things stand, the transfers
   with the bids waiting, the sponsors, and the staff and the ground with what is finished or being built. Nothing with no money (Minis, Kids). */
/* A long word on a tile breaks after its colon first (Building: over 3 Games Left), where what follows is short enough for a line. */
const cbLong = t => t.replace(/: ?(.{1,16})$/, (m, w) => ': ' + w.replace(/ /g, '\u00a0'));
function clubDeskHtml(job) {
  if (!clubHasMoney(job)) return '';
  const moved = job.last ? clubLedgerNet(job.last) : 0, end = cdEnding(job).length, going = clubLeaving(job).length, bids = clubBids(job).length, sites = (job.sites || []).map(s => clubSite(job, s[0])), soon = Math.min(...sites), ready = job.ready || [], wanted = clubWanted(job);
  const tile = (id, lbl, v, cls = '', more = '') => `<button class="hk-target cb-tile${cls}" id="hy-${id}" data-desk="${id}"><span class="lbl" data-fit>${lbl}</span><b data-fit>${v}</b>${more}</button>`, also = (t, cls = '', say = '') => `<span class="cb-moved${cls}"${say ? ` aria-label="${esc(say)}"` : ''} data-fit>${esc(t)}</span>`;
  return `<div class="cb-desk">${tile('money', T_('Money'), clubCoin(job.funds), job.funds < 0 ? ' red' : '', moved ? also(clubMoneySigned(moved), moved < 0 ? ' down' : '', T_('Previous Season') + ' ' + clubMoneySigned(moved)) : '')}`
    + tile('deals', T_('Contracts'), esc(going ? TN_(going, '{0} Leaving', '{0} Leaving##players') : end ? TN_(end, '{0} Ending', '{0} Ending##contracts') : TN_(job.pool.length, '{0} Player', '{0} Players')), going ? ' cm-going' : '')
    + tile('market', T_('Transfers'), esc(mkWhen(job)), '', bids ? also(TN_(bids, '{0} Bid', '{0} Bids##for your players')) : '')
    + tile('sponsors', T_('Sponsors'), spStand(job), clubSponsorsWhy(job) || !CLUB_SLOTS.some(s => !clubSponsorOf(job, s)) ? '' : ' cm-going')
    + tile('works', T_('Staff & Ground##a tile'), cbLong(esc(ready.length ? T_('Finished: {0}', T_(WK_NAMES[ready[0]])) : !sites.length ? (wanted ? T_('Ground Full') : T_('Reputation') + ' ' + clubRep(job, true) + '/5') : soon > clubYourGames(job).length - clubGames(job) ? T_('Building##under way') : TN_(soon, 'Building: {0} Game Left', 'Building: {0} Games Left'))), ready.length || sites.length ? ' cb-long' : wanted ? ' cm-going' : '') + '</div>';
}
const CLUB_DESK = { money:() => clubMoneyShow(), deals:() => clubDealsOpen(), market:() => clubMarketOpen(), tix:() => clubWorksOpen('tix'), sponsors:() => clubSponsorsOpen(), works:() => clubWorksOpen() };
/* A controller among the tiles: along the row, then the row above or below, the one over or under it. Past the edge, the usual way (navMove). The last
   tile, across both columns, was nearer to the left of Tickets than Market beside it. */
function clubDeskNav(el, dx, dy, cands) {
  const D = el && el.closest ? el.closest('.cb-desk') : null; if (!D) return null;
  const at = e => e.getBoundingClientRect(), r = at(el), all = [...D.children].filter(e => e !== el && cands.includes(e)), by = (a, b) => Math.abs(at(a).top - at(b).top) < 4;
  if (dx && !dy) return all.filter(e => by(e, el) && (at(e).left - r.left)*dx > 0).sort((a, b) => Math.abs(at(a).left - r.left) - Math.abs(at(b).left - r.left))[0] || null;
  const rows = all.filter(e => (at(e).top - r.top)*dy > 4).sort((a, b) => Math.abs(at(a).top - r.top) - Math.abs(at(b).top - r.top)), row = rows.filter(e => by(e, rows[0]));
  return row.sort((a, b) => Math.abs(at(a).left - r.left) - Math.abs(at(b).left - r.left))[0] || null;
}
const clubDeskTap = at => e => { const b = e.target.closest('[data-desk]'); if (b && !careerTapEarly(e, at())) CLUB_DESK[b.dataset.desk](); };
/* This season's record: your games in the results so far. */
function clubTotals(job) {
  const i = clubYour(job), row = i >= 0 ? clubTable(job, i, clubLastRound(job)).find(r => r.id === job.id) : null;
  return row ? { p:row.P, w:row.W, d:row.D, l:row.L } : { p:0, w:0, d:0, l:0 };
}
function renderClubHub() {
  const job = clubJob, f = clubAhead(job), me = clubSide(job);
  $('cb-card').innerHTML = clubTilesHtml(job);
  for (const id of ['cb-info', 'cb-uw', 'cb-jnat']) { const b = $(id); if (b && b.addEventListener) b.addEventListener('click', e => { if (!careerTapEarly(e, cbAt)) CLUB_MORE[id](); }); }
  $('cb-shirt').innerHTML = jerseyRated(clubSevenSide(job) || me);
  $('cb-eyebrow').innerHTML = esc(clubLeague(job)) + `<span class="cb-yr"> · ${esc(T_('Season {0}', job.year))}</span>`;
  $('cb-title').textContent = sideName(me);
  $('cb-cab').innerHTML = careerCabinetHtml({ trophies:job.trophies });
  // the transfer window while it is open, with the bids waiting: three games at halfway, and nothing on this page or Team said so (the reviewer of 1.16)
  const why = clubHasMoney(job) ? clubMarketWhy(job) : 'none', open = !why || why === 'red', bids = open ? clubBids(job).length : 0, W = $('cb-window');
  W.hidden = !open;
  if (open) { W.innerHTML = `<span class="cb-ww">${T_('Transfers')}${bids ? `<b class="mk-n">${bids}</b>` : ''}</span><span class="hsub" data-hfit="10">${esc(mkWhen(job))}</span>`; W.setAttribute('aria-label', [T_('Transfers'), mkWhen(job), ...(bids ? [TN_(bids, '{0} Bid', '{0} Bids##for your players')] : [])].join(', ')); }
  const place = clubGames(job) ? clubPlaceNow(job) : 0, T = place && clubHasMoney(job) && !open ? clubTotals(job) : null;   // with no money the record is among the tiles; an open window's button takes its room, and Table has it
  const off = [clubOffSay(job)].filter(Boolean);
  const line = [...(place ? [ordinal(place)] : []), ...(T ? [T_('Won') + ' ' + T.w, ...(T.d ? [T_('Drawn') + ' ' + T.d] : []), T_('Lost') + ' ' + T.l] : []), ...off, ...(clubNextSay(job) ? [clubNextSay(job)] : [])];
  const thin = open && typeof innerWidth === 'number' && innerWidth <= 620;   // the smallest phone with the window's button there: words may go to the next line one by one (Journée 12 contre Graulhet)
  $('cb-line').textContent = line.map(t => (thin ? t : t.replace(/ /g, '\u00a0'))).join(' · '); $('cb-line').hidden = !line.length;   // each part whole on its line
  mbarBids('cb-bids', 'cb-squad', job);
  const due = clubNationDue(); mbarGo('cb-go', due && headCoach.stage === 'squad' ? T_('Pick Squad') : T_('Pick Team'), due ? sideName(hkMe(headCoach)) : '');   // with both jobs whose, where it is the nation's
  for (const id of ['cb-play', 'cb-go', 'cb-skip']) storeMark($(id), 'coach', storeClubFree());
}
function clubHubShow() { renderClubHub(); careerShow('s-club'); hzFitAll($('s-club')); cbAt = performance.now(); }   // its words sized once it is up: a page not on the screen has no width
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { if (!$('s-club').hidden) hzFitAll($('s-club')); });
/* What comes next: the club's own fixture, or with both jobs the nation's step where that is first (src/club-call.js). { say, f (its fixture; null: Squad Day) }, or null with
   nothing left to play. Said under the club's name (clubNextSay), and along the foot of a season playing on by itself (hxNext, src/ui-coach-run.js). */
function clubNextUp(job) {
  if (!clubNationDue()) { const f = clubAhead(job); return f ? { say:clubFix(job), f } : null; }
  const squad = headCoach.stage === 'squad'; return { say:sideName(hkMe(headCoach)) + ', ' + (squad ? T_('Squad Day') : hcFix(headCoach)), f:squad ? null : hcAhead(headCoach) };
}
function clubNextSay(job) { const N = clubNextUp(job); return N ? T_('Next: {0}', N.say) : ''; }
/* The round an odd league has just left you out of, before your next game or the season's end: it passes by itself, so it is said, or Round 1 was followed by Round 3. '' with none. */
function clubOffSay(job) {
  const f = clubAhead(job), fx = clubFixtures(job, clubYour(job)), r = f ? f.round : job.stage === 'done' ? fx.length : 0;
  return r && !fx[r - 1].some(p => p.includes(job.id)) ? T_('No Game in Round {0}', r) : '';
}
const CLUB_MORE = { 'cb-info':() => clubInfoOpen(), 'cb-uw':() => (headCoach ? hcHubOpen() : clubInfoOpen()), 'cb-jnat':() => hcHubOpen() };   // the tiles that are not the club's money or its running
barTap('cb-play', () => clubNextGo());
clubTap('cb-go', () => cbAt, () => clubNextGo());
clubTap('cb-window', () => cbAt, () => clubMarketOpen());
barTap('cb-squad', () => hcSquadOpen('view'));   // the club's, as the page is; the nation's are on its own page (the owner, 26 Dec 2026: with both jobs they opened the club's under the nation's name)
clubTap('cb-table', () => cbAt, () => hcTableOpen());
clubTap('cb-history', () => cbAt, () => clubHistOpen(true));
$('cb-card').addEventListener('click', clubDeskTap(() => cbAt));   // the money's and the running's tiles (drawn with the page)
clubTap('cb-skip', () => cbAt, () => hcSkipOpen());
clubTap('cb-back', () => cbAt, () => manageOpen('club'));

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
function clubInfoOpen() { hkFromClub = false; ciAt = performance.now(); renderClubInfo(); careerShow('s-club-info'); }
function renderClubInfo() {
  const job = clubJob, me = clubSide(job), b = job.board || {}, own = clubOwn(job);
  for (const id of ['ci-squad', 'ci-table']) $(id).hidden = !clubLinked();   // with both jobs the hub's are the nation's while its step is next
  $('ci-eyebrow').textContent = clubLeague(job) + ' · ' + T_('Season {0}', job.year);
  $('ci-title').textContent = sideName(me);
  const kids = clubKindBoard(job), warn = !kids && !own && b.strikes > 0;
  // Club 3: the nation you coach as well, or Union Watch and its rule
  const nat = headCoach && hcNation(headCoach) ? sideName(catSide(hcNation(headCoach), hcCat(headCoach))) : '';
  const uw = nat ? `<li><span data-fit>${T_('Nation')}</span><b data-fit>${esc(nat)}</b></li>` : `<li><span data-fit>${T_('Union Watch')}</span><b data-fit>${clamp(job.uw | 0, 0, CLUB_UW.max)}/${CLUB_UW.max}</b></li>`;
  const lv = clubYour(job), uwRule = nat ? '' : `<p class="ci-rule" data-fit="wrap">${esc(lv === job.chain.length - 1 ? T_('A top-four finish in this league fills it, and a national team asks you to coach it.') : T_('Up to {0} in this league. A top-four finish in the top one makes it 100, and a national team calls.', clubUwMost(lv, job.chain.length)))}</p>`;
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
clubTap('ci-squad', () => ciAt, () => { hkFromClub = true; hcSquadOpen('view'); });
clubTap('ci-table', () => ciAt, () => { hkFromClub = true; clubTableOpen(); });

/* ---------- the season's end ---------- */
/* The place and the record, promoted, relegated or champions, the target met or missed and what the board makes of it; Continue to the
   close season (or, sacked, the three clubs that ask you). Past season 1's sixth game, the Full Game's (as a game is). */
function renderClubEnd() {
  const job = clubJob, out = clubOutcome(job), me = clubSide(job);
  if (!out) return;
  $('cv-shirt').innerHTML = trophyMarks([out.champion && 'league']) + `<span class="cr-shirt big">${jersey(me)}</span>`;
  $('cv-eyebrow').textContent = sideName(me) + ' · ' + T_('Season {0}', job.year);
  $('cv-title').textContent = clubOutcomeWord(out);
  $('cv-title').classList.toggle('gold', out.champion || out.up);
  $('cv-line').textContent = T_(CLUB_VERDICT[out.verdict]);
  $('cv-line').classList.toggle('warn', out.verdict === 'warn' || out.verdict === 'sack');
  const tiles = careerTile(T_('Place##table'), ordinal(out.place)) + careerTile(T_('Won'), out.w) + careerTile(T_('Drawn'), out.d) + careerTile(T_('Lost'), out.l);
  /* out.money - job.funds: what Continue will book, the prize money and the sponsors' finish bonuses, so this and the close season's tile say the same. */
  const cash = out.money == null ? '' : `<p class="hv-press cv-cash${out.red ? ' warn' : ''}">${clubCoinIn(q => T_('Money: {0} · This Season {1}', q, clubMoneySigned(clubLedgerNet(job.ledger) + out.money - job.funds)), out.money)}</p>`;
  const to = job.chain[out.i + (out.up ? 1 : out.down ? -1 : 0)], next = (out.up || out.down) && to && out.verdict !== 'sack' ? clubDivName(to.k) : '';   // the league you go to: it was not named until the season after had started (played through, 26 Dec 2026)
  $('cv-body').innerHTML = `<p class="hv-press">${esc(out.league + (next ? ' · ' + (out.up ? T_('Up to {0}', next) : T_('Down to {0}', next)) : out.up ? ' · ' + T_('Promoted') : out.down ? ' · ' + T_('Relegated') : ''))}</p><div class="cr-tiles" style="--n:4">${tiles}</div><p class="hv-press">${esc(out.press.map(p => pressSay(p)).join(' · '))}</p>${cash}`;   // the place and the money targets on one line, so Continue stays in view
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
/* Next Game, then its summary; or Game by Game (the owner, 26 Dec 2026: "I am expecting to have to at least look at each game or result"; Automatic until then), a result at a time (src/ui-coach-run.js) to whatever needs you first (clubSkip's 'auto', src/club.js). A
   dilemma comes up at once, with how it has gone so far over it, and the answer carries it on; its Back ends it. So do the nation's Squad Day and its window's last
   screen with both jobs: Announce Squad and Continue carry it on (the review of 26 Dec 2026: from there it was three taps to get the season going again). */
let cbRun = null;                                      // Automatic waiting on one of those: what it has played since it was pressed (clubSkip's summaries added up). Over once a hub or Manage is up
function renderClubSkip() {
  const job = clubJob, both = clubLinked(), nat = both && clubNationDue(), hc = nat ? headCoach : job, f = hcAhead(hc);
  $('hf-eyebrow').textContent = hcEyebrow(job);
  const free = !nat && clubHasMoney(job) && !clubSponsorsWhy(job) && CLUB_SLOTS.some(s => !clubSponsorOf(job, s));   // the season's first game takes the choice away (clubSponsorsFill), so it is said before the tap (the owner, 25 Dec 2026: "I wasn't involved in signing anything or anyone")
  $('hf-line').textContent = T_('Pick For Me picks and Instant plays every game.') + (free ? ' ' + T_('A sponsor’s place left free goes to its Steady offer.') : '');
  hkSkipCards([{ id:'next', to:'game', name:nat ? T_('Next Test') : T_('Next Game##the next league game'), say:!f || (nat && hc.stage === 'squad') ? T_('Pick For Me picks the squad and the first Test is played.') : hkSkipNext(f), chips:[] },
    { id:'auto', to:'auto', name:T_('Game by Game##skip ahead'), say:T_('Plays on, one result at a time, until it needs you.'), chips:[T_('Dilemmas##what Automatic stops for'), ...(clubHasMoney(job) && (mkOpens(job) || clubMidCalls(job)) ? [T_('Transfers')] : []), ...(both ? [T_('Squad Day')] : []), T_('Season’s End##what Automatic stops for')] }], storeClubFree());
}
/* Automatic's summaries added up, a dilemma answered between them. */
const clubSkipAdd = (a, b) => (!a ? b : { ...b, from:a.from, tests:a.tests + b.tests, w:a.w + b.w, d:a.d + b.d, l:a.l + b.l, ms:a.ms + b.ms, nat:Object.fromEntries(Object.keys(b.nat).map(k => [k, a.nat[k] + b.nat[k]])),
  ...Object.fromEntries(['seasons', 'trophies', 'debuts', 'retired', 'left', 'signed', 'promoted', 'released'].map(k => [k, a[k].concat(b[k])])), risers:b.risers.length ? b.risers : a.risers });
function clubSkipGo(to = hkSkip ? hkSkip.to : 'auto') {
  if (!clubOpen()) { cbRun = null; storeOpen({ mode:'unlock', feature:'coach', then:() => clubSkipGo(to), msg:STORE_MSG.club, backTo:'Club' }); return false; }
  hcClubMode = true;                                   // the club's, from the nation's Squad Day or its window's end too
  const stops = Object.fromEntries([...Object.keys(CLUB_STOPS), ...CLUB_NAT_STOPS].map(id => [id, true]));   // every stop on, whatever an older save had switched off
  if (to === 'auto') return hcRunGo(clubSkipRun(to, stops));   // a result at a time (src/ui-coach-run.js)
  const out = clubSkip(to, stops);
  if (!out) { clubHubOpen(); return false; }
  cbRun = null; hkSkipped = out; hkSkipAt = performance.now();
  hcSkippedShow();
  if (out.trophies.length) menuSound('applause', 1); else menuSound('message');
  return true;
}
/* Your last game played this season: who against, and the score, yours first (as the result's screen has it). */
function clubLastGame(job) {
  const i = clubYour(job), fx = i < 0 ? [] : clubFixtures(job, i);
  for (let r = clubLastRound(job) - 1; r >= 0; r--) {
    const f = fx[r].findIndex(x => x.includes(job.id)), g = f < 0 ? null : clubResult(job, i, r, f); if (!g) continue;
    const home = fx[r][f][0] === job.id; return { opp:fx[r][f][home ? 1 : 0], us:home ? g.hs : g.as, them:home ? g.as : g.hs };
  }
  return null;
}
function renderClubSkipped(names = HK_SKIP_NAMES, beside = false) {   // beside: who left the club in the second list, where the first has no room for them (hcSkippedFit)
  const job = clubJob, o = hkSkipped, me = clubSide(job), at = o.at.year - (o.at.stage === 'close'), from = Math.min(o.from.year, at);   // a close season is still the season it ends, though the job's year has moved on: a summer's Tests said Season 4 before season 3's close
  $('hg-eyebrow').textContent = sideName(me) + ' · ' + (from === at ? T_('Season {0}', at) : T_('Season {0} to Season {1}', from, at));
  const why = o.stops.map(x => pressSay(x.line));
  $('hg-line').textContent = why.join(' · '); $('hg-line').hidden = !why.length;
  const win = hkSkipWindow(); $('hg-go').textContent = win ? T_('Transfers') : T_('Continue'); $('hg-on').hidden = !win; $('hg-body').hidden = win && !o.tests && !(o.nat && o.nat.tests);   // the halfway window: in, or on without it; nothing under it where nothing has been played since Automatic was pressed
  const rows = o.seasons.slice(-HK_SKIP_ROWS).map(s => `<tr><td>${esc(T_('Season {0}', s.year))}</td><td class="cb-lg">${esc(s.league)}</td><td${s.met ? '' : ' class="miss"'}>${ordinal(s.place)}${s.up ? ' ▲' : s.down ? ' ▼' : ''}</td><td>${s.w}-${s.d}-${s.l}</td></tr>`).join('');
  const g1 = o.tests === 1 && !o.seasons.length ? clubLastGame(job) : null;   // Next Game: who it was against and the score, never "1 Game 1-0-0" alone (25 Dec 2026)
  const games = g1 ? `<tr><td data-fit>${esc(T_('v {0}', sideName(clubTeam(job, g1.opp))))}</td><td></td><td>${g1.us > g1.them ? T_('Won') : g1.us < g1.them ? T_('Lost') : T_('Drawn')}</td><td>${g1.us} \u2013 ${g1.them}</td></tr>` : o.tests && !o.seasons.length ? `<tr><td data-fit>${esc(TN_(o.tests, '{0} Game', '{0} Games'))}</td><td></td><td></td><td>${o.w}-${o.d}-${o.l}</td></tr>` : '';
  const N = o.nat || { tests:0 }, nat = N.tests && headCoach && hcNation(headCoach) ? `<tr><td>${esc(TN_(N.tests, '{0} Test', '{0} Tests'))}</td><td class="cb-lg">${esc(sideName(catSide(hcNation(headCoach), hcCat(headCoach))))}</td><td></td><td>${N.w}-${N.d}-${N.l}</td></tr>` : '';   // both jobs: the nation's Tests (Club 3)
  const line = (lbl, list, none) => hkSkipLine(lbl, list, none, names), closed = o.from.year !== o.at.year || o.at.stage === 'close', yearly = (lbl, list, none) => (closed || list.length ? line(lbl, list, none) : '');   // as a nation's (renderHcSkipped)
  const cup = (name, list) => (list.length ? [TN_(list.length, '{1} (Season {2})', '{1} (Seasons {2})', name, hkYears(list.map(t => t.year)))] : []);
  // the club's, then the nation's with both jobs in a row of its own by name: in French and Italian a league and the Championship are the same word
  const cups = cup(T_('League'), o.trophies.filter(t => !t.nat)), natCups = HC_KINDS.flatMap((k, i) => cup(T_(['Championship', 'Triple Crown', 'World Cup'][i]), o.trophies.filter(t => t.nat && t.kind === k)));
  const won = (cups.length || !natCups.length ? hkSkipCups(cups) : '') + (natCups.length ? hkSkipCups(natCups, T_('Trophies') + ' · ' + esc(hcNation(headCoach) ? sideName(catSide(hcNation(headCoach), hcCat(headCoach))) : '')) : '');
  const signed = (o.signed || []).length ? line(T_('Signed##free agents signed to keep the squad at 14'), o.signed, '') : '';   // Club 5: to keep 14 (clubMarketKeep)
  const left = (o.left || []).length ? line(T_('Left the Club##contracts not renewed'), o.left, '') : '';   // contracts not renewed as each season started (Club 4)
  $('hg-body').innerHTML = `<div class="hy-list"><p class="lbl">${T_('Results')}</p>${rows || games || nat ? `<table class="hg-res"><tbody>${(rows || games) + nat}</tbody></table>` : `<p class="hy-none">${T_('No games played.')}</p>`}${beside ? '' : left + signed}</div>
    <div class="hy-list">${won}${line(T_('Debuts##first game for the club'), o.debuts, T_('None this time.'))}${yearly(T_('Retired'), o.retired.map(r => r.s), T_('Nobody retired.'))}${beside ? left + signed : ''}${(o.promoted || []).length ? line(T_('Promoted##players moved up from the Under-20s'), o.promoted, '') : ''}${(o.released || []).length ? line(T_('Released##players let go to make room for the Under-20s'), o.released, '') : ''}${yearly(T_('Biggest Risers'), o.risers.map(r => r.s + '\u00a0+' + (r.to - r.from)), T_('None this time.'))}</div>`;
  careerFit($('s-coach-skipped'));
}

/* ---------- the money (Club 4) ---------- */
/* The club's money: what it has and how this season has gone, line by line (tickets, ad boards and prize money in; wages, players released
   early, the staff and the ground's upkeep out), last season's lines, and the ad boards round the ground. Contracts have their own screen
   (src/ui-club-deals.js; the owner, 25 Dec 2026). Opened by Money on the hub's card and on the close season; Back is whichever of them it is. */
let cmAt = -Infinity;
function clubMoneyShow() {
  if (!clubJob || !clubHasMoney(clubJob)) { clubHubOpen(); return; }
  $('cm-body').innerHTML = '';                         // opened afresh: from its top
  clubDealsReady(clubJob);
  cmAt = performance.now(); renderClubMoney(); careerShow('s-club-money'); cmFit();   // fitted once it shows: hidden, it has no height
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
  return ' · ' + (clubBids(job).length ? T_('Shuts the Window and Ends the Bids') : T_('Shuts the Transfer Window'));
}
/* What a sale or a release would end (clubPairLost, src/club-pairs.js): ['Ends a Trusted Pair', 'Half-backs, with Norbury']. */
function clubPairLostSay(L) {
  const names = L.with.map(hcName);
  return L.k === 'h' ? [L.step > 1 ? T_('Ends a Trusted Pair') : T_('Ends a Settled Pair'), T_('Half-backs, with {0}', names[0])]
    : [L.step > 1 ? T_('Ends a Trusted Front Row') : T_('Ends a Settled Front Row'), T_('With {0} and {1}', names[0], names[1])];
}
const clubPairLostLine = (job, m) => { const L = clubPairLost(job, m); return L ? T_('{0}: {1}##a label and what it holds', ...clubPairLostSay(L)) : ''; };
function renderClubMoney() {
  const job = clubJob, me = clubSide(job), band = clubMoneyBand(job), close = job.stage === 'close';
  $('cm-eyebrow').textContent = sideName(me) + ' · ' + clubWhen(job);
  const price = wkPriced(job); $('cm-tix').hidden = !price; $('cm-tix').innerHTML = price ? `${T_('Ticket Prices')}<span class="hsub">${T_(WK_PRICES[clubTix(job)])}</span>` : '';   // what a ticket costs, set from here (src/ui-club-works.js; the owner, 26 Dec 2026: "Put it behind the money button and facilities")
  $('cm-line').textContent = band === 'simple' ? T_('On Juniors the money never runs out.') : T_('The board wants the club out of the red at every season’s end.');
  const deals = CLUB_SLOTS.map(s => [s, clubSponsorOf(job, s)]).filter(x => x[1]).map(([, d]) => `<li class="cm-board"><span data-fit>${esc(d.n)}</span></li>`).join(''), end = band === 'full' && (job.stage === 'tests' || (close && clubMoneyBase() === 'full')) ? clubEndGuess(job) : null;   // who you have signed, and the money the season is likely to end with (the owner, 25 Dec 2026: he could not tell how to turn a profit)
  const bill = clubBill(job, close), cap = band === 'full' ? clubWageCap(job) : null;
  const top = `<ul class="ci-rows"><li class="cm-funds${job.funds < 0 ? ' red' : ''}"><span data-fit>${T_('Money')}</span><b data-fit>${clubCoin(job.funds, clubMoney(job.funds))}</b></li>${end == null ? '' : `<li class="cm-end${end < 0 ? ' red' : ''}"><span data-fit>${close ? T_('Likely after Next Season') : T_('Likely at Season’s End')}</span><b data-fit>${clubCoin(Math.round(end/10)*10)}</b></li>`}`   // the one place the coin is named beside its picture
    + `<li><span data-fit>${cap != null ? T_('Wages / Limit') : T_('Wage Bill')}</span><b data-fit>${clubCoin(bill)}${cap != null ? ' / ' + esc(clubMoneyNum(cap)) : ''}</b></li></ul>${cap != null ? `<p class="ci-rule cm-caprule" data-fit="wrap">${esc(clubFirstFree(job) ? T_('Only your first free agent can go over the wage limit.') : T_('No signing or renewal can take wages over the limit.'))}</p>` : ''}`;
  const S = clubSeats(job), way = clubFolWay(job), f = Math.round((clubFol(job) - 1)*100), crowds = `<p class="lbl ci-h2">${T_('Crowds')}</p><ul class="ci-rows"><li><span data-fit>${T_('Next Home Crowd')}</span><b data-fit>${esc(clubMoneyNum(S.crowd) + ' / ' + clubMoneyNum(clubHolds(job)))}</b></li>`   // the tickets' own part of the books (the owner, 26 Dec 2026: crowds that follow how the club does); beside the ledgers, not in one: a season with every line has no room under it
    + `<li><span data-fit>${T_('Following##how many come, against the league’s usual crowd')}</span><b data-fit>${esc((f > 0 ? '+' : f < 0 ? '\u2212' : '') + Math.abs(f) + '%' + (way ? ' · ' + (way > 0 ? T_('Growing##a club’s crowds') : T_('Falling##a club’s crowds')) : ''))}</b></li></ul><p class="ci-rule cm-why" data-fit="wrap">${esc(T_('Above the board’s target more people come. Below it, fewer.'))}</p>`;
  const now = clubGames(job) || Object.values(job.ledger || {}).some(Boolean) ? `<ul class="ci-rows">${clubLedgerRows(job.ledger)}</ul>` : `<p class="hy-none">${T_('No games yet.')}</p>`;
  const L = job.last, last = L ? `<ul class="ci-rows">${clubLedgerRows(L)}</ul>` : `<p class="hy-none">${job.year > (job.from || 1) ? '–' : T_('Your first season.') + (band === 'full' && job.back && !close ? ' ' + clubCoinIn(q => T_('The board adds {0} over its home games.', q), job.back) : '')}</p>`;   // none kept: a season with no money (Kids), or a club from before Club 4
  $('cm-body').innerHTML = `<div class="hy-list"><p class="lbl">${T_('Money')}</p>${top}${crowds}<p class="lbl ci-h2">${T_('Sponsors')}</p>${deals ? `<ul class="ci-rows cm-boards">${deals}</ul>` : `<p class="hy-none">${T_('None signed yet.')}</p>`}</div>
    <div class="hy-list"><p class="lbl">${T_('This Season')}</p>${now}</div>
    <div class="hy-list"><p class="lbl">${T_('Previous Season')}</p>${last}</div>`;
  cmFit();
}
/* Every line of both seasons on the screen with no scroll: a season a club was really run in has eleven to fifteen of them, and the Total was under the
   screen at 844x390 (the owner's test, 25 Dec 2026). Closer first (cm-tight), then closer still (cm-tighter), only as far as it takes. */
function cmFit() {
  const s = $('s-club-money'), over = () => s.scrollHeight > s.clientHeight;
  s.classList.remove('cm-tight', 'cm-tighter', 'cm-least'); careerFit(s);
  for (const c of ['cm-tight', 'cm-tighter', 'cm-least']) { if (!over()) break; s.classList.add(c); careerFit(s); }
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { if (!$('s-club-money').hidden) cmFit(); });
clubTap('cm-back', () => cmAt, () => clubHubOpen());   // the hub, or at the close season its screen (clubHubOpen opens it)
clubTap('cm-tix', () => cmAt, () => clubWorksOpen('price'));
/* The close season's tiles (Head Coach's screen, renderHcClose, src/ui-coach.js): the money and what last season did to it, the contracts that have
   run out, or how many of those players leave as things stand, the Market with the bids waiting, and Staff & Ground. Start Season says how many
   leave too (clubGoHtml; the review of Club 4: only the contracts ending were counted, and seven players went without a word). Nothing with no money. */
function clubCloseHtml(job) {
  if (!clubHasMoney(job)) return '';
  clubDealsReady(job);
  return `<div class="hy-list cm-close">${clubDeskHtml(job)}</div>`;
}
/* What Start Season does to the squad, under its words: how many leave. '' with nobody leaving, or no money. */
function clubGoHtml(job) {
  const on = job.stage === 'close' && clubHasMoney(job), n = on ? clubLeaving(job).length : 0, bids = on ? clubBids(job).length : 0;   // and the bids not answered, which end with the summer (the owner, 23 Dec 2026)
  const first = job.stage === 'close' && clubLinked() && headCoach.base === job.year && headCoach.year === 1 && hcNation(headCoach) ? T_('You Coach {0} Too', sideName(catSide(hcNation(headCoach), hcCat(headCoach)))) : '';   // Take Both Jobs just now: the club's close season came up with nothing to say the nation's job was yours (played through, 25 Dec 2026)
  const say = [first, n ? TN_(n, '{0} Player Leaves', '{0} Players Leave') : '', bids ? TN_(bids, '{0} Bid Ends', '{0} Bids End') : ''].filter(Boolean);
  return say.length ? `<span class="hsub">${esc(say.join(' · '))}</span>` : '';
}
function clubCloseWire() {
  const D = $('hy-body') && $('hy-body').querySelector ? $('hy-body').querySelector('.cb-desk') : null; if (D) D.addEventListener('click', clubDeskTap(() => hkCloseAt));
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
  if (on === 's-coach-squad' && hqShut()) { if (e.preventDefault) e.preventDefault(); return; }   // the player's panel first (src/ui-squad.js)
  const back = [...$(on).querySelectorAll('[data-back]')].find(b => !b.hidden && !(b.closest && b.closest('[hidden]')));
  if (back) { if (e.preventDefault) e.preventDefault(); back.click(); }
});

/* the first controller press lands on the screen's main action */
Object.assign(DEFAULT_FOCUS, { 's-manage':() => $(clubJob || !headCoach ? 'mg-club' : 'mg-nation'), 's-club-new':() => (cnDraft && cnDraft.own ? $('cw-name') : $('cw-go')), 's-club':() => $('cb-go'),
  's-club-end':() => $('cv-go'), 's-club-info':() => $('ci-back'), 's-club-money':() => $('s-club-money').querySelector('.cm-pl.ending') || $('cm-back') });

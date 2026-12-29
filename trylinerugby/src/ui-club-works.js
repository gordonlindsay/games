/* =========================================================
   Staff and the ground's screen (Club 6; the rules: src/club-works.js). One screen, s-club-works, laid out as the market's (its .mk- styles):
   - Across the top the money alone (the owner, 27 Dec 2026: "make the UI cleaner"); the ? and Back beside it. What each of the staff costs is on its row, what the ground holds
     beside Capacity, the next home crowd on Tickets.
   - Capacity says how many a full ground turns away, and beside it what the ground holds now and a step on, and a season's tickets where the step brings more: none where nobody
     is waiting to come in, so no stand is built for empty seats without a word (the owner, 26 Dec 2026).
   - Staff & Ground, a page of Club (src/ui-manage-nav.js): one list (the owner, 29 Dec 2026: fewer rows of buttons). Your Ground first, then the ground's four parts and the
     four staff, a row each: its name, level and price, and under them only how it stands (being built, just changed, not enough money). A tap shows Now and Next beside it,
     the lines a level up changes, and for the ground a picture of each, side by side. Your Ground: the whole picture as it stands (src/club-ground-art.js; the owner,
     24 Dec 2026: players like to see their world evolve), scaffolding on what is being built, and under it the leagues won, the club's reputation and its following.
   - Tickets, a page of Finances (the full money game's only; the owner, 24 Dec 2026): Low, Normal and High for the next home game, each with the crowd, the tickets' money and
     what it does to morale. One tap picks, at any time up to kick-off. In the close season it is opened from Money. Its one place: until 29 Dec 2026 it had three.
   - Fundraising, the last page of Finances (src/ui-club-events.js): a match-day idea and the fundraising events, on the same list.
   - Staff: Level 2 (what it adds to a season's cost) and Level 1 beside it. One tap: nothing is spent until the next game, and it can be put
     back until then (in the close season, until the season starts); then it says how many games until it can change again. The ground: Build, two
     taps, the first saying the money after; in the season with how many games it takes, and then how many are left. Both warn, as Sign does, when the
     season would likely end in the red.
   Opened with work just finished on Your Ground, which says what. Nothing on Minis or Kids, and never for the national job. Back is the close season, or the hub.
   ========================================================= */
let wkAt = -Infinity, wkArmAt = -Infinity, wkView = 'works', wkPick = 'cap', wkArmed = false, wkNews = [];   // wkView: 'works', 'tix' or 'day'; wkPick: 'look', or a part's or a role's id; wkNews: what was finished since the ground was last looked at (job.ready)
const wkStaff = id => CLUB_STAFF.includes(id);
const WK_PRICES = [K_('Low##ticket price'), K_('Normal##ticket price'), K_('High##ticket price')];
const wkPriced = job => clubMoneyBand(job) === 'full' && clubPriced(job);   // there are ticket prices to set
const WK_NAMES = { sc:K_('Scout##a club’s staff'), md:K_('Physio'), me:K_('Media##a club’s staff'), co:K_('Commercial##a club’s staff'), cap:K_('Capacity'), pitch:K_('Pitch##the ground'), train:K_('Training Centre'), med:K_('Medical Room') };

function clubWorksOpen(view = 'works') {               // 'tix' or 'day', where there are any; else Staff & Ground
  const job = clubJob; if (!job || !clubHasMoney(job)) { clubHubOpen(); return false; }
  wkView = view === 'tix' && wkPriced(job) ? 'tix' : view === 'day' && clubMoneyBand(job) === 'full' && !clubEventsWhy(job) ? 'day' : 'works'; evOpen(); wkArmed = false; wkNews = [];
  if (wkView === 'works') { wkNews = job.ready || []; if (wkNews.length) { delete job.ready; save(); } wkPick = wkNews.length || clubWorksWhy(job) ? 'look' : 'cap'; }   // something new, or nothing that can change: the picture first
  wkAt = performance.now(); $('wk-list').innerHTML = '';
  renderClubWorks(); careerShow('s-club-works'); $('wk-list').scrollTop = 0; wkFit();
  return true;
}
const WK_REPORT = [K_('Basic##a scout’s report'), K_('+ Their Stars'), K_('+ Your Shape'), K_('+ Your Style'), K_('Everything##a scout’s report')];   // what each level of scout adds to it (HC_SCOUT, src/coach-scout.js)
/* What a level does, a line each: [what, at this level]. Figures where there are any, so they read the same in every language. */
function wkDoes(job, id, n) {
  const i = n - 1, pc = v => (v === 1 ? '–' : (v > 1 ? '+' : '\u2212') + Math.round(Math.abs(v - 1)*100) + '%'), odds = v => (v ? Math.round(v*100) + '%' : '–');
  if (id === 'sc') return [[T_('Match Report'), T_(WK_REPORT[i])], [T_('Academy a Year'), CLUBW.academy[i] < 3 ? '2–3' : '3'], [T_('Academy Talent##the chance of one a summer'), odds(CLUBW.gem.odds[i])], [T_('Potential Stars'), i === 0 ? T_('A Guess') : i === 4 ? T_('Exact') : T_('Exact from {0}##an age', CLUBW.sure[i])], [T_('Players Listed'), String(CLUBW.shown[i])]];
  if (id === 'md') return [[T_('Knocks'), pc(CLUBW.knock[i])], [T_('Back Fresh after a Knock'), odds(CLUBW.fresh[i])]];
  if (id === 'me') return [[T_('Crowd'), pc(CLUBW.crowd[i])], [T_('Harm from a Bad Talk'), pc(CLUBW.talk[i])]];
  if (id === 'co') return [[T_('New Sponsors and Events'), pc(CLUBW.ads[i])]];
  if (id === 'cap') { const S = clubSeats(job, i); return [[T_('Room For##people in the ground'), langNum(clubPeople(job, CLUBW.holds[i]))], [T_('Tickets a Season'), clubMoneyNum(S.take)], [T_('Ad Boards'), String(clubBoardsN(clubLevel(job)) + Math.max(0, i - job.ground.had))]]; }
  if (id === 'pitch') return [[T_('Crowd'), pc(CLUBW.pitch[i])], [T_('Knocks at Home'), pc(CLUBW.home[i])]];
  if (id === 'train') return [[T_('Players Grow To##an Overall'), String(clubGrowTo(job, n))], [T_('Growth'), pc(CLUBW.train[i])], [T_('Academy Talent##the chance of one a summer'), odds(CLUBW.gem.odds[i])], [T_('Fading from Age {0}', HC.old), pc(CLUBW.fade[i])]];   // and fewer knocks, as the ? says: a fifth line left no room for the pictures
  return [[T_('Fit for the Next Game'), odds(CLUBW.med[i])], [T_('Back Fresh after a Knock'), odds(CLUBW.rest[i])]];
}
/* What the picture is drawn from: the club as it stands, what is being built as it will be with scaffolding on it, or with one part a step on (next). */
function wkArt(job, next) {
  const g = job.ground, kit = clubSide(job), on = [...clubWorksDid(job).built, ...(job.sites || []).map(s => s[0])], k = next && g[next] != null ? { ...g, [next]:g[next] + 1 } : { ...g, ...Object.fromEntries((job.sites || []).map(([q]) => [q, g[q] + 1])) };
  return { cap:k.cap, pitch:k.pitch, train:k.train, med:k.med, boards:clubBoardsN(clubLevel(job)) + Math.max(0, k.cap - g.had), fill:clamp(clubCrowdNow({ ...job, ground:k })/CLUBW.holds[k.cap], 0.15, 0.97), kit:kit.kit, trim:kit.trim, works:next ? [] : on };
}
/* Your Ground, in the panel's place: the picture, and under it the leagues won once there is one, the reputation, and the following (Money's until 27 Dec 2026). With no ticket
   prices to set (Juniors) the next home crowd too, which Tickets has else. */
function wkLook(job) {
  const won = (job.trophies || []).filter(t => t.kind === 'league').map(t => t.year), cups = won.length ? `<div class="wk-cup">${clubCabinetArt(won)}<p class="wk-won" data-fit="wrap">${esc(TN_(won.length, '{0} League Won', '{0} Leagues Won'))}</p></div>` : '';
  const rep = clubRep(job, true), off = Math.round((1 - CLUBW.ask[rep - 1])*100);   // off: what the reputation takes from the wages players ask, signing or staying, a number alone (why is behind the ?)
  $('wk-look').innerHTML = `<div class="wk-pic" role="img" aria-label="${esc(T_('Your Ground') + ', ' + CLUB_GROUND.map(k => T_(WK_NAMES[k]) + ' ' + T_('Level {0}', k === 'cap' ? job.ground.cap + 1 : job.ground[k])).join(', '))}">${clubGroundArt(wkArt(job))}</div><div class="wk-case">${cups}<p class="wk-rep"><span class="lbl" data-fit="wrap">${T_('Reputation')}</span>${wkPips(rep, 5)}</p><p class="wk-rep"><span class="lbl" data-fit="wrap">${T_('Following##how many come, against the league’s usual crowd')}</span>${wkFollow(job)}</p>${wkPriced(job) ? '' : `<p class="wk-rep"><span class="lbl" data-fit="wrap">${T_('Crowd')}</span><b data-fit>${esc(langNum(clubSeats(job).crowd) + ' / ' + langNum(clubHolds(job)))}</b></p>`}${rep > 1 ? `<p class="wk-rep"><span class="lbl" data-fit="wrap">${T_('Players Ask##for, in wages')}</span><b data-fit>${esc('\u2212' + off + '%')}</b>${rep > clubListRep(job) ? ` <span class="wk-ask">${T_('Next Window##when players can be signed')}</span>` : ''}</p>` : ''}</div>`;
  if ($('wk-look').querySelector) g3Show($('wk-look').querySelector('.wk-pic'), wkArt(job));   // the same ground in 3D over it, where the phone can (src/ground-3d.js)
}
/* How many come, against the league's usual crowd, and which way it is going. */
function wkFollow(job) { const way = clubFolWay(job), f = Math.round((clubFol(job) - 1)*100); return `<b data-fit>${(f > 0 ? '+' : f < 0 ? '\u2212' : '') + Math.abs(f)}%</b>${way ? ` <span class="wk-ask">${way > 0 ? T_('Growing##a club’s crowds') : T_('Falling##a club’s crowds')}</span>` : ''}`; }
const wkPips = (n, max) => `<span class="wk-pips" role="img" aria-label="${T_('Level {0} of {1}', n, max)}">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(max - n)}</span>`;
/* When something changed, or being built, counts: a part of the ground, by its games left (n) or as the season ends (late). */
const wkReady = (n, late) => (late ? T_('From Next Season') : TN_(n, 'Ready in {0} Game', 'Ready in {0} Games'));
const wkBuilding = x => (x.late ? T_('{0}: {1}##a label and what it holds', T_('Building##under way'), T_('From Next Season')) : TN_(x.site, 'Building: {0} Game Left', 'Building: {0} Games Left'));
const wkFrom = job => (job.stage === 'close' ? T_('From Next Season') : T_('From the Next Game'));
const wkWhySay = why => (why === 'once' ? T_('One Level a Summer') : why === 'money' ? T_('Not Enough Money') : why === 'red' ? T_('Club in the Red') : '');

function renderClubWorks() {
  const job = clubJob, V = clubWorks(job); if ((wkView === 'day' && clubEventsWhy(job)) || (wkView === 'tix' && !wkPriced(job))) wkView = 'works';
  const works = wkView === 'works', tix = wkView === 'tix', look = works && wkPick === 'look', news = look && wkNews.length > 0, keep = wkPlace();
  $('wk-sums').innerHTML = `<li class="${V.money < 0 ? 'red' : ''}"><span class="lbl" data-fit>${T_('Money')}</span><b data-fit>${clubCoin(V.money)}</b></li>`;
  $('wk-shut').textContent = news ? T_('Work finished: {0}.', wkNews.map(k => T_(WK_NAMES[k])).join(', ')) : ''; $('wk-shut').hidden = !news;   // news alone: when a thing can change is on its button (wkSide), and how it all works is in the page's help (src/page-help.js)
  $('wk-title').textContent = works ? T_('Staff & Ground') : tix ? T_('Ticket Prices') : T_('Fundraising'); $('wk-help').setAttribute('data-help', works ? 'works' : tix ? 'tix' : 'day');
  $('wk-list').setAttribute('aria-label', $('wk-title').textContent);
  $('wk-look').hidden = !look; $('wk-side').hidden = look; $('wk-tix').hidden = !tix; $('wk-main').hidden = tix; if (!look) $('wk-look').innerHTML = '';
  mnDraw('s-club-works');
  if (tix) { wkTickets(job); wkTaps(); wkFit(); wkPut(keep); return; }
  if (!works) { evDraw(job); wkTaps(); wkFit(); wkPut(keep); return; }
  const row = x => {
    const staff = wkStaff(x.id), now = staff ? x.level !== x.was : x.built;
    const poor = !staff && !now && !x.site && x.why === 'money' ? wkWhySay('money') : '', note = now ? wkFrom(job) : x.site ? wkBuilding(x) : x.id === 'cap' && V.turned ? clubTurnedSay(V.turned) : poor ? '' : x.id === 'cap' && V.full ? T_('Full in a Good Season') : '';   // how it stands, and no line where there is nothing to say (the owner, 27 Dec 2026: "take out the subheaders")
    const cost = staff ? clubCoinIn(q => T_('{0} a Season', q), x.pay) : x.site ? '' : x.price ? clubCoin(x.price) : esc(T_('Complete##a building'));
    return `<li><button class="hy-player mk-row wk-row" data-id="${x.id}" aria-pressed="${wkPick === x.id}"><span class="mk-top"><b class="mk-nm" data-hfit>${T_(WK_NAMES[x.id])}</b>${wkPips(x.level, staff ? CLUB_TOP : x.max)}</span>${note || poor ? `<span class="mk-at ${note ? 'wk-note' : 'wk-poor'}" data-hfit="11">${note || poor}</span>` : ''}${cost ? `<span class="mk-cost"><span data-fit>${cost}</span></span>` : ''}</button></li>`;
  };
  const head = say => `<li class="wk-lbl"><p class="lbl">${say}</p></li>`;
  $('wk-list').innerHTML = `<li><button class="hy-player mk-row wk-row" data-id="look" aria-pressed="${look}"><span class="mk-top"><b class="mk-nm" data-hfit>${T_('Your Ground')}</b></span></button></li>${head(T_('Facilities'))}${V.ground.map(row).join('')}${head(T_('Staff##of a club'))}${V.staff.map(row).join('')}`;
  if (look) wkLook(job); else wkSide(V, [...V.ground, ...V.staff].find(x => x.id === wkPick));
  wkTaps(); wkFit(); wkPut(keep);
}
/* The three prices, a button each. */
const WK_MORALE = { 1:K_('Up##morale'), 0:K_('No Change'), '-1':K_('Down##morale') };
function wkTickets(job) {
  const V = clubTickets(job), line = (l, v, c = '') => `<span class="wk-tl"><span data-fit="wrap">${l}</span><b class="${c}" data-fit>${v}</b></span>`;
  $('wk-tix').innerHTML = `<p class="lbl wk-for" data-fit>${V.opp ? esc(T_('Next Home Game: {0}', sideName(V.opp))) : T_('Next Home Game')}</p>` + V.prices.map(p => `<button class="wk-price" data-tix="${p.tix}" aria-pressed="${p.on}"><b class="wk-pn" data-hfit>${T_(WK_PRICES[p.tix])}</b>${line(T_('Crowd'), esc(langNum(p.crowd)))}${line(T_('Tickets'), clubCoin(p.take))}${line(T_('Morale'), T_(WK_MORALE[p.mood]), p.mood > 0 ? 'up' : p.mood < 0 ? 'down' : '')}</button>`).join('');
}
function wkTaps() {
  const tap = (el, sel, f) => { for (const b of $(el).querySelectorAll ? $(el).querySelectorAll(sel) : []) b.addEventListener('click', e => { if (!careerTapEarly(e, wkAt)) f(b); }); };
  if (wkView === 'tix') tap('wk-tix', '.wk-price', b => wkTix(+b.dataset.tix)); else tap('wk-list', '.wk-row', b => (wkView === 'day' ? evPickTap : wkPickTap)(b.dataset.id));
}
/* The one picked: what a level up changes, now and next, and the buttons (or, in their place, why not). At the top level, all it does. */
function wkSide(V, x) {
  const job = clubJob, staff = wkStaff(x.id), max = staff ? CLUB_TOP : x.max, top = x.level >= max, now = wkDoes(job, x.id, x.level), next = top ? null : wkDoes(job, x.id, x.level + 1), on = !V.why;
  const head = `<div class="wk-line wk-head"><b data-fit="wrap">${T_(WK_NAMES[x.id])}</b><span data-hfit>${T_('Now##a level')}</span>${next ? `<span class="up" data-hfit>${T_('Next##a level')}</span>` : ''}</div>`, keep = T_('Upkeep a Season');
  if (x.id === 'cap') { now.push([keep, clubMoneyNum(V.upkeep)]); if (next) next.push([keep, clubMoneyNum(V.upkeep + (x.site ? 0 : Math.round(CLUBW.keep*x.price)))]); }   // what all of it costs to keep, and with this step built (one being built is paid for, so it is in it already)
  const val = (v, up) => `<b class="${up ? 'up' : ''}" data-fit="wrap">${esc(v)}</b>`;
  const does = now.map(([k, v], i) => ((x.id === 'cap' && !i) || (next && next[i][1] === v && k !== keep && !(x.id === 'cap' && i === 1)) ? '' : `<div class="wk-line"><span data-fit="wrap">${esc(k)}</span>${val(v)}${next ? val(next[i][1], next[i][1] !== v) : ''}</div>`)).join('');
  const why = staff ? (x.up === 'end' && x.down === 'settle' ? 'settle' : x.up) : x.why, risk = on && !why && clubWorksRed(job, x.id), season = job.stage !== 'close';
  const say = why === 'new' ? T_('From Your First Game') : !on ? T_('At the Season’s End') : why === 'settle' ? (x.late ? T_('Next Season') : TN_(x.wait, 'In {0} Game##when it can change again', 'In {0} Games##when it can change again')) : why === 'busy' ? wkReady(x.site, x.late) : wkWhySay(why);   // why not, or when, on the button itself (the owner, 26 Dec 2026: two lines about it beside the buttons were clutter)
  const under = staff ? `<span>+${clubCoinIn(q => T_('{0} a Season', q), x.more)}</span>` : wkArmed ? `<span>${clubCoinIn(q => T_('Money After: {0}', q), V.money - x.price)}</span>` : `<span>${clubCoin(x.price)}</span>${season && !risk ? ` <span>${esc(wkReady(CLUBW.build[x.id], x.late))}</span>` : ''}`;
  const go = on && !why ? `<button class="btn primary${wkArmed ? ' armed' : ''}" id="wk-go"><span class="mk-go" data-hfit>${staff ? T_('Up to Level {0}', x.level + 1) : wkArmed ? T_('Tap Again to Build') : T_('Build##a step of the ground')}</span><span class="hsub">${under}${risk ? `<b class="mk-risk">${esc(T_('Season Likely to End in the Red'))}</b>` : ''}</span></button>` : top && why !== 'settle' ? (staff && !x.down ? '' : phOff(T_('Level {0}', x.level), T_('The Top Level'))) : phOff(!staff ? (x.site ? T_('Building##under way') : T_('Build##a step of the ground')) : top ? T_('Down to {0}##a level', x.level - 1) : T_('Up to Level {0}', x.level + 1), esc(say));
  const down = on && staff && !x.down ? `<button class="btn" id="wk-down"><span class="mk-go" data-hfit>${T_('Down to {0}##a level', x.level - 1)}</span><span class="hsub"><span>\u2212${clubCoin(x.less)}</span></span></button>` : '';
  const room = l => (x.id !== 'cap' ? '' : next ? ' · ' + l[0][1] : `${l[0][0]} ${l[0][1]}`);   // how many it holds, on its own picture; at the top level, with one picture, what the number is
  const pic = (art, say, up) => `<figure class="wk-fig${up ? ' up' : ''}">${clubGroundArt(art, x.id, true)}${say ? `<figcaption>${say}</figcaption>` : ''}</figure>`;
  const pics = staff ? '' : `<div class="wk-two">${pic(wkArt(job), (next ? T_('Now##a level') : '') + room(now))}${next ? pic(wkArt(job, x.id), T_('Next##a level') + room(next), true) : ''}</div>`;   // now, and with this built: first, as large as the panel lets them be, and the figures under them (the owner, 27 Dec 2026: "The facilities screen should have the pictures larger")
  $('wk-side').innerHTML = `${staff ? head : pics}${does}<div class="mk-btns">${go}${down}</div>`;
  photosDraw($('wk-side'));
  const b = $('wk-side').querySelector ? $('wk-side').querySelector('#wk-go') : null, d = $('wk-side').querySelector ? $('wk-side').querySelector('#wk-down') : null;
  if (b) b.addEventListener('click', e => { if (!careerTapEarly(e, wkAt) && !(wkArmed && careerTapEarly(e, wkArmAt))) (staff ? wkUp : wkBuild)(); });
  if (d) d.addEventListener('click', e => { if (!careerTapEarly(e, wkAt)) wkDown(); });
}
function wkFit() { if ($('s-club-works').hidden) return; careerFit($('s-club-works')); hzFitAll($('s-club-works')); }
/* Where the keyboard and the ring are, put back once it is drawn again: on the other button where one has gone, else on the row picked. */
function wkPlace() {
  const s = $('s-club-works'); if (!s.querySelector) return null;
  const at = el => (!el || !el.closest || !s.contains(el) ? null : ['wk-go', 'wk-down', 'ev-go'].includes(el.id) ? '#' + el.id : el.dataset.page ? `[data-page="${el.dataset.page}"]` : el.dataset.tix ? `[data-tix="${el.dataset.tix}"]` : el.dataset.id ? `[data-id="${el.dataset.id}"]` : null);
  return { y:$('wk-list').scrollTop, key:at(document.activeElement), ring:at(typeof focusEl !== 'undefined' ? focusEl : null) };
}
function wkPut(p) {
  if (!p) return;
  const s = $('s-club-works'), find = q => q && (s.querySelector(q) || (q[0] === '#' && (s.querySelector('#wk-go') || s.querySelector('#wk-down'))) || s.querySelector('.wk-row[aria-pressed="true"]') || s.querySelector('[data-page][aria-pressed="true"]')), k = find(p.key), r = find(p.ring);
  $('wk-list').scrollTop = p.y;
  if (k && k !== document.activeElement) k.focus({ preventScroll:true }); if (r) setFocus(r);
}
/* A controller across it, as the market's: Right from a row to its button, Left from it to the row picked, Down from the pages' row to the list or the prices. */
function wkNav(el, dx, dy, cands) {
  if (!el || !el.classList) return null;
  if (dy > 0 && !dx && el.closest('.mn-row, .head')) return wkView === 'tix' ? cands.find(c => c.classList.contains('wk-price') && c.getAttribute('aria-pressed') === 'true') || null : cands.find(c => c.classList.contains('wk-row') && c.getAttribute('aria-pressed') === 'true') || cands.find(c => c.classList.contains('wk-row')) || null;
  if (dy || !dx || wkView === 'tix') return null;
  if (dx < 0 && el.classList.contains('wk-row')) return el;   // nothing further left: never up to the pages
  const S = $('wk-side'), go = S.querySelector('#wk-go, #ev-go'), down = S.querySelector('#wk-down');
  const to = dx > 0 && el.classList.contains('wk-row') ? go || down || el : dx < 0 && (el === go || (el === down && !go)) ? $('wk-list').querySelector('.wk-row[aria-pressed="true"]') : null;
  return to && cands.includes(to) ? to : null;
}

/* ---------- the taps ---------- */
/* For the tools: a view, or a part of the list by the name it went by. */
function wkShow(view) { const v = { staff:'sc', ground:'cap', look:'look' }[view]; if (v) { wkView = 'works'; wkPickTap(v); } else { wkView = view === 'tix' ? 'tix' : 'day'; evOpen(); renderClubWorks(); } }
function wkPickTap(id) { wkPick = id; wkArmed = false; if (id !== 'look') wkNews = []; renderClubWorks(); }
/* Said to a screen reader: the part, its level now and from when, or how long it takes to build; nothing more for one put back. */
function wkSaid() {
  const V = clubWorks(clubJob), x = V.staff.concat(V.ground).find(q => q.id === wkPick), now = CLUB_STAFF.includes(wkPick) ? x.level !== x.was : x.built;
  $('wk-live').textContent = T_(WK_NAMES[wkPick]) + ', ' + (x.site ? wkReady(x.site, x.late) : T_('Level {0}', x.level) + (now ? ': ' + wkFrom(clubJob) : '')); renderClubWorks();
}
function wkMove(d) { const ok = clubStaffMove(wkPick, d); if (!ok) { renderClubWorks(); return false; } menuSound('magnet'); wkAt = performance.now(); wkSaid(); return true; }   // held a moment: the button under the finger is another now
const wkUp = () => wkMove(1), wkDown = () => wkMove(-1);
function wkBuild() {
  if (clubBuildWhy(clubJob, wkPick)) { wkArmed = false; renderClubWorks(); return false; }
  if (!wkArmed) { wkArmed = true; wkArmAt = performance.now(); confirmArm(); renderClubWorks(); return false; }
  if (confirmSoon()) return false;
  wkArmed = false;
  if (!clubBuild(wkPick)) { renderClubWorks(); return false; }
  menuSound('magnet'); wkAt = performance.now(); wkSaid();
  return true;
}
/* A price picked: said to a screen reader too. */
function wkTix(tix) {
  if (clubTix(clubJob) === tix || !clubTixSet(tix)) return false;
  menuSound('magnet'); $('wk-live').textContent = T_('Tickets') + ', ' + T_(WK_PRICES[tix]) + ': ' + T_('Next Home Game'); renderClubWorks();
  return true;
}
/* A held Enter or Space presses once: it moved a role up and down for as long as it was down, and armed and built in one go (the review of Club 6). */
for (const id of ['s-club-works', 's-club-market']) $(id).addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.mk-btns, .wk-tix')) e.preventDefault(); });   // .wk-tix: held down, it asked about an event and held it, and picked and dropped an idea for as long
clubTap('wk-back', () => wkAt, () => (wkView === 'tix' && !mnOn('s-club-works') ? clubMoneyShow() : clubHubOpen()));   // Money, where the tickets are opened from in the close season; else the hub, or in the close season its screen
CLUB_SCREENS.push('s-club-works');                     // Escape is its Back (src/ui-club.js)
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => wkFit());
Object.assign(DEFAULT_FOCUS, { 's-club-works':() => $('s-club-works').querySelector(wkView === 'tix' ? '.wk-price[aria-pressed="true"], .wk-price' : '.wk-row[aria-pressed="true"]') || $('wk-back') });

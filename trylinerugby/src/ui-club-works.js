/* =========================================================
   Staff and the ground's screen (Club 6; the rules: src/club-works.js). One screen, s-club-works, laid out as the market's (its .mk- styles):
   - Across the top the money alone (the owner, 27 Dec 2026: "make the UI cleaner"); the ? and Back beside it. What each of the staff costs is on its row, what the ground holds
     beside Capacity, the next home crowd on Tickets.
   - Capacity says how many a full ground turns away, and beside it what the ground holds now and a step on, and a season's tickets where the step brings more: none where nobody
     is waiting to come in, so no stand is built for empty seats without a word (the owner, 26 Dec 2026).
   - Three views. Staff and Facilities: a row each of the four, its name, level and price, and under them only how it stands (being built, just changed, not enough money). A tap
     shows Now and Next, the lines a level up changes, and for the ground a picture of each, side by side. Your Ground: the whole picture as it stands (src/club-ground-art.js; the
     owner, 24 Dec 2026: players like to see their world evolve), scaffolding on what is being built, and beside it the trophy cabinet once there is a league won in it, a cup for
     each, the club's reputation and its following.
   - Tickets (the full money game's only; the owner, 24 Dec 2026): Low, Normal and High for the next home game, each with the crowd, the tickets'
     money and what it does to morale. One tap picks, at any time up to kick-off. It has three ways in: a view of its own here, beside Facilities; Ticket
     Prices on the Money screen, which Back then returns to; and Match Day, with the ideas. For a day Match Day was the only one, and it opens on the ideas
     (the owner, 26 Dec 2026: "The money management piece from the ground ticket sales has gone missing. Put it behind the money button and facilities").
   - Staff: Level 2 (what it adds to a season's cost) and Level 1 beside it. One tap: nothing is spent until the next game, and it can be put
     back until then (in the close season, until the season starts); then it says how many games until it can change again. The ground: Build, two
     taps, the first saying the money after; in the season with how many games it takes, and then how many are left. Both warn, as Sign does, when the
     season would likely end in the red.
   Opened by Staff & Ground on the hub's card and on the club's close season, at any time of the season (the owner, 25 Dec 2026), and by Tickets on the
   card (on its view); with work just finished on Your Ground, which says what. Nothing on Minis or Kids, and never for the national job. Back is the
   close season, or the hub.
   ========================================================= */
let wkAt = -Infinity, wkArmAt = -Infinity, wkView = 'staff', wkPick = 'sc', wkArmed = false, wkNews = [];   // wkNews: what was finished since the ground was last looked at (job.ready)
const WK_VIEWS = { staff:K_('Staff'), ground:K_('Facilities'), tix:K_('Tickets'), look:K_('Your Ground'), ideas:K_('Ideas##for a home game'), funds:K_('Fundraising') };
const WK_DAY = ['tix', 'ideas', 'funds'], WK_OWN = ['staff', 'ground', 'tix', 'look'], wkCards = () => WK_DAY.includes(wkView);   // Match Day's views, on the same screen (the owner, 25 Dec 2026: match-day ideas and fundraising, src/ui-club-events.js), and Staff & Ground's: Tickets is in both. wkCards: the view is one of cards (.wk-tix)
let wkDay = false, wkReturn = '';                      // opened as Match Day; where Back goes: 'money', else the hub
const WK_PRICES = [K_('Low##ticket price'), K_('Normal##ticket price'), K_('High##ticket price')];
const wkPriced = job => clubMoneyBand(job) === 'full' && clubPriced(job);   // there are ticket prices to set
const wkViews = () => Object.entries(WK_VIEWS).filter(([k]) => (wkDay ? WK_DAY : WK_OWN).includes(k) && (k === 'tix' ? (wkDay ? clubMoneyBand(clubJob) === 'full' : wkPriced(clubJob)) : WK_OWN.includes(k) || !clubEventsWhy(clubJob)));   // no idea or event once the season's games are over: a nation's Tests can come before its last screen
const WK_NAMES = { sc:K_('Scout##a club’s staff'), md:K_('Physio'), me:K_('Media##a club’s staff'), co:K_('Commercial##a club’s staff'), cap:K_('Capacity'), pitch:K_('Pitch##the ground'), train:K_('Training Centre'), med:K_('Medical Room') };

function clubWorksOpen(view = null) {                  // view: 'tix' Match Day (the hub's tile); 'price' straight to the tickets, from Money, and back there
  if (!clubJob || !clubHasMoney(clubJob)) { clubHubOpen(); return false; }
  const tix = view === 'tix' && clubMoneyBand(clubJob) === 'full', price = view === 'price' && wkPriced(clubJob); wkDay = tix; wkReturn = price ? 'money' : ''; wkNews = tix || price ? [] : clubJob.ready || []; evArm = null; evSaid = '';
  if (wkNews.length) { delete clubJob.ready; save(); }
  wkView = tix ? (clubIdeaOn(clubJob) || clubEventsWhy(clubJob) || !CLUB_IDEAS.some(id => !clubIdeaRest(clubJob, id)) || clubNextHome(clubJob) < 0 ? 'tix' : 'ideas') : price ? 'tix' : wkNews.length || clubWorksWhy(clubJob) ? 'look' : clubWanted(clubJob) ? 'ground' : 'staff'; wkPick = wkView === 'ground' ? 'cap' : 'sc'; wkArmed = false; wkAt = performance.now();   // something new, or nothing that can change: the picture first; people turned away: the ground's next step
  $('wk-list').innerHTML = '';
  renderClubWorks(); careerShow('s-club-works'); wkFit();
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
/* Your Ground: the picture, and beside it the cabinet with how many leagues you have won, once there is one; the reputation; and the following, which was Money's until the pages were
   made cleaner (the owner, 27 Dec 2026). With no ticket prices to set (Juniors) the next home crowd too, which Tickets has else. */
function wkLook(job) {
  const won = (job.trophies || []).filter(t => t.kind === 'league').map(t => t.year), cups = won.length ? `${clubCabinetArt(won)}<p class="wk-won" data-fit="wrap">${esc(TN_(won.length, '{0} League Won', '{0} Leagues Won'))}</p>` : '';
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
  if (!wkViews().some(([k]) => k === wkView)) { if (!wkViews().length) wkDay = false; wkView = wkDay ? 'tix' : 'staff'; }
  const job = clubJob, V = clubWorks(job), rows = V[wkView], on = !V.why;
  const sum = (lbl, v, cls = '') => `<li class="${cls}"><span class="lbl" data-fit>${lbl}</span><b data-fit>${v}</b></li>`;
  $('wk-sums').innerHTML = sum(T_('Money'), clubCoin(V.money), V.money < 0 ? 'red' : '');
  const news = wkView === 'look' && wkNews.length > 0;
  $('wk-shut').textContent = news ? T_('Work finished: {0}.', wkNews.map(k => T_(WK_NAMES[k])).join(', ')) : '';   // news alone: when a thing can change is on its button (wkSide), and how it all works behind the ? (src/page-help.js)
  const keep = wkPlace();
  $('wk-title').textContent = wkDay ? T_('Match Day') : T_('Staff & Ground'); $('wk-help').setAttribute('data-help', wkDay ? 'day' : 'works');
  $('wk-shut').hidden = !news || wkCards();      // the prices and match day's own change all season
  $('wk-bar').innerHTML = `<div class="seg mk-tabs" role="group" aria-label="${wkDay ? T_('Match Day') : T_('Staff & Ground')}">${wkViews().map(([k, l]) => `<button data-view="${k}" aria-pressed="${wkView === k}"><span data-hfit>${T_(l)}</span></button>`).join('')}</div>`;
  const look = wkView === 'look', tix = wkCards(); $('wk-look').hidden = !look; $('wk-tix').hidden = !tix; $('wk-main').hidden = look || tix; $('wk-main').classList.toggle('wk-crew', wkView === 'staff'); if (!look) $('wk-look').innerHTML = '';
  if (tix) { $('wk-tix').classList.remove('ev-ideas'); (wkView === 'tix' ? wkTickets : wkView === 'ideas' ? evIdeas : evFunds)(job); wkTaps(); wkFit(); wkPut(keep); return; }
  if (look) { wkLook(job); wkTaps(); wkFit(); wkPut(keep); return; }
  $('wk-list').innerHTML = rows.map(x => {
    const staff = wkView === 'staff', now = staff ? x.level !== x.was : x.built;
    const poor = !staff && !now && !x.site && x.why === 'money' ? wkWhySay('money') : '', note = now ? wkFrom(job) : x.site ? wkBuilding(x) : x.id === 'cap' && V.turned ? clubTurnedSay(V.turned) : poor ? '' : x.id === 'cap' && V.full ? T_('Full in a Good Season') : '';   // how it stands, and no line where there is nothing to say (the owner, 27 Dec 2026: "take out the subheaders")
    const cost = staff ? clubCoinIn(q => T_('{0} a Season', q), x.pay) : x.site ? '' : x.price ? clubCoin(x.price) : esc(T_('Complete##a building'));
    return `<li><button class="hy-player mk-row wk-row" data-id="${x.id}" aria-pressed="${wkPick === x.id}"><span class="mk-top"><b class="mk-nm" data-hfit>${T_(WK_NAMES[x.id])}</b>${wkPips(x.level, staff ? CLUB_TOP : x.max)}</span>${note || poor ? `<span class="mk-at ${note ? 'wk-note' : 'wk-poor'}" data-hfit="11">${note || poor}</span>` : ''}${cost ? `<span class="mk-cost"><span data-fit>${cost}</span></span>` : ''}</button></li>`;
  }).join('');
  wkTaps(); wkSide(V, rows.find(x => x.id === wkPick) || rows[0]); wkFit(); wkPut(keep);
}
/* The three prices, a button each. */
const WK_MORALE = { 1:K_('Up##morale'), 0:K_('No Change'), '-1':K_('Down##morale') };
function wkTickets(job) {
  const V = clubTickets(job), line = (l, v, c = '') => `<span class="wk-tl"><span data-fit="wrap">${l}</span><b class="${c}" data-fit>${v}</b></span>`;
  $('wk-tix').innerHTML = `<p class="lbl wk-for" data-fit>${V.opp ? esc(T_('Next Home Game: {0}', sideName(V.opp))) : T_('Next Home Game')}</p>` + V.prices.map(p => `<button class="wk-price" data-tix="${p.tix}" aria-pressed="${p.on}"><b class="wk-pn" data-hfit>${T_(WK_PRICES[p.tix])}</b>${line(T_('Crowd'), esc(langNum(p.crowd)))}${line(T_('Tickets'), clubCoin(p.take))}${line(T_('Morale'), T_(WK_MORALE[p.mood]), p.mood > 0 ? 'up' : p.mood < 0 ? 'down' : '')}</button>`).join('');
}
function wkTaps() {
  const tap = (el, sel, f) => { for (const b of $(el).querySelectorAll ? $(el).querySelectorAll(sel) : []) b.addEventListener('click', e => { if (!careerTapEarly(e, wkAt)) f(b); }); };
  tap('wk-bar', '[data-view]', b => wkTab(b.dataset.view)); if (wkView === 'tix') tap('wk-tix', '.wk-price', b => wkTix(+b.dataset.tix)); else if (wkView === 'ideas') tap('wk-tix', '.wk-price', b => evIdeaTap(b.dataset.idea)); else if (wkView === 'funds') tap('wk-tix', '.wk-price', b => { if (!(evArm === b.dataset.fund && performance.now() - evArmAt < 250)) evFundTap(b.dataset.fund); }); else if (wkView !== 'look') tap('wk-list', '.wk-row', b => wkPickTap(b.dataset.id));
}
/* The one picked: what a level up changes, now and next, and the buttons (or, in their place, why not). At the top level, all it does. */
function wkSide(V, x) {
  const job = clubJob, staff = wkView === 'staff', max = staff ? CLUB_TOP : x.max, top = x.level >= max, now = wkDoes(job, x.id, x.level), next = top ? null : wkDoes(job, x.id, x.level + 1), on = !V.why;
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
  const at = el => (!el || !el.closest || !s.contains(el) ? null : el.id === 'wk-go' || el.id === 'wk-down' ? '#' + el.id : el.dataset.view ? `[data-view="${el.dataset.view}"]` : el.dataset.tix ? `[data-tix="${el.dataset.tix}"]` : el.dataset.idea ? `[data-idea="${el.dataset.idea}"]` : el.dataset.fund ? `[data-fund="${el.dataset.fund}"]` : el.dataset.id ? `[data-id="${el.dataset.id}"]` : null);
  return { y:$('wk-list').scrollTop, key:at(document.activeElement), ring:at(typeof focusEl !== 'undefined' ? focusEl : null) };
}
function wkPut(p) {
  if (!p) return;
  const s = $('s-club-works'), find = q => q && (s.querySelector(q) || (q[0] === '#' && (s.querySelector('#wk-go') || s.querySelector('#wk-down'))) || s.querySelector('.wk-row[aria-pressed="true"]') || s.querySelector('[data-view][aria-pressed="true"]')), k = find(p.key), r = find(p.ring);
  $('wk-list').scrollTop = p.y;
  if (k && k !== document.activeElement) k.focus({ preventScroll:true }); if (r) setFocus(r);
}
/* A controller across it, as the market's: Right from a row to its buttons, Left from them to the row picked, Down from the views to the list. */
function wkNav(el, dx, dy, cands) {
  if (!el || !el.classList) return null;
  if (dx && !dy && el.dataset.view) return tabStep(el, dx, $('wk-bar'), cands);
  if (wkView === 'look') return null;
  if (wkCards()) return dy > 0 && !dx && el.closest('#wk-bar') ? cands.find(c => c.classList.contains('wk-price') && c.getAttribute('aria-pressed') === 'true') || cands.find(c => c.classList.contains('wk-price')) || null : null;
  if (dy > 0 && !dx && el.closest('#wk-bar')) return cands.find(c => c.classList.contains('wk-row')) || null;
  if (dy || !dx) return null;
  if (dx < 0 && el.classList.contains('wk-row')) return el;   // nothing further left: never up to the views
  const go = $('wk-side').querySelector('#wk-go'), down = $('wk-side').querySelector('#wk-down');
  const to = dx > 0 && el.classList.contains('wk-row') ? go || down : dx < 0 && (el === go || (el === down && !go)) ? $('wk-list').querySelector('.wk-row[aria-pressed="true"]') : null;
  return to && cands.includes(to) ? to : null;
}

/* ---------- the taps ---------- */
function wkTab(view) { if (view === wkView || !WK_VIEWS[view]) return; wkView = view; wkNews = []; evArm = null; evSaid = ''; wkPick = view === 'ground' ? 'cap' : 'sc'; wkArmed = false; renderClubWorks(); }
function wkPickTap(id) { wkPick = id; wkArmed = false; renderClubWorks(); }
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
clubTap('wk-back', () => wkAt, () => (wkReturn === 'money' ? clubMoneyShow() : clubHubOpen()));   // Money, where the tickets were opened from there; else the hub, or in the close season its screen
CLUB_SCREENS.push('s-club-works');                     // Escape is its Back (src/ui-club.js)
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => wkFit());
Object.assign(DEFAULT_FOCUS, { 's-club-works':() => (wkView === 'look' ? $('s-club-works').querySelector('[data-view][aria-pressed="true"]') : $('s-club-works').querySelector(wkCards() ? '.wk-price[aria-pressed="true"], .wk-price' : '.wk-row[aria-pressed="true"]')) || $('wk-back') });

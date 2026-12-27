/* =========================================================
   Squad, from the hub (the owner, 26 Dec 2026: "From squad I should be able to click on the player and see them, their mood / profile and contract
   status. I should be ok to release from there or renew contract"; shown wireframes). Both jobs. Squad Day's picking is src/ui-coach.js's.
   - A card a player, in the seven shirts' columns, the best first, all of them in view: the photo, the Overall with form's arrow, a young one's
     potential, the name, and a line only where there is something to see to (the owner, 27 Dec 2026: "make the UI cleaner"): what keeps them out or wears
     them (a knock, a call-up, their fitness), else a start they are owed, else a low mood, else a contract that is Ending, or somebody Retiring; for a nation
     those out of the 12 greyed and Not Picked. The years left, the games and the caps are on the panel, and said on the card to a screen reader.
   - A tap on one only shows them: their panel comes up over the side of the page away from the card, so the card stays in view and the others beside
     it are a tap away. On it the photo, the position, age, Overall and potential, the five skills where there is the height, at a club the
     character and the mood with why, and the contract. That part is the Contracts page's own (cdSide, src/ui-club-deals.js): a year or two
     more, who stays in the close season, and Release, which asks first and is undone by Undo. Full Profile is the player's page (hcManOpen), and
     Back from it is here again with the panel open.
   - Its ×, Escape, a controller's B and a tap beside it put it away.
   ========================================================= */
let hqMan = null, hqBox = false;                        // whose panel is up; up at all (somebody released has gone, and it says so)
const hqNew = () => tapUp($('s-coach-squad'));          // the page says new things under the finger: the second of a double tap there is held, one meant for somewhere else is not (tapMark, src/career-life.js)
const hqCards = () => { const L = $('hq-cols'); return L.querySelectorAll ? [...L.querySelectorAll('.hq-card')] : []; };
/* The card's one line: [words, how it looks]. */
function hqLine(hc, m) {
  const club = hcIsClub(hc), away = club && hc.stage === 'tests' && !(hc.squad || []).includes(m.id);
  if (away) return [T_('Called Up##a club player away with the national side this week'), 'amber'];
  if (m.knock) return [hkKnock(m), 'amber'];
  if (m.fit > 0) return [hkFitWord(m), 'amber'];
  if (club && !hkKids() && clubAskOwes(hc, m.id) && !hcSheet(hc).xi.includes(m.id)) return [T_('Owed##a start promised to a player'), 'amber'];   // by which round is on the panel (clubMoodWhy)
  if (club && clubMoodLow(hc, m)) return [T_(CLUB_MOODS[clubMoodOf(hc, m)]), 'moody'];
  if (!club) return hqIn(hc, m) ? [TN_(m.caps, '{0} Cap', '{0} Caps'), null] : [T_('Not Picked##for these Tests'), ''];
  if (!clubHasMoney(hc) || !Number.isInteger(m.c)) return [TN_(m.caps, '{0} Game', '{0} Games'), null];
  if (m.c > 0 && clubAskGoing(hc, m.id)) return [T_('Retiring##this summer'), 'end'];
  if (m.c === 0) return m.rn > 0 ? [T_('Staying##a contract'), ''] : [T_('Leaving##a contract'), 'end'];
  return m.c === 1 && hc.stage !== 'close' ? [T_('Ending##contracts'), 'end'] : [cdYears(m.c), null];
}
/* In the squad for these Tests: everyone at a club (a call-up is its own line), and with a nation the 12 picked on Squad Day, or everyone till they are (the
   last Tests' 12 are still on the job, and marked the rest Not Picked before anybody had picked: the reviewer of 1.16). */
const hqIn = (hc, m) => hcIsClub(hc) || hc.stage === 'squad' || !hc.squad || !hc.squad.length || hc.squad.includes(m.id);
function hqCard(hc, m, me) {
  const [line, how] = hqLine(hc, m), n = hcOverall(m), pot = hzPotOf(m), name = hcName(m), on = hqIn(hc, m), form = !m.form ? [] : [m.form > 0 ? T_('In Form') : T_('Out of Form')], stars = !pot ? [] : [T_('Potential {0} of 3', pot)], twelve = hcIsClub(hc) ? [] : [on ? T_('In the Squad##picked for these Tests') : T_('Not Picked##for these Tests')];
  return `<button class="hq-man hq-row hq-card${on ? ' in' : ' not'}${how && how !== 'end' ? ' ' + how : ''}" data-id="${m.id}" aria-expanded="${hqMan === m.id}" aria-label="${esc([name, hkShirtName(m.pos), T_('Overall {0}', n), ...form, ...stars, ...twelve, line].join(', '))}">${squadFace(m, me, m.pos, '', SQUAD_FACE_BIG)}<span class="hq-hi">${pot ? hkPotStars(m) : ''}<b class="hq-rt">${hkForm(m)}${n}</b></span><span class="hq-lo"><span class="nm" data-hfit="11">${esc(name)}</span>${how == null ? '' : `<span class="hq-ln ${how}" data-hfit="11">${esc(line)}</span>`}</span></button>`;
}
/* A column's name. In English the two props are Loosehead and Tighthead: there is no other of either. */
const hqShirt = n => (langCode === 'en' ? hkShirtName(n).replace(/ prop$/, '') : hkShirtName(n));
/* Over a column its shirt; at a club with money a button, to Search for players at it (clubMarketOpen, src/ui-club-market.js). */
function hqHead(hc, n) {
  const go = hcIsClub(hc) && clubScoutOn(hc) && hkSquadMode === 'view', in1 = `<b>${n}</b><span class="lbl" data-fit>${hqShirt(n)}</span>`;
  return go ? `<button class="hq-head hq-find" data-find="${n}" aria-label="${esc(T_('Search: {0}##for players at a shirt', hkShirtName(n)))}">${in1}</button>` : `<p class="hq-head">${in1}</p>`;
}
/* The page: everyone's card, and the panel as it was. */
function hqDraw(hc) {
  const me = hkMe(hc), by = [1, 2, 3, 4, 5, 6, 7].map(s => hc.pool.filter(m => m.pos === s).sort(cdBest)), n = hc.pool.length, ends = hcIsClub(hc) && clubHasMoney(hc) ? cdEnding(hc).length : 0;
  if (hcIsClub(hc) && clubHasMoney(hc)) for (const [id, l, v] of [['hq-deals', T_('Contracts'), ends], ['hq-market', T_('Transfers'), clubBids(hc).length]]) {
    $(id).innerHTML = `<span>${l}</span>${v ? `<b class="mk-n">${v}</b>` : ''}`;   // how many contracts are ending, and how many bids wait: the number here, the word to a screen reader
    $(id).setAttribute('aria-label', !v ? l : l + ', ' + (id === 'hq-deals' ? TN_(v, '{0} Ending', '{0} Ending##contracts') : TN_(v, '{0} Bid', '{0} Bids##for your players')));
  }
  hcTitle('hq-title', T_('Squad'), sideName(me), TN_(n, '{0} Player', '{0} Players'), ends ? TN_(ends, '{0} Ending', '{0} Ending##contracts') : '');   // how many end is on Contracts
  const L = $('hq-cols'); if (L.style.setProperty) L.style.setProperty('--rows', Math.max(1, ...by.map(l => l.length)));
  L.innerHTML = by.map((men, i) => `<div class="hq-col">${hqHead(hc, i + 1)}${men.map(m => hqCard(hc, m, me)).join('')}</div>`).join('');
  squadFaces(L);
  for (const b of hqCards()) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) hqTap(+b.dataset.id); });
  for (const b of L.querySelectorAll ? L.querySelectorAll('.hq-find') : []) b.addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) { clubSquadUp = true; clubMarketOpen(+b.dataset.find); } });
  hqPanel(hc); hqFit();
}
/* The panel. */
function hqPanel(hc) {
  const P = $('hq-side'), m = hqMan == null ? null : hcMan(hc, hqMan), x = `<button class="btn hz-x" id="hq-x" aria-label="${T_('Close')}">×</button>`;
  for (const b of hqCards()) { const on = !!m && +b.dataset.id === m.id; b.classList.toggle('sel', on); b.setAttribute('aria-expanded', String(on)); }
  $('hq-undo').hidden = !cdUndo; P.hidden = !hqBox;
  if (!hqBox) { P.innerHTML = ''; hqCover(); return; }
  const tap = (id, f) => { const b = $(id); if (b && b.addEventListener) b.addEventListener('click', () => f()); };
  P.classList.toggle('gone', !m);
  if (!m) {                                            // released: said, with Undo
    P.innerHTML = `<div class="hq-top hq-gone"><p class="mk-said">${esc(cdSaid)}</p>${x}</div><div class="mk-btns"><button class="btn" id="hq-undo2">${T_('Undo')}</button></div>`;
    tap('hq-x', hqShut); tap('hq-undo2', cdUndoGo); hqFit(); return;
  }
  const club = hcIsClub(hc), money = club && clubHasMoney(hc), mood = club && clubMoodOn(hc) ? clubMoodOf(hc, m) : null, line = (l, v) => `<p class="dl-line"><span>${l}</span><b>${v}</b></p>`;
  P.classList.toggle('at-left', m.pos > 4); P.classList.toggle('hq-asks', money && cdAsk); P.classList.toggle('plain', !money);
  P.setAttribute('aria-label', hcName(m));
  const full = `<button class="btn" id="hq-full"><span data-hfit="11">${T_('Full Profile##a player’s own page')}</span></button>`;
  P.innerHTML = `<div class="hq-top">${squadFace(m, hkMe(hc), m.pos, 'big', SQUAD_FACE_BIG)}<div class="hq-id"><h3 data-hfit="14">${esc(money && cdAsk ? T_('Release {0}?', hcName(m)) : hcName(m))}</h3><p class="hq-pos" data-hfit="11">${esc(hkShirtName(m.pos))}</p><p class="hq-ov"><b aria-label="${T_('Overall {0}', hcOverall(m))}">${hcOverall(m)}</b>${hkForm(m)}<span>${T_('Age {0}', m.age)}</span>${hzPotOf(m) ? hkPotStars(m) : ''}</p></div>${x}</div>
    ${hzStats(m, null, m.pos)}${mood ? `<div class="hq-feel"><p><span class="lbl">${T_('Character')}</span><b data-hfit="12">${T_(clubCharOf(hc, m).name)}</b></p><p class="${mood}"><span class="lbl">${T_('Mood')}</span><b data-hfit="12">${T_(CLUB_MOODS[mood])}</b></p></div><p class="hq-why" data-hfit="11">${esc(clubMoodWhy(hc, m))}</p>` : ''}
    <div class="hq-deal" id="hq-deal">${money ? '' : `<div class="hq-words">${line(club ? T_('Games') : T_('Caps'), m.caps) + line(club ? T_('Starts This Season') : T_('Starts This Year'), m.st | 0) + line(T_('Fitness'), m.knock ? hkKnock(m) : hkFitWord(m)) + (club ? '' : line(T_('Squad'), hqIn(hc, m) ? T_('In the Squad##picked for these Tests') : T_('Not Picked##for these Tests')))}</div><div class="mk-btns">${full}</div>`}</div>`;
  squadFaces(P);
  if (money) cdSide(hc, $('hq-deal'), full);
  tap('hq-x', hqShut); tap('hq-full', () => hcManOpen(m.id, { to:'view', open:m.id }));
  hqFit();
}
function hqFit() {                                      // what a card has room for goes by its size: four or five deep at a shirt, or a small phone
  const s = $('s-coach-squad'), c = hqCards()[0]; if (s.hidden || !c) return;
  const L = $('hq-cols').classList, h = c.clientHeight, w = c.clientWidth; L.toggle('short', h < 66); L.toggle('flat', h < 56); L.toggle('slim', w < 96); L.toggle('tiny', w < 80);
  const P = $('hq-side'), W = P.querySelector ? P.querySelector('.hq-words') : null; P.classList.remove('t1', 't2');
  careerFit(s); hzFitAll(s);
  for (const t of ['t1', 't2']) if (W && W.scrollHeight > W.clientHeight + 1) { P.classList.add(t); careerFit(P); hzFitAll(P); }   // more said than there is room for: closer and smaller, and past that it scrolls. The buttons never move
  hqCover();
}
/* What the panel lies over is switched off while it is there, a card or a button whose middle it has: a finger finds the panel, and so do the keyboard and
   a screen reader. */
function hqCover() {
  const P = $('hq-side'), r = hqBox && P.getBoundingClientRect ? P.getBoundingClientRect() : null;
  for (const b of [...hqCards(), ...($('s-coach-squad').querySelectorAll ? $('s-coach-squad').querySelectorAll('.hk-headbtns .btn, .mbar .btn, .hq-find') : [])]) {
    const q = r && r.width && b.getBoundingClientRect ? b.getBoundingClientRect() : null, x = q && q.left + q.width/2, y = q && q.top + q.height/2;
    b.inert = !!q && x > r.left && x < r.right && y > r.top && y < r.bottom;
  }
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { if (hkSquadMode === 'view') hqFit(); });
/* A tap on a card: the panel, theirs; on the one it is about, away. */
function hqTap(id) { return hqMan === id && hqBox ? hqShut() : hqShow(id); }
function hqShow(id) {
  const hc = hcJob(), m = hc && hcMan(hc, id); if (!m || hkSquadMode === 'pick') return false;
  const key = document.activeElement && document.activeElement.closest && document.activeElement.closest('.hq-card') && lastPress === 'key';
  hqMan = id; hqBox = true;
  if (hcIsClub(hc)) { cdHost = 'squad'; cdPick = id; cdAsk = false; cdSaid = ''; cdNo = ''; }
  cdAt = -Infinity; menuSound('press'); hqPanel(hc); hqNew();
  if (typeof focusEl !== 'undefined' && focusEl) setFocus($('hq-x')); if (key) $('hq-x').focus({ preventScroll:true });   // a controller's ring and the keyboard go in with it, on its ×
  return true;
}
/* Away: true when it was up. The ring and the keyboard back on the card. */
function hqShut() {
  if (!hqBox) return false;
  const id = hqMan, P = $('hq-side'), key = P.contains && P.contains(document.activeElement);
  hqMan = null; hqBox = false; cdAsk = false; cdSaid = ''; if (cdHost === 'squad') cdPick = null;
  hqPanel(hcJob()); hqNew();                           // Back is where the × was: a double tap on it left the page
  const card = hqCards().find(b => +b.dataset.id === id) || hqCards()[0];
  if (card) { if (typeof focusEl !== 'undefined' && focusEl) setFocus(card); if (key) card.focus({ preventScroll:true }); }
  return true;
}
/* Something about a contract changed (cdDraw, src/ui-club-deals.js): the cards and the panel again, the ring and the keyboard on the same button,
   or where it has gone on Keep, never on Release; with somebody gone on the ×, not on Undo: Enter pressed twice let them go and had them back. */
function hqAgain() {
  const P = $('hq-side'), at = el => (el && P.contains && P.contains(el) ? el.id || (el.dataset.add ? `[data-add="${el.dataset.add}"]` : el.dataset.years ? `[data-years="${el.dataset.years}"]` : 'hq-x') : null), key = at(document.activeElement), ring = at(typeof focusEl !== 'undefined' ? focusEl : null);
  hqDraw(hcJob()); hqNew();                            // a card is under the finger that said yes to Release, and Full Profile under Keep
  const to = q => (q && P.querySelector ? P.querySelector(q[0] === '[' ? q : '#' + q) || P.querySelector('#dl-keep') || $('hq-x') : null), k = to(key), r = to(ring);
  if (k) k.focus({ preventScroll:true }); if (r) setFocus(r);
}
/* A controller: with the panel up the ring stays on it, B puts it away. */
function hqNav(el, dx, dy, cands) {
  if (!hqBox) return null;
  const own = cands.filter(c => c.closest && c.closest('#hq-side'));
  if (!own.includes(el)) return own.find(c => c.id === 'hq-x') || own[0] || null;
  return navNearest(own, el, dx, dy) || (dy ? navOver(own, el, dy) : null) || el;
}
$('s-coach-squad').addEventListener('click', e => { if (hqBox && e.target && e.target.closest && !e.target.closest('#hq-side, button, .modal')) hqShut(); });   // a tap beside it
$('hq-undo').addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) cdUndoGo(); });
/* The two ways on from here, each on its own page and back here from it (src/ui-club-deals.js, src/ui-club-market.js), and the bar. */
for (const [id, f] of [['hq-deals', () => { clubSquadUp = true; clubDealsOpen(); }], ['hq-market', () => { clubSquadUp = true; clubMarketOpen(); }], ['hq-skip', () => { const club = hcClubMode; if (clubLinked()) hcClubMode = true; hcSkipOpen(); hkSkipSquad = { club }; }]])
  $(id).addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) f(); });
barTap('hq-home', () => hcHubBack()); barTap('hq-team', () => manageTeam());
$('s-coach-squad').addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('button')) e.preventDefault(); });   // a key held down is one press, as on Contracts

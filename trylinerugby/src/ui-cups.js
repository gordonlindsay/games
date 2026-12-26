/* =========================================================
   Silverware in Championship mode (README, Silverware): the World Cup and the Home Nations Tour, chosen on the home's Championship
   (ui-menus.js), and their team screens, the European Cup offered after a European league is won, the cup hub (the stage, your next fixture, Play, the
   bracket, the pools or the Tests), the last round's result card, the winner's card, the full-time line, and the cups in the
   Trophy Cabinet. The rules are src/cups.js's; the cup under way is `cup` (persistence.js). All of it sits behind
   Championship's Full Game gate, as the button that leads here does.
   ========================================================= */
const CUP_COMPS = ['league', 'world', 'tour'];            // a league (or the nation's championship), and the two cups started from the team screen
const CUP_SHORT = { euro:K_('European Cup'), world:K_('World Cup'), tour:K_('Tour##rugby tour') };   // the home screen's note, one line under its half
const CUP_PLURAL = { 'Semi-Final':K_('Semi-Finals'), 'Quarter-Final':K_('Quarter-Finals'), Final:K_('Final') };
const CUP_THROUGH = { 'Semi-Final':K_('Through to the Semi-Finals'), 'Quarter-Final':K_('Through to the Quarter-Finals'), Final:K_('Through to the Final') };
const CUP_REACH = { 'Semi-Final':K_('Win to reach the Semi-Finals'), 'Quarter-Final':K_('Win to reach the Quarter-Finals'), Final:K_('Win to reach the Final') };
let champComp = 'league';                                  // the competition the home sent the team screen: a league's, or a cup's
let cupEuroSkip = null;                                    // Not Now: the league season whose European Cup offer was put off, this visit
let cupResetArmed = false;

function cupCompSet(id) { champComp = CUP_COMPS.includes(id) ? id : 'league'; }
const cupEuroLeague = key => CUPS.euro.lists.includes(key);   // a league whose winner goes on to the European Cup (its trophy on the home's button)
/* Each kind's trophy shape on the page (TROPHY_SHAPE and trophyShapeCss, src/cups.js), once, as the game loads: before anything draws a
   trophy, so the career's row, the Trophy Cabinet, the home's note and a cup's own trophy all take their shape from the one map. */
function trophyShapesOn() {
  if (typeof document === 'undefined' || !document.head || document.getElementById('trophy-shapes')) return false;
  const el = document.createElement('style');
  el.id = 'trophy-shapes'; el.textContent = trophyShapeCss();
  document.head.appendChild(el);
  return true;
}
trophyShapesOn();
/* The team screen for the World Cup (the category's twelve and the sides beyond it, NAT_MORE: one of those takes the twelfth place, cupNew;
   pick your nation: My Team's country picked for you on the primary) or the
   Home Nations Tour (your side is the Home Nations; the three hosts, the one in turn first and on the primary). null for a league. */
function cupTeamsView() {
  if (champComp === 'world') {
    const cat = settings.cat, list = [...cupTwelve(cat), ...cupFree(natMore(cat))], mine = typeof myNatTeam === 'function' ? myNatTeam(cat) : null, pick = mine && list.find(t => t.id === mine.id);
    return { comp:'world', name:T_(CUPS.world.name), title:T_('Pick Your Nation'), list, pick:pick || null, primary:pick ? T_('Play as {0}', sideName(pick)) : '', start:t => cupBegin('world', { user:catTeam(t, cat) || t, cat }) };
  }
  if (champComp !== 'tour') return null;
  const cat = settings.cat, hosts = CUPS.tour.hosts, at = cupTurn % hosts.length;
  const list = [0, 1, 2].map(i => cupNation(hosts[(at + i) % hosts.length], cat)).filter(Boolean);
  return { comp:'tour', name:T_(CUPS.tour.name), title:T_('Pick the Host'), list, yours:cupTourSide(cat), pick:list[0], primary:T_('Tour {0}##button', sideName(list[0])),
    start:t => { if (!hosts.includes(t.id)) return; cupTurn = hosts.indexOf(t.id) + 1; cupBegin('tour', { user:cupTourSide(cat), cat, host:t.id }); } };
}
function cupBegin(id, opts) {
  const c = cupNew(id, opts);
  if (!c) return false;
  cup = c; cupResetArmed = false;
  save(); renderCup(); showScreen('s-cup'); $('s-cup').scrollTop = 0;
  return true;
}

/* A league won with a side from England, France, the United Rugby Championship or South Africa offers the European Cup straight after. */
function cupEuroOn(c, rows) { return !!c && c.round >= 5 && rows[0].i === c.user && cupEuroSkip !== c.id && !!cupListOf(c.teams[c.user]); }
function cupEuroHub(c, rows) {
  if (!cupEuroOn(c, rows)) return false;
  $('hub-next').innerHTML = `<div class="stack cup-offer"><button class="btn primary" id="hub-euro"><span class="cup-trophy" data-kind="euro" data-metal="${trophyMetal('euro')}" aria-hidden="true"></span>${T_('Play European Cup')}</button><button class="btn" id="hub-later">${T_('Not Now')}</button></div>`;
  $('hub-euro').addEventListener('click', cupEuroStart);
  $('hub-later').addEventListener('click', () => { cupEuroSkip = champ ? champ.id : null; renderHub(); });
  return true;
}
function cupEuroStart() {
  const c = champ;
  if (!c || !cupEuroOn(c, standings(c))) return false;
  const me = c.teams[c.user];
  archiveChampionship(c);                                  // the league season goes into the Trophy Cabinet first
  champ = null;
  return cupBegin('euro', { user:me, cat:catOf(me) });
}

/* Full time in a cup match in Championship mode: the result into the cup, in the fixture's order. */
function cupRecordMatch() {
  if (!cup || !M || M.cup !== cup.id || M.career || M.hc || M.demo || M.two || practice || M.cupResultDone) return false;
  const fx = cupFixture(cup);
  if (!fx) return false;
  const home = fx.home === cup.user;
  const r = home ? { score:[M.score[0], M.score[1]], tries:[M.tries[0], M.tries[1]] } : { score:[M.score[1], M.score[0]], tries:[M.tries[1], M.tries[0]] };
  M.cupResultDone = true;
  const done = cupRecord(cup, r);
  save();
  return done;
}
function cupPlay() {
  const fx = cupFixture(cup);
  if (!fx) return false;
  startMatch(cup.teams[cup.user], cup.teams[fx.opp], false, { cup:cup.id, cupKO:fx.ko });
  return true;
}
/* A finished cup goes into the Trophy Cabinet once, as { kind, id, cup } (persistence.js). Never a career's: career.cup is its own. */
function cupRetain(c) {
  if (practice || !c || !cupDone(c)) return false;
  const e = cleanCupEntry({ kind:c.id, cup:c });
  if (!e || champHistory.some(old => old.id === e.id)) return false;
  champHistory.push(e);
  champHistory = cabinetTrim(champHistory);
  return true;
}

/* Words. */
/* A stage or a finish as the engine names it in English (cupStage, cupLabel, cupFinish, and Test 2 without its of 3), as shown. */
function cupSay(label) {
  const test = /^Test (\d+)(?: of (\d+))?$/.exec(label), pool = /^Pool ([A-D])$/.exec(label);
  return test ? (test[2] ? T_('Test {0} of {1}', test[1], test[2]) : T_('Test {0}', test[1])) : pool ? T_('Pool {0}', pool[1]) : T_(label);
}
/* A result with how a level one was settled: Test Won on Tries, Out on the Toss. */
const cupHow = (m, text) => (m.by === 'tries' ? T_('{0} on Tries', text) : m.by === 'toss' ? T_('{0} on the Toss', text) : text);
function cupNote(c) { return cupName(c) + ' · ' + cupSay(cupLabel(c)); }
/* The home's note under Continue Championship: a small trophy in the cup's shape and metal, then Bath · European Cup · Semi-Final. Every cup's
   trophy is gold, so the cup's name stays on a phone held sideways too: the longest (London North Women · European Cup · Semi-Final)
   fits its one line at 568x320. */
function cupHomeNote(el, c) {
  const tour = c.id === 'tour' && c.user === 0;
  const name = tour ? '' : `<span class="rn-name">${esc(sideName(c.teams[c.user]) + ' · ')}</span>`;
  el.innerHTML = `<span class="cup-trophy" data-kind="${c.id}" data-metal="${trophyMetal(c.id)}" aria-hidden="true"></span>${name}<span class="rn-cup">${esc((tour ? T_('Tour of {0}', listName(c.teams[1])) : cupTitle(c)) + ' · ')}</span>${esc(cupSay(cupLabel(c)))}`;
  el.hidden = false;
}
/* The cup by name: European Cup · Bath, or on tour, Tour of South Africa (the Home Nations are always the side on tour). */
function cupName(c, long) {
  if (c.id === 'tour' && c.user === 0) return T_('Tour of {0}', listName(c.teams[1]));
  return (long ? cupTitle(c) : sideName(c.teams[c.user]) + ' · ' + (T_(CUP_SHORT[c.id]) || cupTitle(c))) + (long ? ' · ' + sideName(c.teams[c.user]) : '');
}
function cupLastRound(c) {                                 // the latest round with a result of the user's
  for (let k = c.results.length - 1; k >= 0; k--) if (c.results[k].some(m => m.h === c.user || m.a === c.user)) return k;
  return -1;
}
const cupMine = (c, k) => c.results[k].find(m => m.h === c.user || m.a === c.user);
const cupUs = (c, m) => (m.h === c.user ? [m.hs, m.as, m.ht] : [m.as, m.hs, m.at]);   // the user's points, theirs, his tries
function cupRoundName(c, k) {
  if (c.id === 'tour') return T_('Test {0}', k + 1);
  if (c.id === 'world' && k < 3) return cupSay(cupStage(c, k)) + ' · ' + T_('Match {0}', c.results.slice(0, k + 1).filter(rd => rd.some(m => m.h === c.user || m.a === c.user)).length);
  return T_(CUP_PLURAL[cupStage(c, k)]);
}
/* What round k meant for the user: Through to the Final (on Tries), Out, Winners, Series 2 – 1, or a pool's table points. */
function cupVerdict(c, k) {
  const m = cupMine(c, k);
  if (!m) return { text:'', good:false };
  const [us, them, tries] = cupUs(c, m);
  if (c.id === 'world' && k < 3 && c.results.length >= 3) {   // his last pool match, the pools done: through or out, and where he finished
    const p = c.pools.findIndex(x => x.includes(c.user)), place = cupPoolRows(c, p).findIndex(r => r.i === c.user);
    return { text:place === 0 ? T_('Pool {0} Winners', CUP_POOL[p]) : (place === 1 ? T_('Through##qualified') : T_('Out##eliminated')) + ' · ' + T_('{0} in Pool {1}', ordinal(place + 1), CUP_POOL[p]), good:place < 2 };
  }
  if (!cupKO(c, k)) { const mp = matchPoints(us, them, tries); return { text:TN_(mp.p, '+{0} Table Point', '+{0} Table Points') + (mp.why.length ? ' · ' + mp.why.join(', ') : ''), good:us >= them }; }
  const won = m.w === c.user;
  if (c.id === 'tour') {
    const s = cupSeries(c, k + 1), mine = s[c.user], theirs = s[1 - c.user];
    const end = k === c.results.length - 1 && cupDone(c) ? (cupWinner(c) === c.user ? T_('Series Won {0} – {1}', mine, theirs) : T_('Series Lost {0} – {1}', mine, theirs)) : T_('Series {0} – {1}', mine, theirs);
    return { text:cupHow(m, won ? T_('Test Won') : T_('Test Lost')) + ' · ' + end, good:won };
  }
  if (!won) return { text:cupHow(m, cupStage(c, k) === 'Final' ? T_('Final Lost') : T_('Out##eliminated')), good:false };   // a lost final is second, never Out: as Test Lost, since the full-time card sets it under the other side's name
  if (cupDone(c) && k === c.results.length - 1) return { text:cupHow(m, T_('{0} Winners', cupTitle(c))), good:true };
  return { text:cupHow(m, T_(CUP_THROUGH[cupStage(c, k + 1)])), good:true };
}
function cupBreakLine() {                                  // the full-time card, once the result is in (M.cupResultDone)
  const c = M && M.cup ? (M.hc ? headCoach && headCoach.cup : M.career ? career && career.cup : cup) : null;   // a Head Coach World Cup Test reads the job's cup
  if (!c || !M.cupResultDone || c.id !== M.cup) return '';
  const k = cupLastRound(c);
  return k < 0 ? '' : cupVerdict(c, k).text;
}
function cupLine(c) {                                      // under the title
  const fx = cupFixture(c), T = c.teams;
  if (!fx) {
    if (!cupDone(c)) return T_('Out of the {0}##eliminated', cupTitle(c));
    const w = cupWinner(c);
    if (c.id === 'tour') { const s = cupSeries(c); return T_('{0} win the series {1} – {2}', sideName(T[w]), Math.max(...s), Math.min(...s)); }
    return T_('{0} win the {1}', sideName(T[w]), cupTitle(c));
  }
  if (c.id === 'tour') {
    const s = cupSeries(c), mine = s[c.user], theirs = s[1 - c.user];
    return fx.round === 0 ? T_('Win two Tests to take the series') : T_('Series {0} – {1}', mine, theirs) + (mine === 1 && theirs === 1 ? ' · ' + T_('The decider') : '');
  }
  if (!fx.ko) {
    if (fx.round === 0) return T_('Top two in each pool go through');
    const p = c.pools.findIndex(x => x.includes(c.user)), place = cupPoolRows(c, p).findIndex(r => r.i === c.user);
    return T_('{0} in Pool {1}', ordinal(place + 1), CUP_POOL[p]) + ' · ' + T_('top two go through');
  }
  return fx.label === 'Final' ? T_('Win the {0}', cupTitle(c)) : T_(CUP_REACH[cupStage(c, fx.round + 1)]);
}

/* Pieces. */
const cupKit = t => (HEX.test(t.kit) ? t.kit : '#888888');
const cupChip = t => `<i class="cup-chip" style="--k:${cupKit(t)}"></i>`;
function cupResHtml(c, m) {
  const T = c.teams, mine = m.h === c.user || m.a === c.user;
  return `<div class="res${mine ? ' me' : ''}"><span class="h">${esc(listName(T[m.h]))}</span><span class="sc">${m.hs} – ${m.as}</span><span>${esc(listName(T[m.a]))}</span></div>`;
}
function cupLastHtml(c) {                                  // the result card for the round just played: your match and what it meant (the rest are in the draw)
  const k = cupLastRound(c);
  if (c.id === 'tour') return cupSeriesHtml(c, k);
  if (k < 0) return '';
  const v = cupVerdict(c, k);
  return `<div class="cup-last"><p class="eyebrow">${esc(cupRoundName(c, k))}</p>${cupResHtml(c, cupMine(c, k))}<p class="cup-verdict${v.good ? ' good' : ' bad'}">${esc(v.text)}</p></div>`;
}
function cupSeriesHtml(c, k) {                             // a tour's result card: the series score, and the last Test's outcome under it
  const T = c.teams, s = cupSeries(c), m = k < 0 ? null : cupMine(c, k);
  const won = m && m.w === c.user;
  const text = !m ? '' : cupDone(c) ? (cupWinner(c) === c.user ? T_('Series Won') : T_('Series Lost')) : cupHow(m, won ? T_('Test {0} Won', k + 1) : T_('Test {0} Lost', k + 1));
  const side = (t, r) => `<span class="cs-side${r ? ' r' : ''}${t === c.user ? ' me' : ''}" data-fit>${r ? '' : cupChip(T[t])}${esc(listName(T[t]))}${r ? cupChip(T[t]) : ''}</span>`;
  return `<div class="cup-last"><p class="eyebrow">${T_('Series')}</p><div class="cup-series">${side(0)}<b>${s[0]} – ${s[1]}</b>${side(1, true)}</div>${text ? `<p class="cup-verdict${(cupDone(c) ? cupWinner(c) === c.user : won) ? ' good' : ' bad'}">${esc(text)}</p>` : ''}</div>`;
}
/* The next-match panel's two cards. pre names the button's id, one per screen (the cup hub's is 'cup': cup-play, cup-new), so a
   screen left hidden with its old panel never answers $() for another's: give Career its own and bind $(pre + '-play'). label is
   the winner's card's button (here New Championship). */
function cupFixtureHtml(c, fx, pre) {
  const T = c.teams, h = T[fx.home], a = T[fx.away];
  return `<div class="stack">
      <div class="fixture">
        <span class="fx-team">${jersey(h)}<span data-fit>${esc(listName(h))}</span></span>
        <span class="fx-v">${T_('V##fixture')}</span>
        <span class="fx-team r"><span data-fit>${esc(listName(a))}</span>${jersey(a)}</span>
      </div>
      ${outmatched(T[c.user], T[fx.opp]) ? `<p class="eyebrow">${T_('Stronger Side')}</p>` : ''}
      <button class="btn primary" id="${pre}-play">${T_('Play Match')}</button>
    </div>`;
}
function cupWinHtml(c, pre, label) {                       // the winner's card, and its button
  const w = cupWinner(c), won = w === c.user;
  const head = w < 0 ? cupTitle(c) : c.id === 'tour' ? T_('Series Winners') : T_('{0} Winners', cupTitle(c));
  const who = w < 0 ? c.teams[c.user] : c.teams[w];
  return `<div class="stack">
      <div class="cup-win${won ? ' mine' : ''}" data-kind="${c.id}" data-metal="${trophyMetal(c.id)}">
        <span class="cup-trophy" data-kind="${c.id}" data-metal="${trophyMetal(c.id)}" aria-hidden="true"></span>
        <div class="cup-who"><p class="eyebrow">${w < 0 ? T_('Out##eliminated') : esc(head)}</p><b data-fit>${esc(listName(who))}</b></div>
        ${jersey(who)}
      </div>
      <button class="btn primary" id="${pre}-new">${esc(label)}</button>
    </div>`;
}
/* One tie in the bracket: two rows, the winner bright, yours marked; one not drawn yet is the same size. short: each side by its code, as
   the World Cup's and a tour's are (three columns: Australia and Home Nations are wider than a column at 667x375, and a name is never
   broken inside a word); the European Cup's two columns take a club's name. */
function cupTieHtml(c, k, i, short) {
  const pair = c.fixtures[k] && c.fixtures[k][i], m = c.results[k] && c.results[k][i];
  if (!pair) return `<div class="cb-tie tbc"><span class="cb-nm">${cupDone(c) ? T_('Not Needed') : T_('To Come')}</span></div>`;
  const row = (t, sc) => `<span class="cb-row${t === c.user ? ' me' : ''}${m && m.w === t ? ' win' : ''}">${cupChip(c.teams[t])}<span class="cb-nm">${esc(short ? c.teams[t].id : listName(c.teams[t]))}${m && m.w === t && m.by ? ` <small class="cb-by">${m.by === 'tries' ? T_('Tries') : T_('Toss')}</small>` : ''}</span><b>${m ? sc : ''}</b></span>`;   // level on points: how he went through, or 20 and 20 with one side bright says nothing
  return `<div class="cb-tie">${row(pair[0], m && m.hs)}${row(pair[1], m && m.as)}</div>`;
}
function cupBracketHtml(c) {                               // the knockouts (or a tour's Tests) as columns of ties, each round's name over its column
  const cols = c.id === 'euro' ? [[0, 2], [1, 1]] : c.id === 'county' ? [[0, 4], [1, 2], [2, 1]] : c.id === 'tour' ? [[0, 1], [1, 1], [2, 1]] : [[3, 4], [4, 2], [5, 1]];
  const name = k => (c.id === 'tour' ? T_('Test {0}', k + 1) : T_(CUP_PLURAL[cupStage(c, k)]));
  return `<div class="cup-bracket" style="--cols:${cols.length}">${cols.map(([k]) => `<p class="eyebrow">${name(k)}</p>`).join('')}${cols.map(([k, n]) => `<div class="cb-col">${Array.from({ length:n }, (_, i) => cupTieHtml(c, k, i, c.id !== 'euro')).join('')}</div>`).join('')}</div>`;
}
function cupPoolsHtml(c) {
  return `<div class="cup-pools">${c.pools.map((own, p) => `<div class="cp-pool${own.includes(c.user) ? ' me' : ''}"><p class="eyebrow">${T_('Pool {0}', CUP_POOL[p])}</p>
      <span class="cp-row cp-head"><span></span><span>${T_('P##played')}</span><b>${T_('Pts')}</b></span>
      ${cupPoolRows(c, p).map((r, n) => `<span class="cp-row${r.i === c.user ? ' me' : ''}${c.round >= 3 && n < 2 ? ' thru' : ''}"><span class="cp-t">${cupChip(c.teams[r.i])}<span class="cb-nm">${esc(c.teams[r.i].id)}</span></span><span>${r.P}</span><b>${r.Pts}</b></span>`).join('')}
    </div>`).join('')}</div>`;
}
/* A World Cup's knockouts show the bracket; the pools it came from are a plain Pools button away (Bracket brings it back), with no
   disclosure triangle. cupPoolsOn is this visit's choice, back to the bracket whenever the hub is drawn afresh. */
let cupPoolsOn = false;
function cupDrawHtml(c, pre = 'cup') {                    // pre: the screen's id prefix ('cup' here, 'cd' on a career's draw), so no two Pools buttons share an id
  if (c.id !== 'world') return cupBracketHtml(c);
  if (c.round < 3) return cupPoolsHtml(c);
  return (cupPoolsOn ? cupPoolsHtml(c) : cupBracketHtml(c)) + `<button class="btn cup-poolbtn" id="${pre}-pools" aria-pressed="${cupPoolsOn}">${cupPoolsOn ? T_('Bracket##knockout draw') : T_('Pools')}</button>`;
}
function cupDrawBind(c = cup, pre = 'cup', host = 'cup-draw') {   // the Pools | Bracket swap, for the hub's own cup or a career's (src/ui-career.js)
  const b = $(pre + '-pools'); if (!b) return;
  b.addEventListener('click', () => { cupPoolsOn = !cupPoolsOn; $(host).innerHTML = cupDrawHtml(c, pre); cupDrawBind(c, pre, host); const again = $(pre + '-pools'); if (again && again.focus) again.focus(); if (again && focusEl) setFocus(again); });
}

/* The cup hub. */
function renderCup() {
  const c = cup;
  if (!c) return;
  if (cupRetain(c)) save();
  const fx = cupFixture(c), me = c.teams[c.user], won = cupDone(c) && cupWinner(c) === c.user;
  $('cup-eyebrow').textContent = cupName(c, true);
  $('cup-title').textContent = cupSay(cupLabel(c));
  $('cup-title').classList.toggle('gold', won);
  $('cup-line').textContent = cupLine(c);
  $('cup-line').classList.toggle('payoff', won);
  $('cup-next').innerHTML = fx ? cupFixtureHtml(c, fx, 'cup') : cupWinHtml(c, 'cup', T_('New Competition'));
  if (fx) $('cup-play').addEventListener('click', cupPlay);
  else $('cup-new').addEventListener('click', () => { cupRetain(cup); cup = null; save(); homeShow('champ'); });   // the competitions are on the home
  $('cup-last').innerHTML = cupLastHtml(c);
  $('cup-last').hidden = !$('cup-last').innerHTML;
  cupPoolsOn = false; $('cup-draw').innerHTML = cupDrawHtml(c); cupDrawBind();
  $('cup-reset').textContent = T_('Start Fresh'); cupResetArmed = false;
  cupFit($('s-cup'));
}
/* A long name (South Africa, Home Nations) steps down in size until its longest word fits its box, never under the edge of a jersey. */
function cupFit(root) {
  for (const el of root.querySelectorAll('[data-fit]')) {
    el.style.fontSize = '';
    let px = parseFloat(getComputedStyle(el).fontSize) || 24;
    while (el.scrollWidth > el.clientWidth + 0.5 && px > 14) { px -= 1; el.style.fontSize = px + 'px'; }
  }
}
$('cup-back').addEventListener('click', goHome);
$('cup-reset').addEventListener('click', () => {
  if (!cupResetArmed) { cupResetArmed = true; confirmArm(); $('cup-reset').textContent = T_('Tap Again to Start Fresh'); return; }
  if (confirmSoon()) return;
  cupRetain(cup); cup = null; save(); goHome();
});

/* A finished cup in the Trophy Cabinet (renderCabinet, src/ui-menus.js). */
function cupEntryHtml(e, i, tag) {
  const c = e.cup, s = cupRecordOf(c), w = cupWinner(c);
  const award = w === c.user ? (c.id === 'tour' ? T_('Series Won') : cupTitle(c)) : c.id === 'tour' ? T_('Series Won by {0}', esc(sideName(c.teams[w]))) : T_('Won by {0}', esc(sideName(c.teams[w])));
  return `<article class="season-entry"><p class="eyebrow">${tag}${i === 0 ? T_('Most Recent') : T_('Earlier Cup')}</p><h3>${esc(sideName(c.teams[c.user]))} · ${esc(T_(cupFinish(c)))}</h3><p>${s.played ? seasonRecord(s) : T_('No matches played')}</p><p>${T_('Points {0} for / {1} against', s.pointsFor, s.pointsAgainst)} · ${T_('Tries {0} for / {1} against', s.triesFor, s.triesAgainst)}</p><p class="season-awards">${award}</p></article>`;
}

/* =========================================================
   Training, the page (the owner, 26 Dec 2026, shown a picture: "Incorporate training ie the training individual games for focused player or team
   improvement"; the rules: src/club-train.js). One screen, s-club-train, for a club and for a nation, opened by Training in the bar of Team and of Squad;
   Back is whichever it came from.
   - On the left the six to pick from, each with the skill it is for, those this coach may play (the youngest have no Tackling); the one picked has the yellow edge.
   - On the right who it is for, One Player or Whole Team; the player with their photo, and Change, which puts the squad where the six were, a list that
     scrolls inside itself; what one, two and three stars would bring, as it is for that player (less where little is left to gain); and Play, the
     yellow button, beside Coach Takes It. Rest Day has its own two facts and one button.
   - Play goes to the Skill Game's own ready card (src/practice.js), and the way out of it, played or not, is here again.
   - Once the session is spent: what it was, its stars and what they brought, with Continue.
   ========================================================= */
let tnAt = -Infinity, tnFrom = 'sheet', tnG = 'kick', tnW = 'one', tnId = null, tnMine = false, tnPick = false, tnFresh = false;   // the game, who for, the player and whether you named them; the squad's list up; the session just had, so its stars are said
const tnJob = () => hcJob();
const tnSkill = k => T_((careerSkills().find(s => s[0] === k) || [])[1] || '');
const tnUp = v => '+' + v.toLocaleString(langCode, { maximumFractionDigits:1 });   // +0.6, and +0,6 where a comma is the point
const tnPips = v => Math.round(v*59/4*10)/10;            // a lift in pips as the 40 to 99 the pages show
const tnWhen = f => (f.kind === 'club' || f.kind === 'champ' ? T_('Before Round {0}##the next game', f.round + 1) : f.kind === 'summer' ? T_('Before Test {0}##the next game', f.round + 1) : f.label);

/* The button in the bar of Team and Squad: there while there is a game to train for, and Done once it is spent. */
function tnButton(id, job, on = true) {
  const b = $(id), why = on ? trnWhy(job) : 'none', done = why === 'done'; b.hidden = !!why && !done; if (b.hidden) return;
  b.innerHTML = `<span data-hfit="11">${T_('Training##the button on the team page')}</span>${done ? `<span class="hsub" data-hfit="10">${T_('Done##this game’s training')}</span>` : ''}`;
}
function clubTrainOpen(from = tnFrom) {
  const job = tnJob(); if (!job || !trnKey(job)) { hcHome(); return false; }
  if (hcKids(job)) save();
  tnFrom = from; tnPick = false; tnMine = false;
  const last = job.trn && job.trn.last && trnOpenTo(job.trn.last[1]) ? job.trn.last[1] : trnOpenTo(tnG) ? tnG : 'kick';
  tnGame(last, true); tnAt = performance.now();
  renderClubTrain(); careerShow('s-club-train'); tnFit();
  return true;
}
/* A game picked: its player is the one you named, while they can still gain from it, else the best use of it; with nobody who can, it is for the whole team. */
function tnGame(id, quiet) {
  const job = tnJob(), g = trnGame(id); if (!g || !trnOpenTo(id)) return false;
  tnG = id;
  if (g.k) {
    const i = HC_KEYS.indexOf(g.k), can = m => !!m && trnMen(job).includes(m) && trnRoom(job, m, i) > 0, mine = tnMine ? hcMan(job, tnId) : null;
    if (!can(mine)) { const m = trnFor(job, id); tnId = m ? m.id : null; tnMine = false; }
    if (quiet || tnW === 'one') tnW = can(hcMan(job, tnId)) ? 'one' : 'team';
  }
  return true;
}
const tnStars = n => `<span class="tn-stars" role="img" aria-label="${TN_(n, '{0} Star', '{0} Stars')}">${drillStarsHtml(n)}</span>`;
function renderClubTrain() {
  const job = tnJob(), f = hcAhead(job), t = trnNow(job), me = hkMe(job); if (!f) return;
  const eb = $('tn-eyebrow'); eb.setAttribute('data-hfit', '11'); eb.textContent = sideName(me) + ' · ' + tnWhen(f);
  $('tn-games').hidden = tnPick; $('tn-list').hidden = !tnPick;
  const at = t ? t.g : tnG;
  $('tn-games').innerHTML = trnList().map(g => `<button class="btn tn-game" data-g="${g.id}" aria-pressed="${g.id === at}"${t ? ' disabled' : ''}><b data-hfit="14">${T_(g.name)}</b><span data-hfit="11">${g.k ? tnSkill(g.k) : T_('Fresher Legs')}</span></button>`).join('');
  if (tnPick) tnMenDraw(job, me); else $('tn-list').innerHTML = '';
  const S = $('tn-side'); S.classList.toggle('done', !!t); S.innerHTML = t ? tnDoneHtml(job, t, me) : tnSideHtml(job, me); squadFaces(S);
  tnTaps();
}
/* The squad, to pick one from: their number for the skill, those with nothing left to gain and those with a knock saying so. */
function tnMenDraw(job, me) {
  const g = trnGame(tnG), i = HC_KEYS.indexOf(g.k), row = trnRow(job), fit = trnMen(job), L = $('tn-list');
  const men = hcSquadMen(job).map(m => ({ m, room:trnRoom(job, m, i, row), can:fit.includes(m) })).sort((a, b) => (b.can && b.room > 0) - (a.can && a.room > 0) || a.m.pos - b.m.pos || hcOverall(b.m) - hcOverall(a.m) || a.m.id - b.m.id);
  L.setAttribute('aria-label', T_('Squad'));
  L.innerHTML = men.map(({ m, room, can }) => { const off = !can ? hkKnock(m) : room > 0 ? '' : T_('At Their Limit##no more to gain in a skill'); return `<li><button class="hy-player tn-pl${off ? ' off' : ''}" data-id="${m.id}" aria-pressed="${m.id === tnId}"${off ? ' disabled' : ''}>${squadFace(m, me, m.pos)}<span class="tn-who"><b data-hfit="13">${esc(hcName(m))}</b><span data-hfit="11">${esc(hkShirtName(m.pos))}${off ? ` · <em>${off}</em>` : ` · ${T_('Age {0}', m.age)}`}</span></span><b class="tn-n">${hcShown(m.sk[i])}</b></button></li>`; }).join('');
  squadFaces(L);
}
const tnTeam = me => `<div class="tn-row">${jersey(me)}<div class="tn-who"><b data-hfit="14">${esc(sideName(me))}</b><span data-hfit="11">${T_('Next Game Only##how long the training lasts')}</span></div></div>`;
const tnBoxes = vals => `<ul class="tn-boxes">${vals.map(([l, v]) => `<li><span data-hfit="11">${l}</span><b data-hfit="14">${v}</b></li>`).join('')}</ul>`;
const tnWho = (job, m, me, k, change) => `<div class="tn-row">${squadFace(m, me, m.pos, 'big', SQUAD_FACE_BIG)}<div class="tn-who"><b data-hfit="14">${esc(hcName(m))}</b><span data-hfit="11">${esc(hkShirtName(m.pos))}</span><p class="tn-bits"><span>${T_('Age {0}', m.age)}</span><span data-hfit="11">${tnSkill(k)} ${hcShown(m.sk[HC_KEYS.indexOf(k)])}</span></p></div>${change ? `<button class="btn" id="tn-change" aria-expanded="${tnPick}">${tnPick ? T_('Close') : T_('Change##pick another player')}</button>` : ''}</div>`;
function tnSideHtml(job, me) {
  const g = trnGame(tnG);
  if (!g.k) {
    const tired = hcSquadMen(job).filter(m => !m.knock && m.fit > 0).length;
    return `<h3 class="tn-h" data-hfit="16">${T_(g.name)}</h3>${tnTeam(me)}${tnBoxes([[tnSkill('stamina'), tnUp(tnPips(TRN.rest))], [T_('Tired Players'), tired || T_('None##players')]])}<div class="tn-btns"><button class="btn primary" id="tn-go"><span data-hfit="16">${T_('Rest##give the squad a day off')}</span></button></div>`;
  }
  const i = HC_KEYS.indexOf(g.k), one = tnW === 'one', m = one ? hcMan(job, tnId) : null, up = s => (one ? (m ? trnShown(trnWorth(job, m, i, s)) : 0) : tnPips(TRN.team[s])), can = trnCan(job, g.id, tnW, tnId);
  const seg = `<div class="seg tn-seg" role="group" aria-label="${T_('Who For##training')}">${[['one', T_('One Player')], ['team', T_('Whole Team')]].map(([w, l]) => `<button data-w="${w}" aria-pressed="${tnW === w}"><span data-hfit="11">${l}</span></button>`).join('')}</div>`;
  const who = one ? (m ? tnWho(job, m, me, g.k, true) : '') : tnTeam(me);
  const no = m && !hcFree(m) ? hkKnock(m) : T_('At Their Limit##no more to gain in a skill');
  return `${seg}${who}${tnBoxes([1, 2, 3].map(s => [TN_(s, '{0} Star', '{0} Stars'), tnUp(up(s))]))}<div class="tn-btns">${can ? `<button class="btn primary" id="tn-go"><span data-hfit="16">${T_('Play##start the game')}</span></button><button class="btn" id="tn-coach"><span data-hfit="wrap" data-hfloor="11">${T_('Coach Takes It##the training, without you')}</span></button>` : phOff(T_('Play##start the game'), no)}</div>`;
}
/* What the session was and what it brought. */
function tnDoneHtml(job, t, me) {
  const g = trnGame(t.g), m = t.w === 'one' ? hcMan(job, t.id) : null, up = t.w === 'one' ? trnShown(t.up) : tnPips(t.w === 'rest' ? TRN.rest : TRN.team[t.s]), k = g.k || 'stamina';
  const who = m ? tnWho(job, m, me, k) : t.w === 'one' ? '' : tnTeam(me);
  return `<div class="tn-top"><h3 class="tn-h" data-hfit="16">${T_(g.name)}</h3>${t.w === 'rest' ? '' : tnStars(t.s)}</div>${who}${tnBoxes([[tnSkill(k), up ? tnUp(up) : T_('No Gain##from a training session')]])}<div class="tn-btns"><button class="btn primary" id="tn-on">${T_('Continue')}</button></div>`;
}
function tnTaps() {
  const S = $('s-club-train'); if (!S.querySelectorAll) return;
  const tap = (sel, f) => { for (const b of S.querySelectorAll(sel)) b.addEventListener('click', e => { if (!careerTapEarly(e, tnAt)) f(b); }); };
  tap('.tn-game', b => { if (tnGame(b.dataset.g)) { menuSound('press'); tnAgain(`[data-g="${b.dataset.g}"]`); } });
  tap('[data-w]', b => { if (tnW !== b.dataset.w) { tnW = b.dataset.w; tnPick = false; menuSound('press'); tnAgain(`[data-w="${tnW}"]`); } });
  tap('#tn-change', () => { tnPick = !tnPick; menuSound('press'); tnAgain(tnPick ? '.tn-pl[aria-pressed="true"]:not(:disabled), .tn-pl:not(:disabled)' : '#tn-change'); });
  tap('.tn-pl', b => { tnId = +b.dataset.id; tnMine = true; tnPick = false; menuSound('magnet'); tnAgain('#tn-change'); });
  tap('#tn-go', tnGo); tap('#tn-coach', () => tnTake()); tap('#tn-on', () => clubTrainBack());
}
/* Drawn again with the ring and the keyboard where they are wanted (to). */
function tnAgain(to) {
  const S = $('s-club-train'), key = S.contains && S.contains(document.activeElement), ring = typeof focusEl !== 'undefined' && !!focusEl && !!S.contains && S.contains(focusEl);
  renderClubTrain(); tnFit(); tapUp(S);
  const b = to && S.querySelector ? S.querySelector(to) : null; if (!b) return;
  if (ring) setFocus(b); if (key) b.focus({ preventScroll:true });
}
function tnFit() { const S = $('s-club-train'); if (S.hidden) return; careerFit(S); hzFitAll(S); }
/* Play, or Rest Day's own button. */
function tnGo() {
  const job = tnJob(); if (tnG === 'rest') return tnTake();
  const club = hcClubMode, from = tnFrom, g = tnG, w = tnW, id = tnId, mine = tnMine;
  return trnPlay(job, g, w, id, spent => {               // back from the game, played or not: this page, for the job it was opened from
    if (mode === 'match' && !practice) { setTwo(false); startDemo(); }
    hcClubMode = club; if (tnJob() !== job || !clubTrainOpen(from)) return;
    if (!spent) { tnGame(g); tnW = w; tnId = id; tnMine = mine; tnAgain(); }
    else tnSay(job);
  });
}
function tnTake() {
  const job = tnJob(); if (!trnTake(job, tnG, tnW, tnId)) return false;
  tnPick = false; menuSound('teamsheet'); tnAt = performance.now(); tnAgain('#tn-on'); tnSay(job);
  return true;
}
/* The session's end, for a screen reader. */
function tnSay(job) { const s = $('tn-side'), t = trnNow(job), box = s.querySelector ? s.querySelector('.tn-boxes') : null; $('tn-live').textContent = t ? [T_(trnGame(t.g).name), ...(t.w === 'rest' ? [] : [TN_(t.s, '{0} Star', '{0} Stars')]), ...(box ? [box.textContent] : [])].join(', ') : ''; }
/* Back: the squad's list away first, then where it was opened from. */
function clubTrainBack() {
  if (tnPick) { tnPick = false; tnAgain('#tn-change'); return; }
  $('tn-live').textContent = ''; if (tnFrom === 'squad') hcSquadOpen('view'); else hcSheetOpen();
}
/* A controller: across from the six or the squad to the button that matters, and back to the one picked. */
function tnNav(el, dx, dy) {
  if (!el || !el.closest || dy || !dx) return null;
  const S = $('s-club-train'), left = el.closest('.tn-list') || (el.closest('.tn-games') && (el.getBoundingClientRect().right > $('tn-games').getBoundingClientRect().right - 8)), side = el.closest('.tn-side');
  if (dx > 0 && left) return tnPick ? $('tn-change') : S.querySelector('#tn-go') || S.querySelector('#tn-on') || S.querySelector('.tn-seg [aria-pressed="true"]');
  if (dx < 0 && side && el.getBoundingClientRect().left < side.getBoundingClientRect().left + 40) return S.querySelector(tnPick ? '.tn-pl[aria-pressed="true"]:not(:disabled), .tn-pl:not(:disabled)' : '.tn-game[aria-pressed="true"]:not(:disabled)');
  return null;
}
$('tn-back').addEventListener('click', e => { if (!careerTapEarly(e, tnAt)) clubTrainBack(); });
$('hz-train').addEventListener('click', e => { if (!careerTapEarly(e, hkSheetAt)) clubTrainOpen('sheet'); });
$('hq-train').addEventListener('click', e => { if (!careerTapEarly(e, hkSquadAt)) clubTrainOpen('squad'); });
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', tnFit);
CLUB_SCREENS.push('s-club-train');                     // Escape is its Back (src/ui-club.js)
$('s-club-train').addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('button')) e.preventDefault(); });   // a key held down is one press
Object.assign(DEFAULT_FOCUS, { 's-club-train':() => $('tn-go') || $('tn-on') || $('tn-back') });

/* =========================================================
   A club's dilemma on its own screen, s-club-ask (the rules: src/club-ask.js; the owner, 24 Dec 2026), laid out as Career's card (.cr-dilemma,
   src/career-life.js): the question with Back beside it, then two big buttons, each its picture (src/dilemma-art.js, club.<card>.<answer>), its name
   and what it does. The club's hub opens on it while one waits (clubHubOpen, src/ui-club.js), and comes back when it is answered.
   ========================================================= */
let cqAt = -Infinity;
const CQ_COL = { up:'var(--ok,#c4e65a)', down:'#ff8466', plain:'var(--chalk-dim)', money:'var(--flood)' };
/* What an answer does, as chips: [colour, html]. */
function cqChips(job, q, o) {
  const fx = clubAskFx(job, o), who = q.who == null ? '' : hcName(hcMan(job, q.who)), young = q.young == null ? '' : hcName(hcMan(job, q.young)), out = [];
  if (fx.cost) out.push(['money', clubCoinIn(v => T_('Costs {0}##a dilemma', v), clubAskMoney(job, fx.cost))]);
  if (fx.gain) out.push(['money', clubCoinIn(v => T_('Earns {0}##a dilemma', v), clubAskMoney(job, fx.gain))]);
  if (fx.mood) out.push(fx.mood > 0 ? ['up', T_('Morale Up')] : ['down', T_('Morale Down')]);
  if (fx.mood === 0) out.push(['plain', T_('Morale Holds')]);
  if (fx.stam) out.push(['up', T_('Stamina Up')]);
  if (fx.form) out.push(fx.form[1] > 0 ? ['up', esc(T_('{0} in Form', who))] : ['down', esc(T_('{0} Off Form', who))]);
  if (fx.fit) out.push(['down', esc(T_('{0} Tired', who))]);
  if (fx.off) out.push(['down', T_('Misses One Game')], ['up', T_('Back Fresh')]);
  if (fx.bog) out.push(['down', T_('Twice the Knocks')]);
  if (fx.grow) out.push(['up', esc(T_('{0} Grows Faster', young))]);
  if (!fx.cost && !fx.gain && fx.mood === -1 && o.name !== 'Play On') out.unshift(['plain', T_('Free##costs nothing')]);
  if (fx.cost === 'bog') out.push(['plain', T_('A Good Pitch')]);
  return out;
}
const cqSay = (job, q, text) => esc(T_(text, ...[q.who, q.young].filter(id => id != null).map(id => hcName(hcMan(job, id)))));
function renderClubAsk() {
  const job = clubJob, q = clubAskNow(job), d = q && clubAskOf(q.id); if (!d) return false;
  const me = clubSide(job), s = $('s-club-ask');
  s.style.cssText = `--kit:${HEX.test(me.kit) ? me.kit : '#888888'};--trim:${HEX.test(me.trim) ? me.trim : '#f2efe6'}`;
  $('cq-eyebrow').textContent = sideName(me) + ' · ' + T_('Before Round {0}', q.r + 1) + (cbRun && cbRun.tests ? ' · ' + TN_(cbRun.tests, '{0} Game', '{0} Games') + ' ' + [cbRun.w, cbRun.d, cbRun.l].join('-') : '');   // in Automatic, how it has gone since it was pressed
  $('cq-q').innerHTML = careerWbr(cqSay(job, q, d.q));
  $('cq-opts').innerHTML = d.opts.map((o, i) => `<button class="btn cr-opt" data-o="${i}">${dilemmaArt({ id:'club.' + d.id, opts:d.opts }, i)}<span class="nm" data-fit>${careerWbr(cqSay(job, q, o.name))}</span><span class="cr-chips">${cqChips(job, q, o).map(([c, t]) => `<span class="cr-chip" style="--k:${CQ_COL[c]}">${t}</span>`).join('')}</span></button>`).join('');
  for (const b of s.querySelectorAll('[data-o]')) b.addEventListener('click', e => { if (!careerTapEarly(e, cqAt)) cqPick(+b.dataset.o); });
  return true;
}
/* The question up in the hub's place. False when none waits. */
function clubAskOpen() {
  if (!renderClubAsk()) return false;
  save(); careerShow('s-club-ask'); careerFit($('s-club-ask')); cqAt = performance.now();
  return true;
}
function cqPick(i) {
  if (!clubAskPick(i)) return false;
  menuSound('magnet');
  if (cbRun) clubSkipGo('auto'); else clubHubOpen();   // Automatic carries on (src/ui-club.js)
  return true;
}
clubTap('cq-back', () => cqAt, () => { cbRun = null; manageOpen('club'); });
CLUB_SCREENS.push('s-club-ask');
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { if (!$('s-club-ask').hidden) careerFit($('s-club-ask')); });
DEFAULT_FOCUS['s-club-ask'] = () => $('s-club-ask').querySelector('[data-o]');

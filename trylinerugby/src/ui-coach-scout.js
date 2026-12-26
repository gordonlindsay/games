/* =========================================================
   Scout on the team page (the owner, 26 Dec 2026: "Pre match scout report to help decide on tactics"): the third view beside Players and Formation.
   The report and its rules are src/coach-scout.js's; here is what you see and press. Shown wireframes, he was told a better scout tells more, a
   national team has it all, and that one tap sets the plan.
   - Over the pitch's place: who they are and how they stand, their five abilities against your seven's as picked, the better of each lit with a
     triangle, and their stars by shirt. Under them, at a club, what the next level of scout would add.
   - Over the bench's: the pitch in three, their weak side lit with an arrow, their strong one named; the plan, a shape, a push and a style, with a ?
     for what your scout does not know yet; why, in a line or two; and Use This Plan, which sets them as Formation's own lines would. Set already,
     by the button or by hand, it says so with a tick. Kick Off stays the page's one yellow button.
   - Not on Kids, who have no tactics.
   ========================================================= */
const SC_MORE = { 2:K_('A level 2 scout names their stars.'), 3:K_('A level 3 scout picks your shape too.'), 4:K_('A level 4 scout picks your style too.'), 5:K_('A level 5 scout says what the plan is worth.') };
/* Why the plan is what it is: the push, then the shape and the style as one, then what it is worth where the scout knows, in Watch and Instant: in a
   match you play yourself that is mostly up to you. */
function scWhy(r) {
  const W = r.why, run = r.plan.style === 'run', out = [r.weak ? tacTipSay({ push:r.plan.push }) : T_('Neither side is weak, so don’t favour one.')];
  if (r.plan.shape === 'attack') out.push(W.by === 'stamina' ? T_('You’ll last longer, so attack.') : T_('You’re quicker, so attack.'));
  else if (run) out.push(r.plan.shape === 'defence' ? T_('They’re much quicker, so defend and run it tight.') : T_('They’re much quicker, so run it tight.'));
  else if (r.plan.shape === 'defence') out.push(W.by === 'stamina' ? T_('They’ll last longer, so defend.') : T_('They’re quicker, so defend.'));
  if (r.worth && hzLayer() !== 'play') out.push(TN_(r.worth, 'It wins about {0} more game in 100.', 'It wins about {0} more games in 100.'));
  return out.join(' ');
}
const scRec = rec => [ordinal(rec.place), T_('Won {0}', rec.W), ...(rec.D ? [T_('Drawn {0}', rec.D)] : []), T_('Lost {0}', rec.L)].join(' · ');
function hzScoutDraw() {
  const hc = hcJob(), f = hcAhead(hc), r = hcScout(hc); if (!r) return;
  const them = f.teams[f.opp], name = Object.fromEntries(careerSkills()), all = [...r.us, ...r.them], lo = Math.min(...all) - 4, span = Math.max(24, Math.max(...all) + 2 - lo), at = v => Math.round((v - lo)/span*100);
  const num = (a, b) => `<b class="sc-n${a > b ? ' up' : ''}">${a}</b>`, on = hcScoutSet(hc, r);
  const row = (k, i) => `<li><span class="sc-k" data-hfit="11">${T_(name[k])}</span><span class="sc-bar" aria-hidden="true" style="--t:${at(r.them[i])}%;--u:${at(r.us[i])}%"><i></i><u></u></span>${num(r.them[i], r.us[i])}${num(r.us[i], r.them[i])}</li>`;
  const stars = r.stars.slice(0, 4).map(s => `<span class="sc-star">${hkStar}<b>${s.n}</b>${esc(s.ids.map(id => T_(TRAIT_BY[id].name)).join(', '))}</span>`).join('') + (r.stars.length > 4 ? `<span class="sc-dim">${T_('{0} more', r.stars.length - 4)}</span>` : '');
  $('hz-scout').innerHTML = `<div class="sc-top"><b data-hfit="13">${esc(sideName(them))}</b>${r.rec ? `<span data-hfit="11">${esc(scRec(r.rec))}</span>` : ''}</div>
    <ul class="sc-list"><li class="sc-h"><span></span><span></span><span class="t" data-hfit="10">${T_('Them##the other team')}</span><span class="u" data-hfit="10">${T_('You##your team')}</span></li>${HC_KEYS.map(row).join('')}</ul>
    ${r.level >= HC_SCOUT.level.stars ? `<p class="sc-stars"><span class="lbl">${T_('Their Stars##players with a special skill')}</span>${stars || `<span class="sc-dim">${T_('None to worry about.##players with a special skill')}</span>`}</p>` : ''}
    ${r.level < 5 ? `<p class="sc-more" data-hfit="11">${clubLv(hc, 'sc') > r.level ? T_('Your new scout’s first report comes after this match.') : T_(SC_MORE[r.level + 1])}</p>` : ''}`;
  // the pitch as you attack it: their right is on your left
  const weak = r.weak ? r.plan.push : null, zone = s => (weak === s ? `<span class="weak"><i class="sc-up" aria-hidden="true"></i><b data-hfit="11">${T_('Weak##a side of the other team')}</b></span>` : `<span${weak && s !== 'centre' ? ' class="strong"' : ''}><b data-hfit="11">${weak && s !== 'centre' ? T_('Strong##a side of the other team') : T_('Level##neither weak nor strong')}</b></span>`);
  const cell = k => `<span class="sc-cell"><span class="lbl" data-hfit="10">${T_(TAC_ROW[k])}</span>${r.plan[k] ? `<b data-hfit="12">${T_(TAC_WORD[r.plan[k]])}</b>` : `<b class="off" aria-label="${T_('Not known')}">?</b>`}</span>`;
  const html = `<div class="sc-field" role="img" aria-label="${esc(weak ? tacTipSay({ push:weak }) : T_('Neither side is weak, so don’t favour one.'))}">${['left', 'centre', 'right'].map(zone).join('')}</div>
    <div class="sc-plan" role="group" aria-label="${T_('The Scout’s Plan')}">${['shape', 'push', 'style'].map(cell).join('')}</div><p class="sc-why" data-hfit="wrap" data-hfloor="11">${esc(scWhy(r))}</p>`;
  const P = $('hz-plan'), use = $('hz-use');
  if (P.querySelector) { let box = P.querySelector('.sc-say'); if (!box) { box = document.createElement('div'); box.className = 'sc-say'; P.insertBefore(box, use); } box.innerHTML = html; }   // the button stays where it is, so the ring and the focus do too
  use.setAttribute('aria-pressed', String(on)); use.classList.toggle('on', on); use.textContent = on ? T_('Plan Set##the scout’s plan is in use') : T_('Use This Plan');
}
/* Use This Plan: the three set, said, and the advice on the Players view made good with them. */
function hzPlanUse() {
  const hc = hcJob(); if (!hc || hcScoutSet(hc, hcScout(hc)) || !hcScoutUse(hc)) return false;
  hzTacNew = null; hzNoteAgain(); menuSound('press'); hzScoutDraw(); hzFitAll($('hz-plan')); hzFitAll($('hz-scout')); hzSay(T_('Plan Set##the scout’s plan is in use') + ': ' + tacSay(hcTac(hc)));
  return true;
}
{
  const late = f => e => { if (!careerTapEarly(e, hkSheetAt)) f(e); };
  $('hz-v-scout').addEventListener('click', late(() => hzViewSet('scout')));
  $('hz-use').addEventListener('click', late(() => hzPlanUse()));
}

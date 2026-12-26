/* =========================================================
   The team page's ways in and its tactics (the owner, 26 Dec 2026: "Play, watch, instant should be a smaller slider. It should be watch by
   default. Have player view and an option to view formation via a toggle ... Formation should allow basic tactics ie attack, neutral,
   defence. Push via a certain area - left right central flanks. Pass v kick v run"). Shown wireframes, he chose the tactics beside the pitch,
   in Watch and Instant first, changing them at any time in a watched match, and a slider that stays on his last choice. The tactics were
   buttons for a morning; he asked for "alternative UI approaches for the right hand side selections. Sliders?" and, shown four, chose the
   knobs on a line below.
   What each choice does to a match is src/coach-model.js's (HC_TAC); here is what you see and press:
   - The slider, Play | Watch | Instant, under the panel with Kick Off, the page's one yellow button. It is kept with the job (hc.layer) as it
     moves, so the next match opens on it; till it is moved it is on Watch (hcLayerOf). A finger slides it, a tap or a key picks.
   - Players | Formation over the pitch. Players is the seven and the bench (src/ui-coach.js). Formation is the seven lined up as the tactics
     have them, with where they push and how, and the tactics where the bench was: Shape, Push and Style, one of each. The pitch is a picture:
     a tap on it changes nothing. Under them, what the assistant has seen of the other side (hcTacTip), and what the choice just made does
     (TAC_DOES; with the slider on Play, how your own men line up for it, TAC_PLAYS). Not on Kids, who have no tactics.
   - Each of the three is a knob on a line with the usual game in the middle: Defence to Attack, Left to Right, Kick to Run. The knob goes with
     the finger or the mouse and the choice with it; a tap, a key or a controller picks a stop, which is a button of its own. Both Flanks is
     beside Push, and puts a knob at each end; pressed again it is back in the middle.
   - The same three rows are Watch's Tactics (src/ui-coach-watch.js), with whether they are working.
   ========================================================= */
const TAC_ROW = { shape:K_('Shape##how a team lines up'), push:K_('Push##where a team attacks'), style:K_('Style##how a team attacks') };
const TAC_WORD = { attack:K_('Attack##how a team lines up'), neutral:K_('Neutral##how a team lines up'), defence:K_('Defence##how a team lines up'),
  left:K_('Left##where a team attacks'), centre:K_('Centre##where a team attacks'), right:K_('Right##where a team attacks'), flanks:K_('Flanks##both sides of the pitch, where a team attacks'),
  pass:K_('Pass##how a team attacks'), kick:K_('Kick##how a team attacks'), run:K_('Run##how a team attacks') };
/* What each does, said as it is picked: only what the model was measured to do (tools/coach-model.mjs 6b, tools/coach-watch.mjs 5). */
const TAC_DOES = { attack:K_('More line breaks for you, and for them.'), neutral:K_('No extra risk at either end.'), defence:K_('Fewer line breaks for them, and for you.'),
  left:K_('More of the ball goes down your left.'), centre:K_('Your usual game, no side favoured.'), right:K_('More of the ball goes down your right.'), flanks:K_('More line breaks, more knock-ons.'),
  pass:K_('Your usual game, ball in hand.'), kick:K_('More territory, less of the ball.'), run:K_('Fewer knock-ons, fewer line breaks.') };
/* And in a match you play, where they are how your own men line up (src/play-tactics.js). */
const TAC_PLAYS = { attack:K_('Runners up close. One hangs back to cover.'), neutral:K_('Your usual line.'), defence:K_('Runners deeper. Everyone in the line.'),
  left:K_('More of your runners on the left.'), centre:K_('Runners on each side of you in turn.'), right:K_('More of your runners on the right.'), flanks:K_('Runners spread wide on both sides.'),
  pass:K_('Your usual spacing.'), kick:K_('A third runner chases your kicks.'), run:K_('Runners closer in. Fewer knock-ons.') };
const tacDoes = v => T_((hzLayer() === 'play' ? TAC_PLAYS : TAC_DOES)[v]);
const tacSay = t => Object.keys(HC_TAC).map(k => T_(TAC_WORD[t[k]])).join(' · ');
/* The stops along each line, the usual game (HC_TAC0) in the middle. A push on neither side nor the centre is both flanks: a knob at each end. */
const TAC_LINE = { shape:['defence', 'neutral', 'attack'], push:['left', 'centre', 'right'], style:['kick', 'pass', 'run'] };
const tacAt = (k, v) => Math.max(0, TAC_LINE[k].indexOf(v)), tacBoth = (k, v) => !TAC_LINE[k].includes(v);
/* The three rows, each a name and its line, the stop the knob is on pressed. fit: the attribute the screen's own fitting reads. */
function tacRows(t, id, fit) {
  const stop = (k, v, cls, w) => `<button${cls} data-tac="${k}" data-v="${v}" aria-pressed="${t[k] === v}"><span ${fit}>${T_(w)}</span></button>`;
  return Object.keys(TAC_LINE).map(k => `<div class="tc-row"><p class="lbl" id="${id}-${k}" ${fit}>${T_(TAC_ROW[k])}</p><div class="tc-set${k === 'push' ? ' more' : ''}" role="group" aria-labelledby="${id}-${k}"><div class="tc-line${tacBoth(k, t[k]) ? ' both' : ''}" style="--at:${tacAt(k, t[k])}"><i class="tc-rail" aria-hidden="true"></i><i class="tc-knob" aria-hidden="true"></i><i class="tc-knob two" aria-hidden="true"></i>${TAC_LINE[k].map(v => stop(k, v, '', TAC_WORD[v])).join('')}</div>${k === 'push' ? stop(k, 'flanks', ' class="tc-both"', K_('Both Flanks##both sides of the pitch, where a team attacks')) : ''}</div></div>`).join('');
}
/* The rows already up brought to t in place, so the ring, the focus and a press or a knob under way stay where they are. */
function tacRowsDraw(box, t) {
  for (const b of box.querySelectorAll('[data-tac]')) b.setAttribute('aria-pressed', String(t[b.dataset.tac] === b.dataset.v));
  for (const line of box.querySelectorAll('.tc-line')) if (!tacHeld || !tacHeld.on || tacHeld.line !== line) tacLineDraw(line, t);
}
function tacLineDraw(line, t) { const k = line.querySelector('[data-tac]').dataset.tac; line.style.setProperty('--at', tacAt(k, t[k])); line.classList.toggle('both', tacBoth(k, t[k])); }
/* A knob taken along its line, by a finger or the mouse. The stop nearest it is picked as it goes, so the pitch shows it at once; let go, it
   sits on that stop. on: the screen's own way of picking (key, value), the tactics as they stand, and when it came up (nothing is taken in the
   moment a double tap on the way in lands). */
let tacHeld = null, tacLetGo = -1e9;
function tacDrag(box, on) {
  box.addEventListener('pointerdown', e => {
    const line = e.target && e.target.closest ? e.target.closest('.tc-line') : null;
    tacHeld = line && performance.now() - on.since() >= CAREER_PICK_HOLD && !tapHeldOn(e.target) ? { id:e.pointerId, x:e.clientX, line, on:false, key:line.querySelector('[data-tac]').dataset.tac, by:on } : null;
  });
}
document.addEventListener('pointermove', e => {
  const H = tacHeld; if (!H || e.pointerId !== H.id) return;
  const r = H.line.getBoundingClientRect(); if (!r.width) { tacHeld = null; return; }   // the panel moved on under it
  if (!H.on && Math.abs(e.clientX - H.x) <= 6) return;
  const at = clamp((e.clientX - r.left - 12)/Math.max(1, r.width - 24)*2, 0, 2), v = TAC_LINE[H.key][Math.round(at)];
  if (!H.on) { H.on = true; H.v = H.by.now()[H.key]; H.line.classList.add('held'); H.line.classList.remove('both'); }
  H.line.style.setProperty('--at', at.toFixed(3));
  if (v !== H.v) { H.v = v; H.by.set(H.key, v); }
});
for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => {
  const H = tacHeld; if (!H || e.pointerId !== H.id) return;
  tacHeld = null; if (!H.on) return;
  tacLetGo = performance.now(); H.line.classList.remove('held'); tacLineDraw(H.line, H.by.now());
});
const tacJustSlid = () => performance.now() - tacLetGo < 300;   // the click a browser sends as a slide ends, on the button it began on
/* What a press on b picks: its stop, or the middle for Both Flanks pressed again. Null for the click that ends a slide. */
const tacPress = (b, t) => (tacJustSlid() ? null : [b.dataset.tac, b.dataset.v === 'flanks' && t.push === 'flanks' ? 'centre' : b.dataset.v]);
/* ---------- the seven lined up ---------- */
/* Where each shirt stands, [across from the left touchline, down from the line they attack], in hundredths of the picture: up the pitch and
   deep to run on to the ball; the same further back; or all seven in the line, nobody kept back. The push leans them its way. */
const TAC_SPOT = {
  attack:{ 1:[20, 38], 2:[40, 34], 3:[63, 38], 4:[52, 57], 5:[36, 62], 6:[17, 69], 7:[84, 58] },
  neutral:{ 1:[20, 49], 2:[40, 45], 3:[63, 49], 4:[52, 67], 5:[36, 72], 6:[17, 79], 7:[84, 68] },
  defence:{ 6:[8, 65], 1:[22, 61], 2:[36, 60], 5:[50, 59], 4:[64, 60], 3:[78, 61], 7:[92, 65] } };
const TAC_LEAN = { left:x => x*0.88, right:x => 100 - (100 - x)*0.88, centre:x => 50 + (x - 50)*0.88, flanks:x => 50 + (x - 50)*1.04 };
const tacSpots = t => Object.fromEntries(Object.entries(TAC_SPOT[t.shape]).map(([n, [x, y]]) => [n, [TAC_LEAN[t.push](x), y]]));
/* Drawn in box: the arrows and lines in an svg, the shirts over it as discs in the kit, which glide to where the next choice has them. */
function tacBoard(box, t, kit) {
  const w = box.clientWidth, h = box.clientHeight; if (!w || !h || !box.querySelector) return false;
  if (!box.querySelector('.tc-dot')) box.innerHTML = `<svg aria-hidden="true"></svg>${[1, 2, 3, 4, 5, 6, 7].map(n => `<span class="tc-dot" aria-hidden="true">${n}</span>`).join('')}`;
  const at = tacSpots(t), r = Math.round(clamp(Math.min(w/13, h/8), 13, 17)), f = v => Math.round(v*10)/10, P = n => [at[n][0]*w/100, at[n][1]*h/100], X = x => x*w/100, Y = y => y*h/100;
  box.style.setProperty('--r', r + 'px'); box.style.setProperty('--kit', kit.kit); box.style.setProperty('--on', luma(kit.kit) > 0.55 ? '#111111' : '#ffffff');
  [...box.querySelectorAll('.tc-dot')].forEach((d, i) => { d.style.left = at[i + 1][0] + '%'; d.style.top = at[i + 1][1] + '%'; });
  const out = [], up = (n, x, y, cls) => { const [a, b] = P(n), s = b - r - 4, e = Y(y), d = s - e; out.push(`<path class="${cls}" d="M${f(a)} ${f(s)}C${f(a + (a - X(50))*0.12)} ${f(s - d*0.4)} ${f(X(x))} ${f(e + d*0.45)} ${f(X(x))} ${f(e)}" marker-end="url(#tc-a${cls === 'tc-run' ? 'r' : ''})"/>`); };
  if (t.push === 'left') { up(1, 13, 9, 'tc-push'); up(6, 5.5, 34, 'tc-push thin'); }
  if (t.push === 'right') { up(3, 82, 9, 'tc-push'); up(7, 94.5, 30, 'tc-push thin'); }
  if (t.push === 'centre') { up(2, 48, 9, 'tc-push'); up(4, 56, 34, 'tc-push thin'); }
  if (t.push === 'flanks') { up(6, 8, 12, 'tc-push'); up(7, 92, 12, 'tc-push'); }
  if (t.style === 'pass') {                              // the ball along the backs, the way they push
    const line = { left:[4, 5, 6], right:[5, 4, 7], centre:[6, 5, 4, 7], flanks:[6, 5, 4, 7] }[t.push].map(P);
    for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0])/d*(r + 4), (b[1] - a[1])/d*(r + 4)]; out.push(`<path class="tc-pass" d="M${f(a[0] + u[0])} ${f(a[1] + u[1])}L${f(b[0] - u[0])} ${f(b[1] - u[1])}"/>`); }
  }
  if (t.style === 'kick') {                              // over the top from the fly-half, the ball where it comes down
    const [a, b] = P(5), x = X({ left:29, centre:66, right:66, flanks:28 }[t.push]), y = Y(13), s = b - r - 4;
    out.push(`<path class="tc-pass" d="M${f(a)} ${f(s)}C${f(a + (x - a)*0.1)} ${f(s - (s - y)*0.75)} ${f(x)} ${f(y - Y(6))} ${f(x)} ${f(y + 8)}"/><ellipse class="tc-ball" cx="${f(x)}" cy="${f(y + 15)}" rx="9" ry="6" transform="rotate(-28 ${f(x)} ${f(y + 15)})"/>`);
  }
  if (t.style === 'run') for (const n of [1, 2, 3]) if (!({ left:[1], right:[3], centre:[2], flanks:[] }[t.push].includes(n))) up(n, at[n][0], at[n][1] - 24, 'tc-run');   // the forwards straight at them
  const svg = box.querySelector('svg'); svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.innerHTML = `<defs>${[['tc-a', 'tc-push'], ['tc-ar', 'tc-run']].map(([id, c]) => `<marker id="${id}" class="${c}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="${c === 'tc-run' ? 4.6 : 3.8}" markerHeight="${c === 'tc-run' ? 4.6 : 3.8}" orient="auto"><path d="M0 0 10 5 0 10z"/></marker>`).join('')}</defs>${out.join('')}`;
  return true;
}
/* ---------- the team page ---------- */
let hzView = 'players', hzTacNew = null;                // Players, Formation or Scout (src/ui-coach-scout.js); the choice just made, till the view changes
const hzTacOn = () => !hkKids();
function hzViewSet(v) {
  if (!['players', 'formation', 'scout'].includes(v) || (v !== 'players' && !hzTacOn()) || v === hzView) return false;
  hzDragEnd(); hkSwallow = false; hzView = v; hzTacNew = null; hkPick = null; hkCmp = null; hkLead = null;   // whoever was shown is put away
  hzRedraw(); phUp('s-coach-sheet');                   // its own hint, the first time
  return true;
}
/* What the page shows of the two: called with every drawing of it (renderHcSheet). */
function hzViewDraw() {
  if (!hzTacOn()) hzView = 'players';
  const form = hzView === 'formation', scout = hzView === 'scout';
  $('hz-view').hidden = !hzTacOn();
  if (form || scout) $('hz-key').setAttribute('data-help', form ? 'tactics' : 'scout'); else if ($('hz-key').removeAttribute) $('hz-key').removeAttribute('data-help');   // Players has the Key
  for (const v of ['players', 'formation', 'scout']) $('hz-v-' + v).setAttribute('aria-pressed', String(v === hzView));
  $('hz-pitch').hidden = $('hz-panel').hidden = form || scout; $('hz-form').hidden = $('hz-tac').hidden = !form; $('hz-scout').hidden = $('hz-plan').hidden = !scout;
  hzSlideDraw();
  if (form) hzTacDraw();
  if (scout) hzScoutDraw();
}
function hzTacDraw() {
  const hc = hcJob(), t = hcTac(hc), f = hcAhead(hc), tip = hcTacTip(hc), box = $('hz-tac');
  const say = tip ? tacTipSay(tip) : '', does = hzTacNew ? tacDoes(hzTacNew) : '', html = tacRows(t, 'hz-t', 'data-hfit="11"') + `<p class="tc-tip" data-hfit="11">${say}</p><p class="tc-does" data-hfit="11">${does}</p>`;
  if (box.querySelector && box.querySelector('[data-tac]')) {
    tacRowsDraw(box, t);
    for (const [q, w] of [['.tc-tip', say], ['.tc-does', does]]) { const p = box.querySelector(q); if (p.textContent !== w) p.textContent = w; }
  } else box.innerHTML = html;
  $('hz-form').setAttribute('aria-label', T_('Formation') + ': ' + tacSay(t));
  tacBoard($('hz-form'), t, f.teams[f.user]);
}
/* As the page opens: a push kept from the last match that is the wrong way for this one (the weak side is this fixture's own), or null. */
const tacWrongWay = hc => { const tip = hcTacTip(hc), t = hcTac(hc); return tip && t.push !== tip.push && ['left', 'right'].includes(t.push) ? tacTipSay(tip) : null; };
/* What the pitch said as the page opened, said again for what has been chosen since: the wrong way's advice goes once it is taken. */
function hzNoteAgain() { const hc = hcJob(); if (hkNote && hkNote.open) hkNote = hzOpenNote(hc, hcSheet(hc)); }
const tacTipSay = tip => (tip.push === 'left' ? T_('Their right side is weak. Push left.') : T_('Their left side is weak. Push right.'));
function hzTacSet(key, v) {
  if (!hcTacSet(hcJob(), key, v)) return false;
  hzTacNew = v; hzNoteAgain(); menuSound('press'); hzTacDraw(); hzFitAll($('hz-tac')); hzSay(tacSay(hcTac(hcJob())) + '. ' + tacDoes(v));
  return true;
}
/* ---------- in a match you play ----------
   Tactics on the pause card (the owner, 26 Dec 2026, shown two places for it: "On the pause menu"): the same three lines on a card of their own, for
   your own men from the moment play goes on (hcPlayTac, src/coach.js). Every way out of it is back to the match: its button, Escape, P and a
   controller's B. */
let ptUp = false, ptNew = null, ptAt = -Infinity;       // the card is up; the choice just made; when it came up
const ptOn = () => !!(M && M.hc && !M.over && !M.kids && !practice && hcJob());
function ptOpen() {
  if (!ptOn() || !M.paused) return false;
  ptUp = true; ptNew = null; ptAt = performance.now(); $('m-pause').hidden = true; $('m-tac').hidden = false; ptDraw();
  if (focusEl) setFocus(DEFAULT_FOCUS['m-tac']());
  return true;
}
function ptShut() { if (ptUp) { ptUp = false; $('m-tac').hidden = true; } }   // as play goes on (resume, src/ui-menus.js)
function ptDraw() {
  const t = hcTac(hcJob()), w = M.tacWeak, box = $('pt-rows'), say = w ? tacTipSay({ push:HC_FACING[w] }) : '', does = ptNew ? T_(TAC_PLAYS[ptNew]) : '';
  if (box.querySelector && box.querySelector('[data-tac]')) { tacRowsDraw(box, t); box.querySelector('.tc-tip').textContent = say; box.querySelector('.tc-does').textContent = does; }   // the rows stay up from one match to the next, whose weak side is its own
  else box.innerHTML = tacRows(t, 'pt', 'data-hfit="11"') + `<p class="tc-tip" data-hfit="11">${say}</p><p class="tc-does" data-hfit="11" role="status">${does}</p>`;
  hzFitAll(box);
}
function ptSet(key, v) { if (!hcPlayTac(key, v)) return false; ptNew = v; menuSound('press'); ptDraw(); return true; }
DEFAULT_FOCUS['m-tac'] = () => ($('pt-rows').querySelector && $('pt-rows').querySelector('[aria-pressed="true"]')) || $('pt-go');
$('pz-tac').addEventListener('click', () => ptOpen());
$('pt-go').addEventListener('click', e => { if (!careerTapEarly(e, ptAt)) resume(); });
$('pt-rows').addEventListener('click', e => { if (careerTapEarly(e, ptAt)) return; const b = e.target && e.target.closest ? e.target.closest('[data-tac]') : null, p = b && tacPress(b, hcTac(hcJob())); if (p) ptSet(...p); });
tacDrag($('pt-rows'), { since:() => ptAt, now:() => hcTac(hcJob()), set:ptSet });
/* The slider: where it is, moved, and what Kick Off does. */
const hzLayer = () => { const l = (hcJob() || {}).layer; return HC_LAYERS.includes(l) ? l : 'watch'; };
const HZ_STOPS = { play:'hz-play', watch:'hz-watch', instant:'hz-sim' };
function hzSlideDraw() {
  const on = hzLayer(); $('hz-slide').style.setProperty('--at', HC_LAYERS.indexOf(on));
  for (const k of HC_LAYERS) $(HZ_STOPS[k]).setAttribute('aria-pressed', String(k === on));
}
function hzLayerSet(k) {
  const hc = hcJob(); if (!hc || !HC_LAYERS.includes(k) || k === hc.layer) return false;
  hcLayerTo(hc, k); save(); menuSound('press'); hzSlideDraw();
  if (hzView === 'formation') { hzTacDraw(); hzFitAll($('hz-tac')); }   // what a choice does is said for the match it is for
  if (hzView === 'scout') { hzScoutDraw(); hzFitAll($('hz-scout')); hzFitAll($('hz-plan')); }   // and what the plan is worth
  return true;
}
function hzKick() { return { play:hcPlayGo, watch:hcWatchGo, instant:hcSimGo }[hzLayer()](); }
{
  const late = f => e => { if (!careerTapEarly(e, hkSheetAt)) f(e); };   // a double tap on Pick Team presses nothing on the page it opens
  for (const k of HC_LAYERS) $(HZ_STOPS[k]).addEventListener('click', late(() => { if (!tacJustSlid()) hzLayerSet(k); }));
  $('hz-kick').addEventListener('click', late(() => hzKick()));
  $('hz-v-players').addEventListener('click', late(() => hzViewSet('players')));
  $('hz-v-formation').addEventListener('click', late(() => hzViewSet('formation')));
  $('hz-tac').addEventListener('click', late(e => { const b = e.target && e.target.closest ? e.target.closest('[data-tac]') : null, p = b && tacPress(b, hcTac(hcJob())); if (p) hzTacSet(...p); }));
  tacDrag($('hz-tac'), { since:() => hkSheetAt, now:() => hcTac(hcJob()), set:hzTacSet });
  // a finger or the mouse along the slider moves it as it goes; the click that ends a short slide, on the stop it began on, is not a tap on that stop
  const bar = $('hz-slide'); let by = null;
  const slide = e => { const r = bar.getBoundingClientRect(); if (r.width) hzLayerSet(HC_LAYERS[clamp(Math.floor((e.clientX - r.left)/r.width*3), 0, 2)]); };
  bar.addEventListener('pointerdown', e => { by = performance.now() - hkSheetAt < CAREER_PICK_HOLD || tapHeldOn(e.target) ? null : { id:e.pointerId, x:e.clientX }; });
  document.addEventListener('pointermove', e => { if (by && e.pointerId === by.id && !$('s-coach-sheet').hidden && (by.on || Math.abs(e.clientX - by.x) > 6)) { by.on = true; slide(e); } });
  for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => { if (by && e.pointerId === by.id) { if (by.on) tacLetGo = performance.now(); by = null; } });
}

/* =========================================================
   A team talk's pop-up (#m-talk; the owner, 25 Dec 2026: "a question or a scenario more as a pop-out closer to a dilemma"), laid out as a club's
   dilemma is (src/ui-club-ask.js): the scene large at the top, what you can say as big buttons, each its picture, its name and how it sounds.
   After the pick, on the same card, what it did: the picture, the dressing room, one of the seven, and the squad's Morale (or the player's form)
   as a chip; then Continue. Which scene, when, and the words: src/coach-talk.js; what a talk does: src/coach.js and Watch's hcWatchTalk.
   It comes up over the half-time card of a match you play, over Watch at half time, and over the result after a match worth talking about.
   Say Nothing, where Back is on a dilemma, passes the talk; it is not asked again. A Quiet Word opens the list of the seven (Back, Escape or a
   controller's B closes it).
   ========================================================= */
Object.assign(DILEMMA_ART, {
  'talk.keep':() => dkIn(62) + dkSeat(39.7, 92, 1.05) + dkMate(46, 92, { pose:'sit', f:-1, s:1.05, skin:5, hair:0, hold:(x, y) => dkBottle(x, y + 1) }) + dkSeat(73, 92, 1.05) + dkMate(73, 92, { pose:'sit', s:1.05, skin:0, hair:5, style:'tied' })   // Keep Going: a calm room, drinks, a word from the coach
    + dkBubble(108, 8, 44, 24, 130) + dkTalk(120, 17) + dkMate(142, 95, { pose:'hold', f:-1, s:1.25, skin:2, hair:3, style:'cap', shirt:DK.coach, trim:DK.chalk }) + dkSpark(28, 24, DK.energy, 1.2),
  'talk.lift':() => dkIn(62) + dkBeam(100) + dkMate(48, 93, { pose:'cheer', s:1.1, skin:4, hair:0, mouth:'open' }) + dkMate(152, 93, { pose:'cheer', f:-1, s:1.1, skin:1, hair:5, style:'big', mouth:'open' })   // Lift It: everybody up
    + dkMate(100, 95, { pose:'cheer', s:1.25, skin:2, hair:3, style:'cap', shirt:DK.coach, trim:DK.chalk, mouth:'open' }) + dkSpark(74, 24, DK.flood, 1.4) + dkSpark(126, 24, DK.flood, 1.4),
  'talk.demand':() => dkIn(62) + dkSeat(141.7, 92, 1.05) + dkMate(148, 92, { pose:'sit', f:-1, s:1.05, skin:3, hair:1 }) + dkSeat(173.7, 92, 1.05) + dkMate(180, 92, { pose:'sit', f:-1, s:1.05, skin:5, hair:0, style:'tied' })   // Not Good Enough: the coach's finger, two on the bench
    + dkBubble(72, 6, 46, 26, 84).replace(DK.chalk, DK.alert) + dkTalk(86, 16) + dkMate(68, 95, { pose:'point', s:1.3, skin:2, hair:3, style:'cap', shirt:DK.coach, trim:DK.chalk, mouth:'open' }),
  'talk.praise':() => dkIn(62) + dkBunting(6, 7) + dkMate(56, 94, { pose:'cheer', s:1.2, skin:5, hair:0, style:'big', mouth:'open' }) + dkMate(144, 95, { pose:'hold', f:-1, s:1.25, skin:2, hair:3, style:'cap', shirt:DK.coach, trim:DK.chalk, mouth:'open' })   // Praise: the coach pleased, a player more so
    + dkHeart(100, 40, DK.morale, 1.8) + dkHeart(24, 40, DK.morale, 1.1),
  'talk.push':() => dkIn(62) + dkBoard(98, 10, 84, 44) + dkRun('M112 44Q130 16 158 28', DK.chalk) + dkTip(162, 30, 24) + `<circle cx="112" cy="26" r="4" fill="${DK.alert}"/><circle cx="142" cy="44" r="4" fill="${DK.alert}"/>`   // Demand More: at the board, what to do better
    + dkMate(74, 95, { pose:'point', s:1.3, skin:2, hair:3, style:'cap', shirt:DK.coach, trim:DK.chalk, mouth:'open' }) + dkMate(152, 104, { cut:1, s:1.15, f:-1, skin:4, hair:0 }),
  'talk.word':() => dkIn(62) + dkSeat(65.7, 92, 1.2) + dkMate(72, 92, { pose:'sit', f:1, s:1.2, skin:2, hair:3, style:'cap', shirt:DK.coach, trim:DK.chalk }) + dkSeat(120.7, 92, 1.2) + dkMate(128, 92, { pose:'sit', f:-1, s:1.2, skin:5, hair:0 })   // A Quiet Word: two on a bench
    + dkBubble(78, 6, 44, 24, 90) + dkTalk(90, 15) + dkHeart(160, 32, DK.spirit, 1.1),
  'talk.flat':() => dkIn(62) + dkSeat(19.7, 92, 1.05) + dkMate(26, 92, { pose:'sit', s:1.05, skin:4, hair:0, mouth:'flat' }) + dkSeat(51.7, 92, 1.05) + dkMate(58, 92, { pose:'sit', s:1.05, skin:0, hair:5, style:'tied', mouth:'flat' })   // it did nothing, or worse: a quiet room, the coach's words gone nowhere
    + dkSeat(97.7, 92, 1.05) + dkMate(104, 92, { pose:'sit', f:-1, s:1.05, skin:2, hair:1, mouth:'flat' }) + dkBubble(112, 8, 40, 20, 142) + [124, 132, 140].map(x => `<circle cx="${x}" cy="18" r="2" fill="${DK.ink}" stroke="none"/>`).join('')
    + dkMate(164, 95, { pose:'stand', f:-1, s:1.25, skin:2, hair:3, style:'cap', shirt:DK.coach, trim:DK.chalk, mouth:'flat' }),
});
/* The talk that is up: { half, step ('ask', 'who', 'said'), scene, seed, score, me, opp, give(id, man): the reaction, pass(), done(), art, said },
   and when its step came up (each step's buttons are held a moment, careerTapEarly). */
let tkUp = null, tkAt = -Infinity;
const hcTalkUp = () => !!tkUp;
function hcTalkAsk(o) {
  if (tkUp) return false;
  const hc = hcJob(), nth = hc && hc.totals ? hc.totals.tests | 0 : 0;   // the job's games so far: the words go round by them (hcTalkRound)
  tkUp = { step:'ask', ...o, nth, scene:hcTalkScene(o.half, o.score[0] - o.score[1], o.why, o.seed, nth) };
  tkStep('ask');
  return true;
}
/* The card's screen: a new step, drawn, the ring (a controller's) or the keyboard's focus on its first button. */
function tkStep(step) {
  const s = $('m-talk'), first = s.hidden; tkUp.step = step;
  tkDraw(); s.hidden = false; tkUnder(true); tkAt = performance.now();
  careerFit(s);
  if (first && typeof breakKind !== 'undefined' && !$('m-break').hidden) return;   // over the half-time card: nothing lit till a press, as that card has it
  if (focusEl) setFocus(DEFAULT_FOCUS['m-talk']()); else if (lastPress === 'key') { const b = DEFAULT_FOCUS['m-talk'](); if (b && b.focus) b.focus(); }
}
/* What it covers takes no press and no Tab while it is up. */
const TK_UNDER = ['m-break', 's-coach-watch', 's-coach-result'];
function tkUnder(on) { for (const id of TK_UNDER) $(id).inert = on; }
const tkSay = l => esc(pressSay(l));
/* The chip under the reaction: the squad's Morale, or for a quiet word the player's form. */
function tkChip(said) {
  if (said.kind === 'word' && !said.spill && said.out) { const who = esc(hcName(hcMan(hcJob(), said.id))); return said.out > 0 ? ['up', T_('{0} in Form', who)] : ['down', T_('{0} Off Form', who)]; }
  const up = said.kind === 'word' ? -!!said.spill : said.d != null ? said.d : said.out;
  return up > 0 ? ['up', T_('Morale Up')] : up < 0 ? ['down', T_('Morale Down')] : ['plain', T_('Morale Holds')];
}
/* The picture after it: how it landed, not what was said. A talk that lifted nobody has the quiet room ("A few claps, then quiet" stood beside everybody
   cheering: played through, 25 Dec 2026); a quiet word keeps its two on a bench. */
const tkPic = (said, half, col) => (col !== 'up' && said.kind !== 'word' ? 'flat' : half ? said.id : said.kind);
function tkDraw() {
  const W = tkUp, s = $('m-talk'), hc = hcJob();
  s.style.cssText = `--kit:${HEX.test(W.me.kit) ? W.me.kit : '#888888'};--trim:${HEX.test(W.me.trim) ? W.me.trim : '#f2efe6'}`;
  $('tk-eyebrow').textContent = (W.half ? T_('Half Time') : T_('Full Time')) + ' · ' + sideName(W.me) + ' ' + W.score[0] + ' – ' + W.score[1] + ' ' + sideName(W.opp);
  const body = $('tk-body'), side = $('tk-side'), pic = id => dilemmaArt({ id:'talk', opts:[] }, id, null, dilemmaPhotoSide(W.me));
  side.hidden = W.step === 'said';
  if (W.step === 'ask') {
    const L = W.half ? HC_HALF : HC_SAY;
    $('tk-q').innerHTML = careerWbr(esc(T_(W.scene)));
    side.textContent = T_('Say Nothing'); delete side.dataset.back;   // a talk is a choice: Escape and B never pass it by accident
    body.className = 'cr-opts tk-opts';
    body.innerHTML = Object.keys(L).map(id => `<button class="btn cr-opt" data-talk="${id}">${pic(id)}<span class="nm" data-fit>${careerWbr(esc(T_(L[id])))}</span><span class="tk-say">${careerWbr(esc(T_(HC_TALK_SAY[id])))}</span></button>`).join('');
  } else if (W.step === 'who') {
    $('tk-q').textContent = T_('Who do you take aside?');
    side.textContent = T_('Back'); side.dataset.back = '';
    body.className = 'tk-who';
    body.innerHTML = W.xi.map(id => hcMan(hc, id)).filter(Boolean).map(m => `<button class="btn" data-word="${m.id}"><span data-fit>${esc(hcName(m))}</span></button>`).join('');
  } else {
    const [first, ...rest] = hcTalkLines(W.said, W.half, W.seed, W.men, W.nth), [col, chip] = tkChip(W.said);
    $('tk-q').innerHTML = careerWbr(tkSay(first));
    body.className = 'tk-said';
    body.innerHTML = `<div class="tk-pic">${pic(tkPic(W.said, W.half, col))}</div><div class="tk-out"><span class="cr-chips"><span class="cr-chip" style="--k:${CQ_COL[col]}">${chip}</span></span>${rest.map(l => `<p>${careerWbr(tkSay(l))}</p>`).join('')}</div><button class="btn primary" id="tk-go" data-back>${T_('Continue')}</button>`;
  }
  photosDraw(body);
  const each = (sel, f) => { for (const b of body.querySelectorAll ? body.querySelectorAll(sel) : []) b.addEventListener('click', e => { if (!careerTapEarly(e, tkAt)) f(b); }); };
  each('[data-talk]', b => hcTalkTap(b.dataset.talk));
  each('[data-word]', b => hcTalkWord(+b.dataset.word));
  each('#tk-go', () => hcTalkDone());
}
/* What you say: 'keep', 'lift', 'demand', 'praise', 'push', or 'word' for the list of the seven. True when it counted. */
function hcTalkTap(id, man) {
  const W = tkUp; if (!W || W.step === 'said' || !(W.half ? HC_HALF : HC_SAY)[id]) return false;
  if (id === 'word' && man == null) { tkStep('who'); return true; }
  const said = W.give(id, man); if (!said) return false;
  W.said = said; menuSound(said.out < 0 ? 'groan' : 'message'); tkStep('said');
  return true;
}
const hcTalkWord = id => hcTalkTap('word', id);
function hcTalkWordClose() {                          // Back on the list of the seven: Escape, a controller's B, or its own Back
  if (!tkUp || tkUp.step !== 'who') return false;
  tkStep('ask'); if (focusEl) setFocus($('tk-body').querySelector('[data-talk="word"]') || DEFAULT_FOCUS['m-talk']());
  return true;
}
/* Put away: after Continue or Say Nothing (then what comes next lights up for a controller or the keyboard), or by whatever it covers going. */
function hcTalkShut() {
  if (!tkUp) return false;
  tkUp = null; $('m-talk').hidden = true; tkUnder(false);
  return true;
}
function hcTalkDone() {
  const W = tkUp; if (!W) return false;
  if (W.step !== 'said' && W.pass) W.pass();
  hcTalkShut();
  if (W.done) W.done();
  const next = W.next ? W.next() : null;
  if (focusEl) setFocus(next); else if (lastPress === 'key' && next && next.focus) next.focus();
  return true;
}
/* The half-time talk of a match you are playing, over its half-time card (showBreak, src/ui-menus.js). */
function hcTalkHalf() {
  if (!hcHalfTalkOn()) return false;
  const hc = hcJob(), H = M.hc;
  return hcTalkAsk({ half:true, score:M.score.slice(), seed:hcSeedFor(hc, H.kind, H.round), me:M.nat[0], opp:M.nat[1], men:H.ids.map(id => hcName(hcMan(hc, id))),
    give:id => { const r = hcHalfTalk(id); return r && { ...r, kind:'half' }; }, pass:() => { H.talked = true; }, next:() => $('br-go') });
}
/* The full-time talk, over the result (renderHcResult), after a match worth talking about. */
function hcTalkFull() {
  const C = hcLast && hcLast.talk, hc = hcJob(); if (!hcCommentOn() || !hcLast.sides) return false;
  return hcTalkAsk({ half:false, why:C.why, score:[hcLast.us, hcLast.them], seed:C.seed, me:hcLast.sides[0], opp:hcLast.sides[1], xi:C.xi, men:C.xi.map(id => hcMan(hc, id)).filter(Boolean).map(hcName),
    give:(id, man) => hcComment(id, man), pass:hcTalkPass, next:() => $('hr-go') });
}
$('tk-side').addEventListener('click', e => { if (careerTapEarly(e, tkAt) || !tkUp) return; if (tkUp.step === 'who') hcTalkWordClose(); else hcTalkDone(); });
/* Escape is Back on the list and Continue after the pick; on the talk itself it does nothing. On menus the keyboard's Escape is not routed to Back for one player. */
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !tkUp || (typeof navLayer === 'function' && navLayer() !== $('m-talk'))) return;
  if (e.preventDefault) e.preventDefault();
  if (tkUp.step === 'who') hcTalkWordClose(); else if (tkUp.step === 'said') hcTalkDone();
});
if (window.addEventListener) window.addEventListener('resize', () => { if (tkUp) careerFit($('m-talk')); });
$('m-talk').hidden = true;                             // closed until asked for (the tools' stand-in elements start open)
DEFAULT_FOCUS['m-talk'] = () => $('tk-body').querySelector('.btn') || $('tk-side');

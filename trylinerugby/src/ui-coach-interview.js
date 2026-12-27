/* =========================================================
   An interview's pop-up (#m-interview; the owner, 26 Dec 2026: "every so often with questions to the media", "have an image or a few different ones for
   media, journos, bloggers etc"), over a result with no team talk on it (hcResultShow, src/ui-coach.js). Which question and when, what an answer does and
   every word but the frame's: src/coach-interview.js, which this asks (hcIvNow) and tells (hcIvPick, hcIvPass).
   Two steps on one card, as a team talk has (src/ui-coach-talk.js): the question, with three answers, what each does, and No Comment; then the headline it
   made, a line, what it did, and Continue.
   - Layout A of the two the owner was shown, the big picture; he has seen it on the real screens and said yes (27 Dec 2026). ivInside alone draws the inside of the card,
     with the one block at the end of styles.css.
   - Held as the talk is: every button of a step for a moment from when it comes up (careerTapEarly). A press begun before it came up never counts either,
     however late it is lifted: a finger already on its way to the result's Next, or a second one left on the glass. Nor does Enter pressed twice, or held.
   - What is under it takes no press and no Tab. On the headline Escape, a controller's B and Android's Back are Continue. On the question they do nothing,
     as on a talk: No Comment is an answer too.
   - It comes up with the result and goes with it (showScreen, src/ui-match.js), with nothing to wait for, so it is never seen over another screen.
   ========================================================= */
let ivUp = null, ivAt = -Infinity, ivPic = null;       // the interview that is up: { q, step ('ask' or 'said'), said, res }; when its step came up; the photo, one picture for both steps, so it never blinks between them
/* The interview waiting on the result just shown, put up over it. False with none, and on a match finished without you, which nobody saw. */
function hcIvOpen() {
  hcIvShut();
  const r = hcLast, q = r && !r.left ? hcIvNow() : null; if (!q) return false;
  ivUp = { q, step:'ask', said:null, res:$('hr-title').textContent + ' ' + r.us + '–' + r.them };   // Won 24–17, in the result's own word, which it covers
  ivPhoto(q.face); ivStep('ask');
  return true;
}
/* Its face. One that never comes leaves its place dark: the name on it, the question and the answers say it all. */
function ivPhoto(face) {
  const src = `assets/media/${face}.jpg`; if (typeof Image === 'undefined' || (ivPic && ivPic.dataset.src === src)) return;
  const im = ivPic = new Image(); im.alt = ''; im.dataset.src = src;
  im.addEventListener('error', () => { im.hidden = true; if (ivPic === im) ivPic = null; }, { once:true });   // asked for afresh the next time
  im.src = src;
}
/* The card with a new step on it, the ring (a controller's) or the keyboard's focus on its first button. */
function ivStep(step) {
  const s = $('m-interview'); ivUp.step = step;
  ivDraw(); if (s.hidden) s.hidden = false; else tapUp(s);   // a new step on a card already up is new under the finger too: the screens' one hold marks a card only as it comes up (src/career-life.js)
  $('s-coach-result').inert = true; ivAt = performance.now();
  ivFit(); ivSay();
  const b = DEFAULT_FOCUS['m-interview']();
  if (focusEl) setFocus(b); else if (lastPress === 'key' && b && b.focus) b.focus();
}
/* The inside of the card, both steps, and the only place it is drawn (layout A). Another layout keeps these and no more: .iv-pic, where the photo goes; data-iv, an
   answer, with .iv-say, its words, and .cr-chips, what it does; #iv-no and #iv-go; and for its words to fit the phone (ivFit) .iv-q, the question, data-fit, words made
   smaller to stay on their line, and .iv-fit, a box its words must stay inside. */
function ivInside(W) {
  const say = t => careerWbr(esc(t)), q = W.q, S = W.said;
  const chips = c => `<span class="cr-chips">${c.map(([k, t]) => `<span class="cr-chip" style="--k:${CQ_COL[k] || CQ_COL.plain}">${say(t)}</span>`).join('')}</span>`;
  // the result it is about, which it covers, under the question; which headline it is (S.over) is read out alone (ivSay): the owner, 27 Dec 2026, "Take out the subheaders"
  const who = `<div class="iv-face"><span class="iv-pic"></span><p class="iv-who"><b data-fit>${say(q.who)}</b> <span>${say(q.note)}</span></p></div>`;
  if (W.step === 'ask') return who + `<div class="iv-ask iv-fit"><h2 class="iv-q" data-fit>${say(q.q)}</h2><p class="iv-res" data-fit>${esc(W.res)}</p>
    <div class="iv-ans iv-fit">${q.opts.map((o, i) => `<button class="btn" type="button" data-iv="${i}"><span class="iv-say">${say(o.say)}</span>${chips(o.chips)}</button>`).join('')}</div><button class="btn" id="iv-no" type="button">${T_('No Comment')}</button></div>`;
  return who + `<div class="iv-out"><div class="iv-news iv-fit"><h2 class="iv-head" data-fit>${say(S.head)}</h2><p>${say(S.line)}</p>${chips(S.chips)}</div><button class="btn primary" id="iv-go" type="button" data-back>${T_('Continue')}</button></div>`;
}
function ivDraw() {
  const c = $('iv'), W = ivUp; c.innerHTML = ivInside(W);
  const on = (sel, f) => { for (const b of c.querySelectorAll(sel)) b.addEventListener('click', e => { if (!ivEarly(e)) f(b); }); };
  on('[data-iv]', b => ivPick(+b.dataset.iv)); on('#iv-no', () => { hcIvPass(); ivDone(); }); on('#iv-go', () => ivDone());
  for (const p of c.querySelectorAll('.iv-pic')) if (ivPic) p.append(ivPic);
}
/* The step read out: a screen reader says what changes in a place that is already on the screen, so a frame after it comes up. */
function ivSay() {
  const W = ivUp, step = W.step, e = $('iv-live'); e.textContent = '';
  requestAnimationFrame(() => { if (ivUp === W && W.step === step) e.textContent = (step === 'ask' ? [W.q.who, W.q.q] : [W.said.over, W.said.head, W.said.line, ...W.said.chips.map(c => c[1])]).join('. '); });
}
/* A press not meant for it: see the head of this file. The keyboard's Enter is a browser's own click (isTrusted) with no finger in it; a tool's click() is neither, and is never held. */
function ivEarly(e) {
  if (careerTapEarly(e, ivAt)) return true;
  if (typeof navPressing !== 'undefined' && navPressing) return false;
  return (careerTapN === careerClicks && careerDownAt <= ivAt) || (!!e.isTrusted && performance.now() - ivAt < CAREER_PICK_HOLD);
}
/* The words sized to the phone (styles.css has each step). A question a little too long for two lines goes a little smaller to be on two (--iv-two), and words too wide for their
   line smaller to stay on it (careerFit). Where they still run to more lines than there is room for, all of them go a step smaller together (--iv-k), so that the three answers
   stay alike, and only then is what the answers do set closer (.close, in another language: English never needs it). Last, an answer on three lines has more of its button, with
   what it does on two lines instead (.more), if that leaves it fewer. */
const IV_STEPS = [[1], [0.95], [0.9], [0.85], [0.9, 1], [0.85, 1], [0.8, 1], [0.75, 1], [0.7, 1], [0.65, 1]], IV_TWO = [1, 0.96, 0.92, 0.88, 0.85, 0.81, 0.77, 1];   // IV_TWO: the last, back as it was
function ivFit() {
  const c = $('iv'), all = sel => [...c.querySelectorAll(sel)], boxes = all('.iv-fit'), says = all('.iv-say'), qs = all('.iv-q');
  const wide = e => e.scrollWidth > e.clientWidth + 1, over = () => says.some(wide) || boxes.some(b => wide(b) || b.scrollHeight > b.clientHeight + 1);
  const more = (s, on) => { const b = s.closest('[data-iv]'); b.classList.toggle('more', on); for (const chip of b.querySelectorAll('.cr-chip')) ivChip(chip); };
  for (const s of says) more(s, false);
  for (const [k, close] of IV_STEPS) {
    c.style.setProperty('--iv-k', String(k)); c.classList.toggle('close', !!close);
    for (const q of qs) { q.style.fontSize = ''; for (const two of IV_TWO) { q.style.setProperty('--iv-two', String(two)); if (ivLines(q).length < 3) break; } }
    for (const chip of all('.cr-chip')) ivChip(chip);
    careerFit(c); if (!over()) break;
  }
  for (const s of says) { const n = ivLines(s).length; if (n > 2) { more(s, true); if (over() || ivLines(s).length >= n) more(s, false); } }
}
/* The lines an element's words are on, each as wide as it is: one line may be several pieces (Japanese, careerWbr). */
function ivLines(e) {
  const r = document.createRange(), L = new Map(); r.selectNodeContents(e);
  for (const q of r.getClientRects()) { const y = Math.round(q.top), at = L.get(y) || [q.left, q.right]; L.set(y, [Math.min(at[0], q.left), Math.max(at[1], q.right)]); }
  return [...L.values()].map(([a, b]) => b - a);
}
/* What an answer does, too long for its line, goes on two with its box drawn in round them: left alone it would stand as wide as the room there was. */
function ivChip(chip) {
  chip.style.width = ''; const lines = ivLines(chip), box = chip.getBoundingClientRect().width;
  if (lines.length > 1 && box > 0) chip.style.width = Math.ceil(Math.max(...lines)) + 1 + box - chip.clientWidth + 2*parseFloat(getComputedStyle(chip).paddingLeft) + 'px';
}
/* An answer given: what it did, on the same card. One the rules no longer take (never left on a question with no way off it): on to the result. */
function ivPick(i) {
  if (!ivUp || ivUp.step !== 'ask') return false;
  const said = hcIvPick(i); if (!said) return ivDone();
  ivUp.said = said; menuSound('press'); ivStep('said');
  return true;
}
/* Put away, by whatever it was over going, or after Continue or No Comment (ivDone: then the result's Next lights up for a controller or the keyboard). */
function hcIvShut() {
  if (!ivUp) return false;
  ivUp = null; $('m-interview').hidden = true; $('s-coach-result').inert = false;
  return true;
}
function ivDone() {
  if (!hcIvShut()) return false;
  const next = $('hr-go'); if (focusEl) setFocus(next); else if (lastPress === 'key' && next.focus) next.focus();
  return true;
}
$('m-interview').addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.preventDefault) e.preventDefault(); });   // a key held down is one press, as on Squad
window.addEventListener('keydown', e => {              // Escape, as the talk has it: menus leave it to each card for one player
  if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !ivUp || ivUp.step !== 'said' || (typeof navLayer === 'function' && navLayer() !== $('m-interview'))) return;
  if (e.preventDefault) e.preventDefault();
  ivDone();
});
if (window.addEventListener) window.addEventListener('resize', () => { if (ivUp) ivFit(); });
$('m-interview').hidden = true;                        // closed until asked for (the tools' stand-in elements start open)
DEFAULT_FOCUS['m-interview'] = () => [...$('iv').querySelectorAll('.btn')][0] || null;

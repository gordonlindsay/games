/* ---------- the Union card ----------
   Settings' Union button, which wears the union's shirt and its own name, opens a card of the unions (UNIONS, src/lang.js). The one chosen is
   kept and the page loads again in its language and with its advice, since some words are drawn only once as the game opens. The device's own
   union, chosen here, is kept as no choice at all, so the game goes on following the device. Built as Make Farnham My Team? is (linkAsk, src/ui-menus.js): the rest inert, a
   controller's ring kept, Escape and B as Back. */
let langCard = null;                                         // the open card: { back, ring, inert }
let langReload = () => { try { window.location.reload(); } catch (e) { /* no page: the tools */ } };
const langButtons = () => [...$('lang-list').children, $('lang-back')];
function langHome() { const u = union(); $('lang-now').textContent = u.name; $('lang-now').lang = u.lang; $('lang-shirt').innerHTML = jersey(unionKit(u)); }   // from renderHome
function langOpen() {
  if (langCard) langClose();
  const pad = lastDev === 'pad', act = document.activeElement || null, ring = pad && focusEl ? focusEl : null;
  langCard = { back:ring || act, ring:!!ring, inert:[] };
  const m = $('m-lang'), body = document.body;
  $('lang-list').innerHTML = UNIONS.map(u => `<button class="btn" data-union="${u.id}" lang="${u.lang}" aria-pressed="${u.id === unionId}">${jersey(unionKit(u))}<span>${u.name}</span></button>`).join('');
  if (pad && act && act.blur) act.blur();
  if (body && body.children) for (const el of body.children) if (el !== m && el.id !== 'rotate' && !el.inert) { el.inert = true; langCard.inert.push(el); }   // Turn Your Phone Sideways stays live
  m.hidden = false;
  confirmArm();                                              // the tap that opened it, read twice, chooses nothing
  const at = DEFAULT_FOCUS['m-lang']();
  if (pad) setFocus(at); else { setFocus(null); if (at && at.focus) at.focus(); }
}
function langClose() {
  const g = langCard; if (!g) return;
  langCard = null;
  $('m-lang').hidden = true; setFocus(null);
  for (const el of g.inert) el.inert = false;
  if (g.ring) setFocus(g.back); else if (g.back && g.back.focus) g.back.focus();
}
function langChoose(id) {
  if (!unionOf(id)) return;
  if (id === unionDevice()) delete settings.union; else settings.union = id;
  save(); langClose();
  if (id === unionId) return;
  if (typeof playersQuiet === 'function') playersQuiet();   // the game's own reload: Who's Playing? is not asked again after it (src/ui-players.js, 20 Dec 2026)
  if (typeof nativeOn === 'function' && nativeOn()) nativeFlush(1500).then(() => langReload());   // the app: the copy in Preferences first, so a family's other players' saves are never behind it (native.js)
  else langReload();
}
$('b-lang').addEventListener('click', langOpen);
$('lang-back').addEventListener('click', langClose);
$('lang-list').addEventListener('click', e => { const b = e.target && e.target.closest ? e.target.closest('[data-union]') : null; if (b && langCard && !confirmSoon()) langChoose(b.dataset.union); });
$('m-lang').hidden = true;                                   // closed until asked for (the test harness's stand-in elements start open)
DEFAULT_FOCUS['m-lang'] = () => langButtons().find(b => b.dataset && b.dataset.union === unionId) || $('lang-back');
window.addEventListener('keydown', e => {                  // while the card is open no key reaches the game: Escape is Back, the arrows go along the buttons
  if (!langCard) return;
  if (e.stopPropagation) e.stopPropagation();
  const step = { ArrowLeft:-1, ArrowUp:-1, ArrowRight:1, ArrowDown:1 }[e.key];
  if (e.key === 'Escape') langClose();
  else if (step) { const l = langButtons(), b = l[clamp(l.indexOf(document.activeElement) + step, 0, l.length - 1)]; if (b && b.focus) b.focus(); if (focusEl) setFocus(b); }
  else return;
  if (e.preventDefault) e.preventDefault();
}, true);

/* ---------- the Language card ----------
   Settings' Language button, which wears the language the game is in by its own name, opens a card of the five (src/lang.js). The one chosen is
   kept and the page loads again in it, since some words are drawn only once as the game opens. The device's own language, chosen here, is kept as no
   choice at all, so the game goes on following the device. Built as Make Farnham My Team? is (linkAsk, src/ui-menus.js): the rest inert, a
   controller's ring kept, Escape and B as Back. */
let langCard = null;                                         // the open card: { back, ring, inert }
let langReload = () => { try { window.location.reload(); } catch (e) { /* no page: the tools */ } };
const langButtons = () => [...$('lang-list').children, $('lang-back')];
function langHome() { $('lang-now').textContent = (LANGS.find(l => l[0] === langCode) || LANGS[0])[1]; }   // from renderHome
function langOpen() {
  if (langCard) langClose();
  const pad = lastDev === 'pad', act = document.activeElement || null, ring = pad && focusEl ? focusEl : null;
  langCard = { back:ring || act, ring:!!ring, inert:[] };
  const m = $('m-lang'), body = document.body;
  $('lang-list').innerHTML = LANGS.map(([code, name]) => `<button class="btn" data-lang="${code}" lang="${code}" aria-pressed="${code === langCode}">${name}</button>`).join('');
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
function langChoose(code) {
  if (!LANGS.some(l => l[0] === code)) return;
  if (code === langDevice()) delete settings.lang; else settings.lang = code;
  save(); langClose();
  if (code !== langCode) langReload();
}
$('b-lang').addEventListener('click', langOpen);
$('lang-back').addEventListener('click', langClose);
$('lang-list').addEventListener('click', e => { const b = e.target && e.target.closest ? e.target.closest('[data-lang]') : null; if (b && langCard && !confirmSoon()) langChoose(b.dataset.lang); });
$('m-lang').hidden = true;                                   // closed until asked for (the test harness's stand-in elements start open)
DEFAULT_FOCUS['m-lang'] = () => langButtons().find(b => b.dataset && b.dataset.lang === langCode) || $('lang-back');
window.addEventListener('keydown', e => {                  // while the card is open no key reaches the game: Escape is Back, the arrows go along the buttons
  if (!langCard) return;
  if (e.stopPropagation) e.stopPropagation();
  const step = { ArrowLeft:-1, ArrowUp:-1, ArrowRight:1, ArrowDown:1 }[e.key];
  if (e.key === 'Escape') langClose();
  else if (step) { const l = langButtons(), b = l[clamp(l.indexOf(document.activeElement) + step, 0, l.length - 1)]; if (b && b.focus) b.focus(); if (focusEl) setFocus(b); }
  else return;
  if (e.preventDefault) e.preventDefault();
}, true);

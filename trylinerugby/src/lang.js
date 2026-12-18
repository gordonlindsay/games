'use strict';
/* =========================================================
   Languages: English, French, Spanish, Italian and Japanese.
   The game is written in English, and an English phrase is its own key: T_('Half Time') is 'Half Time' in English and the line for it in
   src/lang-fr.js, lang-es.js, lang-it.js or lang-ja.js otherwise. A phrase with no line shows in English, never blank.
   - T_(phrase, ...values): the phrase as shown, with {0}, {1} filled in. A whole sentence is one phrase, so each language keeps its own
     word order: never glue translated pieces together. A word with two meanings carries a note after ##, which is never shown:
     T_('Back##button'), T_('Back##position').
   - TN_(n, one, many, ...values): a count. {0} is n, {1} on are the values.
   - K_(phrase): marks a phrase kept in data, so tools/lang.mjs finds it. It changes nothing; T_ turns it into the language where it is shown.
   - sideName(team): a side's name as shown. The nations, the Home Nations and the Legends have a translation, and so has the Women or Minis
     after any of the game's own sides; a club keeps its name, and a side or a player someone has named is never looked up.
   - langNum(n): a number with the language's own separator.
   The rules the code keeps to: data, saves, ids and every comparison stay English, and T_ is called where a phrase is drawn, never as the
   game loads (the language is read from the save in boot.js, after the app has put a lost save back). In English T_ hands back the very
   text it was given, so the English game is the one it always was. Nothing here draws a random number.
   ========================================================= */
const LANGS = [['en', 'English'], ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano'], ['ja', '日本語']];
const LANG_WORDS = {};                                      // filled by src/lang-<code>.js: { 'English phrase':'its line' }
let langCode = 'en', langMissed = null;                     // langMissed: a Set while a tool is listening for phrases with no line
const K_ = phrase => phrase;
const langBare = s => { const i = s.indexOf('##'); return i < 0 ? s : s.slice(0, i); };
const langFill = (s, values) => (values.length ? s.replace(/\{(\d)\}/g, (hole, i) => (i < values.length ? values[i] : hole)) : s);
function langLook(key) {                                    // a phrase's line, or its English
  if (langCode === 'en') return langBare(key);
  if (langCode === 'xx') return key && !key.includes('⟦') ? '⟦' + langBare(key) + '⟧' : langBare(key);   // the tools' test language: every phrase that went through T_ shows its brackets
  const words = LANG_WORDS[langCode];
  if (words && Object.hasOwn(words, key)) return words[key];
  if (langMissed) langMissed.add(key);
  return langBare(key);
}
function T_(phrase, ...values) { return typeof phrase === 'string' ? langFill(langLook(phrase), values) : phrase; }
function TN_(n, one, many, ...values) { return langFill(langLook(n === 1 || (n === 0 && langCode === 'fr') ? one : many), [Number.isInteger(n) ? n : langNum(n), ...values]); }   // French counts none as one
const langLocale = () => ({ fr:'fr-FR', es:'es-ES', it:'it-IT', ja:'ja-JP' }[langCode] || 'en-GB');
const langNum = n => n.toLocaleString(langLocale());
function sideName(t) {
  const name = t ? t.name : '';
  if (langCode === 'en' || !t || t.custom) return name;
  if (t.legend) return legendName(t);
  const c = TEAM_CATS.find(x => x.id === t.cat), tag = c && c.tag && name.endsWith(c.tag) ? c.id : '', bare = tag ? name.slice(0, -c.tag.length) : name;
  const base = isNation(t) || t.id === CUP_TOUR_SIDE.id ? T_(bare) : bare;
  return tag === 'women' ? T_('{0} Women##side', base) : tag === 'minis' ? T_('{0} Minis##side', base) : base;
}
/* The device's language, if the game has it: the first of its list that it does, else English. */
function langDevice() {
  let list = [];
  try { list = navigator.languages && navigator.languages.length ? [...navigator.languages] : [navigator.language]; } catch (e) { list = []; }
  for (const l of list) { const code = String(l || '').toLowerCase().split('-')[0]; if (LANGS.some(x => x[0] === code)) return code; }
  return 'en';
}
/* choice: settings.lang, a code, or '' for the device's own. Sets the language and puts the page's own words (index.html) into it. */
function langSet(choice) {
  langCode = choice === 'xx' || LANGS.some(x => x[0] === choice) ? choice : langDevice();
  if (typeof document === 'undefined' || !document.documentElement) return langCode;
  if (langCode !== 'en') langPage(document.body);
  if (langCode !== 'en' && langCode !== 'xx') langWatch(document.body);
  try { document.documentElement.lang = langCode === 'xx' ? 'en' : langCode; } catch (e) { /* a stub page */ }
  return langCode;
}
/* Words too long for their place, in another language only: their size stepped down a pixel at a time until fits() holds, to a floor. English
   is never touched: it was laid out for its own words, so the English game draws as it always did. fits() defaults to the words inside el's
   own box. Nothing without a layout (the tools' stand-in page) is measured. */
function langFit(el, floor = 10, fits) {
  if (langCode === 'en' || !el || !el.style || typeof getComputedStyle !== 'function' || typeof el.scrollWidth !== 'number' || !el.getClientRects().length) return;
  el.style.fontSize = '';
  const ok = fits || (() => el.scrollWidth <= el.clientWidth + 0.5);
  let px = parseFloat(getComputedStyle(el).fontSize) || 0;
  while (px > floor && !ok()) { px -= 1; el.style.fontSize = px + 'px'; }
}
const langMeet = (a, b) => !!a && !!b && a.width > 0 && b.width > 0 && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;   // two boxes overlap
/* Everywhere else: any words that run past their own box, or past the button, card or panel they sit in, are stepped down a pixel at a time
   to 70% of their size (never under 10px), as they land on the page or as their screen or card is shown. Only in French, Spanish, Italian
   and Japanese: the watcher is never set up in English (nor in the bracket test language), so nothing in the English game is measured or
   changed. Each element's own size is put back first when its words change, so a shorter line is drawn at full size again. */
let langWatching = null;
const langShrunk = new WeakMap();                     // element -> its own inline font-size before the fitter changed it
function langWatch(root) {
  if (langWatching || !root || typeof MutationObserver !== 'function' || typeof getComputedStyle !== 'function') return;
  langWatching = new MutationObserver(list => {
    const todo = new Set();
    for (const m of list) {
      const t = m.type === 'characterData' ? m.target.parentElement : m.target;
      if (t && t.nodeType === 1) todo.add(langScope(t));   // the whole button or card, so words shrunk together grow back together
    }
    for (const t of todo) langFitAll(t);
  });
  langWatching.observe(root, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['hidden'] });
  langFitAll(root);
}
const langPainted = (e, k) => e.tagName === 'BUTTON' || (k.backgroundColor !== 'rgba(0, 0, 0, 0)' && k.backgroundColor !== 'transparent') || k.backgroundImage !== 'none' || parseFloat(k.borderTopWidth) > 0;
function langInk(el, k) {                             // the box of el's own words, the letters without the line's leading
  const size = parseFloat(k.fontSize) || 16; let L = 1e9, T = 1e9, R = -1e9, B = -1e9;
  for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) {
    const r = document.createRange(); r.selectNodeContents(n);
    for (const q of r.getClientRects()) { if (q.width < 0.5 || q.height < 0.5) continue; const t = Math.max(0, (q.height - size*0.78)/2); L = Math.min(L, q.left); R = Math.max(R, q.right); T = Math.min(T, q.top + t); B = Math.max(B, q.bottom - t); }
  }
  return R > L ? { left:L, right:R, top:T, bottom:B } : null;
}
function langOver(el) {                               // how far el's words run past their box: { x, y, box }, box the button, card or panel they sit in
  const k0 = getComputedStyle(el), I = langInk(el, k0);
  if (!I) return { x:0, y:0, box:null };
  const past = b => Math.max(b.left - I.left, I.right - b.right);
  let x = Math.max(0, -I.left, I.right - innerWidth), y = 0;
  for (let e = el; e && e !== document.body; e = e.parentElement) {
    const k = e === el ? k0 : getComputedStyle(e);
    if (k.display === 'inline' || k.display === 'contents') continue;
    const b = e.getBoundingClientRect(), s = e.offsetWidth ? b.width/e.offsetWidth || 1 : 1;   // a card's pop-in scale, taken out
    const pad = { left:b.left + parseFloat(k.borderLeftWidth)*s, right:b.right - parseFloat(k.borderRightWidth)*s, top:b.top + parseFloat(k.borderTopWidth)*s, bottom:b.bottom - parseFloat(k.borderBottomWidth)*s };
    const sx = /auto|scroll/.test(k.overflowX), sy = /auto|scroll/.test(k.overflowY);
    if (/hidden|clip/.test(k.overflowX)) x = Math.max(x, past(pad)/s);
    if (/hidden|clip/.test(k.overflowY)) y = Math.max(y, Math.max(pad.top - I.top, I.bottom - pad.bottom)/s);
    if (sx || sy) return { x, y, box:null };          // a list made to scroll: its words are reached by scrolling
    if (langPainted(e, k)) {
      const inner = { left:pad.left + parseFloat(k.paddingLeft)*s, right:pad.right - parseFloat(k.paddingRight)*s };
      return { x:Math.max(x, past(inner)/s), y:Math.max(y, Math.max(b.top - I.top, I.bottom - b.bottom)/s), box:e };
    }
    if (e === el) x = Math.max(x, past(b)/s);
  }
  return { x, y, box:null };
}
const langWords = root => [root, ...root.querySelectorAll('*')].filter(e => !/^(CANVAS|SCRIPT|STYLE|svg|SVG|INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()) && e.getClientRects().length);
function langShrink(els) {                            // one step smaller for each that is above its floor: true if any could
  let any = false;
  for (const el of els) {
    if (!langShrunk.has(el)) langShrunk.set(el, { was:el.style.fontSize, full:parseFloat(getComputedStyle(el).fontSize) || 16 });
    const f = langShrunk.get(el), px = parseFloat(getComputedStyle(el).fontSize) || f.full, floor = Math.max(10, Math.round(f.full*0.7));
    if (px - 1 >= floor) { el.style.fontSize = (px - 1) + 'px'; any = true; }
  }
  return any;
}
function langScope(t) {                              // the button, card or panel round t, short of a list that scrolls
  for (let e = t; e && e !== document.body; e = e.parentElement) {
    const k = getComputedStyle(e);
    if (/auto|scroll/.test(k.overflowX + k.overflowY)) return t;
    if (langPainted(e, k)) return e;
  }
  return t;
}
function langFitAll(root) {
  if (!root.isConnected || !root.getClientRects().length) return;   // hidden: fitted when it is shown
  for (const el of [root, ...root.querySelectorAll('*')]) if (langShrunk.has(el)) { el.style.fontSize = langShrunk.get(el).was; langShrunk.delete(el); }
  const done = new Set();
  for (const el of langWords(root)) {
    if (done.has(el)) continue;
    let o = langOver(el);
    if (o.x <= 1 && o.y <= 1) continue;
    const group = o.y > 1 && o.box ? langWords(o.box) : [el];   // too tall for its card: everything in the card a step smaller together
    group.forEach(e => done.add(e));
    for (let n = 0; n < 40 && (o.x > 1 || o.y > 1) && langShrink(o.y > 1 ? group : [el]); n++) o = langOver(el);
  }
}
const LANG_ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
/* The words written in index.html: each run of text and each label that has a line of its own. data-note gives an element's words their note
   (the ## of T_). Run once, before anything is drawn over them. */
function langPage(root) {
  if (!root || typeof document.createTreeWalker !== 'function') return;
  const walk = document.createTreeWalker(root, 5), seen = [];   // 5: elements and text
  for (let n = walk.currentNode; n; n = walk.nextNode()) seen.push(n);
  for (const n of seen) {
    const el = n.nodeType === 1 ? n : n.parentElement, note = el && el.dataset && el.dataset.note ? '##' + el.dataset.note : '';
    if (n.nodeType === 1) { for (const a of LANG_ATTRS) { const v = n.getAttribute(a); if (v && /[A-Za-z]/.test(v)) n.setAttribute(a, T_(v + note)); } continue; }
    if (/^(SCRIPT|STYLE)$/.test(el.tagName)) continue;
    const text = n.nodeValue, bare = text.trim();
    if (/[A-Za-z]/.test(bare)) n.nodeValue = text.replace(bare, () => T_(bare + note));
  }
}

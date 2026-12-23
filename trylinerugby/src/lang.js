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
const langPlural = (n, one, many) => (n === 1 || (n === 0 && langCode === 'fr') ? one : many);   // French counts none as one
function TN_(n, one, many, ...values) { return langFill(langLook(langPlural(n, one, many)), [Number.isInteger(n) ? n : langNum(n), ...values]); }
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
/* Unions. The player picks the rugby union they play under, not a language (the owner, 2026-12-18: "Choose union rather than language per
   se"): Argentina and Spain both speak Spanish, Scotland and Ireland English, and each union has its own rules for children and head knocks.
   A union brings its language, its wind units and its advice in For Grown-Ups. Each is shown by its own name in its own language, with the
   game's shirt for it (never a union's crest, which is the union's own mark): a nation's kit, or its own here for Spain, which has no side.
   settings.union is the choice; without one, the device's: its language and region (es-AR is Argentina, en-IE Ireland), else its language's
   own union, else England. Scotland and Wales cannot be told from the device's en-GB: they are chosen. */
const UNIONS = [
  { id:'ENG', name:'England', lang:'en', mph:true },
  { id:'SCO', name:'Scotland', lang:'en', mph:true },
  { id:'WAL', name:'Wales', lang:'en', mph:true },
  { id:'IRE', name:'Ireland', lang:'en' },
  { id:'FRA', name:'France', lang:'fr' },
  { id:'ITA', name:'Italia', lang:'it' },
  { id:'ESP', name:'España', lang:'es', kit:'#c8102e', trim:'#f2b01e' },
  { id:'ARG', name:'Argentina', lang:'es' },
  { id:'JPN', name:'日本', lang:'ja' },
  { id:'NZL', name:'New Zealand', lang:'en' },
  { id:'AUS', name:'Australia', lang:'en' },
  { id:'RSA', name:'South Africa', lang:'en' },
  { id:'FIJ', name:'Fiji', lang:'en' },
  { id:'TGA', name:'Tonga', lang:'en' },
  { id:'SAM', name:'Samoa', lang:'en' },
  { id:'CDN', name:'Canada', lang:'en' },
  { id:'USA', name:'USA', lang:'en', mph:true },
];
const UNION_REGION = { GB:'ENG', IE:'IRE', NZ:'NZL', AU:'AUS', ZA:'RSA', FJ:'FIJ', TO:'TGA', WS:'SAM', CA:'CDN', US:'USA', FR:'FRA', IT:'ITA', ES:'ESP', AR:'ARG', JP:'JPN' };   // Tonga and Samoa: their own nations' rows (NAT_MORE, src/data.js), taken out with them
const UNION_OF_LANG = { en:'ENG', fr:'FRA', it:'ITA', es:'ESP', ja:'JPN' };
let unionId = 'ENG';
const unionOf = id => UNIONS.find(u => u.id === id) || null;
const union = () => unionOf(unionId) || UNIONS[0];
const windMph = () => !!union().mph;                        // the UK's and the USA's wind in miles an hour, everyone else's in km/h
const unionKit = u => (typeof NATIONS !== 'undefined' && NATIONS.find(n => n.id === u.id)) || u;
function unionDevice() {
  let list = [];
  try { list = navigator.languages && navigator.languages.length ? [...navigator.languages] : [navigator.language]; } catch (e) { list = []; }
  for (const l of list) {
    const parts = String(l || '').split(/[-_]/), code = parts[0].toLowerCase(), region = (parts.slice(1).find(p => /^[A-Za-z]{2}$/.test(p)) || '').toUpperCase();
    if (!UNION_OF_LANG[code]) continue;
    const u = unionOf(UNION_REGION[region]);
    return u && u.lang === code ? u.id : UNION_OF_LANG[code];
  }
  return 'ENG';
}
/* choice: settings.union, a union's id, or none for the device's. Sets the union, and with it the language (langSet). */
function unionSet(choice) { unionId = unionOf(choice) ? choice : unionDevice(); const code = langSet(union().lang); unionPage(); return code; }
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
   to 70% of their size (never under 10px; a label of 12px or less to 9px), as they land on the page or as their screen or card is shown. Only in French, Spanish, Italian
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
  /* and again when the room changes, which no word does: a turn of the phone, the iPhone's safe areas arriving after the first
     frame (Skill Games fitted to the wider tile, then cut short), the fonts finishing loading */
  let again = 0;
  const refit = () => { if (again) return; again = (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : setTimeout)(() => { again = 0; langFitAll(root); }); };
  if (typeof addEventListener === 'function') addEventListener('resize', refit);
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) document.fonts.ready.then(refit, () => {});
  setTimeout(refit, 500);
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
/* Words only a screen reader has, in a box of a pixel (.sr, .hz-sr): never measured. They run past it by nature, and everything on the screen
   shrank with them (the review of Club 5: the market after a first signing). */
const langUnseen = el => { for (let e = el; e && e !== document.body; e = e.parentElement) if (e.offsetWidth <= 1 && e.offsetHeight <= 1 && getComputedStyle(e).position === 'absolute') return true; return false; };
function langOver(el) {                               // how far el's words run past their box: { x, y, box }, box the button, card or panel they sit in
  const k0 = getComputedStyle(el), I = langUnseen(el) ? null : langInk(el, k0);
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
    const f = langShrunk.get(el), k = getComputedStyle(el), px = parseFloat(k.fontSize) || f.full, floor = f.full <= 12 ? 9 : Math.max(10, Math.round(f.full*(parseFloat(k.getPropertyValue('--fit-floor')) || 0.7)));   // --fit-floor: a place that may go further (styles.css)   // a small label may go to 9px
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
    if (done.has(el) || langUnseen(el)) continue;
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
    if (el && el.closest && el.closest('[translate="no"]')) continue;   // the TryLine wordmark: the game's name in every language
    if (n.nodeType === 1) { for (const a of LANG_ATTRS) { const v = n.getAttribute(a); if (v && /[A-Za-z]/.test(v)) n.setAttribute(a, T_(v + note)); } continue; }
    if (/^(SCRIPT|STYLE)$/.test(el.tagName)) continue;
    const text = n.nodeValue, bare = text.trim();
    if (/[A-Za-z]/.test(bare)) n.nodeValue = text.replace(bare, () => T_(bare + note));
  }
}

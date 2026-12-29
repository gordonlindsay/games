// How a page works, behind its ?, or Help with This Page behind the cog on the pages with Manage's bar (src/page-help.js, src/ui-manage-nav.js; the owner, 26 Dec 2026, on a line over Staff & Ground: "Remove the subtext here. It can pop up as a hint if needed for the overall page
// otherwise it's clutter. Remove similar elsewhere and have a ? That a user can press if needed. For a first time user it can pop up as a hint here instead").
// THE RULE (AGENTS.md): a page says what is: numbers, names, news, what a choice does, and on a button that cannot be pressed why not or when, in a few words. It never says how it works:
// that is behind the page's ?, or in Menu. So no line on a page of Manage is a sentence, seven words or more, or five or more with a full stop, but where a sentence is the news itself (MAY, below, is
// the whole list). A new one fails this, with the page, the words and the rule.
// Headless, seeded:
//   1. the table (PAGE_HELP) as it is written: a page's name, its one hint and its rows, a word or two and a line each; every phrase marked for the languages, short, with no em dash, no arrow
//      and no he or she for a player
//   2. every data-help in index.html and src/, and every page the cog's Help names, is a page there is, and every page there is has one
//   3. settings.helped: cleaned as the other lists are, kept in the save, a save from before it opened, emptied with the tutorial's (tutReset)
//   4. the hint, with the check holding the clock: once a page, a moment after it is up, gone by itself; none with Hints off, over a card or on a page already left, and then it waits
//   5. every page of Manage, as a club on the full game, on Juniors, on Minis, of your own, warned and in the red, a nation and both jobs have it: THE RULE over every line of it, and its ?,
//      or its Help behind the cog, pressed: the page's name and its rows, every row's condition and numbers run
// and in the browser (TRYLINE_PLAYWRIGHT=1):
//   6. THE RULE over what is drawn: every moment tools/lang-screens.mjs has of Manage
//   7. at five phone sizes, two of them with an iPhone's margins, on every page with a ?, or with its help behind the cog: the first time, its hint under the ? or the cog and pointing at it, whole; the next press puts it away and still
//      does what it was for; never a second time; the ? itself 44px, its card whole with no scroll, nothing cut and nothing under 11px, and nothing behind it to press
//   8. what puts a hint away: a press on it (and nothing else pressed), a key, the page left, a turn of the phone, nine seconds; none with Hints off, nor over a card; said once
//   9. the ?, here Menu and its Help, by touch, by the keyboard and with a controller; Close, Escape, a controller's B and Android's Back, each with the focus back on the ?
//  10. a button that cannot be pressed yet (phOff): dashed, with why on it, pressed by nothing and reached by nobody's ring
// node tools/page-help.mjs        (SEED 7; SUITE_PART=1/2 every other size, as GitHub shares them out, 6 in the first; HELP_SIZES=568x320 one size; VERBOSE=1 lists every check, SHOTS=dir keeps pictures)
import fs from 'node:fs';
import { langs, mine, firstPart } from './langs.mjs';
import { phrases, scan } from './lang.mjs';
process.env.SEED ??= '7';
const { T, fireDoc } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, here = new URL('../', import.meta.url), file = f => fs.readFileSync(new URL(f, here), 'utf8');
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const few = (list, n = 6) => (list.length ? `: ${list.length}, ${list.slice(0, n).join(' | ')}` : '');
const memory = {}, KEY = 'tryline.v1';
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
const settings = D.settings(), setAge = v => { T.profile.get().age = v; }; D.CONFIRM.gap = -1; settings.played = 99; settings.kids = false; settings.diff = 1; setAge('adult'); T.store.setTier('full'); T.seasonRun.HX.hand = true;

/* ---------- THE RULE ---------- */
const RULE = 'a page says what is, never how it works: that goes behind its ? (PAGE_HELP, src/page-help.js), or in a few words on the thing itself (AGENTS.md)';
/* Where a sentence is the news, or somebody speaking: [the place, by its path on the page, and what it is, and where a place has more than one kind of line, how that one starts]. The whole list: a place is added here only where the line says what is. */
const MAY = [
  [/^#hx-world$/, 'the league\'s news on a result in Skip Ahead: other clubs\' moves and results'],
  [/^#hr-news\b|\.hx-news\b|^#hx-matter$|^#(hg|cv|hv|cw)-line$|\.hv-press\b|\.hy-news\b|^#hg-body\b.*\.hg-names\b|\.mk-said\b|\.sp-said\b|^#hz-note\b/, 'news: a result, the season\'s end, the sack, what was just done'],
  [/^#hw-/, 'a match being watched'], [/^#hkt?-line$/, 'the target: what it takes to go through'],
  [/\.hq-why\b|\.hn-(say|lean|rule)\b/, 'a player: their mood, their character, what their shirt and their star ask of them'],
  [/\.hn-line\b/, 'what a player gained last year, and from your coaching', /^Last Year /],
  [/\.sc-why\b|\.tc-(tip|does)\b/, 'what a scout says of this match, and what the choice just made does'],
  [/^#cq-/, 'a dilemma'], [/^#tk-/, 'a team talk'], [/^#cc-/, 'The Call, and what Not Yet does'], [/^#mg-(club|nation)\b/, 'the choice of a job, each in a line'],
  [/\.mk-risk\b|\.mk-pair\b|\.ci-rule\.warn\b/, 'a warning that stands, and what a sale or a release ends'], [/\.mk-off\b|\.hz-at\b/, 'why not, in the place of the button'],
  [/^#(mk|dl)-side>p\.mk-left\b/, 'the partnership a sale or a release ends', /^Ends a /],
  [/^#mk-side>p\.mk-left\b/, 'who is left at the shirt'], [/^#mk-shut$/, 'when the window opens, the page\'s only news while it is shut'], [/^#wk-tix>p\.lbl\b/, 'the next home game, and what an event raised'],
];
/* The words a line has: a side's name is one, and so is a list of players. */
const plain = t => t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&middot;/g, '·').replace(/[\u00a0\s]+/g, ' ').trim();
const NAMES = (() => { const all = [...X.ALL_TEAMS, ...X.NATIONAL.flat(), ...(C.world().byId ? C.world().byId.values() : [])].flatMap(t => [t.name, X.listName(t), t.name + ' Women']).filter(n => n && n.includes(' ')); return new RegExp(`(?<![\\p{L}])(?:${[...new Set(all)].sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}])`, 'gu'); })();
const count = t => t.replace(NAMES, 'Side').replace(/\p{Lu}[\p{L}’'-]+(?:, \p{Lu}[\p{L}’'-]+)+/gu, 'Names').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const sentence = part => { const n = count(part); return n >= 7 || (n >= 5 && /[.!?]$/.test(part)); };
/* The parts of a line that break THE RULE where it stands. at: its path on the page. */
const breaks = (at, line) => (MAY.some(([re, , words]) => re.test(at) && (!words || words.test(line))) ? [] : line.split(' · ').map(p => p.trim()).filter(sentence));
const broken = new Map(), tell = (page, who, at, words) => { const k = `${page} "${words}"`; if (!broken.has(k)) broken.set(k, { at, who:[] }); if (!broken.get(k).who.includes(who)) broken.get(k).who.push(who); };
/* Each of them once, with where it was met: the page, the words and the rule. */
const theRule = (how, more) => { for (const [k, b] of broken) console.log(`FAIL ${k}, at ${b.at}, met by ${b.who[0]}${b.who.length > 1 ? ` and ${b.who.length - 1} more` : ''}: ${RULE}`); ok(!broken.size, `THE RULE, ${how}: ${broken.size ? `${broken.size} lines on the pages of Manage say how something works (above)` : `no line on a page of Manage says how it works (${more})`}`); broken.clear(); };

/* ---------- 1. the table ---------- */
/* PAGE_HELP as it is written. The game keeps it to itself, so its own lines are read: K_ notes each phrase it is given, and a name of the game's (CLUBW) is only ever wanted inside a row's own
   functions, which 5 runs for real, by the ? itself. */
const SRC = file('src/page-help.js'), HTML = file('index.html'), marked = new Set(), early = [];
const TABLE = (() => {
  const a = SRC.indexOf('const PAGE_HELP = {'), b = SRC.indexOf('\n};', a); if (a < 0 || b < 0) return null;
  const any = new Proxy(function () {}, { get:(t, k) => (k === Symbol.iterator ? () => [][Symbol.iterator]() : k === Symbol.toPrimitive ? () => '?' : any), apply:() => any });
  const scope = new Proxy({}, { has:(t, k) => typeof k === 'string', get:(t, k) => (typeof k !== 'string' ? undefined : k === 'K_' ? p => (marked.add(p), p) : k === 'T_' || k === 'TN_' ? (...p) => { early.push(p.find(q => typeof q === 'string')); return any; } : any) });
  return new Function('scope', `with (scope) { return ${SRC.slice(a + 'const PAGE_HELP = '.length, b + 2)}; }`)(scope);
})();
const IDS = Object.keys(TABLE || {}), bare = s => s.replace(/##.*$/s, ''), letters = s => bare(s).replace(/\{\d\}/g, '10').replace(/\s/g, '').length;
/* A card has three to five rows. Fewer where the page has fewer rules to tell: [the least in the table, the least on a card, why]. */
const FEWER = { board:[2, 1, 'how it judges you, and Union Watch until a nation has called'], history:[2, 2, 'the records, and the Hall of Fame'], duel:[2, 2, 'the one phone, and how the games are drawn'],
  leagues:[3, 2, 'no money on Minis and Kids'], money:[3, 2, 'on Juniors the money never runs out'], scout:[3, 2, 'a nation has no scout to better'] };
{
  ok(IDS.length > 0, `PAGE_HELP read from src/page-help.js: ${IDS.length} pages (${IDS.join(', ')})`);
  const bad = [], word = (id, what, s, most, stop) => {
    if (typeof s !== 'string' || !bare(s).trim()) { bad.push(`${id}: no ${what}`); return; }
    const t = bare(s), say = m => bad.push(`${id}, ${what} "${t}": ${m}`);
    if (!marked.has(s)) say('not marked for the languages (K_)');
    if (stop ? letters(s) > most : t.split(' ').length > most) say(stop ? `${letters(s)} letters, ${most} at the most` : `more than ${most} words`);
    if (stop !== /[.?]$/.test(t)) say(stop ? 'a line ends with a full stop' : 'a label has no full stop');
    if (/[\u2013\u2014]/.test(t)) say('a dash'); if (/[\u2190-\u21ff\u25b2-\u25c5\u2794-\u27bf\u2b00-\u2bff]|->/.test(t)) say('an arrow');
    if (/\b(he|she|his|her|hers|him|himself|herself|his\/her)\b/i.test(t)) say('he or she for a player: the name, or they');
    if (/[<>"]|&[a-z]+;| {2}/.test(t) || t !== t.trim()) say('something a screen cannot show');
  };
  for (const [id, P] of Object.entries(TABLE || {})) {
    word(id, 'name', P.name, 4, false); if (P.hint != null) word(id, 'hint', P.hint, 95, true);
    const rows = Array.isArray(P.rows) ? P.rows : []; if (rows.length < (FEWER[id] || [3])[0]) bad.push(`${id}: ${rows.length} rows`);
    for (const [k, line, when, vals] of rows) { word(id, 'row', k, 4, false); word(id, 'line', line, 95, true); if (when != null && typeof when !== 'function') bad.push(`${id}: a condition that is not one`); if (/\{\d\}/.test(String(line)) !== (typeof vals === 'function')) bad.push(`${id}, "${bare(String(line))}": its numbers and the places for them differ`); }
    const heads = rows.map(r => r[0]); if (new Set(rows.map(r => r[1])).size !== rows.length) bad.push(`${id}: a line twice`); void heads;
  }
  ok(!bad.length, `each with a name, a hint and rows: a word or two and a line, 95 letters at the most, marked for the languages, no dash, no arrow, nobody he or she${few(bad)}`);
  ok(!early.length, `none turned into a language as the game loads (T_ in the table)${few(early)}`);
  ok(IDS.every(id => typeof TABLE[id].hint === 'string') || IDS.some(id => TABLE[id].hint), 'and hints to show the first time');
}

/* ---------- 2. every ? is a page there is ---------- */
const USED = new Map(), use = (id, f) => { if (!USED.has(id)) USED.set(id, new Set()); USED.get(id).add(f); };
for (const f of ['index.html', ...JSON.parse(file('src/manifest.json')).map(n => 'src/' + n)]) {
  const s = f === 'index.html' ? HTML : file(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
  for (const m of s.matchAll(/data-help="([^"$]*)"/g)) use(m[1], f);
  for (const m of s.matchAll(/(?:\.dataset\.help\s*=(?!=)|setAttribute\('data-help',|\bhelp:)\s*([^;\n]+)/g)) for (const q of m[1].matchAll(/'([a-z][\w-]*)'/g)) if (IDS.includes(q[1]) || !/\bhelp:/.test(m[0])) use(q[1], f);
}
/* On the pages with Manage's bar the way in is Menu's Help with This Page (mnHelpId, src/ui-manage-nav.js): the pages it names, and 'key', the players' marks, which is no page of the table. */
{ const f = 'src/ui-manage-nav.js', at = file(f), fn = /const mnHelpId = [\s\S]*?\|\| ''\);/.exec(at); for (const m of fn ? fn[0].matchAll(/(?:: ?|\? )'([a-z][\w-]*)'/g) : []) if (m[1] !== 'key') use(m[1], f); ok(!!fn && USED.size > 8, 'Menu\'s list of them read'); }
{
  const none = [...USED].filter(([id]) => !IDS.includes(id)).map(([id, f]) => `${id} in ${[...f]}`), lone = IDS.filter(id => !USED.has(id));
  ok(!none.length, `every data-help is a page there is, and every page the cog's Help names (${USED.size} of them)${few(none)}`); ok(!lone.length, `and every page there is has its ?, or its Help behind the cog${few(lone)}`);
}

/* ---------- the pages as they are written, read with no browser ---------- */
/* The harness's stand-in page keeps what the game writes into an element and nothing of index.html's own markup, so each screen's section is read from there, and what has been written into an
   element since stands in the place of its own words. Each element's last writing is noted (when), so words left over from an earlier drawing of what it is in are not read as today's. */
const page0 = document.getElementById, kept = new WeakMap(); let writes = 0;
const $ = id => {
  const e = page0.call(document, id); if (kept.has(e)) return e;
  const s = { html:e.innerHTML || null, text:e.innerHTML ? null : e.textContent || null, when:0, hid:e.hidden, hidWhen:0, attr:{} }; kept.set(e, s);
  Object.defineProperties(e, {
    innerHTML:{ configurable:true, get:() => s.html ?? '', set(v) { s.html = String(v); s.text = null; s.when = ++writes; } },
    textContent:{ configurable:true, get:() => s.text ?? (s.html == null ? '' : plain(s.html.replace(/<[^>]*>/g, ' '))), set(v) { s.text = String(v); s.html = null; s.when = ++writes; } },
    hidden:{ configurable:true, get:() => s.hid, set(v) { s.hid = !!v; s.hidWhen = ++writes; } } });
  e.setAttribute = (k, v) => { s.attr[k] = String(v); }; e.removeAttribute = k => { delete s.attr[k]; }; e.getAttribute = k => s.attr[k] ?? null;
  return e;
};
document.getElementById = $;
/* Markup to a tree: { tag, at:{ its attributes }, kids:[nodes and runs of text] }. The game's own markup is regular, so this need not be a browser's. */
function tree(text) {
  const top = { tag:'', at:{}, kids:[] }, up = [top], lone = /^(br|hr|img|input|path|circle|ellipse|rect|line|use|polygon|polyline)$/;
  for (const m of text.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:[^>"]|"[^"]*")*?)(\/?)>|([^<]+)/g)) {
    if (m[5] != null) { up[up.length - 1].kids.push(m[5]); continue; } if (!m[2]) continue; const tag = m[2].toLowerCase();
    if (m[1]) { let i = up.length - 1; while (i && up[i].tag !== tag) i--; if (i) up.length = i; continue; }
    const n = { tag, at:Object.fromEntries([...m[3].matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(a => [a[1], a[2] ?? ''])), kids:[] }; up[up.length - 1].kids.push(n); if (!m[4] && !lone.test(tag)) up.push(n);
  }
  return top;
}
const SECTION = Object.fromEntries([...HTML.matchAll(/<section class="screen[^"]*" id="([^"]+)"[\s\S]*?<\/section>/g)].map(m => [m[1], tree(m[0]).kids[0]])), SCREENS = Object.keys(SECTION);
const CARDS = [...HTML.matchAll(/class="modal[^"]*" id="([^"]+)"/g)].map(m => m[1]), qsa = document.querySelectorAll;
document.querySelectorAll = sel => (sel === '.screen' ? SCREENS.map($) : sel === '.modal' ? CARDS.map($) : sel === '.screen, .modal' ? [...SCREENS, ...CARDS].map($) : qsa(sel));   // every screen and card of the page, so the one up is the only one up
for (const m of HTML.matchAll(/<[a-z][^>]*\bid="([^"]+)"[^>]*\shidden(?=[\s>])/g)) $(m[1]).hidden = true;
const on = () => SCREENS.filter(id => !$(id).hidden), card = () => CARDS.filter(id => !$(id).hidden);
/* What a screen shows: every line as { at:its path, text } and every ? as { id:its data-help, el:its own id }. A line is an element's own words with those of what stands in them (a coin, a bold
   word); a block inside it, or a button's second line, is a line of its own. */
const BLOCK = /^(p|div|li|ul|ol|h1|h2|h3|button|section|table|tr|td|th|tbody|thead|small|label|article|aside|nav)$/, name = k => k.tag + (k.at.class ? '.' + k.at.class.trim().split(/\s+/).filter(c => !/^(on|off|in|out|spent)$/.test(c)).join('.') : '');
function read(id) {
  const lines = [], helps = [];
  const go = (n, path, since) => {
    let kids = n.kids, hid = 'hidden' in n.at; const own = n.at.id, s = own && kept.get($(own));
    if (own) { if (since == null || s.hidWhen > since) hid = s.hid; if ((s.html != null || s.text != null) && s.when >= (since ?? 0)) { kids = s.html != null ? tree(s.html).kids : [s.text]; since = s.when; } }
    if (hid || /\b(sr|hz-sr)\b/.test(n.at.class || '')) return;
    const help = own && ($(own).dataset.help ?? s.attr['data-help']) || n.at['data-help']; if (help) helps.push({ id:help, el:own });
    const down = k => (k.at.id ? '#' + k.at.id : path + '>' + name(k));
    if (!kids.some(k => typeof k === 'string' && plain(k))) { for (const k of kids) if (typeof k !== 'string') go(k, down(k), since); return; }
    let words = ''; const within = list => { for (const k of list) if (typeof k === 'string') words += k; else if (BLOCK.test(k.tag) || k.at.id || /\bhsub\b/.test(k.at.class || '')) go(k, down(k), since); else if (!('hidden' in k.at)) within(k.kids); };
    within(kids); if (plain(words)) lines.push({ at:path, text:plain(words) });
  };
  go(SECTION[id], '#' + id, null); if ($(id).classList.contains('has-bar')) { const h = MENU_HELP[C.menuState().at.join('/')]; helps.length = 0; if (h) helps.push({ id:h, menu:true }); }   // its head, with its ?, is not drawn: Menu has it
  return { lines, helps };
}
/* A page with Manage's bar has its help in Menu, Help with This Page: whose, by where the menu says the page is. The players' pages, Squad and Team, have the Key there, which is no page of the table. */
const MENU_HELP = { 'home/leagues':'leagues', 'home/works':'works', 'home/board':'board', 'squad/market':'market', 'squad/deals':'deals', 'squad/train':'train', 'team/formation':'tactics', 'team/scout':'scout', 'fin/money':'money', 'fin/tix':'tix', 'fin/sponsors':'sponsors', 'fin/day':'day' };

/* ---------- 3. settings.helped ---------- */
{
  const has = () => JSON.stringify(settings.helped), one = IDS[0], two = IDS[1] || 'day';
  settings.helped = []; X.restore({ settings:{ helped:[one, 7, null, one, { a:1 }, [], 'x'.repeat(400), two, true, ''] } });
  ok(Array.isArray(settings.helped) && settings.helped.filter(v => v === one).length === 1 && settings.helped.includes(two) && settings.helped.every(v => typeof v === 'string' && v.length < 40), `junk in a save's list is dropped, each page once (${has()})`);
  settings.helped = []; const odd = []; for (const v of ['works', 5, null, { 0:'works' }, true]) { try { X.restore({ settings:{ helped:v } }); if (has() !== '[]') odd.push(JSON.stringify(v) + ' gave ' + has()); } catch (e) { odd.push(e.message); } } ok(!odd.length, `one that is no list leaves it empty${few(odd)}`);
  X.restore({ settings:{ helped:Array.from({ length:900 }, (_, i) => 'page' + i) } }); ok(settings.helped.length <= 60 && settings.helped.length < 900, `and one that never ends is cut (${settings.helped.length})`);
  settings.helped = [one]; X.save(); const kept1 = JSON.parse(memory[KEY]).settings.helped; settings.helped = []; X.restore(JSON.parse(memory[KEY])); ok(JSON.stringify(kept1) === JSON.stringify([one]) && has() === JSON.stringify([one]), 'kept in the save, and read back');
  settings.helped = []; const old = JSON.parse(memory[KEY]); delete old.settings.helped; X.restore(old); ok(has() === '[]' && !!settings.tut, 'a save from before it opens, with nothing helped yet');
  settings.helped = [one]; const tut = settings.tut.slice(); D.tutReset(); ok(has() === '[]' && JSON.stringify(JSON.parse(memory[KEY]).settings.helped) === '[]', 'the tutorial asked for again: the hints too, in the save as well'); settings.tut = tut;
}

/* ---------- the clubs and the nations ---------- */
/* Each is made by the game's own calls, with nothing here but its own names, so the browser makes the same ones (WORLD, below). club: seed, games played; o: { made } a club of your own. */
const WORLD = {
  bottom:seed => { const at = { union:'ENG', county:'SUR' }; return { ...at, seed, id:C.offersAt(C.floorFor(at), seed)[0] }; },
  club:(seed = 5, games = 3, o = {}) => { D.goHome(); H.set(null); C.job = null; const at = WORLD.bottom(seed); if (o.made) delete at.id; const j = C.start({ ...at, ...o }); C.mode = true; C.Q.n = C.Q.kids = 0; WORLD.games(j, games); return j; },
  games:(j, n = 99) => { C.mode = true; for (let g = 0; g < n && j.stage === 'tests'; g++) H.sim(); return j; },
  mid:(seed = 5) => { const j = WORLD.club(seed, 0); while (C.window(j) !== 'mid') H.sim(); j.funds = Math.round(9*C.unit(j)); return j; },   // the halfway window, with money
  summer:(seed = 5) => { const j = WORLD.club(seed, 0); for (let y = 0; y < 12; y++) { WORLD.games(j); j.board.strikes = 0; C.advance(); if (j.stage === 'sacked') { C.take(j.offers[0]); continue; } if (j.offered) C.callNotYet(); if (C.bids(j).length === 2) break; C.newSeason(); } j.funds = Math.round(9*C.unit(j)); j.last.gate = Math.round(j.last.gate*1.8); if (C.hist(j).news) C.hist(j).news = null; return j; },   // a close season with two bids, money and wages to spare, its paper read
  nation:(seed = 5, stage = 'tests') => { D.goHome(); C.job = null; C.mode = false; H.set(null); H.start({ nat:'ENG', cat:'men', seed }); for (let g = 0; g < 400 && H.get().stage !== stage; g++) { const h = H.get(); if (h.stage === 'squad') H.announce(H.squadPick(h)); else if (h.stage === 'tests') H.sim(); else if (h.stage === 'done') H.advance(); else H.newYear(); } return H.get(); },
  both:(seed = 9) => { const j = WORLD.club(seed, 0); for (let s = 1; s <= 2; s++) { WORLD.games(j); j.board.strikes = 0; C.advance(); if (s === 1) C.newSeason(); } j.offered = true; C.hist(j).news = null; C.callTake(); return j; },   // the Call just taken: the one close season for both
};
/* The pages that have a ?, by what the owner was shown and the list he gave (26 Dec 2026): [the page, the club or nation it is opened by (WORLD), how it is opened, and what is not so there]. */
const PAGES = [
  ['Staff & Ground', 'mid', () => C.worksOpen()], ['Tickets', 'mid', () => C.worksOpen('tix'), { hint:false }], ['Fundraising', 'mid', () => C.worksOpen('day')], ['Money', 'mid', () => C.moneyShow()], ['the board\'s page', 'mid', () => C.infoOpen()], ['Skip Ahead', 'mid', () => { C.hubOpen(); H.skipOpen(); }],
  ['Transfers', 'mid', () => C.marketOpen()], ['Contracts', 'mid', () => C.dealsOpen()], ['Leagues', 'mid', () => C.tableOpen(), { hint:false }], ['Sponsors', 'summer', () => C.sponsorsOpen()], ['Training', 'mid', () => T.train.open('sheet')], ['History', 'mid', () => C.histOpen(true), { hint:false }],
  ['Formation', 'mid', () => { H.sheetOpen(); H.sheetView('players'); H.sheetView('formation'); }], ['Scout', 'mid', () => { H.sheetOpen(); H.sheetView('players'); H.sheetView('scout'); }],
  ['a club\'s close season', 'summer', () => C.hubOpen()], ['a nation\'s Skip Ahead', 'nation', () => { H.hub(); H.skipOpen(); }], ['a nation\'s close season', 'nationClose', () => H.hub()],
  ['Skills Duel', 'none', () => T.sduel.open(null), { hint:false }],
];
WORLD.nationClose = (seed = 5) => WORLD.nation(seed, 'close'); WORLD.none = () => { D.goHome(); C.job = null; C.mode = false; H.set(null); return null; };

/* ---------- 4. the hint, on the check's own clock ---------- */
{
  const real = [globalThis.setTimeout, globalThis.clearTimeout]; let now = 0, id = 0, due = [];
  globalThis.setTimeout = (f, ms = 0) => { due.push({ id:++id, f, at:now + (+ms || 0) }); return id; }; globalThis.clearTimeout = n => { due = due.filter(t => t.id !== n); };
  const pass = ms => { const end = now + ms; for (;;) { const t = due.filter(q => q.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0]; if (!t) break; due = due.filter(q => q !== t); now = t.at; t.f(); } now = end; };
  const hint = $('ph-hint'), up = () => !hint.hidden, says = () => plain(hint.textContent), S = $('s-club-works'), Q = { dataset:{ mnMenu:'' }, getClientRects:() => [1], getBoundingClientRect:() => ({ left:0, right:65, top:341, bottom:390, width:65, height:49 }) };
  S.querySelector = q => (q === '[data-mn-menu]' ? Q : null); const want = plain(bare(TABLE.works.hint)), visit = () => { C.hubOpen(); pass(2000); C.worksOpen(); };
  WORLD.club(5); settings.coach = true; settings.helped = []; C.worksOpen(); const got = [up()]; pass(300); got.push(up()); pass(700); got.push(up(), says() === want, settings.helped.includes('works'), JSON.parse(memory[KEY]).settings.helped.includes('works'));
  ok(got.join() === 'false,false,true,true,true,true', `the first time a page is opened its hint comes up by itself, a moment after the page, and is kept as seen ("${says()}"; ${got})`);
  pass(8000); const late = up(); pass(3000); ok(late && !up(), 'by itself it goes after nine seconds or so'); visit(); pass(3000); ok(!up(), 'a second visit: no hint');
  settings.helped = []; settings.coach = false; visit(); pass(3000); const off = [up(), settings.helped.length]; settings.coach = true; visit(); pass(1000); ok(off.join() === 'false,0' && up(), `with Hints off none, and it waits: Hints on, and the next visit has it (${off}, ${up()})`);
  settings.helped = []; visit(); $('m-hkey').hidden = false; pass(3000); const under = [up(), settings.helped.length]; $('m-hkey').hidden = true; visit(); pass(1000); ok(under.join() === 'false,0' && up(), `with a card over the page none, and it waits for the next visit (${under}, ${up()})`);
  settings.helped = []; visit(); pass(200); C.hubOpen(); pass(3000); const gone = [up(), settings.helped.includes('works')]; ok(gone.join() === 'false,false', `the page left before it comes: no hint over the next one, and it is still to come (${gone})`);
  settings.helped = []; visit(); pass(1000); const was = up(); C.hubOpen(); ok(was && !up(), 'the page left while it is up: gone with it');
  delete S.querySelector;
  // only where it helps: [the page, its state, whether a hint comes]. None on a page with nothing to be done on it yet, and none that is not so there
  const say = (made, open) => { made(); settings.helped = []; C.mode = !!C.job; open(); const id = on()[0], q = read(id).helps[0], e = $(id), was = e.querySelector; e.querySelector = s => (q && s === (q.menu ? '[data-mn-menu]' : '[data-help]') ? { ...Q, dataset:q.menu ? { mnMenu:'' } : { help:q.id } } : null); pass(1200); const came = up() ? settings.helped.join() : ''; if (was) e.querySelector = was; else delete e.querySelector; hint.hidden = true; return came; };
  const mid = () => WORLD.mid(5), sum = () => WORLD.summer(5), early = () => WORLD.club(5), aged = (age, f) => () => { setAge(age); const j = f(); return j; }, sheet = v => () => { H.sheetOpen(); H.sheetView('players'); H.sheetView(v); }, bad = [], when = [
    ['Transfers in the window', mid, () => C.marketOpen(), 'market'], ['Transfers with no window open', early, () => C.marketOpen(), 'market'], ['Transfers in the red', () => { mid().funds = -900; }, () => C.marketOpen(), 'market'],
    ['Sponsors in the summer', sum, () => C.sponsorsOpen(), 'sponsors'], ['Sponsors in the season', mid, () => C.sponsorsOpen(), ''], ['Fundraising in the season', mid, () => C.worksOpen('day'), 'day'], ['Tickets in the season', mid, () => C.worksOpen('tix'), ''],
    ['Staff & Ground', mid, () => C.worksOpen(), 'works'], ['ticket prices, from Money', sum, () => { C.moneyShow(); pass(20); hint.hidden = true; C.worksOpen('tix'); }, ''], ['the board', early, () => C.infoOpen(), 'board'], ['the board, a warning standing', () => { early().board.strikes = 1; }, () => C.infoOpen(), ''], ['the board on Juniors', aged('junior', early), () => C.infoOpen(), ''],
    ['Money', mid, () => C.moneyShow(), 'money'], ['Money on Juniors', aged('junior', early), () => C.moneyShow(), ''], ['a club\'s Scout', mid, sheet('scout'), 'scout'], ['a nation\'s Scout', () => WORLD.nation(5), sheet('scout'), ''], ['Formation', mid, sheet('formation'), 'tactics'] ];
  for (const [what, made, open, want] of when) { const got = say(made, open); setAge('adult'); if (got !== want) bad.push(`${what}: ${got || 'none'}, not ${want || 'none'}`); }
  ok(!bad.length, `a hint only where it helps, ${when.length} pages and states: one on Transfers with no window open too; none on Sponsors in the season, ticket prices, in the season or from Money, a warning, Juniors' money or a nation's scout${few(bad)}`);
  [globalThis.setTimeout, globalThis.clearTimeout] = real; settings.coach = false; settings.helped = [];
}

/* ---------- 5. every page, whoever has it ---------- */
let readings = 0, linesRead = 0; const allRead = new Set(), seen = new Map(), faults = [], pressed = [];   // seen: a data-help -> where its ? was met
/* The page that is up: THE RULE over every line of it, then its ?, pressed as a finger would. who: whose, and where. */
function look(who) {
  readings++; const up = on(), shut = card().filter(id => id !== 'm-hkey'); if (up.length !== 1) { faults.push(`${who}: ${up.length} screens up (${up})`); return null; }
  const V = read(up[0]); for (const { at, text } of V.lines) { linesRead++; allRead.add(text); for (const words of breaks(at, text)) tell(up[0], who, at, words); }
  if (V.helps.length > 1) faults.push(`${who}: ${V.helps.length} of them on ${up[0]}`);
  for (const h of V.helps) {
    if (!seen.has(h.id)) seen.set(h.id, []); seen.get(h.id).push(who); let back = false, k = '';
    const b = { dataset:{ help:h.id }, focus() { back = true; }, press:() => (h.menu ? $('mn-help').click() : fireDoc('click', e)), closest:q => (q === '[data-help]' ? b : null) }, e = { type:'click', target:b, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {} };
    try {
      b.press(); if ($('m-hkey').hidden) k = 'no card'; else {
        const title = plain($('hk-keyq').textContent), rows = tree($('hk-keylist').innerHTML).kids.filter(n => n.tag === 'li').map(n => { const all = []; const t = q => { if (typeof q === 'string') all.push(q); else q.kids.forEach(t); }; return n.kids.filter(q => typeof q !== 'string').map(q => { all.length = 0; t(q); return plain(all.join('')); }); });
        const P = TABLE[h.id], fits = ([a, b]) => P && P.rows.some(r => plain(bare(r[0])) === a && new RegExp('^' + plain(bare(r[1])).replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+)') + '$').test(b)), [least, most] = [(FEWER[h.id] || [3, 3])[1], 5];
        if (!P) k = 'no such page'; else if (title !== plain(bare(P.name))) k = `called "${title}"`; else if (rows.length < least || rows.length > most) k = `${rows.length} rows, not ${least} to ${most}: ${rows.map(r => r[0]).join(', ')}`; else if (new Set(rows.map(r => r[0])).size !== rows.length) k = `a row twice: ${rows.map(r => r[0])}`;
        else { const odd = rows.find(r => r.length !== 2 || !fits(r) || /undefined|NaN|null|\{\d\}|\[object|Infinity/.test(r.join(' ')) || r[1].replace(/\s/g, '').length > 95); if (odd) k = `"${odd.join(': ')}"`; }
        $('hk-keyclose').click(); if (!$('m-hkey').hidden) k = k || 'Close leaves it open'; else if (!back && !h.menu) k = k || 'the focus is not back on the ?';
      }
    } catch (x) { k = 'threw ' + x.message; $('m-hkey').hidden = true; }
    pressed.push(h.id); if (k) faults.push(`${who}, the ? (${h.id}): ${k}`);
  }
  void shut; return V;
}
const visit = (who, steps) => { for (const [what, f] of steps) { try { if (f() === null) continue; } catch (x) { faults.push(`${who}, ${what}: threw ${x.message.split('\n')[0]}`); continue; } look(`${who}, ${what}`); } };
const each = (list, what, f) => list.map(x => [`${what} ${x.id ?? x}`, () => f(x)]);
/* Training, before a game of a club's or a nation's: each to pick from, for the team, and once it is had. */
const train = (who, j) => { const R = T.train; if (R.why(j)) return; visit(who, [['Training', () => void R.open('squad')], ...R.list().map(g => ['Training, ' + g.id, () => { R.pick(g.id, true); R.draw(); }]), ['a session had', () => { R.take(j, 'pass', 'team'); R.draw(); }]]); delete j.trn; H.sheetOpen(); };
/* Every page a club has in the season, and every way each can look. */
const season = (who, j) => {
  const money = C.hasMoney(j), full = C.band(j) === 'full', xi = () => H.sheet(j).xi, bench = () => H.bench(j)[0].id;
  visit(who, [['the Club page', () => C.hubOpen()], ['the board\'s page', () => C.infoOpen()], ['the table', () => H.tableOpen()], ['History', () => C.histOpen(true)], ['Hall of Fame', () => C.histTab('hall')], ['Skip Ahead', () => { C.hubOpen(); H.skipOpen(); }], ['Manage', () => C.manageOpen('club')]]); C.mode = true;
  visit(who, [['the team', () => { H.sheetOpen(); H.sheetView('players'); }], ['one of the seven', () => H.sheetTap(xi()[2])], ['two of them', () => H.sheetRow(H.bench(j).find(m => m.pos === 3)?.id ?? bench())], ['a leader', () => { H.sheetCancel(); H.sheetCancel(); H.sheetTap(xi()[3]); H.sheetLead('k'); }]]); H.sheetCancel();
  if (!settings.kids && T.profile.get().age !== 'mini') visit(who, [['Formation', () => H.sheetView('formation')], ...(money ? [1, 2, 3, 4, 5].map(n => [`a level ${n} scout`, () => { j.staff.sc = n; H.sheetView('players'); H.sheetView('scout'); }]) : [['Scout', () => H.sheetView('scout')]])]);
  H.sheetView('players'); train(who, j); visit(who, [['the squad', () => H.squadOpen('view')], ...each(j.pool, 'the panel of', m => H.squadCard(m.id)), ...(money ? [['Release asked there', () => C.dealsAsk()], ['kept', () => C.dealsKeep()]] : [])]); H.squadShut();
  visit(who, each(j.pool.slice(0, 4), 'the page of', m => H.manOpen(m.id, { to:'view' })));
  if (money) works(who, j), market(who, j), deals(who, j), visit(who, [['Money', () => C.moneyShow()]]);
  void full;
};
const works = (who, j) => {
  const pick = (tab, ids) => ids.flatMap(id => [[`${tab} ${id}`, () => { C.worksTab(tab); C.worksPick(id); }]]), S0 = { ...j.staff }, G0 = { ...j.ground }, f = j.funds;
  visit(who, [['Staff & Ground', () => C.worksOpen()], ...pick('staff', C.STAFF), ...pick('ground', C.GROUND), ['Your Ground', () => C.worksTab('look')], ['Tickets', () => (C.band(j) === 'full' ? C.worksTab('tix') : null)]]);
  j.staff = Object.fromEntries(C.STAFF.map(k => [k, 5])); j.ground = { ...G0, cap:4, pitch:5, train:5, med:5 }; visit(who, [['Staff & Ground at the top', () => C.worksOpen()], ...pick('staff', C.STAFF), ...pick('ground', C.GROUND), ['Your Ground at the top', () => C.worksTab('look')]]); j.staff = S0; j.ground = G0;
  j.funds = 1e6; visit(who, [['a role moved', () => { C.worksOpen(); C.worksTab('staff'); C.worksPick('md'); C.worksUp(); }], ['a step asked', () => { C.worksTab('ground'); C.worksPick('train'); C.worksBuild(); }]]); j.funds = 1; visit(who, [['no money for it', () => { C.worksOpen(); C.worksTab('ground'); C.worksPick('med'); }]]); j.funds = f;
  visit(who, [['Fundraising', () => { C.worksOpen('day'); if (C.worksState().tab !== 'day') return null; }], ...C.IDEAS.flatMap(id => [[`the idea ${id} picked`, () => (C.worksState().tab === 'day' ? void C.ideaTap(id) : null)], [`${id} dropped`, () => (C.worksState().tab === 'day' && C.ideaOn(j) === id ? void C.ideaTap(id) : null)]]), ...C.FUNDS.map(id => [`the event ${id} asked`, () => (C.worksState().tab === 'day' ? void C.fundTap(id) : null)])]);
  visit(who, [['Sponsors', () => C.sponsorsOpen()], ...C.SLOTS.flatMap(v => [['the ' + v, () => C.sponsorsTab(v)], ...[0, 1, 2].map(k => [`offer ${v}${k}`, () => { C.sponsorsTab(v); C.sponsorsPick(v + k); }]), ['more asked', () => void C.sponsorsAsk(2)], ['a signature asked', () => void C.sponsorsGo()]])]);
};
const market = (who, j) => {
  visit(who, [['Transfers', () => C.marketOpen()]]); if (!C.scoutOn(j)) return;
  const some = list => list.flatMap(x => [[`${C.marketState().tab} ${x.id}`, () => C.marketPick(x.id)], [`${x.id} asked`, () => void C.marketSign()]]);
  for (const pos of [0, 1, 2, 3, 4, 5, 6, 7]) visit(who, [[`Transfers, at ${pos}`, () => void C.marketLook({ pos, where:'local', age:'any' })], ...some(C.search(j, { pos })), ['put on the shortlist', () => void C.marketShort()]]);
  visit(who, [['Search, nobody there', () => { for (const pos of [1, 2, 3, 4, 5, 6, 7]) for (const age of ['young', 'prime', 'old']) if (!C.search(j, { pos, age }).length) return void C.marketLook({ pos, age }); }], ['the shortlist', () => C.marketTab('short')], ...some(C.shortlist(j)), ['one taken off', () => void C.marketShort()], ['the bids', () => C.marketTab('bids')], ...some(C.bids(j)), ['more asked', () => void C.marketAsk()]]);
  for (const s of C.shortlist(j)) C.shortDrop(s.id);
};
const deals = (who, j) => {
  visit(who, [['Contracts', () => C.dealsOpen()], ...each(j.pool, 'the contract of', m => C.dealsPick(m.id)), ['Release asked', () => C.dealsAsk()], ['kept', () => C.dealsKeep()]]);
};
/* The close season's: its own page, and those it leads to. */
const close = (who, j) => { visit(who, [['the paper', () => (C.hist(j).news ? C.paperOpen() : null)], ['the close season', () => { if (C.hist(j).news) C.paperGo(); C.hubOpen(); }]]); market(who, j); deals(who, j); const end = C.ending(j)[0]; if (end) visit(who, [['one let go', () => { C.dealsOpen(); C.dealsPick(end.id); C.dealsRenew(0); }], ['one renewed', () => { C.dealsRenew(1); }]]); works(who, j); visit(who, [['Money in the close season', () => C.moneyShow()]]); };
const nation = (who, hc) => {
  const first = hc.pool.slice(0, 5), team = hc.stage === 'tests';
  visit(who, [['the nation\'s page', () => H.hub()], ['the squad', () => (hc.stage === 'close' ? null : H.squadOpen(hc.stage === 'squad' ? 'pick' : 'view'))], ...(hc.stage === 'squad' || hc.stage === 'close' ? [] : each(hc.pool, 'the panel of', m => H.squadCard(m.id))), ...each(first, 'the page of', m => H.manOpen(m.id, { to:'view' }))]); H.squadShut();
  if (team) { visit(who, [['the team', () => { H.sheetOpen(); H.sheetView('players'); }], ['one of the seven', () => H.sheetTap(H.sheet(hc).xi[2])]]); H.sheetCancel(); visit(who, [['Formation', () => H.sheetView('formation')], ['Scout', () => H.sheetView('scout')]]); H.sheetView('players'); train(who, hc); }
  if (team || hc.stage === 'squad') visit(who, [['the table', () => (hc.season || hc.tests || hc.cup ? H.tableOpen() : null)], ['Skip Ahead', () => { H.hub(); H.skipOpen(); }]]);
};
/* The states no season comes to by itself, or only by luck: each made by hand, for the words only it has. */
function odd() {
  const top = j => { const n = j.chain.length - 1, a = j.chain[C.your(j)].ids, b = j.chain[n].ids, x = b[3]; if (a !== b) { a[a.indexOf(j.id)] = x; b[3] = j.id; a.sort(); b.sort(); } }, tac = (k, v) => $('hz-tac').fire('click', { target:{ closest:() => ({ dataset:{ tac:k, v } }) } });
  let j = WORLD.club(5); top(j); visit('a club in the top league', [['the board\'s page', () => C.infoOpen()], ['the Club page', () => C.hubOpen()]]);
  // the team page: every choice of tactics, by both ways of playing, a new scout, a seven kept with a knock covered, one called up, one with a knock, and Pick For Me
  j = WORLD.club(7); H.sheetOpen(); H.sheetView('formation'); for (const layer of ['watch', 'play']) { H.sheetLayer(layer); visit(`tactics, ${layer}`, [['shape', 'attack'], ['shape', 'defence'], ['shape', 'neutral'], ['push', 'left'], ['push', 'right'], ['push', 'flanks'], ['push', 'centre'], ['style', 'kick'], ['style', 'run'], ['style', 'pass']].map(([k, v]) => [v, () => void tac(k, v)])); } H.sheetLayer('watch'); H.sheetView('players');
  j.funds = 1e6; C.staffMove('sc', 1); visit('the team', [['a scout just taken on', () => { H.sheetOpen(); H.sheetView('scout'); }]]); H.sheetView('players');
  { const xi = () => H.sheet(j).xi, k0 = H.HC.knock; H.HC.knock = 0; H.swapMen(H.bench(j)[6].id, xi()[3]); H.sim(); H.HC.knock = k0; const m = H.man(j, xi()[1]); m.knock = true; H.carry(j); visit('the team', [['your seven kept, a knock covered', () => H.sheetOpen()], ['the one with the knock', () => H.sheetTap(m.id)]]); H.sheetCancel(); m.knock = false; visit('the team', [['Pick For Me', () => H.sheetAuto()]]);
    const off = H.bench(j)[2].id, was = j.squad.slice(); j.squad = was.filter(id => id !== off); visit('the team', [['one called up', () => { H.sheetTap(xi()[4]); H.sheetRow(off); }]]); j.squad = was; H.sheetCancel(); H.sheetCancel(); }
  // the ground and the sponsors: no home game left, a step that would end the season in the red, a place nobody has, and the answers to asking for more
  while (j.stage === 'tests' && C.yourGames(j).slice(C.games(j)).some(g => g.p[0] === j.id)) H.sim(); if (j.stage === 'tests') visit('the last games, all away', [['Tickets', () => C.worksOpen('tix')], ['Fundraising', () => C.worksOpen('day')]]);
  j = WORLD.club(5); { const deals0 = j.deals; j.deals = {}; for (const k of ['spon', 'sponsors']) if (j[k]) j[k] = {}; visit('nobody signed', C.SLOTS.map(v => ['the ' + v, () => { C.sponsorsOpen(); C.sponsorsTab(v); }])); j.deals = deals0; j.funds = 6000; j.staff = { sc:1, md:1, me:1, co:1 }; j.pool.forEach(m => { m.w *= 4; }); visit('a season that would end in the red', [['a role', () => { C.worksOpen(); C.worksTab('staff'); C.worksPick('sc'); }], ['a step of the ground', () => { C.worksTab('ground'); C.worksPick('med'); }], ['asked', () => void C.worksBuild()]]); }
  for (let seed = 5; seed < 9; seed++) { WORLD.club(seed, 0); C.sponsorsOpen(); visit('more asked', C.SLOTS.flatMap(v => [0, 1, 2].map(k => [v + k, () => { C.sponsorsTab(v); C.sponsorsPick(v + k); C.sponsorsAsk(k); }]))); }
  // the market and the contracts: nobody at a shirt, only just enough to keep, the limit with a bid to take, a release that shuts the window, one done, and a squad at its least
  j = WORLD.summer(5); { const b = C.bids(j)[0], all = j.pool.slice(); for (const pos of [1, 2, 3, 4, 5, 6, 7]) { j.pool = all.filter(m => m.pos !== pos); const x = C.market(j).free.find(q => q.m.pos === pos); if (x) visit('nobody at the shirt', [[`a free agent at ${pos}`, () => { C.marketOpen(); C.marketPick(x.id); }]]); } j.pool = all.filter(m => m.pos !== b.m.pos || m.id === b.id); visit('nobody at the shirt', [['a bid', () => { C.marketOpen(); C.marketTab('bids'); C.marketPick(b.id); }], ['asked', () => void C.marketSign()]]); j.pool = all; }
  { const g = j.last; j.last = { ...g, gate:0, ads:0, prize:0 }; j.from = -1; market('a close season at the wage limit', j); j.last = g; const f = j.funds; j.funds = 50; const m = j.pool.filter(q => q.c > 0).sort((a, b) => C.releaseCost(j, b) - C.releaseCost(j, a)).find(q => C.releaseSaves(j, q) > C.releaseCost(j, q)); if (m) visit('a release into the red', [['asked', () => { C.dealsOpen(); C.dealsPick(m.id); C.dealsAsk(); }]]); j.funds = 1e6; if (m) visit('a release', [['done', () => { C.dealsPick(m.id); C.dealsAsk(); C.dealsRelease(); }]]); j.funds = f; }
  j = WORLD.summer(5); { const id = C.bids(j)[0].id; for (const m of j.pool) if (m.id !== id && C.staying(j) > 14) { m.c = 0; m.rn = 0; m.ask = 500; } visit('a squad at its least', [['a bid', () => { C.marketOpen(); C.marketTab('bids'); C.marketPick(id); }], ...each(j.pool, 'the contract of', m => { C.dealsOpen(); C.dealsPick(m.id); })]); j.funds = -1; j.pool = j.pool.filter(m => m.c > 0 || m.rn > 0).slice(0, 12); market('in the red, two short', j); }
  j = WORLD.mid(5); { const m = j.pool.filter(q => q.c > 0 && q.c < 3)[0]; for (const q of j.pool.slice()) if (j.pool.length > 14 && q !== m) j.pool.splice(j.pool.indexOf(q), 1); j.squad = j.pool.map(q => q.id); visit('fourteen in the season', [...each(j.pool, 'the contract of', q => { C.dealsOpen(); C.dealsPick(q.id); }), ['the squad', () => H.squadOpen('view')], ...each(j.pool, 'the panel of', q => H.squadCard(q.id))]); H.squadShut(); }
  j = WORLD.mid(5); C.mode = true; j.funds = -900; C.hubOpen(); H.skipOpen(); while (C.window(j) === 'mid') H.sim(); { const k = WORLD.club(5, 0); while (C.midAt(k)[0] - C.games(k) > 1) H.sim(); k.funds = -9000; C.hubOpen(); H.skipOpen(); C.skipGo('auto'); for (let g = 0; g < 3 && T.seasonRun.state(); g++) { T.seasonRun.frame(0); look('Automatic in the red'); T.seasonRun.step(); } }
  // after the sack: how far down, and the club taken, whose first window is halfway through its season
  j = WORLD.club(9, 99); j.stage = 'sacked'; j.offers = C.sackOffers(j); { const h = { i:0, year:j.year, k:j.chain[0].k, place:11 }; j.history = [...(j.history || []), h]; for (const i of [-1, 0, 1, 2]) { h.i = i; visit('sacked', [[`from ${i} up`, () => C.hubOpen()]]); } top(j); j.offers = j.chain[1].ids.slice(0, 3); h.i = 1; visit('sacked', [['in the league just won', () => C.hubOpen()]]); }
  j = WORLD.summer(5); j.from = j.year; close('a club just taken', j);
  // a nation's room to promote into, one place at a time, and a knock
  for (const room of [0, 1, 2]) { const hc = WORLD.nation(5, 'close'); H.academy(hc, H.nation(hc), H.HC.max - room - hc.pool.length); visit(`a nation with room for ${room}`, [['its close season', () => H.hub()]]); }
  { const hc = WORLD.nation(5, 'tests'), m = H.man(hc, H.sheet(hc).xi[1]); H.sheetSet(H.sheet(hc)); m.knock = true; H.carry(hc); visit('a nation', [['a knock covered', () => H.sheetOpen()], ['the one with the knock', () => H.sheetTap(m.id)]]); H.sheetCancel(); m.knock = false; }
}
{
  // a club on the full game: early on, with the halfway window open, in the red, warned, and its close season
  let j = WORLD.club(5); season('a club on the full game', j); j = WORLD.club(6, 0); season('a club before its first game', j);
  j = WORLD.mid(5); season('a club at its halfway window', j); { const f = j.funds; j.funds = -900; season('a club in the red', j); j.funds = 0; market('a club with no money', j); j.funds = f; const g = j.last; j.last = { ...j.ledger, gate:1, ads:0, prize:0 }; market('a club at its wage limit', j); deals('a club at its wage limit', j); j.last = g; }
  j = WORLD.club(7); j.board.strikes = 1; season('a club with a warning', j);
  j = WORLD.summer(5); close('a close season', j); { const f = j.funds; j.funds = -900; close('a close season in the red', j); j.funds = f; }
  C.newSeason(); WORLD.games(j); visit('the season over', [['its last page', () => C.hubOpen()], ['Transfers', () => C.marketOpen()], ['Staff & Ground', () => C.worksOpen()], ['Sponsors', () => C.sponsorsOpen()], ['Contracts', () => C.dealsOpen()]]);
  j.stage = 'sacked'; j.offers = C.sackOffers(j); visit('sacked', [['the clubs that ask', () => C.hubOpen()]]);
  // every dilemma, each result, and Automatic a result at a time
  j = WORLD.club(5, 8); j.funds = 9000; { const xi = H.sheet(j).xi, who = H.man(j, xi[5]), kid = j.pool.find(m => !xi.includes(m.id)), r = H.ahead(j).round; for (const d of C.ASKS) visit('a dilemma', [[d.id, () => { j.ask = { y:j.year, used:[], at:-1, now:{ r, id:d.id, who:d.who ? who.id : null, young:d.two ? kid.id : null } }; C.hubOpen(); }]]); delete j.ask; }
  visit('a result', [['Instant\'s', () => { C.mode = true; H.setLast(H.sim()); H.resultShow(); }]]); C.hubOpen(); H.skipOpen(); C.skipGo('auto'); for (let g = 0; g < 40 && T.seasonRun.state(); g++) { const round = $('hx-title').textContent; T.seasonRun.frame(0); look('Automatic, ' + round); T.seasonRun.step(); } visit('Automatic', [['where it stopped', () => {}]]);
  // your own club, Juniors, Minis, Kids
  j = WORLD.club(8, 3, { made:{ name:'Ashgrove Vale', id:'ASV', kit:'#2050b0', trim:'#f2efe6', design:'hoops' } }); season('your own club', j); setAge('junior'); j = WORLD.club(10); season('a club on Juniors', j); WORLD.games(j); j.board.strikes = 0; C.advance(); if (C.hist(j).news) C.hist(j).news = null; close('a close season on Juniors', j);
  setAge('mini'); season('a club on Minis', WORLD.club(11)); setAge('adult'); settings.kids = true; settings.diff = 0; season('a club on the Kids level', WORLD.club(12)); settings.kids = false; settings.diff = 1;
  // a nation at every stage, a World Cup, a full squad to promote into, and both jobs
  for (const stage of ['squad', 'tests', 'done', 'close']) nation(`a nation, ${stage}`, WORLD.nation(5, stage));
  { const hc = WORLD.nation(5, 'close'); H.academy(hc, H.nation(hc), H.HC.max - hc.pool.length); visit('a nation with a full squad', [['its close season', () => H.hub()]]); const kid = hc.youth[0]; if (kid) visit('a nation with a full squad', [['Make Room', () => { H.swapOpen(kid.id); $('m-hswap').hidden = true; }]]); hc.pool.splice(0, 5); visit('a nation short of players', [['its close season', () => H.hub()]]); }
  { const hc = WORLD.nation(5, 'squad'); for (let g = 0; g < 400 && !(hc.year === 4 && hc.win === 'world' && hc.stage === 'tests'); g++) { if (hc.stage === 'squad') H.announce(H.squadPick(hc)); else if (hc.stage === 'tests') H.sim(); else if (hc.stage === 'done') H.advance(); else H.newYear(); } nation('a nation at a World Cup', hc); }
  odd(); j = WORLD.both(); const N = H.get(); visit('both jobs', [['the club\'s close season', () => { C.mode = true; C.hubOpen(); }], ['the nation\'s', () => { C.mode = false; H.hub(); }]]); C.mode = true; C.newSeason(); season('both jobs', j); C.mode = false; nation('both jobs, the nation', N);
  j = WORLD.both(); H.set(null); j.offered = true; visit('the Call', [['asked', () => { C.mode = true; C.hubOpen(); }]]); WORLD.none(); visit('nobody yet', [['Manage', () => C.manageOpen()], ['a new club', () => C.newOpen()], ['a new nation', () => H.newOpen()], ['Skills Duel', () => T.sduel.open(null)]]);
  ok(!faults.length, `${readings} pages looked at, for a club on the full game, on Juniors, on Minis, of your own, warned and in the red, a nation and both jobs: each opens, and each ?, or Help behind the cog (${pressed.length} pressed) brings up its card, its name and its rows, every condition and number run${few(faults)}`);
  ok(readings > 600 && linesRead > 20000, `${linesRead} lines read`);
}
/* What a button that cannot be pressed says (phOff), and the short words that took a sentence's place: each where it belongs, made to come up. */
{
  scan();
  const bad = [], off = id => [...$(id).innerHTML.matchAll(/<button class="btn ph-off" disabled>([\s\S]*?)<\/button>/g)].map(m => plain(m[1].replace(/<\/span>/g, ' ').replace(/<[^>]*>/g, ''))), want = (what, got, words) => { if (!got.includes(words)) bad.push(`${what}: ${got.length ? got.map(q => `"${q}"`).join(', ') : 'none'}, not "${words}"`); }, least = j => { for (const q of j.pool.slice()) if (j.pool.length > 14) j.pool.splice(j.pool.indexOf(q), 1); j.squad = j.pool.map(q => q.id); };
  let j = WORLD.mid(5), m = j.pool.find(q => q.c > 1), panel = q => { H.squadOpen('view'); H.squadCard(q.id); return off('hq-deal'); }; C.dealsOpen(); C.dealsPick(m.id); want('Contracts, a year too soon to add to', off('dl-side'), 'Add a Year In Its Final Season');
  j.funds = 0; m = j.pool.slice().sort((a, b) => C.releaseCost(j, b) - C.releaseCost(j, a))[0]; C.dealsOpen(); C.dealsPick(m.id); want('Contracts, a release too dear', off('dl-side'), 'Release Not Enough Money'); if (/id="dl-rel"/.test($('dl-side').innerHTML)) bad.push('a Release to press beside it'); want('Squad, a release too dear', panel(m), 'Release Not Enough Money'); H.squadShut();
  j.funds = 1e6; least(j); m = j.pool.find(q => q.c > 0); C.dealsOpen(); C.dealsPick(m.id); want('Contracts, fourteen left', off('dl-side'), 'Release Squad of 14 at Least'); want('Squad, fourteen left', panel(m), 'Release Squad of 14 at Least'); H.squadShut();
  j = WORLD.summer(5); { const id = C.bids(j)[0].id; for (const q of j.pool) if (q.id !== id && C.staying(j) > 14) { q.c = 0; q.rn = 0; q.ask = 500; } C.marketOpen(); C.marketTab('bids'); C.marketPick(id); want('a bid, fourteen left', off('mk-side'), 'Accept Squad of 14 at Least'); if (!$('mk-list').innerHTML.includes('>Squad of 14 at Least<')) bad.push('a bid, fourteen left: not on its row'); if (!/id="mk-no"/.test($('mk-side').innerHTML)) bad.push('a bid, fourteen left: no Decline'); }
  j = WORLD.club(7); j.funds = 1e6; C.staffMove('sc', 1); H.sheetOpen(); H.sheetView('scout'); if (!read(on()[0]).lines.some(l => l.text === 'New Scout from the Next Match')) bad.push('a scout just taken on: not said'); H.sheetView('players');
  for (const gone of ['Everyone is a year older.', 'The squad needs at least {0} players.', 'Can be renewed in its last season.##a contract', 'Tap a player to see them beside your best.']) if (phrases.has(gone)) bad.push(`"${gone}" is back`);
  ok(!bad.length, `a button that cannot be pressed says why or when: Add a Year in the last season, Release for the money and for a squad of 14, on Contracts and on Squad, a bid for one of the last 14 on its row and on Accept${bad.length ? '. Not: ' + bad.join(' | ') : ''}`);
}
/* And none that was never met: a sentence written for these pages (src/ui-club*, ui-coach*, ui-squad) was read above, or it is not on a page: [the function it is written in, what it is]. */
const OFF_PAGE = [[/^(hcKeyHtml|hcSwapOpen|mkWhereSay)$/, 'on a card: the Key, Make Room, Where to Look'], [/^(mkShortGo|mkMore)$/, 'what was just done, for a screen reader or over nobody picked'], [/^(hw|HW|tk|TK)/, 'in a match being watched, and a team talk'], [/^(hzMarks|hzRow|hzSwap)$/, 'said to a screen reader'], [/^(scWhy|hzScoutDraw|hzAuto|hkSquadNote|HK_TRAIT_SAY|hxView)$/, 'a scout\'s reason, a star, news: whichever came up']];
{
  const met = [...new Set(allRead)].join('\n'), src = {}, un = []; let n = 0;
  const inside = (f, line) => { const L = src[f] ||= file('src/' + f).split('\n'); for (let i = line - 1; i >= 0; i--) { const m = /^(?:async )?(?:function\*? |const |let )(\w+)/.exec(L[i]); if (m) return m[1]; } return ''; };
  for (const [phrase, places] of phrases) { const at = [...places].map(p => p.split(':')).filter(([f]) => /^ui-(club|coach|squad)/.test(f)); if (!at.length || !bare(phrase).split(' · ').some(sentence)) continue; n++;
    if (new RegExp(plain(bare(phrase)).replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '.+')).test(met)) continue; for (const [f, line] of at) { const fn = inside(f, +line); if (!OFF_PAGE.some(([re]) => re.test(fn))) { un.push(`"${bare(phrase)}" (src/${f}:${line}, ${fn})`); break; } } }
  ok(!un.length, `every sentence written for a page of Manage was met there (${n} of them)${un.length ? `: ${un.length} not, so nobody knows whether it breaks THE RULE: open the page that has it in 5, or say in OFF_PAGE where it is. ${un.join(' | ')}` : ''}`);
}
/* Each page that is to have its ?, and none of them left out of the table. */
{
  const bare1 = [], no = [];
  for (const [what, by, open, o] of PAGES) { WORLD[by](); open(); const up = on()[0], V = up ? read(up) : { helps:[] }; if (V.helps.length !== 1) bare1.push(`${what} (${up})`); else { const P = TABLE[V.helps[0].id]; if (P && (o || {}).hint !== false && !P.hint) no.push(what); } }
  ok(!bare1.length, `the ?, or Help behind the cog, is on every page that is to have one, ${PAGES.length} of them; none on${few(bare1, 20)}`); ok(!no.length, `and each has a hint for the first time but ${PAGES.filter(p => p[3]).map(p => p[0]).join(' and ')}${few(no, 20)}`);
  const never = IDS.filter(id => !seen.has(id)); ok(!never.length, `every page in the table was met with its ? on it${few(never)}`);
  theRule('in every page as it is written', `${linesRead} lines of ${readings} pages`);
}

/* ---------- 6 to 10. the browser ---------- */
await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, os = (await import('node:os')).default, path = (await import('node:path')).default, { spawnSync } = await import('node:child_process'), { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(here), wait = ms => new Promise(r => setTimeout(r, ms)), SIZES = [[844, 390, 47], [844, 340, 47], [667, 375, 0], [667, 320, 0], [568, 320, 0]], mySizes = process.env.HELP_SIZES ? SIZES.filter(z => process.env.HELP_SIZES.split(',').includes(z[0] + 'x' + z[1])) : mine(SIZES);   // the wide phones with an iPhone's margins: 47px a side, 21px at the foot

  // 6. THE RULE over what is drawn. tools/lang-screens.mjs walks Manage's scenes, and tells each run of words with its path (its words for a screen reader apart)
  if (firstPart && !process.env.HELP_SIZES) {
    const out = path.join(os.tmpdir(), `tryline-help-${process.pid}.json`), run = spawnSync(process.execPath, [fileURLToPath(new URL('./lang-screens.mjs', import.meta.url)), '--lang', 'en', '--size', '844x390', '--jobs', '2', '--only', 'club,head-coach', '--dump', out], { encoding:'utf8', maxBuffer:1 << 26 });
    const M = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')).moments : {}, cards = new Set(['ph-hint', ...CARDS].flatMap(id => { const all = []; const go = n => { if (typeof n === 'string') return; if (n.at.id) all.push(n.at.id); n.kids.forEach(go); }; const i = HTML.indexOf(`id="${id}"`); go(tree(HTML.slice(HTML.lastIndexOf('<div', i), HTML.indexOf('\n</div>', i) + 7))); return all; })); let n = 0;
    fs.rmSync(out, { force:true });
    for (const [k, m] of Object.entries(M)) {
      const runs = m.runs.filter(r => !r.spoken && !cards.has((/^#([\w-]+)/.exec(r.sel) || [])[1])), sels = [...new Set(runs.map(r => r.sel))], own = sel => sels.filter(s => sel === s || (sel.startsWith(s + '>') && !/>(small|span\.hsub)\b/.test(sel.slice(s.length)))).sort((a, b) => a.length - b.length)[0], lines = new Map();   // a line: a run with those of what stands inside its own element, as 5 has it
      for (const r of runs) { const at = own(r.sel); lines.set(at, `${lines.get(at) || ''} ${r.text}`); } for (const [at, text] of lines) { n++; for (const words of breaks(at, plain(text))) tell('a page of Manage', k.replace(/^\S+ en /, ''), at, words); }
    }
    ok(run.status === 0 && Object.keys(M).length > 300, `Manage walked in the browser, ${Object.keys(M).length} moments${run.status === 0 ? '' : ': ' + run.stdout.trim().split('\n').slice(-6).join(' | ')}`); theRule('in what is drawn', `${n} lines of ${Object.keys(M).length} moments`);
  }

  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.json':'application/json' };
  const server = http.createServer((req, res) => { const f = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`; langs(['en']);
  /* The same clubs and pages as 5's, in the page: they name nothing of this file's but each other. */
  const SHARED = `window.T = window.__tryline; Object.assign(window, { C:T.club, H:T.coach, D:T.debug, X:T.teams }); window.WORLD = { ${Object.entries(WORLD).map(([k, f]) => `${k}:${f}`).join(', ')} }; window.MENU_HELP = ${JSON.stringify(MENU_HELP)}; window.PAGES = { ${PAGES.map(([what, by, f]) => `${JSON.stringify(what)}:[${JSON.stringify(by)}, ${f}]`).join(', ')} };`;
  const one = async ([w, h, inset]) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}${inset ? ' (iPhone)' : ''}: `; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:true, played:9 } });
    if (inset) await (await ctx.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', { insets:{ top:0, left:inset, right:inset, bottom:21 } });   // the browser's own env(safe-area-inset-*), as the phone gives them: a page takes them straight, or by --sal and the rest, so setting those alone left most of Manage without its margins
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300); await page.evaluate(SHARED); const sal = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--sal').trim() + ' ' + getComputedStyle(document.getElementById('s-club-works')).paddingLeft); ok(sal === (inset ? '47px 47px' : '0px 16px'), at + `the phone's margins are there (${sal})`);
    await page.evaluate(inset => {
      const $ = id => document.getElementById(id), box = e => e.getBoundingClientRect(), css = e => getComputedStyle(e), shows = e => !!e && e.getClientRects().length > 0 && css(e).visibility !== 'hidden', foot = inset ? 21 : 0, whole = r => r.left >= inset - 0.5 && r.right <= innerWidth - inset + 0.5 && r.top >= -0.5 && r.bottom <= innerHeight - foot + 0.5, hit = r => document.elementFromPoint(r.left + r.width/2, r.top + r.height/2), px = r => [r.left, r.top, r.right, r.bottom].map(Math.round).join();
      T.store.setTier('full'); T.profile.get().age = 'adult'; D.settings().coach = true; D.settings().helped = [];
      window.up = () => [...document.querySelectorAll('.screen, .modal')].filter(x => !x.hidden).map(x => x.id).join('+');
      window.open1 = what => { const [by, f] = PAGES[what]; if (window.world !== by || by === 'none') { WORLD[by](); window.world = by; } f(); return window.up(); };
      window.ask = () => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden); return s ? [...s.querySelectorAll('[data-help], [data-mn-menu]')].filter(shows) : []; };   // the ? on the page that is up, or the cog, which has its help on the pages with the bar
      window.askId = () => { const q = window.ask()[0]; return q.dataset.help || MENU_HELP[C.menuState().at.join('/')]; }; window.help = () => { const q = window.ask()[0]; q.click(); if (q.dataset.mnMenu != null) $('mn-help').click(); };   // whose help it is, and it opened in one go
      window.hint = () => ({ up:shows($('ph-hint')), says:$('ph-hint').textContent, helped:D.settings().helped.slice() });
      /* What is wrong with an element's words: cut, past their box or its card's, under 11px. */
      const words = (root, edge) => { const out = [], E = box(edge); for (const e of [root, ...root.querySelectorAll('*')]) { if (!shows(e) || ![...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) continue; const r = document.createRange(); r.selectNodeContents(e); const t = box(r), b = box(e), say = e.textContent.trim().slice(0, 40), c = css(e);
        if (parseFloat(c.fontSize) < 11) out.push(`"${say}" at ${parseFloat(c.fontSize)}px`); if (t.left < E.left || t.right > E.right + 0.5 || t.top < E.top - 0.5 || t.bottom > E.bottom + 0.5) out.push(`"${say}" runs out of it`); if (c.display !== 'inline' && (t.right > b.right + 1 || t.left < b.left - 1 || (/hidden|clip/.test(c.overflowY + c.overflowX) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)))) out.push(`"${say}" cut`); } return out; };
      /* The hint as it stands: a list of what is wrong. */
      window.hintBad = want => { for (const a of document.getAnimations()) a.finish(); const h = $('ph-hint'), q = window.ask()[0], out = []; if (!shows(h)) return ['no hint came']; const r = box(h), Q = box(q), p = getComputedStyle(h, '::before'), wide = parseFloat(p.width) + (p.boxSizing === 'border-box' ? 0 : parseFloat(p.borderLeftWidth) + parseFloat(p.borderRightWidth)), mid = r.right - parseFloat(css(h).borderRightWidth) - parseFloat(p.right) - wide/2;   // the middle of its point
        if (h.textContent !== want) out.push(`says "${h.textContent}"`); if (h.getAttribute('role') !== 'status' || h.closest('[aria-hidden="true"], [inert]')) out.push('not said to a screen reader'); if (!whole(r)) out.push(`not whole on the screen (${px(r)})`); if (r.width < 240) out.push(`only ${Math.round(r.width)}px wide`); const off = r.top - Q.bottom; if (off < 0 || off > 16) out.push(`not under ${q.dataset.mnMenu != null ? 'the cog' : 'its ?'} (${px(r)}, that ${px(Q)})`);
        if (mid < Q.left + 8 || mid > Q.right - 8) out.push(`points at ${Math.round(mid)}, the ? is ${Math.round(Q.left)} to ${Math.round(Q.right)}`); if (hit(r) !== h) out.push('something over it'); if (document.activeElement === h || h.tabIndex >= 0) out.push('it takes the focus'); return [...out, ...words(h, h)]; };
      window.askBad = () => { const Q = window.ask(), out = []; if (Q.length !== 1) return [Q.length ? `${Q.length} of them` : 'no ?']; const r = box(Q[0]), n = Q[0].getAttribute('aria-label'); if (r.width < 43.5 || r.height < 43.5) out.push(`the ? ${Math.round(r.width)}x${Math.round(r.height)}`); if (!whole(r)) out.push(`the ? at ${px(r)}`); if (!Q[0].contains(hit(r))) out.push('something over the ?'); if (Q[0].tagName !== 'BUTTON' || !(n || Q[0].textContent.trim()) || n === '?') out.push(`the ? is called "${n}"`); return out; };
      /* The card as it stands: a list of what is wrong. */
      window.cardBad = (name, pad) => { for (const a of document.getAnimations()) a.finish(); const m = $('m-hkey'), c = m.querySelector('.card'), L = $('hk-keylist'), X1 = $('hk-keyclose'), out = [], r = box(c); if (m.hidden) return ['no card came'];
        if ($('hk-keyq').textContent !== name) out.push(`called "${$('hk-keyq').textContent}"`); const rows = [...L.children].filter(shows); if (rows.length > 5 || !rows.length) out.push(`${rows.length} rows`); if (!whole(r)) out.push(`the card at ${px(r)}`); for (const e of [m, c, L, ...L.querySelectorAll('*')]) if (e.scrollHeight > e.clientHeight + 1 && css(e).display !== 'inline' && css(e).overflowY !== 'visible') out.push(`${e.id || e.className || e.tagName} scrolls ${e.scrollHeight - e.clientHeight}`);
        out.push(...words(c, c)); const x = box(X1); if (x.width < 43.5 || x.height < 43.5 || !whole(x) || !X1.contains(hit(x))) out.push(`Close at ${px(x)}`); if (!pad && document.activeElement !== X1) out.push('the focus is not on Close'); for (let i = 0; i < rows.length - 1; i++) if (box(rows[i]).bottom > box(rows[i + 1]).top + 0.5) out.push('rows over each other');
        for (let i = 1; i < 12; i++) for (let j = 1; j < 8; j++) { const e = document.elementFromPoint(innerWidth*i/12, innerHeight*j/8); if (e && !m.contains(e)) { out.push(`${e.id || e.className} can be pressed behind it`); return out; } } return out; };
      window.mark = () => JSON.stringify([C.job, H.get(), window.up(), C.worksState(), C.marketState(), C.dealsState()]);
      /* Where a controller's ring can go on the page from where it starts, by its own moves. */
      window.ring = () => { T.setFocus(null); const first = T.navMove(0, 0, 0), seen = new Map([[first, null]]), next = [first]; while (next.length && seen.size < 200) { const e = next.shift(); for (const [x, y] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { T.setFocus(e); const to = T.navMove(0, x, y); if (to && !seen.has(to)) { seen.set(to, e); next.push(to); } } } T.setFocus(null); return seen; };
      window.log = []; addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('button, [role="button"], #ph-hint'); window.log.push(b ? b.id || b.className : 'nothing'); }, true);
      window.told = []; new MutationObserver(list => { for (const m of list) if (m.type === 'childList' && $('ph-hint').textContent) window.told.push($('ph-hint').textContent); }).observe($('ph-hint'), { childList:true });
    }, inset);
    const mid = async sel => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width/2, b.y + b.height/2]; }, tap = async (sel, still = 480) => { await wait(still); await page.touchscreen.tap(...await mid(sel)); await wait(120); }, up = () => page.evaluate(() => window.up());
    const shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/help-${n.replace(/[^a-z]+/gi, '-').toLowerCase()}-${w}x${h}.png` }) : null), comes = () => page.waitForFunction(() => window.hint().up, null, { timeout:8000 }).then(() => true, () => false), never = (ms = 950) => page.evaluate(ms => new Promise(r => setTimeout(() => r(!window.hint().up), ms)), ms), ASK = '.screen:not([hidden]).has-bar [data-mn-menu], .screen:not([hidden]):not(.has-bar) [data-help]';   // the ?, or the cog, which has it
    const first = mySizes[0][0] === w && mySizes[0][1] === h, fresh = () => page.evaluate(() => { D.settings().helped = []; T.debug.goHome(); window.world = null; window.log.length = window.told.length = 0; });

    // 7. every page with a ?, a first time: its hint, then the ? pressed, which puts the hint away and brings up the card, then Close
    { const bad = []; let hints = 0, cards = 0; for (const [what, , , o] of PAGES) {
        const say = l => { for (const x of [].concat(l)) if (x) bad.push(`${what}: ${x}`); }; await page.evaluate(what => window.open1(what), what); const q = await page.evaluate(() => window.askBad()); say(q); if (q.some(x => /^no \?|of them/.test(x))) continue;
        const id = await page.evaluate(() => window.askId()), P = TABLE[id]; if (!P) { say(`its ? is for "${id}", which is no page`); continue; }
        if ((o || {}).hint === false || !P.hint) { if (!await never()) say('a hint it should not have'); } else { hints++; await comes(); say(await page.evaluate(t => window.hintBad(t), plain(bare(P.hint)))); await shot('hint ' + what); }
        await tap(ASK); if (await page.evaluate(() => window.hint().up)) say('the press on the ? left the hint up'); if (await page.evaluate(() => !document.getElementById('m-menu').hidden)) await tap('#mn-help'); say(await page.evaluate(n => window.cardBad(n), plain(bare(P.name)))); if (await page.evaluate(() => document.getElementById('m-hkey').hidden)) continue; cards++; await shot('card ' + what); await tap('#hk-keyclose');
        const back = await page.evaluate(() => [document.getElementById('m-hkey').hidden, document.activeElement === window.ask()[0]]); if (!back[0]) say('Close leaves the card up'); else if (!back[1]) say('the focus is not back on the ?'); }
      ok(!bad.length && cards === PAGES.length, at + `${cards} of ${PAGES.length} pages, a first time each: the ? 44px, ${hints} hints whole under it and pointing at it, the ? pressed puts the hint away and brings up the card, whole with nothing cut, small or pressed behind it, and Close puts the focus back${few(bad, 14)}`);
      if (first) { const again = []; for (const [what] of PAGES) { await page.evaluate(what => window.open1(what), what); if (!await never(800)) again.push(what); } ok(!again.length, at + `opened again, no page has its hint a second time${few(again)}`); } }

    // 8. what puts a hint away, on Staff & Ground
    { const got = [], visit = async () => { await fresh(); await page.evaluate(() => window.open1('Staff & Ground')); return comes(); }, gone = () => page.evaluate(() => !window.hint().up), say = (what, yes) => { if (!yes) got.push(what); };
      say('no hint to begin with', await visit()); await tap('#wk-list [data-id="look"]'); say('a press on a row', await gone() && await page.evaluate(() => C.worksState().pick === 'look')); say(`said once (${await page.evaluate(() => window.told.length)})`, await page.evaluate(() => window.told.length === 1));
      await visit(); { const was = await page.evaluate(() => window.mark()); await tap('#ph-hint'); const r = await page.evaluate(() => [!window.hint().up, window.mark(), window.log.join()]); say(`a press on the hint itself (${r[2]})`, r[0] && r[1] === was && r[2] === 'ph-hint'); }
      await visit(); await page.keyboard.press('ArrowDown'); say('a key', await gone()); await visit(); await page.evaluate(() => document.getElementById('wk-back').click()); say('the page left', await gone() && await up() === 's-club'); await visit(); await page.setViewportSize({ width:h, height:w }); await wait(250); say('a turn of the phone', await gone()); await page.setViewportSize({ width:w, height:h }); await wait(250);
      await visit(); const t0 = Date.now(); await page.waitForFunction(() => !window.hint().up, null, { timeout:15000 }).catch(() => 0); const s = (Date.now() - t0)/1000; say(`nine seconds (${s.toFixed(1)})`, await gone() && s > 7 && s < 12);
      await fresh(); await page.evaluate(() => { D.settings().coach = false; window.open1('Staff & Ground'); }); say('none with Hints off', await never() && await page.evaluate(() => !D.settings().helped.length)); await page.evaluate(() => { D.settings().coach = true; });
      await fresh(); await page.evaluate(() => { window.open1('Staff & Ground'); window.help(); }); say('none over a card', await never() && await page.evaluate(() => !D.settings().helped.length)); await page.evaluate(() => { document.getElementById('hk-keyclose').click(); C.hubOpen(); window.open1('Staff & Ground'); }); say('and it waits for the next visit', await comes());
      await fresh(); await page.evaluate(() => { window.open1('Staff & Ground'); C.hubOpen(); }); say('the page left before it came', await never(1200) && await page.evaluate(() => !D.settings().helped.includes('works')));
      ok(!got.length, at + `a hint goes at the next press, which still does what it was for, at a press on itself, which does nothing else, at a key, with the page, at a turn of the phone and by itself after nine seconds; none with Hints off, over a card or on the page after; said once${got.length ? '. Not: ' + got.join(' | ') : ''}`); }

    // 9. the ? by the keyboard, a controller and Android's Back
    { const got = [], say = (what, yes) => { if (!yes) got.push(what); }, card = () => page.evaluate(() => !document.getElementById('m-hkey').hidden), on = () => page.evaluate(() => document.activeElement === window.ask()[0]), still = () => page.evaluate(() => window.up() === 's-club-works');
      await page.evaluate(() => { D.settings().helped = ['works']; window.open1('Staff & Ground'); document.activeElement.blur(); }); await wait(500); for (let i = 0; i < 60 && !await on(); i++) await page.keyboard.press('Tab'); say('Tab comes to it', await on());
      await page.keyboard.press('Enter'); say('Enter on the cog, on its Help', await page.evaluate(() => document.activeElement.id === 'mn-help')); await page.keyboard.press('Enter'); say('Enter', await card() && !(await page.evaluate(n => window.cardBad(n), plain(bare(TABLE.works.name)))).length); for (const k of ['Tab', 'Shift+Tab', 'Tab']) await page.keyboard.press(k); say('Tab stays on Close', await page.evaluate(() => document.activeElement.id === 'hk-keyclose'));
      await page.keyboard.press('Escape'); say('Escape, and the focus back', !await card() && await still() && await on()); for (let i = 0; i < 3; i++) { await page.keyboard.press('Enter'); await wait(60); } say('Enter on Close, and the focus back', !await card() && await still() && await on());
      { await page.evaluate(() => { window.help(); }); await wait(500); const was = await page.evaluate(() => window.mark()); for (const sel of ['#wk-home', '#wk-fin', '#s-club-works [data-mn-menu]', '#wk-list .wk-row']) { const b = await page.evaluate(sel => { const e = document.querySelector(sel), r = e && e.getBoundingClientRect(), c = document.querySelector('#m-hkey .card').getBoundingClientRect(); if (!r) return null; const x = r.left + r.width/2, y = r.top + r.height/2; return x > c.left && x < c.right && y > c.top && y < c.bottom ? null : [x, y]; }, sel); if (b) { await page.touchscreen.tap(...b); await wait(150); } } say('nothing behind the card is pressed', await card() && await page.evaluate(() => window.mark()) === was); await page.evaluate(() => window.T.native.back()); say('Android\'s Back', !await card() && await still() && await on()); }
      const pad = await page.evaluate(async () => { const z = ms => new Promise(r => setTimeout(r, ms)), q = window.ask()[0], out = []; await z(600); D.setDev('pad'); const R = window.ring(); out.push(['its ring comes to the ?', R.has(q)]); const open = async () => { T.setFocus(q); T.navPress(0); await z(500); const first = D.focus() && D.focus().id; T.navPress(0); await z(500); return first; }; const first = await open(); out.push([`A on the cog, the ring on its Help (${first})`, first === 'mn-help']); const shut = document.getElementById('m-hkey'); out.push(['A opens it, the ring on Close', !shut.hidden && D.focus() && D.focus().id === 'hk-keyclose']); for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) T.navMove(0, x, y); out.push(['the ring stays on the card', D.focus() && D.focus().id === 'hk-keyclose']);
        T.navBack(0); await z(500); out.push(['B closes it', shut.hidden && window.up() === 's-club-works'], ['and the ring is back on the ?', D.focus() === q && q.classList.contains('padfocus')]); await open(); T.navPress(0); await z(200); out.push(['A on Close closes it, the ring back on the ? too', shut.hidden && D.focus() === q]); T.setFocus(null); D.setDev('touch'); return out; }); for (const [what, yes] of pad) say('a controller: ' + what, yes);
      ok(!got.length, at + `the ? by the keyboard and with a controller; Close, Escape, B and Android's Back put the card away, the page still up and the focus, or the ring, back on the ?; nothing behind it is pressed${got.length ? '. Not: ' + got.join(' | ') : ''}`); }

    // 10. a button that cannot be pressed yet: a role just moved, which cannot go up again for some games
    { const got = [], say = (what, yes) => { if (!yes) got.push(what); }; await page.evaluate(() => { WORLD.mid(5); window.world = 'mid'; C.job.funds = 1e6; C.worksOpen(); C.worksTab('staff'); C.worksPick('md'); C.worksUp(); D.settings().helped = ['works']; }); await wait(600); await shot('dashed');
      const F = await page.evaluate(() => [...document.querySelectorAll('.screen:not([hidden]) .ph-off')].map(b => { const r = b.getBoundingClientRect(), k = getComputedStyle(b), why = b.querySelector('.hsub'), size = [...b.querySelectorAll('*')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3)).map(e => parseFloat(getComputedStyle(e).fontSize)); return { name:b.textContent.trim(), why:why ? why.textContent.trim() : '', off:b.disabled || b.getAttribute('aria-disabled') === 'true', dash:k.borderTopStyle, faint:+k.opacity, w:r.width, h:r.height, small:Math.min(...size), cut:[...b.querySelectorAll('span')].some(e => e.scrollWidth > e.clientWidth + 1) }; }));
      say(`there is one (${JSON.stringify(F)})`, F.length > 0); say('each off, dashed and as clear as its words', F.every(f => f.off && f.dash === 'dashed' && f.faint > 0.9)); say(`each says why, in a few words (${F.map(f => f.why)})`, F.every(f => f.why && f.why.split(' ').length <= 6 && !/[.]$/.test(f.why))); say('44px, nothing cut or under 11px', F.every(f => f.w >= 43.5 && f.h >= 43.5 && !f.cut && f.small >= 11));
      { const s = await page.evaluate(() => { const b = document.querySelector('.screen:not([hidden]) .ph-off'), y = b.querySelector('.hsub'), was = [b.style.width, y.textContent]; y.textContent = 'In Fifteen Games or So'; b.style.width = '96px'; dispatchEvent(new Event('resize')); const px = parseFloat(getComputedStyle(y).fontSize); [b.style.width, y.textContent] = was; dispatchEvent(new Event('resize')); return px; }); say(`its reason never goes under 11px, however little room it has (${s}px)`, s >= 11); }
      const was = await page.evaluate(() => { window.log.length = 0; return window.mark(); }); await tap('.screen:not([hidden]) .ph-off'); await page.evaluate(() => document.querySelector('.screen:not([hidden]) .ph-off').click()); say('a press on it does nothing', await page.evaluate(() => window.mark()) === was);
      const keys = []; await page.evaluate(() => document.activeElement.blur()); for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement.classList.contains('ph-off'))) { keys.push(i); break; } } say('no key comes to it', !keys.length); say('no ring comes to it', await page.evaluate(() => { D.setDev('pad'); const R = [...window.ring().keys()]; D.setDev('touch'); return R.length > 4 && !R.some(e => e.classList.contains('ph-off')); }));
      ok(!got.length, at + `a button that cannot be pressed yet: dashed, with why on it, and no finger, key or ring presses it${got.length ? '. Not: ' + got.join(' | ') : ''}`); }
    ok(!errors.length, at + 'no page errors' + few([...new Set(errors)])); await ctx.close();
  };
  for (const z of mySizes) await one(z);
  await browser.close(); server.close();
})();

console.log(`How a page works: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

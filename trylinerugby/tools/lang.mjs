// The languages (src/lang.js): every phrase the game can show is found in the source and the page, and each of src/lang-fr.js, lang-es.js,
// lang-it.js and lang-ja.js has a line for exactly those phrases, with the same {0} {1} places, and nothing a screen could not show.
//   node tools/lang.mjs              the checks
//   node tools/lang.mjs --list       every phrase as JSON, with where it is used, for a translator
//   node tools/lang.mjs --missing    the phrases each language still needs
//   ALL_LANGS=1 node tools/lang.mjs  a phrase with no line is a failure, as before a release (English first until then: tools/langs.mjs)
import fs from 'node:fs';
import { ALL_LANGS } from './langs.mjs';
import { LEAGUE_NAMES } from '../../app/scripts/standalone.mjs';
const at = f => new URL('../' + f, import.meta.url), read = f => fs.readFileSync(at(f), 'utf8');
export const CODES = ['fr', 'es', 'it', 'ja'];
export const phrases = new Map();                           // phrase -> Set of places
const problems = [];
const add = (key, where) => { if (!/[A-Za-z]/.test(key)) return; if (!phrases.has(key)) phrases.set(key, new Set()); phrases.get(key).add(where); };
const unquote = s => (0, eval)(s);                          // a string literal from our own source
/* The end of the JavaScript string or template that starts at i, or of one whole argument: brackets, strings and comments stepped over. */
function stringEnd(s, i) { const q = s[i]; for (i++; s[i] !== q; i++) { if (s[i] === '\\') i++; else if (q === '`' && s[i] === '$' && s[i + 1] === '{') i = argEnd(s, i + 2, '}'); if (i >= s.length) throw new Error('A string with no end'); } return i + 1; }
function argEnd(s, i, stop) { for (let d = 0; i < s.length; i++) { const c = s[i]; if (c === "'" || c === '"' || c === '`') { i = stringEnd(s, i) - 1; continue; } if (!d && (c === stop || (!stop && (c === ',' || c === ')')))) return i; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; } throw new Error('An argument with no end'); }
function bareSource(s) { return s.replace(/\/\*[\s\S]*?\*\/|(^|[^:'"`\\])\/\/[^\n]*/g, (m, p) => (p || '') + m.slice((p || '').length).replace(/[^\n]/g, ' ')); }   // comments blanked, lines kept
const files = JSON.parse(read('src/manifest.json')).filter(f => !/^lang/.test(f));
export function scan() {
  for (const file of files) {
    const s = bareSource(read('src/' + file));
    for (const m of s.matchAll(/\b(T_|TN_|K_)\(\s*/g)) {
      const where = file + ':' + s.slice(0, m.index).split('\n').length;
      let i = m.index + m[0].length;
      if (m[1] === 'TN_') i = argEnd(s, i) + 1;
      for (let n = m[1] === 'TN_' ? 2 : 1; n; n--) {
        while (/\s/.test(s[i])) i++;
        if (!`'"\``.includes(s[i])) { if (m[1] !== 'T_') problems.push(where + ': ' + m[1] + ' needs its phrase written out'); break; }
        const e = stringEnd(s, i), lit = s.slice(i, e), after = s.slice(e).match(/^\s*(.)/)[1];
        if (lit[0] === '`' && lit.includes('${')) { problems.push(where + ': a phrase with ${} in it: ' + lit.slice(0, 60)); break; }
        if (!',)'.includes(after)) { problems.push(where + ': a phrase joined to something else: ' + lit.slice(0, 60)); break; }
        add(unquote(lit), where);
        i = argEnd(s, e) + 1;
      }
    }
  }
  const html = read('index.html').replace(/<head>[\s\S]*<\/head>|<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '').replace(/<([a-z0-9]+)\b[^>]*\btranslate="no"[^>]*>[\s\S]*?<\/\1>/gi, ''), plain = t => t.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&middot;/g, '·');
  let note = '';
  for (const m of html.matchAll(/<(\/?)([a-z0-9]+)([^>]*)>([^<]*)/gi)) {
    note = m[1] ? '' : ((m[3].match(/data-note="([^"]*)"/) || [])[1] || '');
    const tag = note ? '##' + note : '';
    for (const a of m[3].matchAll(/\b(aria-label|placeholder|title|alt)="([^"]+)"/g)) add(plain(a[2]) + tag, 'index.html');
    const text = plain(m[4]).trim(); if (text) add(text + tag, 'index.html');
  }
  for (const n of Object.values(LEAGUE_NAMES)) for (const x of n) add(x, 'app/scripts/standalone.mjs');
  for (const x of ['South Africa League 1', 'League 1', 'TryLine Game Ratings']) add(x, 'app/scripts/standalone.mjs');
}
/* What only the running game knows: the nations' names, and the names of its lists, groups and leagues. */
export async function scanGame() {
  process.env.SEED ??= '61';
  const { T } = await import('./harness.mjs'), X = T.teams;
  for (const t of X.NATIONS) add(t.name, 'data.js nations');
  for (const t of (X.NAT_MORE && X.NAT_MORE.gone) || []) add(t.name, 'data.js nations (NAT_MORE)');   // a side taken out as the game loads (NAT_MORE off) keeps its lines
  return T;
}
export const PROPER = /^(Try|Line|TryLine|Try Line|Pitchero|iPhone|iPad|QR|CSV)$/;
const holes = s => [...s.matchAll(/\{\d\}/g)].map(m => m[0]).sort().join('');
async function main() {
  scan();
  const T = await scanGame(), W = T.lang.WORDS, args = process.argv.slice(2);
  if (args.includes('--list')) { console.log(JSON.stringify([...phrases].map(([k, w]) => [k, [...w]]), null, 0).replace(/\],\[/g, '],\n[')); return; }
  if (args.includes('--missing')) { for (const c of CODES) { const miss = [...phrases.keys()].filter(k => !Object.hasOwn(W[c] || {}, k)); console.log(c + ' ' + miss.length); if (args.includes(c)) console.log(miss.join('\n')); } if (problems.length) console.log(problems.join('\n')); return; }
  const waiting = new Set(), old = new Set();              // English first (tools/langs.mjs): a new phrase may wait for its lines, and a line outlive its phrase, until ALL_LANGS=1
  let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('FAIL: ' + m); process.exitCode = 1; } };
  for (const p of problems) ok(false, p);
  ok(phrases.size > 1200, 'the phrases were found: ' + phrases.size);
  // the later of two lines for one phrase is the one shown, without a word: a join of two branches can leave both (25 Dec 2026)
  for (const [l] of T.lang.LANGS) if (l !== 'en') { const all = [...read(`src/lang-${l}.js`).matchAll(/^\s*("(?:\\.|[^"\\])*"):/gm)].map(m => m[1]), twice = all.filter((k, i) => all.indexOf(k) !== i); ok(all.length > 1200 && !twice.length, `${l}: no phrase has two lines${twice.length ? ': ' + twice.slice(0, 4).join(', ') : ''}`); }
  for (const c of CODES) {
    const w = W[c] || {};
    for (const k of phrases.keys()) if (ALL_LANGS || Object.hasOwn(w, k)) ok(Object.hasOwn(w, k), c + ' has no line for: ' + k); else waiting.add(k);
    for (const [k, v] of Object.entries(w)) {
      if (ALL_LANGS || phrases.has(k)) ok(phrases.has(k), c + ' has a line nothing shows: ' + k); else old.add(k);
      ok(typeof v === 'string' && v.trim() === v && v !== '', c + ' is empty or has loose spaces: ' + k);
      ok(holes(k) === holes(v), c + ' changes the places of: ' + k);
      ok(!/[<>"]|##|—|&[a-z]+;/.test(v), c + ' has something a screen cannot show: ' + k);
    }
    // the iPhone game names no professional club or competition (app/scripts/standalone.mjs), in any language
    for (const [k, v] of Object.entries(w)) if (!/premiership|top 14|united rugby|currie cup|super rugby|six nations|world cup/i.test(k)) ok(!/wasps|saracens|premiership|top 14|united rugby|currie cup|super rugby/i.test(v), c + ' names a professional side or league: ' + k);
  }
  await behaviour(T, ok);
  sideLines(T, ok);
  console.log(`Languages: ${n} checks, ${process.exitCode ? 'FAILED' : 'all checks passed'}. ${phrases.size} phrases in ${CODES.length} languages${waiting.size ? `; ${waiting.size} wait for their lines (--missing)` : ''}${old.size ? `; ${old.size} with lines are no longer shown` : ''}.`);
}
/* What the languages must never do: move a match, or get into a save, a side's data or a name someone typed. */
async function behaviour(T, ok) {
  const { reseed, rndCalls, bot } = await import('./harness.mjs'), X = T.teams, L = T.lang, $ = id => document.getElementById(id), settings = T.debug.settings();
  const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
  // one match, played the same in every language: the same draws, the same men in the same places, the same score
  const play = () => { reseed(61); const r = rndCalls(); T.newMatch(X.NATIONS[0], X.NATIONS[3], { halfLen:90, headless:true, humans:[true, false], duels:'live', diff:1, arcade:true }); let n = 0; while (!T.M.over && n++ < 200000) { bot(0); T.update(T.STEP); }
    return fnv(JSON.stringify([T.M.score, T.M.stats, T.M.players.map(p => [p.x, p.y]), rndCalls() - r])) + ' ' + T.M.score.join('-'); };
  L.set('en'); const en = play(), sides = JSON.stringify([X.ALL_TEAMS, X.NATIONS, T.cups.CUPS, X.TEAM_LISTS.map(l => [l.key, l.name])]);
  for (const c of [...CODES, 'xx']) { L.set(c); const got = play(); ok(got === en, `a match plays the same in ${c} as in English (${got}, ${en})`); ok(JSON.stringify([X.ALL_TEAMS, X.NATIONS, T.cups.CUPS, X.TEAM_LISTS.map(l => [l.key, l.name])]) === sides, c + ' leaves every side, cup and list in English in the data'); }
  // sides: a nation in the language, with its Women and Minis; a club keeps its name; a name someone has given is never looked up
  const keep = L.WORDS.fr; L.WORDS.fr = { ...keep, England:'Angleterre', '{0} Women##side':'{0} féminines', '{0} Star':'{0} étoile', '{0} Stars':'{0} étoiles' };   // lines of its own, so this runs before and after the translation
  L.set('fr');
  const nation = X.NATIONS.find(t => t.id === 'ENG'), women = X.natList('women').find(t => t.id === 'ENG');
  ok(L.side(nation) === L.WORDS.fr.England && L.side(nation) !== 'England' && nation.name === 'England', 'a nation is shown in the language and kept in English');
  ok(L.side(women).includes(L.WORDS.fr.England) && !/Women/.test(L.side(women)), 'and so are its women: ' + L.side(women));
  ok(L.side({ id:'ZZZ', name:'England', custom:true }) === 'England', 'a side someone has named England stays England');
  const club = X.ALL_TEAMS.find(t => t.id === 'FAR'); ok(L.side(club) === club.name, 'a club keeps its name');
  // counts, gaps and the English game's own path
  ok(L.TN(0, '{0} Star', '{0} Stars') === '0 étoile' && L.TN(2, '{0} Star', '{0} Stars') === '2 étoiles' && L.TN(4.5, '{0} Star', '{0} Stars') === '4,5 étoiles', 'French counts none as one, and writes a half with its comma');
  ok(L.T('No such phrase##note {0}', 1) === 'No such phrase', 'a phrase with no line shows its English, without its note');
  L.WORDS.fr = keep;
  L.set('en'); ok(L.T('Back##position') === 'Back' && L.TN(1, '{0} Star', '{0} Stars') === '1 Star' && L.TN(0, '{0} Star', '{0} Stars') === '0 Stars', 'and English is the phrase itself');
  // the word fitter: never set up in English or the bracket test language, so nothing in the English game is measured or changed
  const hadMO = 'MutationObserver' in globalThis, hadCS = 'getComputedStyle' in globalThis;
  if (!hadMO) globalThis.MutationObserver = class { observe() {} disconnect() {} };
  if (!hadCS) globalThis.getComputedStyle = () => ({});
  const hadDE = document.documentElement, hadBody = document.body;   // the stand-in page has neither: lend it both
  if (!hadDE) document.documentElement = {}; if (!hadBody) document.body = {};
  L.set('en'); L.set('xx'); L.set('en'); ok(!L.watching(), 'English and the test language never set up the word fitter');
  L.set('fr'); ok(L.watching(), 'another language does'); L.set('en');
  if (!hadMO) delete globalThis.MutationObserver;
  if (!hadCS) delete globalThis.getComputedStyle;
  if (!hadDE) delete document.documentElement; if (!hadBody) delete document.body;
  // the choice: the device's language unless one is chosen, kept in the save only when it is not the device's
  const speak = list => Object.defineProperty(globalThis.navigator, 'languages', { value:list, configurable:true });
  for (const [list, want] of [[['fr-CA', 'en'], 'fr'], [['es-AR'], 'es'], [['ja'], 'ja'], [['it-CH', 'de'], 'it'], [['de-DE', 'fr-FR'], 'fr'], [['en-NZ', 'fr'], 'en'], [['de', 'pt-BR'], 'en'], [[], 'en']]) { speak(list); ok(L.device() === want && L.set('') === want, `a device in ${list.join(', ') || 'nothing'} has the game in ${want}`); }
  let loads = 0; L.setReload(() => loads++);
  // the union: the device's language and region unless one is chosen, and with it the language and the wind's units
  for (const [list, want] of [[['es-AR'], 'ARG'], [['es-ES'], 'ESP'], [['es-MX'], 'ESP'], [['en-IE'], 'IRE'], [['en-GB'], 'ENG'], [['en-NZ', 'fr'], 'NZL'], [['en-US'], 'USA'], [['fr-CA'], 'FRA'], [['ja-JP'], 'JPN'], [['it'], 'ITA'], [['de-DE', 'it-CH'], 'ITA'], [['zh-Hant-TW'], 'ENG'], [['de'], 'ENG']]) {
    speak(list); ok(L.unionDevice() === want && L.setUnion() === L.UNIONS.find(u => u.id === want).lang && L.union() === want, `the device ${JSON.stringify(list)} plays under ${want}`);
  }
  for (const [id, mph] of [['ENG', true], ['SCO', true], ['WAL', true], ['USA', true], ['IRE', false], ['ARG', false], ['JPN', false]]) { L.setUnion(id); ok(L.mph() === mph, `${id}'s wind is in ${mph ? 'miles' : 'kilometres'} an hour`); }
  ok(L.UNIONS.every(u => L.LANGS.some(l => l[0] === u.lang)) && new Set(L.UNIONS.map(u => u.id)).size === L.UNIONS.length, 'every union speaks one of the languages, once each');
  // Tonga and Samoa (NAT_MORE, src/data.js): two unions after Fiji's, in English, the wind in km/h, each the device's own in its region; with
  // NAT_MORE off neither is there, and the device in Tonga or Samoa plays under England, as before
  { const more = X.NAT_MORE && X.NAT_MORE.on && X.NATIONS.some(t => t.more), ids = L.UNIONS.map(u => u.id).join();
    ok(more ? ids === 'ENG,SCO,WAL,IRE,FRA,ITA,ESP,ARG,JPN,NZL,AUS,RSA,FIJ,TGA,SAM,CDN,USA' : ids === 'ENG,SCO,WAL,IRE,FRA,ITA,ESP,ARG,JPN,NZL,AUS,RSA,FIJ,CDN,USA', 'the unions, ' + (more ? 'Tonga and Samoa after Fiji: seventeen' : 'fifteen (NAT_MORE off)'));
    for (const [list, want] of [[['en-TO'], more ? 'TGA' : 'ENG'], [['en-WS'], more ? 'SAM' : 'ENG'], [['to-TO', 'en-TO'], more ? 'TGA' : 'ENG'], [['sm-WS', 'en'], 'ENG']]) { speak(list); ok(L.unionDevice() === want, `the device ${JSON.stringify(list)} plays under ${want}`); }
    if (more) for (const [id, name] of [['TGA', 'Tonga'], ['SAM', 'Samoa']]) { L.setUnion(id); ok(L.union() === id && L.get() === 'en' && !L.mph() && L.UNIONS.find(u => u.id === id).name === name && X.NATIONS.find(t => t.id === id).name === name, `${name}: its own union, in English, the wind in km/h, its shirt the side's`); }
    speak(['en-GB']); L.setUnion('ENG'); }
  speak(['en-GB']); L.setUnion(settings.union); ok(L.get() === 'en' && L.union() === 'ENG' && !('union' in settings), 'no choice is kept until one is made');
  const now = Date.now; Date.now = () => now() + 5000;       // past the moment a double tap is ignored
  L.open(); ok(!$('m-lang').hidden && !!L.card(), 'the card opens'); L.close(); ok($('m-lang').hidden && !L.card() && !loads, 'and Back changes nothing');
  Date.now = now;
  L.open(); L.choose('ARG'); ok(settings.union === 'ARG' && loads === 1 && !L.card(), 'Argentina chosen: kept, the card shut, the game loaded again');
  L.setUnion(settings.union); ok(L.get() === 'es', 'and it plays in Spanish'); L.choose('ARG'); ok(loads === 1, 'Argentina again: nothing to load');
  L.choose('SCO'); ok(settings.union === 'SCO' && loads === 2, 'Scotland: English, but its own union, so the game loads again');
  L.setUnion(settings.union); L.choose('ENG'); ok(!('union' in settings) && loads === 3, "the device's own union chosen: no choice kept, so the game follows the device");
  L.choose('GER'); L.choose('fr'); ok(!('union' in settings) && loads === 3, 'a union the game has not got, or a language, is no choice');
  for (const bad of ['xx', 'GER', 'fr', 5, null, { a:1 }]) { X.restore({ settings:{ union:bad } }); ok(!('union' in settings), 'a save with the union ' + JSON.stringify(bad) + ' keeps none'); }
  X.restore({ settings:{ union:'JPN' } }); ok(settings.union === 'JPN', 'and one with Japan keeps it'); delete settings.union; L.setUnion('ENG');
  const page = read('index.html'), plist = fs.readFileSync(new URL('../../app/ios/App/App/Info.plist', import.meta.url), 'utf8');
  ok(/id="b-lang" aria-haspopup="dialog" aria-labelledby="set-lang-l lang-now"/.test(page), 'the Union button says what it is and the union chosen');
  { const css = read('styles.css');   // seventeen unions, six to a row (6, 6, 5), and on a phone held sideways three rows of 44px shirts under a smaller heading, the names 12px at 568 wide: Your Union fits 568x320 with no scroll (measured in Chromium in English, French, Spanish, Italian and Japanese)
    ok(/\.lang-list\{display:grid;grid-template-columns:repeat\(6,minmax\(0,1fr\)\);gap:6px\}/.test(css) && /\(max-height:420px\)\{[^@]*#m-lang\{padding-block:8px\}[^@]*#m-lang h3\{font-size:26px\}[^@]*\.lang-list \.btn\{min-height:44px;padding:2px 4px\}[^@]*#lang-back\{min-height:44px\}/.test(css) && /\(max-height:420px\) and \(max-width:600px\)\{[^@]*\.lang-list \.btn\{padding-inline:2px;font-size:12px\}/.test(css), 'Your Union: six shirts to a row, three 44px rows on a phone held sideways, 12px names at 568 wide (styles.css)');
    ok(/\.lang-list \.btn\[aria-pressed="true"\] \.jw\{filter:drop-shadow\(0 0 1px var\(--night\)\)/.test(css), 'the chosen union\'s shirt has a dark edge: England\'s, white on the chalk, was not there at all'); }
  ok(T.lang.LANGS.every(([c]) => plist.includes('<string>' + c + '</string>')), "the iPhone's own Settings lists every language (Info.plist)");
  // each union's For Grown-Ups (src/union-advice.js): every union but England has its three lines, in its own language, with no dash and
  // no longer than a phone's line allows; England keeps the page's own text; the lines reach the page and the Skill Games' heading
  const A = T.lang.ADVICE, K3 = ['starts', 'label', 'knocks'];
  ok(T.lang.UNIONS.every(u => u.id === 'ENG' ? !A.ENG : K3.every(k => typeof A[u.id][k] === 'string' && A[u.id][k].length > 5)), 'every union but England has its own three lines');
  ok(Object.values(A).every(a => K3.every(k => !/[\u2013\u2014]/.test(a[k]))) && Object.values(A).every(a => a.label.length <= 30 && a.starts.length <= 270 && a.knocks.length <= 300), 'no dashes, and each short enough for a phone');
  ok(['FRA', 'ITA', 'ESP', 'ARG'].every(u => !/ the | and /.test(A[u].starts + A[u].knocks)) && /[ぁ-ん]/.test(A.JPN.starts + A.JPN.knocks), "each in its union's language, not English");
  if (T.lang.UNIONS.some(u => u.id === 'TGA')) { L.setUnion('TGA'); ok(T.lang.says('label', 'Contact Games (U9 and Up)') === 'Contact Games (Club Rules)' && /933 in an emergency/.test(A.TGA.knocks) && /tag/.test(A.TGA.starts), "Tonga's heading and 933"); }
  if (T.lang.UNIONS.some(u => u.id === 'SAM')) { L.setUnion('SAM'); ok(T.lang.says('label', 'Contact Games (U9 and Up)') === 'Contact Games (Club Rules)' && /911 in an emergency/.test(A.SAM.knocks) && /QuickRip/.test(A.SAM.starts), "Samoa's heading and 911"); }
  L.setUnion('SCO'); ok(T.lang.says('label', 'Contact Games (U9 and Up)') === A.SCO.label && /NHS 24/.test($('gu-knocks') ? $('gu-knocks').textContent : A.SCO.knocks), "Scotland's heading and NHS 24");
  L.setUnion('ENG'); ok(T.lang.says('label', 'Contact Games (U9 and Up)') === 'Contact Games (U9 and Up)', "England: the page's own text");
}
/* A side's name in a line the game keeps (25 Dec 2026): worked out from the plain name a save holds, a women's or Minis club has the language's
   word, as L.side says it everywhere else (Old Caterhamians Women: Old Caterhamians F). Every built-in side, and every kind of line. */
function sideLines(T, ok) {
  const X = T.teams, L = T.lang, A = T.awards, say = x => A.say(JSON.parse(JSON.stringify(x))), was = L.get();
  const star = { k:'Player of the match · {0}', v:[{ k:'{0} No. {1}##a side’s player, by shirt number', v:[{ side:'Old Caterhamians Women' }, 2] }] };   // as an old save keeps it
  L.set('fr'); ok(say(star).replace(/\s/g, ' ') === 'Star du match · Old Caterhamians F N° 2', 'a women\'s club in a match card\'s line, in French: ' + say(star));
  L.set('en'); ok(say(star) === 'Player of the match · Old Caterhamians Women No. 2', 'and in English as it was: ' + say(star));
  for (const c of ['en', ...CODES]) {
    L.set(c);
    for (const cat of ['men', 'women', 'minis']) {
      const all = [...X.ALL_TEAMS.map(t => X.catTeam(t, cat)), ...X.natPlays(cat), T.cups.cupTourSide(cat)].filter(Boolean), wrong = all.filter(t => say({ side:t.name }) !== L.side(t));
      ok(all.length > 300 && !wrong.length, `${c}: every ${cat} side in a line as it is said everywhere else (${wrong.length} of ${all.length} not: ${wrong.slice(0, 3).map(t => say({ side:t.name }) + ', ' + L.side(t)).join('; ')})`);
    }
  }
  // Career's press of a women's match, its byline and a trophy's cutting, and the journal's line for a match
  L.set('fr');
  const her = T.career.start({ club:X.CLUBS[0], name:'Bea', num:7, pos:'B', cat:'women' }), f = T.career.ahead(her), us = f.teams[f.user], them = f.teams[f.home === f.user ? f.away : f.home];
  her.totals.matches = 2; T.M.score = [5, 12]; T.M.pressStats = {}; T.M.careerDeeds = {}; A.credit('tries', { team:1, n:5 }); A.credit('tries', { team:1, n:5 });
  A.press(her, f); A.event(her, 'trophy', us.name, us);
  const html = A.html(her.path); ok(/ Women$/.test(them.name) && !/ Women/.test(html) && html.includes(L.side(us)) && html.includes(L.side(them)), 'a women\'s career in the press, in French: ' + html);
  her.path.log = ['Y1 · 3 played · Scrum-half v Old Caterhamians Women 12–7 · Target met · 40 m · 5 passes · 6 tackles · 1 tries · 0 goals'];
  T.seven.open(1); const log = document.getElementById('seven-list').innerHTML; ok(/ Old Caterhamians F 12–7/.test(log), 'and in the journal: ' + log);
  // never a club the player made, one whose own name ends in the word, or a name the game does not know
  const mine = X.custom(), kept = mine.slice(), made = (id, name) => ({ key:'my' + id, id, name, custom:true, kit:'#2050b0', trim:'#f2efe6' });
  ok(say({ side:'Farnham Women' }) === 'Farnham F', 'Farnham Women is the club\'s women');
  mine.push(made('SMW', 'Smugglers Women'), made('OLC', 'Old Caterhamians'));
  for (const name of ['Smugglers Women', 'Old Caterhamians Women', 'Nobody We Know Women']) ok(say({ side:name }) === name, `${name}, a made club's or no club's: as it is (${say({ side:name })})`);
  mine.splice(0, mine.length, ...kept);
  X.ALL_TEAMS.push({ ...X.CLUBS[0], id:'QQW', name:'Farnham Women' }); ok(say({ side:'Farnham Women' }) === 'Farnham Women', 'and a club named that itself keeps its name'); X.ALL_TEAMS.pop();
  L.set(was);
}
if (process.argv[1] && import.meta.url === new URL('file://' + encodeURI(process.argv[1])).href) await main();

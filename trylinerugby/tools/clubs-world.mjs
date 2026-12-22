#!/usr/bin/env node
// The world's amateur leagues, and South Africa's clubs, universities and schools: docs/clubs-world.json (the research, the source of truth) to src/clubs-world.js (one function, worldLeagues(),
// read by src/data.js when WORLD is on). The sibling of tools/clubs-local.mjs, England's counties. Validates loudly and writes nothing on any failure.
//   node tools/clubs-world.mjs           writes src/clubs-world.js
//   node tools/clubs-world.mjs --check   exits 1 if src/clubs-world.js is not what the research gives (as tools/build.mjs --check)
// Every club is checked for a source (a URL and the date it was read), a kit (sourced, or marked a free choice with its reason) and a name the
// iPhone game can show: a place, never a company's, a sponsor's or a professional club's word, and in Argentina never the club's own name.
// South Africa (21 Dec 2026) also gives a side its usual name for the web game (webName: never a sponsor's or a company's), which the
// iPhone game swaps for its place (app/scripts/standalone.mjs, CLUB_NAMES), and its schools a rank with no league line (a list's ranking).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const SRC = path.join(root, 'docs/clubs-world.json'), OUT = path.join(root, 'src/clubs-world.js');
const args = new Set(process.argv.slice(2));
if ([...args].some(a => a !== '--check')) { console.error('Usage: node tools/clubs-world.mjs [--check]'); process.exit(2); }

const data = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const errors = [], notes = [];
const fail = m => errors.push(m);

/* ---------- the game as it stands: every code and name (England's county clubs included), and its own importSame ---------- */
const gameFiles = fs.readdirSync(path.join(root, 'src')).filter(f => f.endsWith('.js') && f !== 'clubs-world.js');
const gameSrc = Object.fromEntries(gameFiles.map(f => [f, fs.readFileSync(path.join(root, 'src', f), 'utf8')]));
const GAME = new Map();
for (const src of Object.values(gameSrc)) for (const m of src.matchAll(/\{ id:'([A-Z0-9]{3})', name:(?:K_\()?'((?:[^'\\]|\\.)*)'/g)) GAME.set(m[1], m[2].replace(/\\'/g, "'"));
if (!GAME.has('FAR') || !GAME.has('TLS') || !GAME.has('BTH')) fail('could not read the game\'s codes from src/ (FAR, TLS and BTH expected)');
const imp = gameSrc['import-core.js'], line = re => { const m = imp.match(re); if (!m) fail('src/import-core.js: ' + re + ' not found'); return m ? m[0] : ''; };
const importSame = new Function(`${line(/^const IMPORT_SUFFIX = .*;$/m)}\n${line(/^const IMPORT_LABEL = .*;$/m)}\n${line(/^const importKey = .*;$/m)}\n`
  + `${line(/^function importBase\(s\) \{[\s\S]*?\n\}$/m)}\n${line(/^const importSame = .*;$/m)}\nreturn importSame;`)();
const KEYS_TAKEN = new Set([...gameSrc['data.js'].matchAll(/\{ key:'([a-z0-9]+)'/g)].map(m => m[1]));
for (const m of (gameSrc['clubs-local.js'] || '').matchAll(/key:'([a-z0-9]+)'/g)) KEYS_TAKEN.add(m[1]);
['my', 'nat', 'mine', 'fav', 'recent', 'comp', 'cup'].forEach(k => KEYS_TAKEN.add(k));

/* ---------- the rules ---------- */
const COUNTRIES = { FRA:'France', ESP:'Spain', ITA:'Italy', JPN:'Japan', ARG:'Argentina', RSA:'South Africa' };
const PICK_GROUP = /^[a-z0-9.-]{1,24}$/;                          // the save's group key (src/persistence.js): a list's key, a dot and a pool's slug
const MIN_LIST = 6;                                               // a championship is your side and five from the list
const hex = /^#[0-9a-f]{6}$/;
const WORDS = /^(?:he|his|him|she|her|man|men|guy|lad)$/i;        // a code is on the scoreboard (tools/clubs-local.mjs)
const RESERVED = { SEV:'the importer\'s own (Sevenoaks: tools/local.mjs)', TUN:'the importer\'s own (Tunbridge Wells: tools/local.mjs)', FUK:'a word the name filter turns away (tools/names.mjs)', PMA:'Parma\'s in PR #14\'s data, read by tools/ratings.mjs\'s pending block 3 (by(\'PMA\'))' };
const ABIL = ['pace', 'power', 'handling', 'kicking', 'stamina'];
const SOURCED = /https?:\/\/\S+/, READ = /accessed \d{4}-\d{2}-\d{2}/;
/* The iPhone game names no professional club or competition and no company or sponsor (the owner, 16 Dec 2026; 18 Dec for these leagues:
   "Japan's company sides by town or place, never the company"). Two nets: the words below, and each club's own (its real and sponsored
   names' words that are not its town's or area's), which its shown name may not use unless the research gives a reason (nameOk).
   South Africa's (21 Dec 2026): the mining companies behind clubs (Northam Platinum, Sibanye-Stillwater, Sishen), the club and competition
   sponsors (Sanlam, C. Steinweg, Lone Bull, Pick n Pay, Carlton, Castle Lager, FNB, Fairtree) and Emeris, a listed company's brand. */
const COMPANY = /\b(?:northam|platinum|sibanye|stillwater|sishen|sanlam|steinweg|lone bull|pick n pay|pnp|carlton|castle|fnb|fairtree|emeris|advtech|toyota|industries|shimizu|construction|kintetsu|nec|kyuden|voltex|electric|ntt|docomo|nippon|steel|hino|mazda|secom|kurita|chugoku|yakult|momotaro'?s?|maruwa|logistar'?z|gas|meiji|yasuda|hitachi|chubu|daigas|jr|shimadzu|tsusho|yaskawa|ffg|mitsubishi|heavy|bank|niterra|sparktec|wks|motors?|holdings|corporation|company|inc|ltd|plc|sa|spa|s\.?p\.?a|quesos|entrepinares|recoletas|caja|rural|silicius|societe|generale|inversus|huesitos|ampo|inexo|vulcanizados|steelphalt|gesalaga|okelan|freund|hermo|asentida|cajasol|bar[cç]a|servette|lazio|fiamme|valorugby|benetton|zebre|wasps|saracens|newman|hind[uú]|alumni|casi|sic|cuba|champagnat|matreros|tilos|regatas|curne|marista|tala|duendes|jockey)\b/i;
const PRO = /premiership|top 14|united rugby|currie cup|super rugby|league one|pro d2/i;   // a professional competition's name, never a plain one
// a professional side's word, never in an iPhone name (South Africa's Currie Cup and URC sides by their names, and two the clubs share: Crusaders,
// Harlequins; the web keeps a club's own, as it keeps Wasps)
const PRO_SIDE = /\b(?:bulls|bulle|sharks|stormers|lions|cheetahs|pumas|griquas|leopards|griffons|valke|elephants|bulldogs|cavaliers|crusaders|harlequins|all blacks|western province)\b/i;
const GENERIC_WORDS = ['rugby', 'club', 'rc', 'de', 'del', 'la', 'el', 'les', 'le', 'los', 'las', 'du', 'di', 'da', 'des', 'the', 'and', 'y', 'e', 'et', 'of', 'union', 'unione', 'unió', 'football', 'fc', 'f', 'c', 'cd', 'asd', 'a', 's', 'd', 'us', 'as', 'cs', 'ca', 'sc', 'su', 'so', 'ur', 'rt', 'xv', 'rfc', 'deportivo', 'asociación', 'association', 'associazione', 'sportiva', 'sporting', 'stade', 'olympique', 'racing', 'athletic', 'atlético', 'cercle', 'amical', 'avenir', 'polisportiva', 'universitario', 'universitari', 'elkartea', 'taldea', 'kirol', 'esportiva', 'sport', 'athlétique', 'sportive', 'amatori', 'ruggers', 'cus', 'red', 'blue', 'green', 'black', 'white', 'a.s.d.', 'ss', 'u.r.', 'l', 'd\'',
  // South Africa's schools and universities (21 Dec 2026): a plain word or colour that tells two in one town apart (Paarl Gold, Middelburg High)
  'gold', 'sky', 'high', 'tech', 'school', 'college', 'boys', 'hoerskool', 'varsity', 'university', 'rfc'];
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe');
const GENERIC = new Set(GENERIC_WORDS.map(w => fold(w)));   // folded as the words they are matched with are (atlético, asociación, unió)
// a name's words that tell it apart: a year counts (Piacenza Rugby Club 1947's 1947 is the club's own, never a place's: the review, 21 Dec 2026)
const tokens = s => fold(s).split(/[^a-z0-9']+/).map(w => w.replace(/^'+|'+$/g, '')).filter(w => w && !GENERIC.has(w));
// how a club plays (its flavour): the game's own, not the club's. 3 in each, one up and one down, from the code (as tools/clubs-local.mjs)
function flavour(id) {
  let h = 2166136261; for (const c of id) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const up = h % 5, down = (up + 1 + (h >>> 3) % 4) % 5, f = [3, 3, 3, 3, 3];
  f[up] = 4; f[down] = 2;
  return f;
}

/* ---------- the lists ---------- */
const lists = data.lists || [], byKey = new Map(), leagueList = new Map(), TITLES_TAKEN = new Set(['England 2']);
for (const l of lists) {
  const tag = `list ${l.key}`;
  if (!/^[a-z]{2}\d$/.test(l.key) || KEYS_TAKEN.has(l.key) || byKey.has(l.key)) fail(`${tag}: not a fresh list key (two letters and a digit)`);
  byKey.set(l.key, l);
  if (!COUNTRIES[l.country]) fail(`${tag}: country ${l.country}`);
  if (!l.name || l.name !== l.name.trim()) fail(`${tag}: name`);
  // its name in the game: its country and level, as England 2 (a list is named by its country or county, never a competition: tools/teams.mjs)
  // South Africa's by its region (Western Cape, as Buenos Aires), its country and level (South Africa 3: the URC is 1, the Currie Cup 2), or plainly (Universities, Schools)
  if (!/^(?:France|Spain|Italy|Japan|Buenos Aires|Argentina Interior|South Africa|Western Cape|Universities|Schools)(?: \d)?$/.test(l.title || '') || TITLES_TAKEN.has(l.title)) fail(`${tag}: title ${l.title} (its country and level)`);
  TITLES_TAKEN.add(l.title);
  if (!Number.isInteger(l.level) || l.level < 1 || l.level > 5) fail(`${tag}: level ${l.level}`);
  if (l.ranking != null && l.ranking !== true) fail(`${tag}: ranking ${l.ranking} (true: a ranking, its sides with no league line)`);
  if (!Array.isArray(l.leagues) || !l.leagues.length) fail(`${tag}: no leagues`);
  const split = l.leagues.length > 1;
  for (const g of l.leagues || []) {
    if (leagueList.has(g.league)) fail(`${tag}: league ${g.league} twice`);
    leagueList.set(g.league, l);
    if (!(Array.isArray(g.plain) && g.plain.length === 2 && g.plain.every(Boolean))) fail(`${tag} ${g.league}: plain name and short name`);
    for (const p of g.plain || []) if (PRO.test(p) || COMPANY.test(p)) fail(`${tag}: plain name ${p} names a professional competition or a company`);
    if (g.short != null && !(typeof g.short === 'string' && g.short.length < g.league.length && g.short.length <= 18 && !PRO.test(g.short) && !COMPANY.test(g.short))) fail(`${tag} ${g.league}: short ${g.short} (shorter than its league, 18 at most)`);
    if (split && !(g.slug && PICK_GROUP.test(l.key + '.' + g.slug))) fail(`${tag} ${g.league}: slug ${g.slug} (a group key of 24 at most)`);
    if (!split && g.slug) fail(`${tag} ${g.league}: a slug on a list of one league`);
  }
}

/* ---------- the clubs ---------- */
const clubs = data.clubs || [], ids = new Map(), names = [], sizes = {};
for (const x of clubs) sizes[x.league] = (sizes[x.league] || 0) + 1;
for (const x of data.droppedSecondXVs || []) if (sizes[x.league] != null) sizes[x.league]++;
/* Sides of a table counted in its size and not on its list (South Africa, 21 Dec 2026): a university side in Super League A, on the
   universities' list instead (one club, one list), Super League A's Gold Cup entrants (on Super League A), and sides left out for want of
   a place to name them by. Each holds its own place in the table, so the listed sides' places stay the table's. */
const places = {};
const COUNTED = data.countedNotListed || [];
for (const x of COUNTED) {
  const tag = `counted ${x.league} ${x.team}`;
  if (sizes[x.league] == null) { fail(`${tag}: no listed side in ${x.league}`); continue; }
  sizes[x.league]++;
  if (!x.note || !Number.isInteger(x.place) || x.place < 1) fail(`${tag}: a note and a place`);
  if (x.on != null && !clubs.some(c => c.id === x.on)) fail(`${tag}: on ${x.on}, no such side`);
  const at = x.league + ' ' + x.place; if (places[at]) fail(`${tag}: place ${x.place} twice (${places[at]})`); places[at] = x.team;
}
for (const x of COUNTED) if (x.place > sizes[x.league]) fail(`counted ${x.league} ${x.team}: place ${x.place} of ${sizes[x.league]}`);
for (const x of clubs) {
  const tag = `${x.list} ${x.id} ${x.name}`;
  const l = byKey.get(x.list);
  if (!l) { fail(`${tag}: list ${x.list}`); continue; }
  if (leagueList.get(x.league) !== l) fail(`${tag}: league ${x.league} is not ${l.key}'s`);
  if (x.country !== l.country || x.level !== l.level) fail(`${tag}: country ${x.country} or level ${x.level} not its list's`);
  // the code
  if (!/^[A-Z]{3}$/.test(x.id)) fail(`${tag}: id not three capitals`);
  if (WORDS.test(x.id)) fail(`${tag}: id ${x.id} reads as a word on the scoreboard`);
  if (GAME.has(x.id)) fail(`${tag}: id ${x.id} is the game's ${GAME.get(x.id)}`);
  if (Object.keys(COUNTRIES).includes(x.id) || ['ENG', 'IRE', 'SCO', 'WAL', 'NZL', 'AUS', 'RSA', 'FIJ', 'CDN', 'USA', 'TGA', 'SAM', 'GEO', 'POR', 'URU', 'CHI', 'ROU'].includes(x.id)) fail(`${tag}: id ${x.id} is a nation's`);
  if (RESERVED[x.id]) fail(`${tag}: id ${x.id} is ${RESERVED[x.id]}`);
  if (ids.has(x.id)) fail(`${tag}: id ${x.id} twice (${ids.get(x.id)})`);
  ids.set(x.id, x.name);
  // the name: a place the iPhone game can show
  if (!x.name || x.name.length > 16 || x.name !== x.name.trim()) fail(`${tag}: name over 16 or untrimmed`);
  if (COMPANY.test(fold(x.name)) || PRO.test(x.name) || PRO_SIDE.test(x.name)) fail(`${tag}: name ${x.name} has a company's, sponsor's or professional club's word`);
  // the web game's name, where it differs (South Africa): the side's usual name, never a company's or sponsor's, a card's 16 at most
  if (x.webName != null && (x.country !== 'RSA' || typeof x.webName !== 'string' || !x.webName || x.webName.length > 16 || x.webName !== x.webName.trim() || x.webName === x.name)) fail(`${tag}: webName ${x.webName} (South Africa's only, 16 at most, not its name)`);
  if (x.webName && (COMPANY.test(fold(x.webName)) || PRO.test(x.webName))) fail(`${tag}: webName ${x.webName} has a company's or sponsor's word`);
  const placeWords = new Set([...tokens(x.town), ...tokens(x.area)]);
  const own = new Set([...tokens(x.realName), ...tokens(x.research && x.research.competitionName)].filter(w => !placeWords.has(w)));
  const used = tokens(x.name).filter(w => own.has(w));
  if (used.length && !x.nameOk) fail(`${tag}: name uses the club's own words (${used.join(', ')}), not its town's: give nameOk a reason or change it`);
  if (x.nameOk && !used.length) fail(`${tag}: nameOk on a name that needs none`);
  if (x.country === 'ARG') {                                       // Argentina: by town, suburb or district, never the club's own name
    // nor its own name less its generic words (Club Atlético San Isidro as San Isidro, Belgrano Athletic Club as Belgrano or Belgrano R:
    // the review, 21 Dec 2026). A town that is only part of the club's name stays a town (Club de Regatas Bella Vista as Bella Vista).
    const clubWords = tokens(String(x.realName || '').replace(/\([^)]*\)/g, ' ')), shown = new Set(tokens(x.name));
    if (fold(x.name) === fold(x.realName) || (clubWords.length && clubWords.every(w => shown.has(w)))) fail(`${tag}: Argentina: the club's own name (${x.realName})`);
    if (!fold(x.town).includes(tokens(x.name)[0] || '#')) fail(`${tag}: Argentina: ${x.name} is not in its town (${x.town})`);
    if (x.nameOk) fail(`${tag}: Argentina takes no nameOk`);
  }
  // each name apart from every other in its game: the iPhone's names (name) and the web's (webName, else name)
  const web = x.webName || x.name;
  for (const [gid, gname] of GAME) for (const n of new Set([x.name, web])) if (importSame(n, gname)) fail(`${tag}: the same name to the game as its ${gid} ${gname}`);
  for (const o of names) if (importSame(x.name, o.name)) fail(`${tag}: the same name to the iPhone game as ${o.name}`);
  for (const o of names) if (importSame(web, o.web)) fail(`${tag}: the same name to the web game as ${o.web}`);
  names.push({ name:x.name, web });
  // the line
  if (!Number.isInteger(x.place) || x.place < 1 || x.place > sizes[x.league]) fail(`${tag}: place ${x.place} of ${sizes[x.league]}`);
  const at = x.league + ' ' + x.place; if (places[at]) fail(`${tag}: place ${x.place} in ${x.league} twice (${places[at]})`); places[at] = x.name;
  if (l.ranking ? ['w', 'd', 'l', 'pf', 'pa'].some(k => k in x) : !['w', 'd', 'l', 'pf', 'pa'].every(k => Number.isInteger(x[k]) && x[k] >= 0)) fail(`${tag}: ${l.ranking ? 'a line on a ranking' : 'a part line'}`);
  // the kit: sourced, or a free choice with its reason
  if (!hex.test(x.kit) || !hex.test(x.trim)) fail(`${tag}: kit ${x.kit} ${x.trim}`);
  if (typeof x.hoops !== 'boolean' || !['confirmed', 'reported', 'guess'].includes(x.kitConfidence)) fail(`${tag}: hoops or kitConfidence`);
  if (x.kitFree != null && (x.kitFree !== 'trim' || x.kitConfidence === 'guess')) fail(`${tag}: kitFree ${x.kitFree} (trim, on a sourced shirt)`);
  if ((x.kitConfidence === 'guess' || x.kitFree) && !x.kitNote) fail(`${tag}: a free choice with no kitNote`);
  // its sources: a URL and the day it was read
  const src = Array.isArray(x.sources) ? x.sources : [];
  if (!src.some(s => SOURCED.test(s))) fail(`${tag}: no source with a URL`);
  if (!src.some(s => READ.test(s))) fail(`${tag}: no source with the date it was read`);
  if (!src.some(s => /^(?:Line|League)\b/.test(s))) fail(`${tag}: no source for its line or league`);
  if (x.country === 'RSA' && !(x.research && ['confirmed', 'inferred', 'disputed', 'coined'].includes(x.research.nameConfidence))) fail(`${tag}: South Africa: research.nameConfidence (confirmed, inferred, disputed or coined)`);
  if (x.kitConfidence !== 'guess' && !src.some(s => /^Kit\b/.test(s))) fail(`${tag}: a sourced kit with no Kit source`);
}
/* The names for the owner: every name the research inferred, found disputed or flagged, or let use a word of the club's own (nameOk), said
   on every run so none goes unraised (the review, 21 Dec 2026, found five the integration report left out). */
const OWNER = clubs.map(x => {
  const r = x.research || {}, why = [];
  if (r.nameConfidence && r.nameConfidence !== 'confirmed') why.push(r.nameConfidence === 'conflict' ? 'sources disagree' : r.nameConfidence);
  else if (r.townConfidence && r.townConfidence !== 'confirmed') why.push(`town ${r.townConfidence}`);
  if (r.nameFlag) why.push('flagged');
  if (x.nameOk) why.push('uses a word of its own');
  return why.length ? `${x.id} ${x.name}${x.webName ? ` [web: ${x.webName}]` : ''} (${why.join(', ')})` : null;
}).filter(Boolean);
for (const l of lists) {
  const own = clubs.filter(x => x.list === l.key);
  if (own.length < MIN_LIST) fail(`list ${l.key}: ${own.length} clubs, under ${MIN_LIST}`);
  for (const g of l.leagues) if (!own.some(x => x.league === g.league)) fail(`list ${l.key}: no club in ${g.league}`);
  const seen = new Set(); for (const x of own) { if (seen.has(x.name)) fail(`list ${l.key}: two clubs named ${x.name}`); seen.add(x.name); }
}
const LEFT = COUNTED.filter(x => x.on == null).map(x => `${x.id} ${x.team} (${x.league})`);

if (errors.length) { console.error(errors.map(e => 'clubs-world: ' + e).join('\n')); console.error(`clubs-world: ${errors.length} problem(s); nothing written`); process.exit(1); }

/* ---------- write ---------- */
const q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const clubLine = x => {
  const f = flavour(x.id), parts = [`id:${q(x.id)}`, `name:${q(x.webName || x.name)}`, `kit:${q(x.kit)}`, `trim:${q(x.trim)}`, ...(x.hoops ? ['hoops:true'] : []),
    ...ABIL.map((k, i) => `${k}:${f[i]}`), `league:${q(x.league)}`, `place:${x.place}`, ...['w', 'd', 'l', 'pf', 'pa'].filter(k => k in x).map(k => `${k}:${x[k]}`)];
  return `{ ${parts.join(', ')} },${x.kitConfidence === 'guess' ? '   // colours a free choice' : x.kitFree ? `   // ${x.kitFree} a free choice` : ''}`;
};
const counts = Object.fromEntries(Object.keys(COUNTRIES).map(c => [c, clubs.filter(x => x.country === c).length]));
let out = `/* =========================================================
   The world's amateur leagues: written by tools/clubs-world.mjs from docs/clubs-world.json, the research (version ${data.version}, ${data.generated}).
   Never edited by hand: change the research and run node tools/clubs-world.mjs (its --check proves this file is what the research gives).
   The top amateur tiers of France, Spain, Italy, Japan and Argentina (the owner, 2026-12-18: roughly levels 2 to 4), and South Africa's
   clubs, universities and schools (the owner, 2026-12-21: Western Province's Super League A, the Gold Cup, the Varsity Cup and Shield, the
   schools' top 1st XVs), first XVs only, one list per league (named by its country and level, as England 2: France 2; Buenos Aires and
   Western Cape by their region; Universities and Schools plainly), a league's pools, groups or zones its leagues: ${Object.entries(counts).map(([c, n]) => `${COUNTRIES[c]} ${n}`).join(', ')}.
   - A club is written as data.js writes one: its kit and trim, how it plays (3 in each ability, one up and one down from its code: the
     game's own, not the club's), and its line (2025-26; Argentina's and South Africa's 2026; a school its 2025 rank alone, no line). Its rating comes from its league and place (localRated and
     WORLD_BAND, src/ratings.js), never from the abilities here.
   - A name is a place (a town, suburb, district or ground), in the web game and the iPhone game alike: never a company, a sponsor or a
     professional club, and in Argentina never the club's own name. The clubs' own names stay in the research, never in the game. South
     Africa's sides show their usual name here, the web game's (never a sponsor's or a company's), and their place in the iPhone game
     (app/scripts/standalone.mjs, CLUB_NAMES, from the research's name).
   - A kit marked a free choice has no source (or, trim, no source for its trim); every other is the club's colours as the research found
     them, with the source of each. Sourced kits that look alike stay as sourced, as England's do.
   - sizes: each league's table, second XVs and the sides counted but not listed here counted, for localRated. shorts: a league's name on the web's team screen where its own is too
     long (LEAGUE_SHORT, src/data.js). slugs: a pool's group key on the team screen.
   One function declaration, after data.js in src/manifest.json (data.js holds 'use strict'): hoisted, so data.js calls it.
   ========================================================= */
function worldLeagues() {
  return {
    sizes:{
`;
for (const k of Object.keys(sizes)) out += `      ${q(k)}:${sizes[k]},\n`;
out += '    },\n    shorts:{\n';
for (const l of lists) for (const g of l.leagues) if (g.short) out += `      ${q(g.league)}:${q(g.short)},\n`;
out += '    },\n    lists:[\n';
for (const l of lists) {
  const slugs = l.leagues.length > 1 ? '{ ' + l.leagues.map(g => `${q(g.league)}:${q(g.slug)}`).join(', ') + ' }' : 'null';
  out += `      { key:${q(l.key)}, name:K_(${q(l.title)}), home:${q(l.country)}, level:${l.level}, slugs:${slugs}, clubs:[\n`;
  for (const x of clubs.filter(c => c.list === l.key)) out += '        ' + clubLine(x) + '\n';
  out += '      ] },\n';
}
out += '    ],\n  };\n}\n';
const total = clubs.length;
console.log(`clubs-world: ${OWNER.length} names for the owner (inferred, disputed, coined, flagged or using a word of the club's own; the research says why): ${OWNER.join('; ')}`);
if (LEFT.length) console.log(`clubs-world: ${LEFT.length} left out for the owner to name (counted in their tables, never in the game): ${LEFT.join('; ')}`);
if (args.has('--check')) {
  const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (now !== out) { console.error('src/clubs-world.js is out of date: run node tools/clubs-world.mjs'); process.exit(1); }
  console.log(`clubs-world: src/clubs-world.js up to date (${total} clubs in ${lists.length} lists: ${Object.entries(counts).map(([c, n]) => `${c} ${n}`).join(', ')}; every club sourced, kitted and named by place)`);
} else {
  fs.writeFileSync(OUT, out);
  console.log(`clubs-world: wrote src/clubs-world.js (${total} clubs in ${lists.length} lists, ${out.length} bytes)`);
}
for (const n of notes) console.log('  note: ' + n);

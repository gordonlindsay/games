#!/usr/bin/env node
// Club mode's pyramids (Club 1, the league engine; the plan's PR 6 in docs/head-coach/, as the owner's decisions of 21 Dec 2026 amend it):
// the game's own leagues as ladders, written to src/club-pyramid.js (CLUB_PYRAMID, read by src/club-world.js). Writes nothing on any failure.
//   node tools/club-pyramid.mjs           writes src/club-pyramid.js
//   node tools/club-pyramid.mjs --check   exits 1 if src/club-pyramid.js is not what the game's data gives (tools/club.mjs runs it)
// - England, from the top: the Premiership and England 2 (the owner: "clubs climb through the professional leagues as well"), National
//   League 1, National League 2's three, Regional 1's six, Regional 2's twelve and Counties 1's nineteen, every club as the game has it.
//   Each league from Counties 1 to National League 2 gets exactly one parent, the league above it that shares the most county members with
//   it (each of its clubs counts the parent's clubs from its own county, CLUB_COUNTY), ties to the larger league, then the name. The table
//   is checked against the real 2026-27 moves (docs/results-clubs.json: each club's league last season and this): where a league sent a
//   club up or took one down, its parent here must be one of those leagues. Counties 1 Hertfordshire (5 clubs, never a start) is the one
//   league its counties cannot place (its clubs went to Regional 2 Anglia, which has no Hertfordshire club): written, and named below.
// - The world's (src/clubs-world.js, 21 Dec 2026), each country's lists from the top: France (Top 14, then France 2, 3 and 4's two pools),
//   Spain (Spain, then Spain 3's three groups), Italy (Italy 2, then Italy 3's four), Japan (Japan, then Japan 2, 3 and 4's three regional
//   leagues), Argentina (Buenos Aires, then Argentina Interior: its four zones of four play as one division, too small alone) and South
//   Africa (South Africa's seven, then Western Cape; its universities their own ladder, Universities 2 to 1). South Africa's Gold Cup (a
//   knockout of 23) and its schools (a ranking, under-19) are no league here. A list whose leagues are pools plays each pool as a division,
//   all under the one above.
// - A division: k its key (never shown, never a league's name), p its pyramid, t its tier (0 the top), up its parent's key, and either of,
//   a club whose league it is (src/club-world.js reads its name from the data then, clubLeagueName), or list, a whole list (its name the
//   list's, or its clubs' one league). No league's name is written here: the iPhone game renames leagues in the data (standalone.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const OUT = path.join(root, 'src/club-pyramid.js');
const args = new Set(process.argv.slice(2));
if ([...args].some(a => a !== '--check')) { console.error('Usage: node tools/club-pyramid.mjs [--check]'); process.exit(2); }
const { T } = await import('./harness.mjs');
const X = T.teams, CC = T.comp.CLUB_COUNTY;
const errors = [], fail = m => errors.push(m);

/* ---------- England ---------- */
const ENG_TIERS = [[/^National League 1\b/, 'nl1'], [/^National League 2\b/, 'nl2'], [/^Regional 1\b/, 'r1'], [/^Regional 2\b/, 'r2'], [/^Counties 1\b/, 'c1']];
const slug = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const leagues = new Map();   // league -> { tier index, ids }
for (const t of X.ALL_TEAMS) {
  if (!t.league || t.custom) continue;
  const ti = ENG_TIERS.findIndex(([re]) => re.test(t.league));
  if (ti < 0) continue;
  if (!leagues.has(t.league)) leagues.set(t.league, { ti, ids:[] });
  leagues.get(t.league).ids.push(t.id);
}
const keyOf = l => {
  const [re, pre] = ENG_TIERS[leagues.get(l).ti];
  // the tier's words, and any sponsor's (an all-capitals word after them: never in a key), go
  const rest = l.replace(re, '').replace(/^\s*[A-Z]{2,5}(?=\s)/, '');
  return pre + (rest.trim() ? '-' + slug(rest) : '');
};
const cty = id => CC[id] || '';
const share = (L, P) => leagues.get(L).ids.reduce((a, id) => a + leagues.get(P).ids.filter(j => cty(id) && cty(j) === cty(id)).length, 0);
const parentOf = L => {
  const ti = leagues.get(L).ti;
  if (ti === 0) return null;
  const up = [...leagues.keys()].filter(P => leagues.get(P).ti === ti - 1);
  return up.map(P => [P, share(L, P), leagues.get(P).ids.length]).sort((a, b) => b[1] - a[1] || b[2] - a[2] || (a[0] < b[0] ? -1 : 1))[0][0];
};
const sorted = [...leagues.keys()].sort((a, b) => leagues.get(a).ti - leagues.get(b).ti || (keyOf(a) < keyOf(b) ? -1 : 1));
const rows = [];
const eng2 = X.TEAM_LISTS.find(l => l.key === 'en2'), eng1 = X.TEAM_LISTS.find(l => l.key === 'eng');
if (!eng1 || !eng2) fail('England\'s professional lists (eng, en2) are missing');
rows.push({ k:'eng', p:'eng', t:0, up:null, list:'eng' }, { k:'en2', p:'eng', t:1, up:'eng', list:'en2' });
for (const L of sorted) {
  const P = parentOf(L);
  rows.push({ k:keyOf(L), p:'eng', t:leagues.get(L).ti + 2, up:P ? keyOf(P) : 'en2', of:[...leagues.get(L).ids].sort()[0] });
}
if (new Set(rows.map(r => r.k)).size !== rows.length) fail('two English leagues share a key');
if (sorted.length !== 41) fail('England: 41 leagues from National League 1 to Counties 1 expected, ' + sorted.length + ' found');

/* the real 2026-27 moves: last season's league (the game's) and this season's (a league's name there mapped to the game's by the clubs that stayed) */
const R = JSON.parse(fs.readFileSync(path.join(root, 'docs/results-clubs.json'), 'utf8'));
const game = id => X.ALL_TEAMS.find(t => t.id === id && !t.custom);
const named = {};
for (const [id, c] of Object.entries(R.clubs)) { const g = game(id); if (g && c.league && c.was === c.league && leagues.has(g.league)) named[c.league] = g.league; }
const real = new Map();
let moves = 0;
for (const [id, c] of Object.entries(R.clubs)) {
  const g = game(id); if (!g || !c.was || !c.league || c.was === c.league || !leagues.has(g.league)) continue;
  const now = named[c.league];
  if (!now) continue;
  const [lo, hi] = leagues.get(g.league).ti > leagues.get(now).ti ? [g.league, now] : [now, g.league];
  if (leagues.get(lo).ti - leagues.get(hi).ti !== 1) continue;
  moves++;
  if (!real.has(lo)) real.set(lo, new Set());
  real.get(lo).add(hi);
}
const UNPLACED = new Set(['c1-hertfordshire']);   // its clubs went to Regional 2 Anglia, which has no Hertfordshire club: its counties cannot place it (never a start)
let agree = 0, checked = 0;
for (const [lo, his] of real) {
  checked++;
  const P = parentOf(lo);
  if (his.has(P)) agree++;
  else if (!UNPLACED.has(keyOf(lo))) fail(`${keyOf(lo)}: parent ${keyOf(P)}, but its 2026-27 moves were with ${[...his].map(keyOf).join(' and ')}`);
}
if (checked < 35) fail('the 2026-27 moves place too few leagues: ' + checked);

/* ---------- the world's ---------- */
const WORLD = [
  ['fra', ['fra', 'fr2', 'fr3', 'fr4']],
  ['esp', ['es1', 'es3']],
  ['ita', ['it2', 'it3']],
  ['jpn', ['jpn', 'jp2', 'jp3', 'jp4']],
  ['arg', ['ar1', 'ar2']],
  ['rsa', ['rsa', 'za1']],
  ['uni', ['za3', 'za4']],
];
const MIN = 6;   // the smallest league that plays alone: smaller pools of one list play as one division (Argentina Interior's zones of four)
for (const [p, keys] of WORLD) {
  let above = null;
  keys.forEach((lk, t) => {
    const list = X.TEAM_LISTS.find(l => l.key === lk);
    if (!list) { fail(`${p}: no list ${lk}`); return; }
    const by = new Map();
    for (const c of list.teams) { if (!by.has(c.league || '')) by.set(c.league || '', []); by.get(c.league || '').push(c.id); }
    const pools = [...by.values()];
    if (pools.length === 1 || pools.every(ids => ids.length < MIN)) { rows.push({ k:lk, p, t, up:above, list:lk }); above = lk; return; }
    const ks = [];
    pools.forEach((ids, i) => { const k = lk + '-' + (i + 1); ks.push(k); rows.push({ k, p, t, up:above, of:[...ids].sort()[0] }); });
    above = null;   // a tier of pools is a pyramid's floor here: nothing lists one under pools
    if (t !== keys.length - 1) fail(`${p}: pools above the floor (${lk})`);
  });
}

if (errors.length) { for (const e of errors) console.error('FAIL', e); process.exit(1); }
const line = r => '  { ' + Object.entries(r).filter(([, v]) => v !== undefined).map(([k, v]) => k + ':' + (v === null ? 'null' : typeof v === 'number' ? v : "'" + v + "'")).join(', ') + ' },';
const out = `/* =========================================================
   Club mode's pyramids: written by tools/club-pyramid.mjs from the game's own leagues. Never edited by hand: run node tools/club-pyramid.mjs
   (its --check is in tools/club.mjs). Read by src/club-world.js, the league engine (Club 1).
   - A division: k its key (never shown), p its pyramid (eng, fra, esp, ita, jpn, arg, rsa, uni: universities), t its tier (0 the top), up its
     parent's key, and either of, a club whose league it is (the division is every club of that league, its name the league's, read from
     the data: clubLeagueName), or list, a whole list (its name the list's, or its clubs' one league).
   - England's parents are the league above that shares the most county members (CLUB_COUNTY), checked against the real 2026-27 moves
     (${agree} of ${checked} leagues that moved a club agree, ${moves} moves; Counties 1 Hertfordshire, never a start, the one its counties cannot place).
   - No league's name is written here: the iPhone game renames leagues in the data (app/scripts/standalone.mjs).
   One const, after src/clubs-world.js in src/manifest.json.
   ========================================================= */
const CLUB_PYRAMID = [
${rows.map(line).join('\n')}
];
`;
if (args.has('--check')) {
  const was = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (was !== out) { console.error('FAIL src/club-pyramid.js is not what the game\'s leagues give: run node tools/club-pyramid.mjs'); process.exit(1); }
  console.log(`club-pyramid: src/club-pyramid.js up to date (${rows.length} divisions; England's parents agree with ${agree} of ${checked} leagues' 2026-27 moves)`);
} else {
  fs.writeFileSync(OUT, out);
  console.log(`club-pyramid: wrote src/club-pyramid.js (${rows.length} divisions; England's parents agree with ${agree} of ${checked} leagues' 2026-27 moves, ${moves} moves)`);
}

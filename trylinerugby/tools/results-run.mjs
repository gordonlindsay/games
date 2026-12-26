// Real results, the weekly job run start to finish (tools/results/update.mjs) over made-up pages for all its leagues, offline: a sound week, then one
// thing wrong at a time. 26 Dec 2026: two clubs' names written another way had kept every club's results back since 8 December, and the menu still
// showed the 5th's (the owner: "They are not accurate nor current"). So one league's or one club's trouble stays its own, nothing is lost without a
// word, and what is kept says how old it is. The pages are written into the job's own cache folder; its files go to a folder of this check's own
// (--home), never the repository's. No network, no clock but the one given. Exits 1 on any failure.
// node tools/results-run.mjs       (VERBOSE=1 prints each run's summary)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as L from './results/lib.mjs';
import { cacheKey } from './results/fetch.mjs';
import { gameTeams, GAME_ROOT } from './results/teams.mjs';

let passed = 0, failed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);
const read = p => JSON.parse(fs.readFileSync(path.join(GAME_ROOT, p), 'utf8'));
const G = gameTeams(), map = read('docs/results-clubs.json'), YEAR = +map.season.slice(0, 4), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tryline-results-run-')), HOME = path.join(TMP, 'home'), CACHE = path.join(TMP, 'cache'), BIN = path.join(TMP, 'bin');
process.on('exit', () => fs.rmSync(TMP, { recursive:true, force:true }));
fs.mkdirSync(BIN, { recursive:true }); fs.writeFileSync(path.join(BIN, 'pdftotext'), '#!/bin/sh\ntail -n +2\n', { mode:0o755 });   // the made-up bulletin is its own text after the PDF line

/* ---------- a made-up season: every league's rounds and scores, fixed once, no two games of a round with one score (a club with no page of its own is
   found by the one side whose table line mirrors its own) ---------- */
let seed = 7; const rnd = () => (seed = (seed*48271) % 2147483647)/2147483647, score = () => { const a = Math.floor(rnd()*35) + 5; let b = Math.floor(rnd()*35) + 3; if (a === b) b++; return [a, b]; };
const SATURDAYS = Array.from({ length:15 }, (_, i) => L.addDays(`${YEAR}-09-01`, (6 - new Date(`${YEAR}-09-01T12:00:00Z`).getUTCDay() + 7) % 7 + 7*i));   // September's first Saturday, and one round a week from it
const day = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric', timeZone:'UTC' }), ESSEX = 'Counties 1 Essex';
const world = {};
for (const [name, l] of Object.entries(map.leagues)) {
  const teams = [...new Set([...Object.values(map.clubs).filter(c => c.league === name).map(c => c.team), ...Object.keys(l.sites || {})])]; while (teams.length < 8 || teams.length < (l.teams || 0) || teams.length % 2) teams.push('Filler ' + teams.length);
  const n = teams.length, matches = [];
  SATURDAYS.forEach((d, r) => { const o = teams.slice(1), rot = [teams[0], ...o.map((_, k) => o[(k + r) % (n - 1)])], seen = new Set(); for (let i = 0; i < n/2; i++) { const a = rot[i], b = rot[n - 1 - i]; let x, y; do [x, y] = score(); while (seen.has(x + '-' + y) || seen.has(y + '-' + x)); seen.add(x + '-' + y); matches.push({ date:d, home:r % 2 ? a : b, away:r % 2 ? b : a, hs:x, as:y }); } });
  world[name] = { teams, matches };
}
const [W1, W2, W3] = [SATURDAYS[12], SATURDAYS[13], SATURDAYS[14]], at = (s, t = '22:17:00') => `${L.addDays(s, 1)}T${t}Z`, SUN1 = at(W1), SUN2 = at(W2);   // the Sunday after each round
function tableAt(name, today) {
  const t = new Map(world[name].teams.map(n => [n, { name:n, p:0, w:0, d:0, l:0, pf:0, pa:0, pts:0, hf:0, af:0 }]));
  for (const m of world[name].matches) if (m.date <= today) for (const [n, f, a, h] of [[m.home, m.hs, m.as, 1], [m.away, m.as, m.hs, 0]]) { const r = t.get(n); r.p++; r.pf += f; r.pa += a; if (h) r.hf += f; else r.af += f; if (f > a) { r.w++; r.pts += 4; } else r.l++; }
  return [...t.values()].sort((x, y) => y.pts - x.pts || y.w - x.w || (y.pf - y.pa) - (x.pf - x.pa) || y.pf - x.pf || (x.name < y.name ? -1 : 1)).map((r, i) => ({ ...r, rank:i + 1 }));
}
const esc = s => s.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/"/g, '&quot;'), nd = x => `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify(x)}</script>`, FEED = 'https://api.wr-rims-prod.pulselive.com/rugby/v3';
const tablePages = name => map.leagues[name].via.map(v => `https://www.pitchero.com/clubs/${v.folder}/teams/${v.team}/league-table`);
/* One run's pages. o.gone(url): that page answers 404; o.table(name, rows), o.boxes(name, matches), o.site(name, club, matches): what a page says instead */
function pagesFor(nowIso, o = {}) {
  fs.rmSync(CACHE, { recursive:true, force:true }); fs.mkdirSync(CACHE, { recursive:true });
  const today = L.ukDate(nowIso), put = (url, body) => { const status = o.gone && o.gone(url) ? 404 : 200, k = cacheKey(url); if (status === 200) fs.writeFileSync(path.join(CACHE, k.endsWith('.pdf') ? k : k + '.html'), body); fs.writeFileSync(path.join(CACHE, k + '.meta'), JSON.stringify({ url, status, fetched:nowIso }) + '\n'); };
  for (const [name, l] of Object.entries(map.leagues)) {
    const w = world[name];
    if (l.src === 'wikipedia') {
      const t = [...L.tableFrom(w.matches.filter(m => m.date <= today), w.teams).values()].sort((a, b) => a.pos - b.pos), rows = o.table ? o.table(name, t) : t, boxes = o.boxes ? o.boxes(name, w.matches.map(m => ({ ...m }))) : w.matches;
      put('https://en.wikipedia.org/wiki/' + encodeURIComponent(l.wiki), `<h2 id="League_table">League table</h2><table><tr>${['Pos', 'Team', 'Pld', 'W', 'D', 'L', 'PF', 'PA', 'Pts'].map(h => `<th scope="col">${h}</th>`).join('')}</tr>`
        + rows.map((r, i) => `<tr><td>${i + 1}</td><th scope="row">${esc(r.name)}</th><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.pf}</td><td>${r.pa}</td><td>${r.pts}</td></tr>`).join('') + `</table><p>Updated to match(es) played on ${day(today)}</p><h2 id="Fixtures">Fixtures</h2>`
        + boxes.filter(m => m.date <= today).map(m => `<div class="vevent summary" data-mw='${esc(JSON.stringify({ parts:[{ template:{ params:{ date:{ wt:day(m.date) }, home:{ wt:m.home }, away:{ wt:m.away }, score:{ wt:`${m.hs}–${m.as}` } } } }] }))}'></div>`).join('\n'));   // no games to come on it, as the real ones have none
      continue;
    }
    if (name === ESSEX) {
      for (const d of SATURDAYS.slice(-6)) if (d <= today) {
        const next = L.addDays(d, 7), body = `%PDF-\nMatches To: ${day(d)}\n${ESSEX}\n${tableAt(name, d).map(r => `${r.name}  ${r.p} ${r.w} ${r.d} ${r.l} ${r.pf} ${r.pa} ${r.pf - r.pa} ${r.pts} 0 0`).join('\n')}\n`
          + w.matches.filter(m => m.date === d || m.date === next).map(m => `${m.date.slice(8)}/${m.date.slice(5, 7)}/${m.date.slice(0, 4)}\n${m.home}   ${m.date <= d ? `${m.hs} - ${m.as}` : '-'}   ${m.away}`).join('\n') + '\nPrinted\n';
        put(`https://rfulondon.com/res${L.seasonOf(d).slice(2, 4)}/lon${d.slice(8)}${d.slice(5, 7)}${d.slice(2, 4)}.pdf`, body);
      }
      continue;
    }
    const rows = o.table ? o.table(name, tableAt(name, today)) : tableAt(name, today);
    for (const v of l.via) put(`https://www.pitchero.com/clubs/${v.folder}/teams/${v.team}/league-table`, nd({ props:{ initialReduxState:{ teams:{ leagueTable:{ tables:{ [v.team]:[{ id:l.tableId, name, season:{ name:`${YEAR}-${YEAR + 1}` }, rows:rows.map(r => ({ rank:r.rank, column_values:Object.entries({ team_name:r.name, played:r.p, won:r.w, drew:r.d, lost:r.l, for:r.pf, against:r.pa, points:r.pts, home_for:r.hf, away_for:r.af }).map(([key, value]) => ({ key, value })) })) }] } } } } } }));
    for (const [club, s] of Object.entries(l.sites || {})) {
      let list = w.matches.filter(m => (m.home === club || m.away === club)).map(m => ({ ...m })); if (o.site) list = o.site(name, club, list) || list;
      const fx = Object.fromEntries(list.map((m, i) => { const h = m.home === club, done = m.date <= today; return ['m' + i, { id:'m' + i, dateTime:m.date + 'T14:30:00', ha:h ? 'h' : 'a', opponent:h ? m.away : m.home, status:'', type:'League', division:name, competitionId:'d-1', isCancelledOrPostponed:false, homeSide:{ name:m.home, score:done ? m.hs : null }, awaySide:{ name:m.away, score:done ? m.as : null } }]; }));
      put(`https://www.pitchero.com/clubs/${s.folder}/teams/${s.team}/fixtures-results`, nd({ props:{ initialReduxState:{ teams:{ fixtures:{ competitions:{}, fixtures:{ [s.team]:fx } } } } } }));
    }
  }
  const live = read('results.json'), code = x => (x.team.abbreviation === 'CAN' ? 'CDN' : x.team.abbreviation);
  for (const [sport, kind] of [['mru', 'men'], ['wru', 'women']]) {
    const rk = read(`tools/fixtures/results/worldrugby-rankings-${sport}.json`), content = []; put(`${FEED}/rankings/${sport}?language=en`, JSON.stringify(rk));
    Object.entries(live[kind]).forEach(([id, e], i) => { const a = rk.entries.find(x => code(x) === id), b = rk.entries.find(x => code(x) !== id && (e.opp ? code(x) === e.opp : x.team.name.replace(/\s+Women$/, '') === e.oppName)); if (a && b) content.push({ matchId:1000 + i, status:'C', time:{ millis:Date.parse(L.addDays(W1, -20) + 'T15:00:00Z') }, teams:[a.team, b.team], scores:[e.f, e.a], venue:{ country:'Nowhere' } }); });
    put(`${FEED}/match?startDate=${L.addDays(today, -400)}&endDate=${L.addDays(today, 60)}&sort=desc&pageSize=100&page=0&sport=${sport}`, JSON.stringify({ content, pageInfo:{ numPages:1 } }));
  }
}

/* ---------- a run ---------- */
const RES = path.join(HOME, 'results.json'), TAB = path.join(HOME, 'tools/results/last-tables.json');
const files = () => ({ f:fs.existsSync(RES) ? fs.readFileSync(RES, 'utf8') : null, t:fs.existsSync(TAB) ? fs.readFileSync(TAB, 'utf8') : null });
const put = s => { fs.rmSync(HOME, { recursive:true, force:true }); fs.mkdirSync(path.dirname(TAB), { recursive:true }); if (s.f) fs.writeFileSync(RES, s.f); if (s.t) fs.writeFileSync(TAB, s.t); };
function run(nowIso, pages = {}, from = null) {
  if (from) put(from);
  pagesFor(nowIso, pages); const sum = path.join(TMP, 'summary.md'); fs.rmSync(sum, { force:true });
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./results/update.mjs', import.meta.url)), '--offline', '--cache', CACHE, '--now', nowIso, '--summary', sum, '--home', HOME], { encoding:'utf8', env:{ ...process.env, PATH:BIN + path.delimiter + process.env.PATH }, maxBuffer:1 << 26, timeout:120000 });
  const s = fs.existsSync(sum) ? fs.readFileSync(sum, 'utf8') : ''; if (process.env.VERBOSE) console.log(`-- ${nowIso} exit ${r.status}\n${s}${r.stderr}`);
  return { code:r.status, sum:s, out:r.stdout, err:r.stderr, held:[...s.matchAll(/HELD ([^,\n]+), (\d+) of its (\d+)/g)].map(m => m[1]), ...files(), file:fs.existsSync(RES) ? JSON.parse(fs.readFileSync(RES, 'utf8')) : null };
}
const clubs = name => Object.entries(map.clubs).filter(([, c]) => c.league === name).map(([id]) => id), count = (r, name) => clubs(name).filter(id => r.file.clubs[id]).length, same = (a, b, ids) => ids.every(id => JSON.stringify(a.file.clubs[id]) === JSON.stringify(b.file.clubs[id]));
const dated = (r, name, d) => clubs(name).filter(id => (r.file.clubs[id] || {}).date === d).length, ID = team => Object.keys(map.clubs).find(id => map.clubs[id].team === team);
const N1 = 'National League 1', CH = 'Championship', PIT = Object.keys(map.leagues).filter(n => map.leagues[n].src === 'pitchero' && n !== ESSEX), REG = 'Regional 1 South Central', MUTE = PIT.filter(n => !Object.keys(map.leagues[n].sites || {}).length), ALL = Object.keys(map.leagues).filter(n => !MUTE.includes(n));   // a league with no club's own page has no page that dates its rounds, so none of its few clubs has a result
const all = ALL.flatMap(clubs); ok(all.every(id => G.ids.clubs.has(id)) && MUTE.flatMap(clubs).length < 12, `every club in the map is the game's, and hardly any has no page to be read from (${MUTE.flatMap(clubs).length})`);

// 1. a sound first run and the sound weeks after it: every league read, every club placed, and each line says the day it is right as of
const start = run(at(SATURDAYS[11]), {}, { f:null, t:null }), first = run(SUN1);
ok(start.code === 0 && !start.held.length && all.filter(id => start.file.clubs[id]).length > 0.6*all.length, `the first run of all, with no table to read against: most clubs, nothing held (${start.code}, ${start.held.join(', ')}, ${all.filter(id => start.file.clubs[id]).length} of ${all.length} ${start.err.slice(0, 200)})`);
ok(first.code === 0 && !first.held.length && ALL.every(n => dated(first, n, W1) === clubs(n).length), `the week after it, with a table to read against: every one of their ${all.length} clubs, that Saturday's (${first.code}, ${first.held.join(', ')}, ${ALL.filter(n => dated(first, n, W1) !== clubs(n).length).join(', ')})`);
const week = run(SUN2);
ok(week.code === 0 && !week.held.length && all.every(id => (week.file.clubs[id] || {}).date === W2), `and the week after that: the same (${all.filter(id => (week.file.clubs[id] || {}).date !== W2).length} are not)`);
eq([week.file.clubs.FAR.read, week.file.clubs[ID('Dings Crusaders')].read, week.file.clubs[clubs(ESSEX)[0]].read], [L.addDays(W2, 1), W2, W2], 'the day each league line is right as of: a Pitchero table the day it is read, a Wikipedia page its last result (nobody may have touched it for weeks), a bulletin its own date');
ok(!!week.file.clubs.FAR.next && !week.file.clubs[ID('Dings Crusaders')].next, 'a Pitchero club has its next game, a Wikipedia one none');
const GOOD = { f:first.f, t:first.t };

// 2. a league in trouble is held, word for word as last week's file had it, and every other goes ahead
const backwards = n => ({ table:(x, rows) => ((Array.isArray(n) ? n : [n]).includes(x) ? rows.map((r, i) => (i < 2 ? { ...r, p:r.p - 4, w:Math.max(0, r.w - 4), l:r.p - 4 - r.d - Math.max(0, r.w - 4) } : r)) : rows) });
const trouble = {
  'its table pages answer 404':[REG, { gone:u => tablePages(REG).includes(u) }],
  'its games played went backwards for two clubs':[REG, backwards(REG)],
  'a match names a side its table does not hold in any spelling':[N1, { boxes:(n, ms) => (n === N1 ? ms.map(m => (m === ms.find(x => x.date === W2) ? { ...m, home:'Cambrdige' } : m)) : ms) }],
  'its page answers 404':[CH, { gone:u => u.includes(encodeURIComponent(map.leagues[CH].wiki)) }],
  'a line in its table that does not add up':[REG, { table:(n, rows) => (n === REG ? rows.map((r, i) => (i ? r : { ...r, w:r.w + 1 })) : rows) }],
  'its bulletin cannot be read':[ESSEX, { gone:u => u.includes('rfulondon') }]
};
for (const [what, [name, pages]] of Object.entries(trouble)) {
  const r = run(SUN2, pages, GOOD), rest = ALL.filter(n => n !== name);
  ok(r.code === 0 && r.held.join() === name && same(r, first, clubs(name)) && rest.every(n => dated(r, n, W2) === clubs(n).length), `${name}, ${what}: held as it was, the other ${rest.length} leagues this week's (exit ${r.code}, held ${r.held.join(', ') || 'nothing'}, ${rest.filter(n => dated(r, n, W2) !== clubs(n).length).slice(0, 3).join(', ')} ${r.err.slice(0, 160)})`);
  ok(new RegExp(`HELD ${name}, ${clubs(name).length} of its ${clubs(name).length} clubs`).test(r.sum), `${name}: the summary says it is held, and how many clubs it kept`);
  if (what.startsWith('its table pages')) {   // two games since the table it is read against: every place is this week's, and so is the result of each club a page of that round has
    const after = run(at(W3)), sites = Object.keys(map.leagues[name].sites), seen = id => { const t = map.clubs[id].team, g = world[name].matches.find(m => m.date === W3 && (m.home === t || m.away === t)); return sites.includes(g.home) || sites.includes(g.away); }, wrong = clubs(name).filter(id => { const e = after.file.clubs[id]; return !e || e.read !== L.addDays(W3, 1) || e.p !== 15 || (e.date === W3) !== seen(id); });
    ok(after.code === 0 && !after.held.length && !wrong.length && clubs(name).filter(seen).length > sites.length, `and with its page back the week after, every place is that week's, and the result of each club on a page of that round (${wrong.join(', ')}; ${clubs(name).filter(seen).length} of ${clubs(name).length} from ${sites.length} clubs' pages)`); }
}
{ // last week's file from before each line said its day (read), as main's was on 26 Dec 2026: what is carried on says the day that file was made, week after week, and everything read this week its own
  const bare = JSON.parse(GOOD.f); for (const e of Object.values(bare.clubs)) delete e.read; const OLD = { f:JSON.stringify(bare), t:GOOD.t }, D1 = L.ukDate(Date.parse(bare.generated)), shut = { gone:u => u.includes('rfulondon') || tablePages(REG).includes(u) }, kept = [ESSEX, REG].flatMap(clubs);
  const r = run(SUN2, shut, OLD), again = run(at(W3), shut), says = (q, d) => kept.every(id => q.file.clubs[id].read === d && q.file.clubs[id].date === W1), others = all.filter(id => !kept.includes(id));
  ok(r.code === 0 && r.held.length === 2 && says(r, D1) && again.code === 0 && says(again, D1), `two leagues held from a file with no day on its lines: they say ${D1}, the day it was made, and still do a week later (${r.file.clubs[kept[0]].read}, ${again.file.clubs[kept[0]].read}, held ${r.held.join(', ')})`);
  ok(others.every(id => r.file.clubs[id].read > D1), `every other club's line says this week (${others.filter(id => !(r.file.clubs[id].read > D1)).slice(0, 4).join(', ')})`); }
{ const r = run(SUN2, backwards(PIT.slice(0, 8)), GOOD), nine = run(SUN2, backwards(PIT.slice(0, 9)), GOOD);
  ok(r.code === 0 && r.held.length === 8, `eight leagues held: the rest go ahead (${r.code}, ${r.held.length})`); ok(nine.code === 1 && nine.f === GOOD.f && /9 leagues held/.test(nine.err), `nine: the week is refused, and nothing written (${nine.code})`); }
{ const r = run(SUN2, { gone:() => true }, GOOD); ok(r.code === 1 && r.f === GOOD.f && r.t === GOOD.t && /Refused, nothing written/.test(r.sum) && r.held.length === ALL.length, `no page to be had at all: refused, nothing written, and the summary says why (${r.code}, ${r.held.length})`); }

// 3. a name written another way, in the boxes or in the table itself, never loses a club or a league
{ const ren = { [CH]:['Nottingham', 'Nottingham Rugby'], [N1]:['Dings Crusaders', "Ding's Crusaders"], [REG]:['Farnham', 'Farnham RFC'] }, in_ = (n, x) => (ren[n] && x === ren[n][0] ? ren[n][1] : x), ids = [ID('Nottingham'), ID('Dings Crusaders'), 'FAR'];
  const same2 = r => r.code === 0 && !r.held.length && ids.every(id => { const e = r.file.clubs[id], w = week.file.clubs[id]; return e && w && e.date === w.date && e.f === w.f && e.pos === w.pos && e.opp === w.opp; });
  const table = run(SUN2, { table:(n, rows) => rows.map(r => ({ ...r, name:in_(n, r.name) })) }, GOOD); ok(same2(table), `the table calls them Nottingham Rugby, Ding's Crusaders and Farnham RFC: the same results and places (${table.code}, ${table.held.join(', ')}, ${ids.map(id => (table.file.clubs[id] || {}).date).join(' ')})`);
  const boxes = run(SUN2, { boxes:(n, ms) => ms.map(m => ({ ...m, home:in_(n, m.home), away:in_(n, m.away) })) }, GOOD); ok(same2(boxes), `the matches do: the same again (${boxes.code}, ${boxes.held.join(', ')})`);
  const gone = run(SUN2, { table:(n, rows) => (n === REG ? rows.filter(r => r.name !== 'Farnham').map((r, i) => ({ ...r, rank:i + 1 })) : rows) }, GOOD); ok(gone.code === 0 && !gone.held.length && JSON.stringify(gone.file.clubs.FAR) === JSON.stringify(first.file.clubs.FAR), 'a club its league\'s table has dropped keeps last week\'s, and is not lost'); }

// 4. two pages that give one match two scores: those two clubs keep last week's result, the league goes ahead, and it does not hold for good
{ const [name, m] = (() => { for (const n of PIT) { const s = Object.keys(map.leagues[n].sites || {}); for (const x of world[n].matches) if (x.date === W2 && s.includes(x.home) && s.includes(x.away)) return [n, x]; } return []; })();
  const two = { site:(n, club, list) => (n === name && club === m.away ? list.map(x => (x.date === m.date ? { ...x, hs:x.hs + 2 } : x)) : list) }, r = run(SUN2, two, GOOD), pair = [ID(m.home), ID(m.away)];
  ok(r.code === 0 && !r.held.length && pair.every(id => r.file.clubs[id].date === W1 && r.file.clubs[id].read === L.addDays(W2, 1) && r.file.clubs[id].p === week.file.clubs[id].p) && dated(r, name, W2) === clubs(name).length - 2, `${m.home} v ${m.away}, two scores: both keep last week's result with this week's league line, the other ${clubs(name).length - 2} of ${name} go ahead (${r.code}, ${r.held.join()}, ${pair.map(id => r.file.clubs[id].date).join(' ')})`);
  const next = run(at(W3), two); ok(next.code === 0 && !next.held.length && dated(next, name, W3) === clubs(name).length, `the week after, with that score still two ways: every club's latest again (${dated(next, name, W3)} of ${clubs(name).length})`); }

// 5. the nations' feed down holds the nations, and the clubs go ahead
{ const r = run(SUN2, { gone:u => u.startsWith(FEED) }, GOOD); ok(r.code === 0 && !r.held.length && JSON.stringify([r.file.men, r.file.women]) === JSON.stringify([first.file.men, first.file.women]) && all.every(id => r.file.clubs[id].date === W2) && (r.sum.match(/HELD the (men|women)'s nations/g) || []).length === 2, `the nations' feed down: the nations as they were, the clubs this week's (${r.code}, ${r.err.slice(0, 160)})`); }

// 6. the last file: one with an entry that no longer passes still holds and compares by the rest; with none at all a league in trouble refuses the week
{ const bad = JSON.parse(GOOD.f); bad.clubs.ZZZ = bad.clubs.FAR; const pages = trouble['its table pages answer 404'][1], r = run(SUN2, pages, { f:JSON.stringify(bad), t:GOOD.t });
  ok(r.code === 0 && r.held.join() === REG && same(r, first, clubs(REG)) && !r.file.clubs.ZZZ && /no longer passing the checks: ZZZ/.test(r.sum), `a last file with a club the game has dropped: that one goes, and the league is still held from it (${r.code}, ${r.err.slice(0, 160)})`);
  const none = run(SUN2, pages, { f:null, t:GOOD.t }); ok(none.code === 1 && !none.f && /no last file to hold it from/.test(none.err), `no last file, and a league in trouble: refused, never a league missing without a word (${none.code})`); }

// 7. Monday's run starts from Sunday's file while its pull request is open (the workflow), so a league in trouble on Monday keeps Sunday's
{ const sunday = { f:week.f, t:week.t }, r = run(at(W2, '08:43:00').replace(L.addDays(W2, 1), L.addDays(W2, 2)), trouble['a match names a side its table does not hold in any spelling'][1], sunday);
  ok(r.code === 0 && r.held.join() === N1 && same(r, week, clubs(N1)), `Monday, a league in trouble: it keeps Sunday's, not the week before's (${r.code}, ${r.held.join()})`);
  const wf = fs.readFileSync(path.join(GAME_ROOT, '../.github/workflows/tryline-results.yml'), 'utf8'), i = wf.indexOf('refs/heads/results/$week'), j = wf.indexOf('node tools/results/update.mjs');
  ok(i > 0 && i < j && /git checkout -q FETCH_HEAD -- results\.json tools\/results\/last-tables\.json/.test(wf.slice(i, j)), 'and the workflow brings that file in before the run'); }

console.log(`Results (the whole run): ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;

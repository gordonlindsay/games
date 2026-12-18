// Import: every parser path on the fixtures in tools/fixtures/import, link checking, the safeguarding filter, the
// native fetch path (a stubbed window.Capacitor), the web's import service (a stubbed fetch) and the cleaning of its
// answer, the message with nothing to fetch with, the save, old saves and the My League list.
// node tools/importer.mjs
import fs from 'node:fs';
process.env.SEED ??= '23';
const { T, rndCalls, RERATE, fireDoc } = await import('./harness.mjs');
const I = T.importer, X = T.teams, D = T.debug, $ = id => document.getElementById(id);
const PK = T.picker, pv = () => PK.view(0);   // the team screen, side by side since 2026-11-11 (Championship: one side, centred)
let passed = 0;
const ok = (test, message) => { if (!test) throw Error(message); passed++; };
const fx = f => fs.readFileSync(new URL('./fixtures/import/' + f + '.html', import.meta.url), 'utf8');
const tick = () => new Promise(r => setTimeout(r, 0));
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
const saved = () => JSON.parse(memory['tryline.v1']);
const PIT = 'https://www.pitchero.com/clubs/bracknell';
const names = list => list.map(t => t.name).join(',');

// 1. links: http(s) only, normalised, nothing local or odd
{
  const yes = [
    [PIT, PIT],
    ['  http://WWW.Pitchero.com/clubs/bracknell/teams/3100#top  ', PIT + '/teams/3100'],
    ['www.pitchero.com/clubs/bracknell', PIT],
    ['pitchero.com/clubs/bracknell?utm_source=whatsapp&fbclid=abc&season=97473', 'https://pitchero.com/clubs/bracknell?season=97473'],
    ['Our table: https://www.pitchero.com/clubs/bracknell/teams/3100/league-table see you Sunday', PIT + '/teams/3100/league-table'],
    ['https://www.pitchero.com:443/clubs/bracknell', PIT],
    ['http://www.bracknellrugbyclub.com/teams/3100', 'https://www.bracknellrugbyclub.com/teams/3100'],
  ];
  for (const [inp, out] of yes) ok(I.url(inp) === out, `link ${JSON.stringify(inp)} becomes ${out} (${I.url(inp)})`);
  const no = ['', '   ', null, 42, {}, 'javascript:alert(1)', 'JavaScript:alert(1)', ' data:text/html,<b>x</b>', 'file:///etc/passwd', 'ftp://example.com/x',
    'mailto:a@example.com', 'about:blank', 'chrome://settings', 'blob:https://example.com/x', 'http://localhost/x', 'localhost:8080', 'http://127.0.0.1/x', 'https://0x7f.0.0.1/',
    'https://192.168.1.10/table', 'http://[::1]/x', 'https://user:pass@example.com/', 'https://example.com:8080/x', 'https://intranet/x', 'https://printer.local/x',
    'https://router.home/x', 'not a link', 'https://example.com/' + 'x'.repeat(3000)];
  for (const inp of no) ok(I.url(inp) === null, `link ${JSON.stringify(String(inp).slice(0, 60))} is refused`);
}

// 2. every parser path
const P = (f, url) => I.parse(fx(f), url);
{
  const home = P('pitchero-home', PIT);
  ok(home.source === 'pitchero' && home.club.name === 'Bracknell RFC' && home.club.kit === '#399913' && home.club.trim === '#e4c200', 'Pitchero club home: the club and its colours from props.club');
  ok(!home.teams.length && !home.league.length, 'a club home names no league and no opponents (its own sections are not opponents)');
  const lg = P('pitchero-league', PIT + '/teams/3100/league-table');
  ok(names(lg.league) === 'Sevenoaks,Tunbridge Wells,London Scottish Lions,Wimbledon,Farnham,Bracknell', `Pitchero league table in rank order (${names(lg.league)})`);
  const s7 = lg.league[0];
  ok(s7.played === 6 && s7.won === 6 && s7.drawn === 0 && s7.lost === 0 && s7.points === 24, 'values read by column key, drew as drawn');
  ok(s7.kit === null && lg.league[1].kit === '#002d57' && lg.league[1].trim === '#debe00', 'the grey placeholder pair is no colour; real colours are kept, lower case');
  ok(lg.league.filter(r => r.own).map(r => r.name).join() === 'Bracknell', 'is_highlighted marks the club\'s own row, and only it');
  const old = I.parse(fx('pitchero-safeguarding').replace('"seasonId":97473', '"seasonId":93909'), PIT + '/teams/3100/league-table');
  ok(names(old.league) === 'Old Season Side', 'the table is the one for the page\'s seasonId');
  const none = I.parse(fx('pitchero-league').replace('"seasonId":97473', '"seasonId":1'), PIT + '/teams/3100/league-table');
  ok(none.league.length === 6, 'an unknown season falls back to the newest table');
  const fix = P('pitchero-fixtures', PIT + '/teams/3100/fixtures-results');
  ok(names(fix.teams) === 'Hornets RFC,Farnham,Sevenoaks' && !fix.league.length, `Pitchero fixtures: the opponents in date order (${names(fix.teams)})`);
  ok(fix.teams[1].kit === '#3d3d3d' && fix.teams[1].trim === '#ffc927' && fix.teams[0].kit === null, 'an opponent\'s colours come from the side it played as');
  ok(!fix.teams.some(t => /XV|Bracknell/.test(t.name)), 'the club\'s own sides (1st XV, Bracknell) are not opponents');
  const empty = P('pitchero-minis-empty', PIT + '/teams/3487/fixtures-results');
  ok(empty.club.name === 'Bracknell RFC' && !empty.teams.length && !empty.league.length, 'a minis team with no fixtures still gives the club');
  const darl = P('pitchero-minis-friendlies', 'https://www.pitchero.com/clubs/darlingtonrfc/teams/14605/fixtures-results');
  ok(darl.club.name === 'Darlington RFC' && names(darl.teams) === 'Stockton,Barnard Castle', 'minis friendlies give their opponents, never the U10s label');
  const own = P('pitchero-league', 'https://www.bracknellrugbyclub.com/teams/3100/league-table');
  ok(own.source === 'pitchero' && own.league.length === 6, 'a Pitchero club on its own domain is known by its page');
  const plain = P('generic-tournament', PIT + '/teams/3100/league-table');
  ok(plain.source === 'pitchero' && plain.league.length > 0 && plain.club.name === 'Riverside RFC', 'a Pitchero page without its JSON falls back to the tables and meta tags');
  const next = I.SOURCES[0].next(I.doc(fx('pitchero-home')), 'https://www.pitchero.com/en_GB/clubs/bracknell');
  ok(next.map(s => s.kind + ' ' + s.href).join() === `league ${PIT}/teams/3100/league-table,fixtures ${PIT}/teams/3100/fixtures-results`, `from a club home (locale dropped), the first team with a table (${JSON.stringify(next)})`);
  const next2 = I.SOURCES[0].next(I.doc(fx('pitchero-fixtures')), PIT + '/teams/3100/fixtures-results');
  ok(next2.length === 1 && next2[0].kind === 'league', 'a fixtures page offers its league table, not itself');

  const tour = P('generic-tournament', 'https://www.riversiderfc.example.com/spring-cup');
  ok(tour.source === 'generic' && tour.club.name === 'Riverside RFC' && tour.club.kit === '#7a1f2b' && tour.club.trim === null, 'tournament page: the club from og:site_name, its colour from theme-color');
  ok(names(tour.league) === 'Hillside Hawks,Riverside U16,Kingsmead Rugby Football Club,Valley Vipers', `the standings table with the club in it (Pool B) (${names(tour.league)})`);
  ok(tour.league[1].own && tour.league.filter(r => r.own).length === 1 && tour.league[0].drawn === 1 && tour.league[0].points === 10, 'its own row and full-word headers');
  ok(names(tour.teams) === 'Northbridge,Westbrook Wolves,Lakeside,Eastfield Eagles', `the other sides: fixtures Home and Away, then JSON-LD competitors, no placeholders (${names(tour.teams)})`);
  const pools = I.parse(fx('generic-tournament').replace(/<meta property="og:site_name"[^>]*>/, '').replace('| Riverside RFC', ''), 'https://www.riversiderfc.example.com/spring-cup');
  ok(names(pools.league) === "Northbridge,Eastfield Eagles,Old Mill & District,St Bede's,Westbrook Wolves", `no club named: the biggest table, a crest cell spanned, entities decoded, (Hosts) dropped (${names(pools.league)})`);
  const ld = P('generic-jsonld', 'https://www.hilltophawks.example.com/');
  ok(ld.club.name === 'Hilltop Hawks RFC' && ld.club.kit === '#0f5a32' && !ld.league.length && !ld.teams.length, 'JSON-LD: the page\'s own SportsTeam, not the league it belongs to');
  const nx = P('generic-next', 'https://aldervale.example.org/');
  ok(nx.club.name === 'Alder Vale RFC' && nx.club.kit === '#1b2747' && nx.club.trim === '#f2b01e', 'another Next.js site: a club object with colors');
  ok(names(nx.league) === 'Alder Vale,Beech Green,Cedar Park,Damson Hill' && nx.league[0].own && nx.league[1].points === 13, 'its standings, team.name and stats nested');
  ok(names(nx.teams) === 'Elm Bridge,Fir Tree', 'opponents from homeTeam and awayTeam, the club\'s U12s left out');
  const fl = P('generic-flight', 'https://juniper.example.org/tables');
  ok(fl.club.name === 'Juniper RFC' && fl.club.kit === '#5b2d8e' && names(fl.league) === 'Gorse Lane,Heath End,Ivy Bank' && fl.league[0].drawn === 1, 'app-router flight data: rows with p w d l pts, an rgb() colour');
  const blank = P('generic-empty', 'https://blank.example.org/');
  ok(blank.club === null && !blank.teams.length && !blank.league.length, 'an empty page gives nothing (Welcome is not a club)');
  for (const bad of [null, 42, '', '<script id="__NEXT_DATA__" type="application/json">{"props":', '<table><tr><th>Team<th>W<th>L<th>Pts<tr><td>A', 'x'.repeat(4000000)]) {
    const r = I.parse(bad, PIT);
    ok(r && Array.isArray(r.teams) && Array.isArray(r.league), 'broken or huge input parses to an empty result without throwing');
  }
  const hostile = '<svg'.repeat(60000) + '<table><tr><td>'.repeat(20000) + '<a href=x>'.repeat(60000) + '<!--'.repeat(20000) + '<title>'.repeat(20000) + '<script>self.__next_f.push([1,"'.repeat(5000);
  const t0 = Date.now(); I.parse(hostile, PIT); I.parse('\u0130'.repeat(1000) + fx('pitchero-league'), PIT);
  ok(Date.now() - t0 < 3000, `a page of unclosed tags parses in one pass (${Date.now() - t0}ms)`);
  const stall = { 'a':'<a '.repeat(40000), 'meta':'<meta '.repeat(40000), 'table':'<table '.repeat(40000), 'script':'<script '.repeat(40000), 'tr':'<table>' + '<tr '.repeat(40000) + '</table>',
    'title':'<title>' + '<'.repeat(200000) + '</title>', 'cell':'<table><tr><th>Team<th>W<th>L<th>Pts<tr><td>' + '<x'.repeat(100000) + '</table', 'name':'<table><tr><th>Team<th>W<th>L<th>Pts<tr><td>' + '('.repeat(200000) + '<td>1<td>2<td>3</table>',
    'window blob in blob':'<script>' + 'window.__a__=['.repeat(20000) + ']'.repeat(20000) + '</script>', 'flight push in push':'<script>' + 'self.__next_f.push(['.repeat(20000) + ']'.repeat(20000) + '</script>' };
  for (const [k, page] of Object.entries(stall)) { const t1 = Date.now(); I.parse(page, PIT); ok(Date.now() - t1 < 1000, `${k}: a page built to stall the parser reads in one pass (${Date.now() - t1}ms)`); }
  ok(I.parse('\u0130'.repeat(5000) + fx('pitchero-league'), PIT + '/teams/3100/league-table').league.length === 6, 'characters that change length when lower-cased do not shift the parse');
  ok(I.parse('<title>Fixtures | Ash Grove RFC</title>', 'https://ashgrove.example.org/fixtures').club.name === 'Ash Grove RFC' && I.parse('<title>Ash Grove Rugby Club</title>', 'https://ashgrove.example.org/').club.name === 'Ash Grove Rugby Club', 'a title names the club in the part that says it is one');
  ok(I.parse('<title>Zara Fakeperson</title>', 'https://club.example.org/team/zara-fakeperson').club === null && I.parse('<meta property="og:title" content="Arlo Plantedkid">', 'https://club.example.org/player-profile/arlo-plantedkid/').club === null, 'a title with no club word names no club');
  ok(I.short('London Scottish Lions') === 'London Scottish' && I.short('Old Whitgiftian RFC') === 'Old Whitgiftian' && I.short('Old Mill & District') === 'Old Mill' && I.short('Supercalifragilistic') === 'Supercalifragili' && I.short('Bracknell RFC') === 'Bracknell RFC', 'names fit a card: the suffix, then whole words');
}

// 3. safeguarding: nothing about a person reaches a result, the save or the screen
{
  const PEOPLE = ['testplayer', 'tinyplayer', 'plantedname', 'coachperson', 'fakename', 'byline', 'madeup', 'notreal', 'statsname', 'organiserperson', 'soloathlete',
    'taylor p', 'j smith', 'joe s', 'example.com', 'example.org', '07700', '@', '.jpg', '.png', 'http', 'captain', 'coach', 'secretary', 'logo',
    'fakeperson', 'plantedkid', 'notachild', 'inventedname', 'madeupname', 'testsurname', 'pretendperson', 'imaginaryname'];
  const ROW = ['name', 'played', 'won', 'drawn', 'lost', 'points', 'kit', 'trim', 'own'];
  const urls = { 'pitchero-safeguarding':PIT + '/teams/3100/league-table', 'generic-tournament':'https://www.riversiderfc.example.com/', 'generic-jsonld':'https://www.hilltophawks.example.com/', 'generic-next':'https://aldervale.example.org/', 'generic-empty':'https://blank.example.org/', 'pitchero-home':PIT, 'pitchero-league':PIT + '/teams/3100/league-table', 'generic-people':'https://club.example.org/team/zara-fakeperson' };
  for (const [f, u] of Object.entries(urls)) {
    const r = I.parse(fx(f), u), text = JSON.stringify(r).toLowerCase();
    for (const p of PEOPLE) ok(!text.includes(p), `${f}: "${p}" never reaches the result`);
    ok(Object.keys(r).filter(k => k !== 'level').join() === 'source,club,teams,league' && (r.level == null || T.ratings.TEAM_LEVELS.some(l => l.id === r.level)) && (!r.club || Object.keys(r.club).join() === 'name,kit,trim') && r.teams.every(t => Object.keys(t).join() === 'name,kit,trim') && r.league.every(x => Object.keys(x).every(k => ROW.includes(k))), `${f}: only names, colours and table numbers leave the parser`);
  }
  const sg = I.parse(fx('pitchero-safeguarding'), PIT + '/teams/3100/league-table');
  ok(names(sg.league) === 'Sevenoaks,Tunbridge Wells,Bracknell' && names(sg.teams) === 'Hornets RFC,Farnham', `person-shaped rows and opponents are dropped, the real ones kept (${names(sg.league)} / ${names(sg.teams)})`);
  const FREE = ['Zara Fakeperson', 'Arlo Plantedkid', 'Priya Notachild', 'Teddy Inventedname', 'Willow Madeupname', 'Ezra Testsurname', 'Nia Pretendperson', 'Kofi Imaginaryname'];
  ok(FREE.every(n => I.name(n) === n), 'generic-people\'s planted first names are not in the first-name list: only the structure keeps them out');
  for (const u of ['https://club.example.org/team/zara-fakeperson', 'https://club.example.org/player-profile/arlo-plantedkid/', 'https://club.example.org/']) {
    const pp = I.parse(fx('generic-people'), u);
    ok(pp.club === null && names(pp.league) === 'Ash Grove,Birch Lane' && !pp.teams.length, `${u}: no club from a person's title, no table from a leaderboard, rankings, results or individuals, only the standings (${JSON.stringify(pp)})`);
  }
  const PERSON = ['J Smith', 'J. Smith', 'Joe S', 'Joe S.', 'Jamie Testplayer', 'Sophie Taylor', 'Oliver James Brown', 'alex@example.com', '07700 900123', 'Coach: Robin', 'Mr Brown', 'www.example.com', 'Captain Fantastic'];
  for (const p of PERSON) ok(I.personal(p) && I.name(p) === '', `"${p}" reads as a person`);
  const TEAM = ['Bath A', 'Bath B', 'Sale Sharks', 'London Scottish', 'Old Ruts', 'Tunbridge Wells', 'Hornets RFC', "St Bede's", 'Farnham', 'Harlequins', 'Barnard Castle', 'Morgan Academy', 'Jack Rugby Club', 'Kingsmead Rugby Football Club'];
  for (const t of TEAM) ok(!I.personal(t) && I.name(t) === t, `"${t}" is a team`);
  const NOT = ['U10s', '1st  XV', 'U9 & U10 Girls', 'Academy U18 1XV', 'Ladies', 'TBC', 'Bye', 'Festival at Farnham', 'Winner Pool A', 'Semi-Final 1', 'Pitchero', 'Home', '123', '<b></b>'];
  for (const t of NOT) ok(I.name(t) === '', `"${t}" is not a team`);
  ok(I.name('Farnham (H)') === 'Farnham' && I.name('<b>Farnham</b>') === 'Farnham' && I.name('Farn‮ham​') === 'Farnham' && I.name('Farnham \u{1F3C9}') === 'Farnham' && I.name('Old Mill &amp; District') === 'Old Mill & District', 'names lose tags, entities, direction marks, emoji and a trailing (H)');
}

// 4. the native fetch path, through a stubbed Capacitor
const pages = {}, calls = [];
// In the app Add Your Team is the Full Game's, once STORE_IMPORT is on (src/store.js): with the app stubbed this suite switches it on and
// plays with the Full Game, so the native builder's nativeOn (once merged) sees the app and Import stays open. On the web the purchase is never read.
const native = on => {
  T.store.setBought(on ? ['tryline.full'] : []); T.store.setImport(on ? true : null);
  if (!on) { delete globalThis.Capacitor; return; }
  globalThis.Capacitor = { isNativePlatform:() => true, Plugins:{ CapacitorHttp:{ get:async o => {
    calls.push(o);
    const p = pages[o.url];
    if (p === 'hang') return new Promise(() => {});
    if (p === 'throw') throw Error('offline');
    return p || { status:404, data:'' };
  } } } };
};
const html200 = (f, url) => ({ status:200, data:typeof f === 'string' && f.startsWith('<') ? f : fx(f), url });
const reset = () => { calls.length = 0; for (const k of Object.keys(pages)) delete pages[k]; };
{
  native(true); reset();
  pages[PIT] = html200('pitchero-home');
  pages[PIT + '/teams/3100/league-table'] = html200('pitchero-league');
  const slept = [];
  const r = await I.fetch(' ' + PIT + '#x', { sleep:ms => { slept.push(ms); } });
  ok(r.ok && r.requests === 2 && calls.length === 2, `a club home, then its 1st XV's league table: two requests (${r.requests})`);
  ok(calls[0].url === PIT && calls[1].url === PIT + '/teams/3100/league-table', 'the pasted page first, cleaned, then the derived league table');
  ok(r.data.club.name === 'Bracknell RFC' && r.data.league.length === 6, 'the result holds the club and the table');
  ok(calls.every(c => Object.keys(c.headers).join() === 'User-Agent,Accept' && c.headers['User-Agent'] === 'TryLineRugby' && c.connectTimeout > 0 && c.readTimeout > 0), 'only a plain TryLineRugby User-Agent and Accept are sent, with timeouts');
  ok(slept.join() === '5000', 'Pitchero gets its five seconds between requests');

  reset();
  const team = 'https://www.pitchero.com/clubs/darlingtonrfc/teams/14605';
  const nd = JSON.parse(fx('pitchero-minis-friendlies').match(/application\/json">([\s\S]*?)<\/script>/)[1]);
  delete nd.props.initialReduxState;
  pages[team] = html200('<script id="__NEXT_DATA__" type="application/json">' + JSON.stringify(nd) + '</script>');
  pages[team + '/fixtures-results'] = html200('pitchero-minis-friendlies');
  const r2 = await I.fetch(team, { gap:0 });
  ok(r2.ok && calls.map(c => c.url.slice(team.length)).join() === ',/league-table,/fixtures-results' && r2.requests === 3, `a minis team: its page, a missing league table, then fixtures (${calls.map(c => c.url).join(' ')})`);
  ok(r2.data.club.name === 'Darlington RFC' && names(r2.data.teams) === 'Stockton,Barnard Castle', 'the club from the first page, the opponents from the third');

  reset();
  const site = 'https://www.riversiderfc.example.com/spring-cup';
  const linky = '<meta property="og:site_name" content="Riverside RFC"><a href="https://elsewhere.example.net/league-table">League Table</a><a href="/spring-cup/fixtures">Fixtures</a>';
  pages[site] = html200(linky);
  pages['https://www.riversiderfc.example.com/spring-cup/fixtures'] = html200(linky + '<a href="/other-table">Table</a>');
  const r3 = await I.fetch(site, { gap:0 });
  ok(r3.ok && calls.length <= 3 && !calls.some(c => c.url.includes('elsewhere')), `links to another site are never followed (${calls.map(c => c.url).join(' ')})`);
  for (const f of ['generic-empty', 'pitchero-minis-empty']) {
    reset();
    for (const u of [site, site + '/standings', site + '/fixtures', PIT, PIT + '/teams/3100/league-table', PIT + '/teams/3100/fixtures-results']) pages[u] = html200(f);
    await I.fetch(f.startsWith('p') ? PIT : site, { gap:0 });
    ok(calls.length <= I.MAX_REQUESTS, `never more than three requests (${f}: ${calls.length})`);
  }

  reset(); pages[PIT] = 'hang';
  const t0 = Date.now(), r4 = await I.fetch(PIT, { timeout:30 });
  ok(!r4.ok && r4.error === 'timeout' && Date.now() - t0 < 2000, 'a page that never answers times out');
  reset(); pages[PIT] = { status:500, data:'' };
  ok((await I.fetch(PIT)).error === 'net', 'a server error is a failed import');
  reset(); pages[PIT] = 'throw';
  ok((await I.fetch(PIT)).error === 'net', 'no connection is a failed import');
  reset();
  ok((await I.fetch('javascript:alert(1)')).error === 'url' && calls.length === 0, 'a bad link is refused before any request');
  reset(); pages[PIT] = { status:200, data:{ standings:[{ teamName:'Ash Grove', w:2, l:0, pts:8 }, { teamName:'Birch Lane', w:0, l:2, pts:0 }] } };
  const r5 = await I.fetch(PIT, { gap:0 });
  ok(r5.ok && names(r5.data.league) === 'Ash Grove,Birch Lane', 'a JSON answer is read too');
  reset(); pages['https://www.bracknellrugbyclub.com/'] = html200('pitchero-home', PIT);
  pages[PIT + '/teams/3100/league-table'] = html200('pitchero-league');
  const r6 = await I.fetch('https://www.bracknellrugbyclub.com/', { gap:0 });
  ok(r6.ok && calls[1] && calls[1].url === PIT + '/teams/3100/league-table', 'after a redirect, the next page is on the site that answered');
  ok(calls.length && calls.every(c => c.disableRedirects === true), 'the platform is never left to follow a redirect itself');

  reset(); pages['https://www.bracknellrugbyclub.com/'] = { status:301, headers:{ Location:PIT }, data:'' };
  pages[PIT] = html200('pitchero-home'); pages[PIT + '/teams/3100/league-table'] = html200('pitchero-league');
  const r7 = await I.fetch('https://www.bracknellrugbyclub.com/', { gap:0 });
  ok(r7.ok && r7.requests === 3 && calls.map(c => c.url).join() === ['https://www.bracknellrugbyclub.com/', PIT, PIT + '/teams/3100/league-table'].join() && r7.data.league.length === 6, `a redirect is followed here, as one of the three requests, and the next page is on the site it led to (${calls.map(c => c.url).join(' ')})`);
  reset(); pages['https://www.bracknellrugbyclub.com/'] = { status:302, headers:{ location:'http://192.168.1.1/admin' }, data:'' };
  const r8 = await I.fetch('https://www.bracknellrugbyclub.com/', { gap:0 });
  ok(!r8.ok && r8.error === 'net' && calls.length === 1, 'a redirect to a local address is refused, and nothing more is asked for');
  reset(); pages['https://www.bracknellrugbyclub.com/'] = { status:200, url:'http://192.168.1.1/', data:'<title>Router RFC</title><a href="/cgi-bin/luci/;stok=TOKEN/admin/status">Status Table</a>' };
  const r9 = await I.fetch('https://www.bracknellrugbyclub.com/', { gap:0 });
  ok(!r9.ok && r9.error === 'net' && calls.length === 1, 'a page the platform brought from a refused address is never read, nor its links followed');
  reset(); pages['https://loop.example.org/'] = { status:302, headers:{ Location:'/again' }, data:'' };
  pages['https://loop.example.org/again'] = { status:307, headers:{ Location:'https://loop.example.org/' }, data:'' };
  const r10 = await I.fetch('https://loop.example.org/', { gap:0 });
  ok(!r10.ok && calls.length === I.MAX_REQUESTS && calls[1].url === 'https://loop.example.org/again', `a redirect loop ends at three requests (${calls.length})`);
  reset(); pages['https://nowhere.example.org/'] = { status:302, data:'' };
  ok((await I.fetch('https://nowhere.example.org/', { gap:0 })).error === 'net' && calls.length === 1, 'a redirect with no Location is a failed import');

  reset(); pages[team] = html200('<script id="__NEXT_DATA__" type="application/json">' + JSON.stringify(nd) + '</script>');
  let stop = false;
  const r11 = await I.fetch(team, { gap:1, sleep:() => { stop = true; }, cancelled:() => stop });
  ok(!r11.ok && r11.error === 'cancelled' && calls.length === 1, 'cancelled in the pause between pages, no further request is made');
}

// 5. with nothing to fetch with (here no page address: a page not loaded over http or https), nothing is fetched, and the card says so
{
  native(false); reset();
  let webFetches = 0;
  const nodeFetch = globalThis.fetch;
  globalThis.fetch = () => { webFetches++; return Promise.reject(Error('no')); };
  globalThis.XMLHttpRequest = function () { webFetches++; };
  const r = await I.fetch(PIT);
  ok(!r.ok && r.error === 'web' && webFetches === 0, 'with nothing to fetch with, nothing is fetched');
  globalThis.Capacitor = { isNativePlatform:() => false, Plugins:{ CapacitorHttp:{ get:() => { webFetches++; } } } };
  ok((await I.fetch(PIT)).error === 'web' && webFetches === 0, 'nor through Capacitor when the page is not in the app');
  globalThis.fetch = nodeFetch;
  native(false);
  I.open();
  ok(!$('m-import').hidden && I.state().step === 'web' && $('im-title').textContent === 'Works in the Try Line App', 'the card says Add Your Team works in the app');
  ok(!$('im-line').hidden && $('im-field').hidden && $('im-go').hidden && $('im-alt').hidden, 'one plain line, no link field, no Import, one balanced Back button');
  $('im-back').click();
  ok($('m-import').hidden, 'Back to Teams closes it');
}

// 5b. on the web: the link goes once, in a POST's body, to the import service, never to the page's site, and what comes back is
//     cleaned again before it is shown or saved (importClean)
{
  native(false); reset();
  const nodeFetch = globalThis.fetch, nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const posts = []; let answer = null, aborted = 0;
  const STATUS = { url:400, net:502, timeout:504, empty:422, busy:429 };   // as import-service/lib/service.cjs sends each
  globalThis.fetch = async (url, init) => {
    posts.push({ url, init });
    if (init && init.signal) init.signal.addEventListener('abort', () => { aborted++; });
    if (answer instanceof Error) throw answer;
    if (answer === 'hang') return new Promise(() => {});
    if (answer && answer.raw) return answer.raw;              // an answer as it stands: its own status, headers and body
    const status = answer && typeof answer === 'object' && answer.ok === false ? STATUS[answer.error] || 500 : 200;
    return { ok:status < 300, status, text:async () => (typeof answer === 'string' ? answer : JSON.stringify(answer)) };
  };
  globalThis.location = { protocol:'https:' };
  ok(I.http() === I.WEB, 'a page loaded over https fetches through the import service');
  const LG = PIT + '/teams/3100/league-table', served = I.parse(fx('pitchero-league'), LG);
  answer = { ok:true, data:served, requests:2 };
  const r = await I.fetch(' ' + LG + '?utm_source=whatsapp#table');
  ok(r.ok && r.requests === 1 && posts.length === 1 && calls.length === 0, `one request, to the service, and none to the page's site (${posts.length}, ${calls.length})`);
  const p = posts[0].init;
  ok(posts[0].url === I.SERVICE && I.SERVICE === 'https://tryline-import.vercel.app/api/import' && p.method === 'POST' && p.body === LG && JSON.stringify(p.headers) === '{"Content-Type":"text/plain"}' && p.credentials === 'omit' && p.referrerPolicy === 'no-referrer' && p.cache === 'no-store' && p.signal,
    'the cleaned link in a text/plain POST body to the service (never in its address), no cookies, no Referer, and a way to abort it');
  ok(JSON.stringify(r.data) === JSON.stringify(served), 'a clean answer comes through as the game itself would have read the page');
  // a hostile answer: nothing but names, colours and table numbers survives, each through the game's own checks
  const PEOPLE = ['J Smith', 'Sophie Taylor', 'Jamie Testplayer', 'alex@example.com', '07700 900123', 'Coach: Robin', 'www.example.com', 'Mr Brown'];
  answer = { ok:true, requests:3, page:'<html><body>Jamie Testplayer</body></html>', link:LG, headers:{ 'set-cookie':'x' }, data:{
    source:'<script>alert(1)</script>', extra:'x', players:[{ name:'Jamie Testplayer' }], __proto__:{ polluted:true },
    club:{ name:'Jamie Testplayer', kit:'javascript:alert(1)', trim:'#zzzzzz', email:'coach@example.com', photo:'kid.jpg' },
    teams:[...PEOPLE.map(name => ({ name })), { name:'<script>alert(1)</script>' }, { name:'<img src=x onerror=alert(1)>' }, { name:'Hornets RFC', kit:'#FF0000', trim:'url(javascript:x)', photo:'x.jpg' }, 'Farnham', null, [1, 2], { name:{ toString:null } }, { name:'x'.repeat(600) }],
    league:[...PEOPLE.map(name => ({ name, won:1, lost:0, points:4 })), { name:'Ash Grove', played:'3', won:2, drawn:0, lost:1, points:99999, kit:'red', trim:'rgb(0,0,300)', own:'yes', email:'a@b.c', avatar:'x.png' },
      ...Array.from({ length:500 }, (_, i) => ({ name:'Side ' + String.fromCharCode(65 + i % 26) + String.fromCharCode(65 + Math.floor(i / 26) % 26) + 'ville', played:i, won:1, lost:0, points:1e9, kit:'#12345', trim:'#123456' }))],
    label:'<img src=x onerror=alert(1)>', level:'__proto__' } };
  const h = await I.fetch(LG), text = JSON.stringify(h.data).toLowerCase();
  ok(h.ok && Object.keys(h.data).join() === 'source,club,teams,league' && h.data.source === 'generic' && h.data.club === null, `only the four fields, an unknown source as generic, and no club from a person's name (${Object.keys(h.data)})`);
  for (const bad of ['smith', 'taylor', 'testplayer', '@', '07700', 'robin', 'www.', 'brown', 'script', 'onerror', 'javascript', 'url(', '.jpg', '.png', 'polluted', 'cookie', 'html', 'xxxxxxxxxx']) ok(!text.includes(bad), `"${bad}" never reaches the game from the service`);
  ok(h.data.teams.map(t => t.name).join() === 'Hornets RFC' && h.data.teams[0].kit === '#ff0000' && h.data.teams[0].trim === null, `the real side is kept, its colours checked; a script, a bare string and a list are not sides (${JSON.stringify(h.data.teams)})`);
  ok(h.data.league.length === 24 && h.data.league[0].name === 'Ash Grove' && h.data.league[0].played === 3 && h.data.league[0].points === null && h.data.league[0].kit === null && !h.data.league[0].own, `at most ${24} rows, numbers through importNum, colours through importHex, own only when true (${JSON.stringify(h.data.league[0])})`);
  ok(h.data.league.every(x => Object.keys(x).every(k => ['name', 'played', 'won', 'drawn', 'lost', 'points', 'kit', 'trim', 'own'].includes(k)) && [x.kit, x.trim].every(c => c === null || /^#[0-9a-f]{6}$/.test(c)) && ['played', 'won', 'drawn', 'lost', 'points'].every(k => x[k] === null || (Number.isInteger(x[k]) && Math.abs(x[k]) <= 9999))), 'every row: known keys, colours #rrggbb or none, numbers whole and in range');
  ok(!('label' in h.data) && !('level' in h.data) && !({}).polluted, 'no label that is not a label, no level that is not a level, and nothing polluted');
  answer = { ok:true, requests:1, data:{ source:'pitchero', club:{ name:'Bracknell RFC', kit:'#399913', trim:'#e4c200' }, teams:[], league:[], label:'U10s', level:'r2' } };
  const lv = await I.fetch(LG);
  ok(lv.data.label === 'U10s' && lv.data.level === 'r2' && lv.data.source === 'pitchero' && lv.data.club.kit === '#399913', 'a real label and level id are kept');
  // the entity-encoded tag: importName decodes &lt; to <, so the tag check runs again after importSafe, and nothing with a tag in it is kept
  answer = { ok:true, requests:1, data:{ source:'generic', club:{ name:'&lt;img src=x onerror=alert(1)&gt; Hornets RFC' }, teams:[{ name:'&lt;script&gt;alert(1)&lt;/script&gt; Rovers' }, { name:'&#60;b&#62;Bold&#60;/b&#62; RFC' }, { name:'Valley Vipers' }],
    league:[{ name:'&lt;i&gt;Ash Grove&lt;/i&gt;', won:1 }, { name:'Birch Lane', won:2 }], label:'&lt;b&gt;U10s' } };
  const ent = await I.fetch(LG), entText = JSON.stringify(ent.data);
  ok(ent.ok && ent.data.club === null && ent.data.teams.map(t => t.name).join() === 'Valley Vipers' && ent.data.league.map(x => x.name).join() === 'Birch Lane' && !/[<>]|script|onerror|alert/.test(entText) && !('label' in ent.data), `an entity-encoded tag is dropped once decoded, as a literal one is (${entText})`);
  for (const [bad, want, what] of [[{ ok:false, error:'busy' }, 'busy', 'busy'], [{ ok:false, error:'timeout' }, 'timeout', 'a timeout'], [{ ok:false, error:'empty' }, 'empty', 'an empty page'], [{ ok:false, error:'net' }, 'net', 'a page the service could not read'],
    [{ ok:false, error:'url' }, 'url', 'a link the service refused'], [{ ok:false, error:'<b>pwned</b>' }, 'service', 'an unknown error'],
    ['not json', 'service', 'an answer that is not JSON'], ['x'.repeat(300000), 'service', 'an answer far too long'], [{ ok:true, data:null }, 'service', 'no data'], [{ ok:true, data:[1, 2] }, 'service', 'data that is a list'], [[1, 2], 'service', 'an answer that is a list'],
    [Error('Failed to fetch'), 'service', 'a refused request (no service there, or CORS)'],
    [{ raw:{ ok:false, status:403, text:async () => '{"ok":false,"error":"net"}' } }, 'service', 'the service refusing the game\'s own page (403)'],
    [{ raw:{ ok:false, status:405, text:async () => '{"ok":false,"error":"net"}' } }, 'service', 'a 405'],
    [{ raw:{ ok:false, status:500, text:async () => '<html><body>Internal Server Error</body></html>' } }, 'service', 'a 500 HTML page'],
    [{ raw:{ ok:false, status:500, text:async () => '{"ok":false,"error":"net"}' } }, 'service', 'the service\'s own 500'],
    [{ raw:{ ok:false, status:404, text:async () => 'The page could not be found' } }, 'service', 'no function at that address (404)'],
    [{ raw:{ ok:true, status:200, text:async () => '{"ok":false,"error":"busy"}' } }, 'service', 'an error with a status the service never sends it with']]) {
    answer = bad;
    const x = await I.fetch(LG);
    ok(!x.ok && x.error === want && I.MSG[x.error], `${what} is ${want}`);
  }
  ok(I.MSG.busy === 'Too many imports. Try again in a minute.' && I.MSG.offline && I.MSG.offline.length <= 45, 'busy and offline have their own words');
  ok(I.MSG.service === 'Import isn\u2019t working. Try again later.' && I.MSG.service !== I.MSG.net && !/link/i.test(I.MSG.service), 'the service down has its own words, and never blames the link');
  // the answer's size: refused by its Content-Length before a byte is read, else read in chunks and dropped (the rest cancelled) once over the limit
  let readText = 0;
  answer = { raw:{ ok:true, status:200, headers:{ get:k => (k.toLowerCase() === 'content-length' ? '5000000' : null) }, text:async () => { readText++; return '{}'; }, body:{ getReader:() => { readText++; return null; } } } };
  const declared = await I.fetch(LG);
  ok(!declared.ok && declared.error === 'service' && readText === 0, 'an answer that says it is too long is never read');
  const stream = (chunks, endless) => { let i = 0, cancelled = 0, reads = 0; const enc = new TextEncoder(); return { get cancelled() { return cancelled; }, get reads() { return reads; }, reader:{ read:async () => { reads++; if (endless) return { done:false, value:new Uint8Array(65536).fill(32) }; return i < chunks.length ? { done:false, value:chunks[i++] } : { done:true, value:undefined }; }, cancel:async () => { cancelled++; } }, enc }; };
  const endless = stream([], true);
  answer = { raw:{ ok:true, status:200, headers:{ get:() => null }, text:async () => { readText++; return ''; }, body:{ getReader:() => endless.reader } } };
  const flood = await I.fetch(LG);
  ok(!flood.ok && flood.error === 'service' && endless.cancelled === 1 && endless.reads <= 5 && readText === 0, `an endless answer is read to the limit and no further (${endless.reads} chunks), the rest cancelled`);
  const whole = new TextEncoder().encode(JSON.stringify({ ok:true, requests:1, data:{ source:'generic', club:{ name:'Café Rovers RFC', kit:'#123456', trim:'#abcdef' }, teams:[], league:[] } }));
  const at = whole.indexOf(0xc3) + 1, split = stream([whole.slice(0, at), whole.slice(at)]);   // cut inside the é
  answer = { raw:{ ok:true, status:200, headers:{ get:() => String(whole.length) }, body:{ getReader:() => split.reader } } };
  const streamed = await I.fetch(LG);
  ok(streamed.ok && streamed.data.club.name === 'Café Rovers RFC' && split.cancelled === 0, `a normal answer read in chunks, a character cut between two of them whole again (${streamed.ok && streamed.data.club.name})`);
  answer = 'hang'; aborted = 0;
  const t0 = Date.now(), slow = await I.fetch(LG, { timeout:30 });
  ok(!slow.ok && slow.error === 'timeout' && aborted === 1 && Date.now() - t0 < 2000, 'a service that never answers times out, its request aborted');
  let stop = false; aborted = 0;
  setTimeout(() => { stop = true; }, 20);
  const t1 = Date.now(), back = await I.fetch(LG, { cancelled:() => stop });
  ok(!back.ok && back.error === 'cancelled' && aborted === 1 && Date.now() - t1 < 1000, 'Back while it imports aborts the request at once');
  Object.defineProperty(globalThis, 'navigator', { value:{ onLine:false }, configurable:true, writable:true });
  const before = posts.length, off = await I.fetch(LG);
  ok(!off.ok && off.error === 'offline' && posts.length === before, 'offline: says so, and sends nothing');
  if (nav) Object.defineProperty(globalThis, 'navigator', nav); else delete globalThis.navigator;
  // the card on the web: the grown-up check first, as in the app, then Importing, the preview and Save
  X.restore({ custom:[], champ:null }); I.setLeague(null);
  let gate = null; I.setGate((go, cancel) => { gate = { go, cancel }; });
  I.open();
  ok(I.state().step === 'link' && $('im-title').textContent === 'Paste Your Link' && !$('im-field').hidden && $('im-line').hidden && $('im-go').textContent === 'Import', 'on the web the card asks for the link');
  answer = { ok:true, data:served, requests:2 }; posts.length = 0;
  $('im-url').value = LG; I.go();
  ok(gate && $('m-import').hidden && posts.length === 0, 'Import asks the grown-up check first, nothing sent');
  gate.go();
  ok(I.state().step === 'busy' && $('im-go').textContent === 'Importing', 'Importing while it waits');
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  ok(I.state().step === 'preview' && $('im-title').textContent === 'Bracknell RFC' && $('im-go').textContent === 'Save Club' && $('im-league').innerHTML.includes('My League · 5 Teams') && posts.length === 1, 'then the preview, as in the app');
  I.go();
  ok(X.custom().some(t => t.name === 'Bracknell RFC') && I.league().teams.length === 5 && !JSON.stringify(saved()).includes('pitchero.com'), 'Save Club keeps the club and its league, and not the link');
  $('im-not').click();
  answer = { ok:false, error:'busy' };
  I.open(); $('im-url').value = LG; I.go(); gate.go();
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  ok(I.state().step === 'link' && $('im-err').textContent === I.MSG.busy && !$('im-err').hidden, 'busy says so, back on the link');
  answer = { raw:{ ok:false, status:500, text:async () => '<html>Internal Server Error</html>' } };
  $('im-url').value = LG; I.go(); gate.go();
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  ok(I.state().step === 'link' && $('im-err').textContent === I.MSG.service, 'a broken service says so, not that the link is wrong');
  // offline: said before the grown-up check, so nobody does the sum for nothing
  const nav2 = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value:{ onLine:false }, configurable:true, writable:true });
  gate = null; const sent = posts.length;
  $('im-url').value = LG; I.go();
  ok(gate === null && !$('m-import').hidden && I.state().step === 'link' && $('im-err').textContent === I.MSG.offline && !$('im-err').hidden && posts.length === sent, 'offline: said on the card before the grown-up check, and nothing sent');
  if (nav2) Object.defineProperty(globalThis, 'navigator', nav2); else delete globalThis.navigator;
  // a controller's ring on the link step: down from Paste is Import, up from the row under it is Paste
  $('im-paste').hidden = false; $('im-paste').disabled = false;
  ok(I.nav($('im-paste'), 0, 1) === $('im-go') && I.nav($('im-back'), 0, -1) === $('im-paste') && I.nav($('im-go'), 0, -1) === $('im-paste') && I.nav($('im-paste'), 1, 0) === undefined && I.nav($('im-back'), 0, 1) === undefined, 'the ring: down from Paste to Import, up from Import or Back to Paste, anything else the nearest');
  $('im-paste').hidden = true;
  ok(I.nav($('im-back'), 0, -1) === undefined, 'with no Paste button, up is the nearest as everywhere');
  $('im-back').click();
  delete globalThis.fetch;
  ok(I.http() === null, 'a browser with no fetch has nothing to fetch with');
  I.open();
  ok(I.state().step === 'web' && $('im-title').textContent === 'Works in the Try Line App', 'and the card falls back to Works in the Try Line App');
  $('im-back').click();
  I.setGate(null); X.restore({ custom:[], champ:null }); I.setLeague(null);
  globalThis.fetch = nodeFetch; delete globalThis.location;
  ok(I.http() === null, 'with the page address gone again, the rest of this suite runs as before');
}

// 6. the card in the app: grown-up check, preview, save
{
  native(true); reset();
  X.restore({ custom:[], champ:null }); I.setLeague(null);
  const LG = PIT + '/teams/3100/league-table';
  let focused = '';
  for (const id of ['im-url', 'im-go', 'im-back', 'im-paste', 'im-make']) $(id).focus = () => { focused = id; };
  pages[LG] = html200('pitchero-league');
  D.openTeams('champ');
  { const made = pv().ladder.find(g => g.key === 'mine.made'); ok(made && made.teams.some(t => t.act === 'create') && made.teams.some(t => t.act === 'import' && t.name === 'Add Your Team') && !PK.panel(0).includes('Import Club') && pv().group.name === 'Surrey', 'the team screen has Add Your Team beside Create Team in Made Teams (the home\'s name for the same card), and no My League yet'); }
  D.openTeams('champ', I.POOL);
  ok(X.teamPool() === 'sur' && pv().group.name === 'Surrey', 'My League cannot be played before there is one: Surrey shows');
  I.open();
  ok(I.state().step === 'link' && $('im-title').textContent === 'Paste Your Link' && !$('im-field').hidden && $('im-go').textContent === 'Import', 'in the app the card asks for the link');
  ok(focused === 'im-url' && I.focusEl(true) === $('im-go'), 'focus goes into the card, on the link field; a controller\'s ring starts on Import');
  const mm = globalThis.matchMedia; globalThis.matchMedia = q => ({ matches:q === '(pointer: coarse)' });
  focused = ''; I.open();
  ok(focused === 'im-go', 'on a touch screen focus goes to Import, so no keyboard springs up over the card');
  // the same rule as the team screen's Filter (src/input-devices.js, fieldMayFocus; the owner, 2026-11-14: "Take out the keyboard when
  // selecting teams unless I press keyboard as it smothers the screen"): a pointer that cannot hover is a phone's or a tablet's too; a finger
  // last on a computer's touch screen leaves the field be; a key pressed last (a tablet's keyboard) puts the focus in it
  const opened = [];
  for (const [what, on, press] of [['no hover', ['(hover: none)'], ['pointerdown', { pointerType:'mouse' }]], ['a finger on a computer', [], ['pointerdown', { pointerType:'touch' }]], ['a pen on a computer', [], ['pointerdown', { pointerType:'pen' }]],
    ['a key on a phone', ['(pointer: coarse)', '(hover: none)'], ['keydown', { key:'Enter', target:$('b-import') }]], ['a key typed into a field on a phone', ['(pointer: coarse)', '(hover: none)'], ['keydown', { key:'a', target:{ tagName:'INPUT' } }]], ['a mouse on a computer', [], ['pointerdown', { pointerType:'mouse' }]]]) {
    globalThis.matchMedia = q => ({ matches:on.includes(q), addEventListener() {}, addListener() {} });
    if (what === 'a key typed into a field on a phone') fireDoc('pointerdown', { pointerType:'touch' });
    fireDoc(...press); focused = ''; I.open(); opened.push(`${what}: ${focused}`);
  }
  ok(JSON.stringify(opened) === JSON.stringify(['no hover: im-go', 'a finger on a computer: im-go', 'a pen on a computer: im-go', 'a key on a phone: im-url', 'a key typed into a field on a phone: im-go', 'a mouse on a computer: im-url']), `the link field takes the focus by itself on a computer and after a key, never on a phone or a tablet nor after a finger (${JSON.stringify(opened)})`);
  globalThis.matchMedia = mm; I.open();
  $('im-url').value = 'file:///etc/passwd'; I.go();
  ok(!$('im-err').hidden && $('im-err').textContent === I.MSG.url && calls.length === 0, 'a bad link says so and fetches nothing');
  let gate = null;
  I.setGate((go, cancel) => { gate = { go, cancel }; });
  $('im-url').value = LG; I.go();
  ok(gate && $('m-import').hidden && calls.length === 0, 'Import asks the grown-up check first, the card out of its way, nothing fetched');
  focused = ''; gate.cancel();
  ok(!$('m-import').hidden && I.state().step === 'link' && calls.length === 0 && focused === 'im-url', 'cancelling the check comes back to the link, focus on it, nothing fetched');
  gate = null; I.go(); gate.go();
  ok(I.state().step === 'busy' && $('im-go').textContent === 'Importing' && $('im-go').disabled && $('im-url').disabled && focused === 'im-back', 'passing it starts the import, focus on Back');
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  ok(I.state().step === 'preview' && $('im-title').textContent === 'Bracknell RFC' && !$('im-jersey').hidden && $('im-jersey').innerHTML.includes('--kit:#399913'), 'the preview shows the club in its colours');
  ok($('im-league').innerHTML.includes('My League · 5 Teams') && ($('im-league').innerHTML.match(/class="jersey/g) || []).length === 5, 'and the league\'s shirts and size');
  ok($('im-cols').hidden && $('im-go').textContent === 'Save Club' && $('im-alt').textContent === 'Change Link' && !$('im-alt').classList.contains('warn') && focused === 'im-go', 'page colours need no picking; Save Club, focused, then Change Link beside Back');
  I.go();
  const club = X.custom().find(t => t.name === 'Bracknell RFC'), NA = I.ABILITIES.length, TOP = RERATE ? 11 : 12;   // the page names Regional 1 (with the owner's rerating, LOCAL, 14 Nov 2026, a step down: Farnham's 58, 11 points): re-pinned at the real order (2026-11-09), when TEAM_LEVELS came onto the clubs' ladder, to Farnham's 61, 12 points (was PR #14's 58, 11). It is I.top() again, as PR #14 had it: the best Local club is Regional 1's Farnham
  ok(club && club.custom && club.kit === '#399913' && club.trim === '#e4c200' && X.rateOf(club) === TOP && club.level === 'r1' && I.ABILITIES.every(([k]) => club[k] === 2 || club[k] === 3) && club.pace === 3,
    `Save Club adds it through cleanTeam, at the level its page names, Regional 1, spent evenly over every ability (${I.ABILITIES.map(([k]) => k + ' ' + club[k]).join(', ')})`);
  ok(I.league().teams.length === 5 && names(I.league().teams) === 'Sevenoaks,Tunbridge Wells,London Scottish,Wimbledon,Farnham', 'and keeps the league\'s other five, names fitted');
  ok(!$('m-import').hidden && I.state().step === 'mine' && $('im-title').textContent === 'Bracknell RFC' && !$('im-mine').hidden && $('im-row').hidden && $('im-go').hidden && !$('im-jersey').hidden && focused === 'im-make', 'then the card offers Make This My Team | Not Now, in the club\'s shirt, focus on Make This My Team');
  $('im-not').click();
  ok(D.settings().myClub == null, 'Not Now leaves My Team as it was');
  ok($('m-import').hidden && D.settings().pool === I.POOL && X.teamPool() === 'my' && X.poolTier('my') === 2 && pv().group.name === 'My League' && PK.where(pv().group) === 'Local', 'the card closes on My League (Local\'s), Championship\'s competition now, as it is chosen on the home');
  ok(pv().team.name === 'Sevenoaks' && !PK.state().sides[0].set && PK.primary() === 'Play as Sevenoaks', `and on its first side, offered: ${PK.primary()}`);
  ok(pv().ladder[0].teams.some(t => t.name === 'Sevenoaks') && pv().ladder.find(g => g.key === 'mine.made').teams.some(t => t.name === 'Bracknell RFC'), 'My League lists the league, Made Teams your teams');
  const sv = saved();
  ok(sv.importLeague.teams.length === 5 && sv.custom.some(t => t.name === 'Bracknell RFC'), 'both are in the browser save');
  const lead = I.league().teams[0], foot = I.league().teams[4];
  ok(X.rateOf(lead) === TOP && X.rateOf(foot) === Math.round(TOP - NA*4/5) && lead.kit !== foot.kit && I.league().teams.every(t => I.ABILITIES.every(([k]) => Number.isInteger(t[k]))), `ratings follow the table over every ability, the leader level with the best Local club (${X.rateOf(lead)} top, ${X.rateOf(foot)} fifth of six)`);
  const opp = I.sides({ teams:['Ash Vale', 'Birch Lane', 'Cedar Park', 'Damson Hill', 'Elm Bridge', 'Fir Tree'].map(name => ({ name })), league:[] }, 'r1');   // at the page's level, TOP's
  ok(opp.every(t => X.rateOf(t) > TOP - NA && X.rateOf(t) < TOP), `fixture opponents fall between a table's foot and its leader (${opp.map(X.rateOf).join(' ')})`);
  // the level: what the page says, what you choose, and what it does to the league
  { const lv = l => T.ratings.TEAM_LEVELS.find(x => x.id === l);
    ok(I.levelFrom(['Counties 5 Surrey']) === 'c5' && I.levelFrom(['Counties 3 Hampshire']) === 'c3' && I.levelFrom(['Counties 1 Surrey/Sussex']) === 'c1' && I.levelFrom(['Regional 2 South East']) === 'r2' && I.levelFrom(['London & SE Division - Regional 1 South Central']) === 'r1' && I.levelFrom(['RFU Championship']) === 'nat' && I.levelFrom(['Top 14']) === 'top', 'a league named on the page gives its level');
    ok(I.levelFrom(['National League 2 West']) === 'r1' && I.levelFrom(['National League 1']) === 'r1' && lv('r1').overall <= Math.min(...X.ENGLAND_TWO.map(X.overallOf)) && lv('nat').name === 'Championship' && lv('nat').overall === Math.max(...X.ENGLAND_TWO.map(X.overallOf)), `a National League page (England's third and fourth tiers) is Regional 1, ${lv('r1').overall}, under every England 2 side; the Championship, England 2, is ${lv('nat').overall}`);
    ok(I.levelFrom(['Counties 4 Kent']) === 'c5' && I.levelFrom(['Counties 2 Essex']) === 'c3', 'a league between two levels takes the one under it');
    ok(I.levelFrom(['Friendlies', 'Bracknell RFC', 'Under 12s Championship', '', null]) === null, 'and a page that names none gives none');
    ok(I.level({}, null).id === 'r1' && lv('r1').overall === (RERATE ? 58 : 61) && I.top() === TOP, 'nothing known: level with the best Local club (Farnham, 61, or 58 with the rerating: Regional 1, as PR #14 had it with its Farnham at 58; main\'s band had him at 75, National Champions)');   // re-pinned at the real order
    ok(I.level({ level:'c3' }, null).id === 'c3' && I.level({ level:'c3' }, 'top').id === 'top', 'a page preset is used until you choose');
    const data = { league:['Ash Vale', 'Birch Lane', 'Cedar Park', 'Damson Hill', 'Elm Bridge', 'Fir Tree'].map(name => ({ name })), teams:[] };
    const at = id => I.sides(data, id).map(X.overallOf);
    ok(at('r1')[0] === (RERATE ? 58 : 61) && at('r1')[5] === (RERATE ? 43 : 46) && JSON.stringify(at('r1')) === JSON.stringify(I.sides(data).map(X.overallOf)), `a league at Regional 1 runs ${RERATE ? '58 to 43' : '61 to 46'}, and with no level it is the default's, level with the best Local club (${at('r1')})`);   // re-pinned at the real order: 61 to 46 (was 58 to 43), and the default is Regional 1 (was National Champions)
    ok(at('c5').join() === (RERATE ? '40,40,40,40,40,40' : '43,43,43,40,40,40') && at('top')[0] === 72 && at('top')[5] === 58 && at('champ')[0] === 75 && JSON.stringify(at('euro')) === JSON.stringify(at('champ')), `the league follows the level chosen, and a level that has gone (European Champions) is National Champions (${at('c5')} / ${at('top')} / ${at('euro')})`);   // re-pinned at the real order: Counties 5 is 43 (was 40), its foot one an ability less; European Champions (90) went with Bordeaux's 90
    ok(I.sides({ teams:data.league, league:[] }, 'c5').every(t => X.overallOf(t) === (RERATE ? 40 : 43)), 'and fixture opponents stay inside it at the floor (with the rerating, Counties 5 is the scale\'s own floor, 40: a table runs level)');
  }
  const ids = [...I.league().teams, ...X.custom()].map(t => t.id);
  ok(new Set(ids).size === ids.length && !ids.some(id => X.ALL_TEAMS.some(t => t.id === id)), `codes are unique and clear of the built-in sides (${ids.join(' ')})`);

  I.open(); $('im-url').value = LG; I.go(); gate.go();
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  I.go();
  ok(X.custom().filter(t => t.name === 'Bracknell RFC').length === 1, 'importing the same club again keeps your one copy and its edits');
  // and the preview says so: the level is the league's, your team stays as you made it, in its own colours
  { const mine = X.custom().find(t => t.name === 'Bracknell RFC'), before = JSON.stringify(mine);
    I.open(); $('im-url').value = LG; I.go(); gate.go();
    for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
    ok(!$('im-kept').hidden && $('im-kept').textContent === `${mine.name} stays as you made it. This sets its league.` && $('im-level-lbl').textContent === 'League' && $('im-go').textContent === 'Save League', `a re-import says the level is its league's (${$('im-kept').textContent}, ${$('im-go').textContent})`);
    ok($('im-cols').hidden && I.state().draft.kit === mine.kit && I.state().draft.trim === mine.trim, 'and shows your own shirt, with no colours to pick that would do nothing');
    I.state().level = 'champ'; I.render(); I.go();
    ok(JSON.stringify(X.custom().find(t => t.name === 'Bracknell RFC')) === before, 'and your team is as it was, at any level chosen');
    ok(X.overallOf(I.league().teams[0]) === 75, `while the league follows the level (${X.overallOf(I.league().teams[0])})`); }   // re-pinned at the real order: the top level is National Champions, 75 (European Champions, 90, went with Bordeaux's 90)

  pages['https://plain.example.org/'] = html200('<meta property="og:site_name" content="Plain Lane RFC"><table><tr><th>Team</th><th>P</th><th>W</th><th>L</th><th>Pts</th></tr><tr><td>Plain Lane</td><td>2</td><td>2</td><td>0</td><td>8</td></tr><tr><td>Quarry Hill</td><td>2</td><td>0</td><td>2</td><td>0</td></tr></table>');
  I.open(); $('im-url').value = 'plain.example.org'; I.go(); gate.go();
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  ok(I.state().pick && !$('im-cols').hidden && I.state().draft.kit === '#2050b0', 'a page with no colours offers the shirt and trim swatches');
  ok($('im-league').innerHTML.includes('My League · 1 Team</span>'), 'a league of one says 1 Team');
  I.state().draft.kit = '#c8102e'; I.state().draft.trim = '#f2efe6'; I.render(); I.go();
  ok(X.custom().find(t => t.name === 'Plain Lane RFC').kit === '#c8102e' && names(I.league().teams) === 'Quarry Hill', 'the picked colours are saved, and the new league replaces the old');

  I.open(); I.alt();
  ok($('im-alt').textContent === 'Confirm Remove', 'Remove League armed');
  $('im-url').value = 'plain.example.org'; I.go(); gate.go();
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  focused = ''; I.alt();
  ok(I.state().step === 'link' && !I.state().armed && $('im-alt').textContent === 'Remove League' && focused === 'im-url', 'an import in between disarms it, and Change Link puts focus on the link');
  I.alt();
  ok(I.league() && $('im-alt').textContent === 'Confirm Remove', 'so one tap after Change Link never removes the league');
  $('im-back').click();

  pages['https://gone.example.org/'] = { status:404, data:'' };
  I.open(); $('im-url').value = 'https://gone.example.org/'; I.go(); gate.go();
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  ok(I.state().step === 'link' && $('im-err').textContent === I.MSG.net && !$('im-err').hidden, 'a page that fails says so, back on the link');
  pages['https://blank.example.org/'] = html200('generic-empty');
  $('im-url').value = 'https://blank.example.org/'; I.go(); gate.go();
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  ok(I.state().step === 'link' && $('im-err').textContent === I.MSG.empty, 'a page with nothing on it says so');

  pages['https://slow.example.org/'] = 'hang';
  I.open(); $('im-url').value = 'https://slow.example.org/';
  const before = JSON.stringify([X.custom(), I.league()]);
  const run = I.run('https://slow.example.org/', I.state().token, { timeout:20 });
  $('im-back').click(); await run;
  ok($('m-import').hidden && JSON.stringify([X.custom(), I.league()]) === before, 'Back while it imports drops whatever comes back');
  reset();
  const MINI = PIT + '/teams/3487';
  for (const u of [MINI, MINI + '/league-table', MINI + '/fixtures-results']) pages[u] = html200('pitchero-minis-empty');
  I.open();
  const run2 = I.run(MINI, I.state().token, { gap:200 });
  await new Promise(r => setTimeout(r, 30)); $('im-back').click(); await run2;
  ok(calls.length === 1, `Back while it imports stops the requests, not just the card (${calls.length})`);

  I.open();
  ok($('im-alt').textContent === 'Remove League' && $('im-alt').classList.contains('warn') && !$('im-row').classList.contains('one'), 'with a league saved, Remove League sits beside Back');
  I.alt();
  ok(I.league() && $('im-alt').textContent === 'Confirm Remove', 'it asks twice');
  focused = ''; I.alt();
  ok(I.league() === null && saved().importLeague === null && D.settings().pool === 'sur' && $('im-alt').hidden && focused === 'im-url', 'then the league goes, from the save too, the list back to Surrey, and focus is not left on a hidden button');
  $('im-back').click();
  ok(pv().ladder[0].name === 'Surrey' && X.teamPool() === 'sur' && !pv().ladder.some(g => g.name === 'My League'), 'and so does My League: the competition is Surrey again');
  I.setGate(null); native(false);
}

// 7. the save field: round trip, the validator, old saves
{
  const lg = { teams:[{ key:'lg-SEV', id:'SEV', name:'Sevenoaks', kit:'#f2efe6', trim:'#f2b01e', hoops:false, pace:4, power:4, handling:3, kicking:3 },
    { key:'lg-TUN', id:'TUN', name:'Tunbridge Wells', kit:'#002d57', trim:'#debe00', hoops:true, pace:3, power:3, handling:4, kicking:3 }] };
  I.setLeague(I.clean(lg)); X.save();
  const text = memory['tryline.v1'], want = JSON.stringify(I.league());
  ok(I.league().teams.every((t, i) => ['key', 'id', 'name', 'kit', 'trim', 'hoops', 'pace', 'power', 'handling', 'kicking'].every(k => t[k] === lg.teams[i][k])), 'a clean league passes the validator unchanged');
  I.setLeague(null); X.load();
  ok(JSON.stringify(I.league()) === want, 'a saved league reloads exactly');
  X.restore({ settings:{ sound:false } });
  ok(I.league() && I.league().teams.length === 2, 'a partial restore keeps it');
  for (const bad of [null, undefined, 'x', 3, [], {}, { teams:'x' }, { teams:[] }, { teams:[null, 'x', { name:'' }] }]) ok(I.clean(bad) === null, `a broken league is dropped (${JSON.stringify(bad)})`);
  const messy = I.clean({ teams:[
    { id:'FAR', name:'Farnham Town', kit:'red', trim:'#zzzzzz', pace:9, power:-2, handling:'3', kicking:null, home:true, custom:true, extra:'x' },
    { id:'FAR', name:'London Scottish Lions', kit:'#123456', pace:3, power:3, handling:3, kicking:3 },
    { name:'J Smith', pace:3 }, { name:'<script>x</script>' }, { name:'Joe S' },
    ...Array.from({ length:20 }, (_, i) => ({ name:'Side ' + String.fromCharCode(65 + i) + 'ville', pace:3, power:3, handling:3, kicking:3 })),
  ] });
  const m0 = messy.teams[0], m1 = messy.teams[1];
  ok(m0.kit === '#2050b0' && m0.trim === '#f2efe6' && m0.pace === 5 && m0.power === 1 && m0.handling === 3 && m0.kicking === 1 && !m0.home && !m0.custom && !('extra' in m0), 'each side is put right through cleanSide, flags and unknown fields dropped');
  ok(m0.id !== 'FAR' && m1.id !== 'FAR' && m0.id !== m1.id && m0.key === 'lg-' + m0.id, `a built-in or repeated code is replaced (${m0.id} ${m1.id})`);
  ok(m1.name === 'London Scottish' && !messy.teams.some(t => /Smith|Joe|script/.test(t.name)) && messy.teams.length === I.MAX_SIDES, 'names fit a card, people and junk are dropped, at most sixteen');
  // a shortened name is a name: never a word that only leads into one, and never ending on one
  const cut = n => I.fit(n, new Set());
  ok(cut('Old Wimbledonians') === 'Old Wimbledonian', `not cut to Old (${cut('Old Wimbledonians')})`);
  ok(cut("Bishop's Stortford RFC") === "Bishop's Stortfo", `nor to Bishop's (${cut("Bishop's Stortford RFC")})`);
  ok(cut('St Bedes Old Boys') === 'St Bedes', `nor ending on Old (${cut('St Bedes Old Boys')})`);
  ok(cut('Ealing Trailfinders') === 'Ealing', `a place name stands by itself (${cut('Ealing Trailfinders')})`);
  ok(cut('Old Ruts') === 'Old Ruts' && cut('The Old Boys RFC') === 'The Old Boys RFC' && cut('Tunbridge Wells RFC') === 'Tunbridge Wells', 'and a name that fits is left alone');
  const short = I.sides({ league:['Tunbridge Wells', 'Tunbridge Wells II', 'Old Whitgiftians', 'Old Whitgiftians II', 'Sevenoaks Minis A', 'Sevenoaks Minis B'].map(name => ({ name })), teams:[] });
  ok(names(short) === 'Tunbridge Wells,Tunbridge II,Old Whitgiftians,Sevenoaks A,Sevenoaks B', `sides that would shorten to one name keep their labels, or one is left out (${names(short)})`);
  ok(names(I.clean({ teams:[{ name:'Tunbridge Wells' }, { name:'Tunbridge Wells' }, { name:'Tunbridge Wells II' }] }).teams) === 'Tunbridge Wells,Tunbridge II', 'a saved league never shows two sides of one name');
  const OLD = { settings:{ half:1, diff:2, sound:true, hints:true, pool:1 }, champ:null, custom:[{ key:'my1', name:'Badgers', kit:'#1c1c1c', trim:'#f2b01e', pace:3, power:3, handling:3, kicking:3 }], champHistory:[], seasonSerial:4 };
  I.setLeague(null);
  memory['tryline.v1'] = JSON.stringify(OLD); X.load();
  ok(I.league() === null && X.custom()[0].name === 'Badgers' && D.settings().diff === 2 && D.settings().half === 1, 'a save from before import loads unchanged, with no league');
  X.save();
  ok('importLeague' in saved() && saved().importLeague === null && saved().custom[0].name === 'Badgers', 'and saves back with an empty league field');
  I.setLeague(I.clean(lg));
  X.restore(OLD);
  ok(I.league() && I.league().teams.length === 2, 'restoring an old save does not wipe a league it never had');
  X.restore({ importLeague:'garbage' });
  ok(I.league() === null, 'a broken league field reads as none');
  memory['tryline.v1'] = text; X.load();
  ok(I.league().teams.length === 2, 'the save written above still loads');
  X.restore({ settings:{ pool:5 } });
  ok(D.settings().pool === I.POOL && X.teamPool() === I.POOL, 'a My League choice saved before the hierarchy (5) is My League again');
  X.restore({ settings:{ pool:I.POOL } }); I.setLeague(null);
  ok(D.settings().pool === I.POOL && X.teamPool() === 'sur', 'and with no league saved the list shows Surrey (the team screen opens on Local anyway)');
  I.setLeague(I.clean(lg));
}

// 8. My League in a championship: your club and five others, trimmed or topped up
{
  const LN = ['Ash Vale', 'Birch Lane', 'Cedar Park', 'Damson Hill', 'Elm Bridge', 'Fir Tree', 'Gorse Lane', 'Hazel End', 'Ivy Bank', 'Juniper Way', 'Larch Wood', 'Maple Cross'];
  const mk = n => ({ teams:Array.from({ length:n }, (_, i) => ({ id:'Q' + String.fromCharCode(65 + i) + 'Z', name:LN[i], kit:'#1b2747', trim:'#f2efe6', pace:3, power:3, handling:3, kicking:3 })) });
  const mine = X.cleanTeam({ key:'my9', name:'Bracknell RFC', kit:'#399913', trim:'#e4c200', pace:4, power:3, handling:4, kicking:3 }, 0);
  X.restore({ custom:[mine] });
  for (const [n, fromLeague] of [[12, 5], [5, 5], [3, 3], [1, 1]]) {
    I.setLeague(I.clean(mk(n)));
    D.openTeams('champ', I.POOL);
    ok(pv().ladder[0].name === 'My League' && pv().ladder[0].teams.some(t => t.name === 'Ash Vale') && I.league().teams.length === n && pv().ladder.find(g => g.key === 'mine.made').teams.some(t => t.name === 'Bracknell RFC'), `My League (${n}) lists the league and your club`);
    D.pickTeam(X.custom()[0]);
    const c = X.champ(), others = c.teams.slice(1);
    ok(c.teams.length === 6 && c.teams[c.user].name === 'Bracknell RFC', `a ${n}-team league plays a six-team championship with your club in it`);
    ok(others.filter(t => LN.includes(t.name)).length === fromLeague && others.filter(t => X.CLUBS.some(k => k.id === t.id)).length === 5 - fromLeague, `${fromLeague} from the league, ${5 - fromLeague} Local clubs to make six`);
    ok(new Set(c.teams.map(t => t.name)).size === 6, 'no side twice');
    X.setChamp(null);
  }
  I.setLeague(I.clean(mk(6)));
  D.openTeams('champ', I.POOL);
  D.pickTeam(I.league().teams[2]);
  ok(X.champ().teams[0].name === 'Cedar Park' && !X.champ().teams.slice(1).some(t => t.name === 'Cedar Park'), 'playing as a league side leaves it out of the others');
  X.setChamp(null);
  const r0 = rndCalls(); D.renderTeams(); X.save(); I.render();
  ok(rndCalls() === r0, 'showing My League and saving it draw no simulation RNG');
  I.setLeague(null); D.openTeams('quick');
  const league = () => pv().ladder.find(g => g.key === 'mine.league'), made = () => pv().ladder.find(g => g.key === 'mine.made');
  ok(league() && league().teams.every(t => t.act === 'import'), 'no league, no My League side: only Add Your Team');
  const full = Array.from({ length:4 }, (_, i) => ({ key:'f' + i, name:'Full ' + i }));
  X.restore({ custom:full }); D.renderTeams();
  ok(!league() && !made().teams.some(t => t.act), 'with four teams made and no league, Add Your Team goes with Create Team');
  I.setLeague(I.clean(mk(3))); D.renderTeams();
  ok(league().teams.some(t => t.act === 'import') && league().teams.length === 4 && !made().teams.some(t => t.act), 'with four made and a league saved, Add Your Team stays: the way to refresh or remove it');
  native(true); reset(); I.setGate(go => go());
  pages[PIT + '/teams/3100/league-table'] = html200('pitchero-league');
  I.open(); $('im-url').value = PIT + '/teams/3100/league-table'; I.go();
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  ok(I.state().step === 'preview' && $('im-title').textContent === 'My League' && $('im-go').textContent === 'Save League' && $('im-jersey').hidden, 'with four made, a club\'s page offers its league alone');
  I.go();
  ok(X.custom().length === 4 && !X.custom().some(t => /Bracknell/.test(t.name)) && names(I.league().teams) === 'Sevenoaks,Tunbridge Wells,London Scottish,Wimbledon,Farnham', 'and saves the league, not the club');
  pages['https://clubonly.example.org/'] = html200('<meta property="og:site_name" content="Club Only RFC">');
  I.open(); $('im-url').value = 'https://clubonly.example.org/'; I.go();
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  ok(I.state().step === 'link' && $('im-err').textContent === I.MSG.full && !$('im-err').hidden, 'a club with no league, with four made, says to make room');
  $('im-back').click(); I.setGate(null); native(false); I.setLeague(null);
  X.restore({ custom:[] });
}

// 8b. Add Your Team from My Team's own screen (openTeams('my')): the club is offered, never made My Team's behind the offer (Make This My
//     Team | Not Now, as from every other screen); Not Now leaves My Team as it was, and the screen shows the club that came in, not the
//     league's first side; Make This My Team makes it the club, saved
for (const make of [false, true]) {
  native(true); reset(); I.setGate(go => go());
  X.restore({ custom:[], champ:null }); I.setLeague(null); D.settings().myClub = null; X.save();
  pages[PIT + '/teams/3100/league-table'] = html200('pitchero-league');
  D.openTeams('my'); PK.group(0, pv().ladder.findIndex(g => g.key === 'mine.league') - pv().gi);
  ok(pv().team.act === 'import' && PK.primary() === 'Add Your Team', 'My Team: Add Your Team in My Clubs\' My League');
  PK.go(); $('im-url').value = PIT + '/teams/3100/league-table'; I.go();
  for (let i = 0; i < 20 && I.state().step === 'busy'; i++) await tick();
  ok(I.state().step === 'preview' && $('im-go').textContent === 'Save Club', 'its preview: Save Club');
  I.go();
  ok(I.state().step === 'mine' && !$('m-import').hidden && !$('im-mine').hidden && D.settings().myClub == null && saved().settings.myClub == null, `Save Club from My Team still asks Make This My Team | Not Now, My Team untouched until then, in memory and in the save (${I.state().step}, ${D.settings().myClub})`);
  $(make ? 'im-make' : 'im-not').click();
  const club = X.custom().find(t => t.name === 'Bracknell RFC');
  ok($('m-import').hidden && pv().team === club && pv().group.key === 'mine.made', `${make ? 'Make This My Team' : 'Not Now'}: the card closes on the club that came in, not the league's first side (${pv().team.name})`);
  if (make) ok(D.settings().myClub === club.key && saved().settings.myClub === club.key && PK.primary() === 'Done', 'Make This My Team: the club is My Team\'s, saved, and the screen says Done');
  else ok(D.settings().myClub == null && saved().settings.myClub == null && PK.primary() === 'Pick Bracknell RFC', 'Not Now: My Team as it was, in memory and in the save; the club is there to pick');
  I.setGate(null); native(false); I.setLeague(null); X.restore({ custom:[] }); D.goHome();
}

// 9. copy: Title Case labels, no em dash, no arrow, and the gate is the kids contract
{
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const block = html.slice(html.indexOf('<div class="modal" id="m-import"'), html.indexOf('<section class="screen" id="s-hub"'));
  const src = fs.readFileSync(new URL('../src/import.js', import.meta.url), 'utf8');
  ok(!/[—←-↙⇐-⇙]/.test(block + src), 'no em dash or arrow in the import card or its source');
  const SMALL = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'on', 'to', 'in', 'for', 'as', 'at', 'by']);
  const title = s => s.split(' ').every((w, i) => (i > 0 && SMALL.has(w)) || /^[A-Z0-9]/.test(w));
  const labels = ['Add Your Team', 'Paste Your Link', 'Import', 'Importing', 'Save Club', 'Save League', 'Change Link', 'Remove League', 'Confirm Remove', 'Back to Teams', 'Paste', 'My League', 'Works in the Try Line App', 'Shirt', 'Trim'];
  ok(!/Import Club|Import Data|Import Works/.test(block + src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '')), 'one name for the flow, the home\'s and the team screen\'s alike: Add Your Team, never Import Club or Import Data');
  for (const l of labels) ok(title(l) && (src + block).includes(l), `"${l}" is a Title Case label in use`);
  const menus = fs.readFileSync(new URL('../src/ui-menus.js', import.meta.url), 'utf8');
  ok(html.includes('id="m-filter"') && menus.includes("{ key:'mine.league', list:IMPORT_POOL, hemi:'mine', name:'My League', teams:[...(importLeague ? importLeague.teams : []), ...(all && importShown() ? [PICK_ADD] : [])] }"), 'My Clubs carries My League after Made Teams: its sides once there is one, and Add Your Team');
  ok(/typeof parentGate === 'function'\) parentGate\(go, cancel\)/.test(src), 'Import goes through parentGate(go, cancel) when the kids check is there');
  ok(Object.values(I.MSG).every(m => m.length <= 45 && /\.$/.test(m)), 'each message is one short plain sentence');
}

console.log(`Importer: ${passed} assertions passed`);

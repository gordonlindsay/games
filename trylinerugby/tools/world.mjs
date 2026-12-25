// The world's amateur leagues (WORLD, src/data.js and src/clubs-world.js, 21 Dec 2026): France's Pro D2, Nationale and Nationale 2, Spain's
// División de Honor and División de Honor B, Italy's Serie A Elite and Serie A, Japan's League One Division 2 and 3 and its top regional
// leagues, Argentina's URBA Top 14 and Torneo del Interior A; and South Africa's clubs, universities and schools (21 Dec 2026: Western
// Province's Super League A, the Gold Cup, the Varsity Cup and Shield, the schools' top 1st XVs). The research and its generator (tools/clubs-world.mjs --check: every club
// sourced, kitted and named by place), every club once, the lists and their names, the ratings in their bands under each country's
// professional sides, the ladder and its group keys, Championship and Career, and the game with WORLD off exactly as before them.
// The screens are tools/lang-screens.mjs's (team picker scenes); the iPhone names app/scripts/check-standalone.mjs's.
// node tools/world.mjs   Exits 1 on any failure.
import { langs } from './langs.mjs';
process.env.SEED ??= '41';
const { T } = await import('./harness.mjs');
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawnSync, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resultsServe } from './results-serve.mjs';
const X = T.teams, P = T.picker, LO = T.local, C = T.career, D = T.debug;
let passed = 0, failed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } if (process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const json = v => JSON.stringify(v);
const RES = JSON.parse(fs.readFileSync(new URL('../docs/clubs-world.json', import.meta.url), 'utf8'));
const WORLD = X.TEAM_LISTS.filter(l => l.world), CLUBS = WORLD.flatMap(l => l.teams), ov = t => X.overallOf(t);

// 1. the research and the generated file agree (the generator's own checks: sources, kits, names, codes, places)
{
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./clubs-world.mjs', import.meta.url)), '--check'], { encoding:'utf8' });
  ok(r.status === 0, `src/clubs-world.js is what docs/clubs-world.json gives, every club sourced, kitted and named by place (${(r.stdout + r.stderr).trim().split('\n').pop()})`);
}

// 2. the lists and their clubs
{
  ok(WORLD.length === 17 && WORLD.map(l => l.key).join() === 'fr2,fr3,fr4,es1,es3,it2,it3,jp2,jp3,jp4,ar1,ar2,za1,za2,za3,za4,za5' && WORLD.every(l => l.tier === 1 && l.teams.length >= 6), `seventeen lists, National, each of six or more (${WORLD.map(l => l.key + ' ' + l.teams.length).join(', ')})`);
  ok(CLUBS.length === RES.clubs.length && CLUBS.length === 295 && LO.WORLD_NEW.size === 295 && CLUBS.every(t => LO.WORLD_NEW.has(t)), `every club of the research once (${CLUBS.length})`);
  const per = c => CLUBS.filter(t => X.TEAM_LISTS.find(l => l.teams.includes(t)).home === c).length;
  ok(json(['FRA', 'ESP', 'ITA', 'JPN', 'ARG', 'RSA'].map(per)) === json([52, 34, 46, 34, 30, 99]), `by country: France 52, Spain 34, Italy 46, Japan 34, Argentina 30, South Africa 99 (${['FRA', 'ESP', 'ITA', 'JPN', 'ARG', 'RSA'].map(per).join(', ')})`);
  const ids = X.ALL_TEAMS.map(t => t.id);
  ok(X.ALL_TEAMS.length === 866 && new Set(ids).size === ids.length && CLUBS.every(t => /^[A-Z]{3}$/.test(t.id)), `every code once in the game's ${X.ALL_TEAMS.length} sides, 295 of them new`);
  // no team code is a county code (England's counties, src/clubs-local.js): St Stithians was STS, Staffordshire's, and is SSC
  const countyCodes = [...fs.readFileSync(new URL('../src/clubs-local.js', import.meta.url), 'utf8').matchAll(/code:'([A-Z]{3})'/g)].map(m => m[1]), both = ids.filter(id => countyCodes.includes(id));
  ok(countyCodes.length >= 20 && !both.length, `no team code a county code (${both.join(', ') || countyCodes.length + ' county codes'})`);
  // a South African side by its usual name here, the web game (webName), and by its place in the iPhone game (app/scripts/standalone.mjs)
  ok(RES.clubs.every(c => { const t = CLUBS.find(x => x.id === c.id); return t && t.name === (c.webName || c.name) && t.kit === c.kit && t.trim === c.trim && !!t.hoops === !!c.hoops && t.league === c.league && t.place === c.place && ['w', 'd', 'l', 'pf', 'pa'].every(k => t[k] === c[k]); }), 'each club as the research has it: name, kit, trim, hoops, league, place and line');
  ok(CLUBS.every(t => !('full' in t) && !RES.clubs.some(c => c.realName && t.name === c.realName && c.country === 'ARG')), 'no club carries its real name into the game (no full name; Argentina by place)');
  ok(CLUBS.every(t => /^#[0-9a-f]{6}$/.test(t.kit) && /^#[0-9a-f]{6}$/.test(t.trim) && t.kit !== t.trim), 'every club a kit and a trim, two colours');
  // a free kit (no source at all) stands apart: no two in a list alike, none as a sourced side's of its list (the Gold Cup's 23 free kits once fell on one navy for nine)
  const kitOf = c => `${c.kit} ${c.trim} ${!!c.hoops}`, freeKit = c => c.kitConfidence === 'guess' && /^Colours a free choice: no kit source found/.test(c.kitNote || '');
  const alike = [...new Set(RES.clubs.map(c => c.list))].filter(k => { const cs = RES.clubs.filter(c => c.list === k), fr = cs.filter(freeKit).map(kitOf); return new Set(fr).size !== fr.length || cs.some(c => !freeKit(c) && fr.includes(kitOf(c))); });
  ok(!alike.length, `no two free kits alike in a list, and none as a sourced kit there (${alike.join(', ') || RES.clubs.filter(freeKit).length + ' free kits'})`);
  ok(WORLD.map(l => l.name).join() === 'France 2,France 3,France 4,Spain,Spain 3,Italy 2,Italy 3,Japan 2,Japan 3,Japan 4,Buenos Aires,Argentina Interior,Western Cape,South Africa 3,Universities,Universities 2,Schools', 'each list named by its country and level, as England 2 is (Buenos Aires and Western Cape by their region, Universities and Schools plainly), never by a competition');
  // South Africa (21 Dec 2026): its schools by their 2025 rank alone, no line; and the sides its tables count that are not on its lists
  const za5 = X.TEAM_LISTS.find(l => l.key === 'za5').teams;
  ok(za5.length === 48 && za5.every(t => Number.isInteger(t.place) && !['w', 'd', 'l', 'pf', 'pa'].some(k => k in t)) && CLUBS.filter(t => !za5.includes(t)).every(t => ['w', 'd', 'l', 'pf', 'pa'].every(k => Number.isInteger(t[k]))), `South Africa's schools by rank, nothing invented for a line (${za5.length}); every other club a whole line`);
  const counted = RES.countedNotListed || [], tables = ['Super League A', 'Gold Cup', 'South Africa Schools'].map(lg => `${lg} ${CLUBS.filter(t => t.league === lg).length}+${counted.filter(x => x.league === lg).length}=${LO.WORLD_DATA.sizes[lg]}`).join(', ');
  ok(tables === 'Super League A 12+4=16, Gold Cup 23+9=32, South Africa Schools 48+2=50' && counted.every(x => x.on == null ? !X.ALL_TEAMS.some(t => t.id === x.id) : CLUBS.some(t => t.id === x.on)), `each table's size its listed sides and those counted elsewhere or left out (${tables})`);
  ok(!X.NATIONAL.flat().some(t => LO.WORLD_NEW.has(t)), 'no world club among NATIONAL: Career\'s offers come from the national leagues alone, as none comes from England\'s counties');
}

// 3. the ratings: by league and place, under each country's professional sides, under every nation
{
  const band = t => { const b = LO.WORLD_BAND.find(([re]) => re.test(t.league)), n = LO.WORLD_DATA.sizes[t.league]; return t.place <= Math.round(7*n/12) ? b[1][0] : b[1][1]; };
  const off = CLUBS.filter(t => ov(t) !== band(t) || LO.LOCAL_RATED[t.id] !== band(t));
  ok(!off.length, `every club at its league's band by its place, the top seven twelfths the band's top (${off.map(t => `${t.id} ${ov(t)}`).join(', ') || CLUBS.length + ' clubs'})`);
  const range = key => { const r = X.TEAM_LISTS.find(l => l.key === key).teams.map(ov); return `${Math.min(...r)}-${Math.max(...r)}`; };
  const got = WORLD.map(l => `${l.key} ${range(l.key)}`).join(', ');
  ok(got === 'fr2 61-64, fr3 61-61, fr4 58-61, es1 58-61, es3 55-58, it2 58-61, it3 55-58, jp2 61-64, jp3 61-61, jp4 58-61, ar1 58-61, ar2 58-61, za1 58-61, za2 58-61, za3 58-61, za4 55-58, za5 40-43', `each list's range: England 2's for a professional second tier, National League's and Scotland's below, Regional 1's at the foot, South Africa's schools at the floor (${got})`);
  const pro = { FRA:X.FRANCE, ITA:['TRE', 'PRM'].map(id => X.ALL_TEAMS.find(t => t.id === id)), JPN:X.JAPAN, RSA:X.SOUTH_AFRICA };
  const rsa = WORLD.filter(l => l.home === 'RSA'), adult = rsa.filter(l => l.key !== 'za5').flatMap(l => l.teams), schools = rsa.find(l => l.key === 'za5').teams;
  ok(Math.max(...schools.map(ov)) < Math.min(...adult.map(ov)), `South Africa's schools (under-19) under every adult South African club (${Math.min(...schools.map(ov))}-${Math.max(...schools.map(ov))} under ${Math.min(...adult.map(ov))})`);
  const above = Object.entries(pro).filter(([c, sides]) => Math.max(...WORLD.filter(l => l.home === c).flatMap(l => l.teams).map(ov)) >= Math.min(...sides.map(ov))).map(([c]) => c);
  ok(!above.length, `no club at or above a professional side of its own country (France's Top 14, Treviso and Parma, Japan's clubs: ${above.join() || 'none'})`);
  ok(Math.max(...CLUBS.map(ov)) < Math.min(...X.NATIONS.map(ov)) && Math.max(...CLUBS.map(ov)) <= Math.min(...X.ENGLAND_TWO.map(ov)) + 3, 'every nation above every world club, and none above England 2\'s band');
}

// 4. the ladder: each club under its country, a league a group, the group keys a save keeps
{
  const L = P.ladder('men', { nations:true, clubs:true });
  const groups = L.filter(g => WORLD.some(l => l.key === g.list));
  ok(groups.length === 28 && groups.length === Object.keys(LO.WORLD_DATA.sizes).length && groups.every(g => /^[a-z0-9.-]{1,24}$/.test(g.key)), `28 groups, a league or a pool each, every key a save keeps (${groups.map(g => g.key).join(' ')})`);
  ok(groups.filter(g => g.home === 'RSA').map(g => `${g.key} ${g.name} ${g.teams.length}`).join() === 'za1 Super League 12,za2 Gold Cup 23,za3 Varsity Cup 8,za4 Varsity Shield 8,za5 Schools 48', `South Africa's five, each a group under South Africa after its URC and Currie Cup, Super League A as Super League and South Africa Schools as Schools on the web (shorts) (${groups.filter(g => g.home === 'RSA').map(g => g.key + ' ' + g.name).join(', ')})`);
  ok(groups.every(g => g.home === WORLD.find(l => l.key === g.list).home && g.teams.every(t => (LO.WORLD_DATA.shorts[t.league] || t.league) === g.name)), 'each group under its list\'s country, named for its league (DHB Grupo A, Interior A Zona 1: its short name), its clubs only');
  ok(groups.filter(g => g.list === 'fr4').map(g => g.key + ' ' + g.teams.length).join() === 'fr4.pool-1 12,fr4.pool-2 12' && groups.filter(g => g.list === 'jp4').map(g => g.key).join() === 'jp4.east,jp4.west,jp4.kyushu', 'Nationale 2 in its two pools, Japan\'s regional leagues East, West and Kyushu, by the list\'s own slugs');
  ok(P.countries('men').includes('ESP') && P.countries('women').includes('ARG') && P.HEMI.ESP === 'north' && T.local.COUNTRY_ONLY.ESP === 'Spain', 'Spain on the ladder with its clubs alone, in the North; Argentina\'s clubs on Women too');
  ok(CLUBS.every(t => P.find(t.id, 'men') === t), 'every club found by its code (a saved pick, a favourite, a recent one)');
}

// 5. Championship and Career
{
  const s = D.settings(), was = s.myClub;
  s.myClub = 'BEZ'; T.home.open('champ'); const tier1 = T.home.comps(1).map(c => c[0]);
  ok(tier1.includes('fr2') && !tier1.some(k => k !== 'fr2' && WORLD.some(l => l.key === k)), `Championship's National tier: your own club's world list only (Béziers: ${tier1})`);
  s.myClub = was;
  ok(['VLG', 'NRH', 'STB', 'BRA', 'PBH'].every(id => C.clubHome(X.ALL_TEAMS.find(t => t.id === id)) === 'RSA' && C.homeFits(X.ALL_TEAMS.find(t => t.id === id), 'RSA')), 'South Africa\'s clubs, universities and schools are South Africa\'s for Career\'s union');
  ok(C.clubHome(X.ALL_TEAMS.find(t => t.id === 'BEZ')) === 'FRA' && C.clubHome(CLUBS.find(t => X.TEAM_LISTS.find(l => l.key === 'es1').teams.includes(t))) === 'ESP' && C.clubHome(CLUBS.find(t => X.TEAM_LISTS.find(l => l.key === 'ar1').teams.includes(t))) === 'ARG', 'each club\'s country for Career\'s union (France, Spain, Argentina)');
  const es = X.TEAM_LISTS.find(l => l.key === 'es1').teams[0], fr = X.FRANCE[0];
  ok(C.homeFits(es, 'ESP') && !C.homeFits(fr, 'ESP') && C.homeFits(fr, 'FRA') && C.homeFits(X.TEAM_LISTS.find(l => l.key === 'fr4').teams[0], 'FRA'), 'a Spanish union\'s career starts at a Spanish club, now the game has them; a French one\'s at any French club, Nationale 2\'s too');
  const cr = C.create({ pos:'B', num:4, club:es });
  ok(cr && C.leagueKey(cr.league, cr.club) === 'es1', `a career at ${es.name} plays Spain's División de Honor (${cr && C.leagueKey(cr.league, cr.club)})`);
}

// 6. with WORLD off the game is as it was before them, list for list (the proofs that re-pin: tools/ratings.mjs, offRun's children)
{
  const code = `const { T } = await import(${json(new URL('./harness.mjs', import.meta.url).href)}); console.log(JSON.stringify({ n:T.teams.ALL_TEAMS.length, lists:T.teams.TEAM_LISTS.map(l => l.key).join(), world:T.local.WORLD_NEW.size, esp:'ESP' in T.picker.HEMI }));`;
  const run = env => JSON.parse(spawnSync(process.execPath, ['--input-type=module', '-e', code], { env:{ ...process.env, ...env }, encoding:'utf8' }).stdout.trim().split('\n').pop());
  const off = run({ WORLD:'{"on":false}' }), on = run({});
  ok(off.n === 571 && off.world === 0 && !off.esp && on.lists === off.lists + ',' + WORLD.map(l => l.key).join() && on.n === 866, `WORLD off: 571 sides, no world list, no Spain; on: the same lists then the seventeen (${off.n}, ${on.n})`);
}

/* The Filter's Area and Country columns as the committed game drew them before the world leagues (0e68eff, measured 21 Dec 2026): what
   each language already cut, in px over its row. Nothing may be cut that is not here, or by more: Spain as the North's eighth country
   cut Hemisferio norte by 2px at 667x375 until the narrow columns' count came closer (styles.css, @container max-width 124px). */
const EARLY_CUT = {
  'fr 667x375':{ 'Hémisphère nord':8, 'Hémisphère sud':8 },
  'fr 568x320':{ 'Hémisphère nord':5, 'Hémisphère sud':5, 'Angleterre':4 },
  'it 568x320':{ 'Inghilterra':5 },
  'ja 568x320':{ 'ニュージーランド':10 },   // tighter (25 Dec 2026): Japanese has a wider Country column (styles.css), and every other name is whole at both sizes
};
// 7. In Chromium, in English, French, Spanish, Italian and Japanese at 844x390, 667x375 and 568x320: every world group's button and every
//    world club's card on Quick Match (Your Team, and beside it the Opponent on another world group), the Filter's every world country and
//    league with its Teams, and the Competitions tier with a world club as My Team: nothing cut, nothing under 44px, no scroll, no page error.
//    Then the same in the iPhone game (app/scripts/standalone.mjs's game.js, served from the same page), whose plain league names the web
//    never shows: League 2 Buenos Aires in Japanese was cut there and nowhere else (21 Dec 2026).
//    Where Playwright is installed (tools/lang-screens.mjs says how); NO_BROWSER=1 skips it.
await browserChecks();

console.log(`World leagues: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

function chromium() {
  const require = createRequire(import.meta.url);
  for (const from of [() => require('playwright'), () => require(path.join(execFileSync('npm', ['root', '-g'], { stdio:['ignore', 'pipe', 'ignore'] }).toString().trim(), 'playwright'))]) {
    try { return from().chromium; } catch (e) { /* not here */ }
  }
  return null;
}
async function browserChecks() {
  if (process.env.GAME || process.env.NO_BROWSER) { console.log('skip the browser checks (GAME or NO_BROWSER set)'); return; }
  const chrome = chromium();
  if (!chrome) { console.log('skip the browser checks: Playwright is not installed'); return; }
  let browser;
  try { browser = await chrome.launch(); } catch (e) { console.log('skip the browser checks: Chromium would not start (' + e.message.split('\n')[0] + ')'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webmanifest':'application/manifest+json', '.json':'application/json' };
  /* The iPhone game too (app/scripts/standalone.mjs): its game.js, from the same page, where the leagues have their plain names (Argentina
     League 2 Buenos Aires) that the web game never shows, so its cards and Filter are measured as the web's are. */
  let iphone = null;
  try { iphone = (await import('../../app/scripts/standalone.mjs')).standalone(); } catch (e) { console.log('the iPhone game not built (' + e.message.split('\n')[0] + '): its screens unchecked'); }
  let build = 'web';
  const server = http.createServer((req, res) => {
    if (build === 'iphone' && new URL(req.url, 'http://x').pathname === '/game.js') { res.writeHead(200, { 'content-type':'text/javascript' }); res.end(iphone); return; }
    if (resultsServe(req.url, res)) return;
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/index.html`;
  const UNION = { en:'ENG', fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' };
  try {
    for (build of iphone ? ['web', 'iphone'] : ['web']) for (const lang of langs(['en', 'fr', 'es', 'it', 'ja'])) for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      const at = `${build === 'iphone' ? 'iPhone ' : ''}${lang} ${w}x${h}`;
      const SAVE = { settings:{ tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop', 'maul'], coach:false, played:5, myClub:'BEZ', myNat:'FRA', ...(lang === 'en' ? {} : { lang }), union:UNION[lang] }, profile:{ age:'adult', gender:'male', look:null } };
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, hasTouch:true });
      await ctx.addInitScript(v => { try { localStorage.setItem('tryline.v1', v); } catch (e) { /* none */ } }, JSON.stringify(SAVE));
      const page = await ctx.newPage();
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.goto(base);
      await page.waitForFunction(() => window.__tryline && !document.getElementById('s-home').hidden);
      await page.evaluate(() => document.fonts && document.fonts.ready);
      const r = await page.evaluate(lang => {
        const T = window.__tryline, P = T.picker, D = T.debug, $ = id => document.getElementById(id), scr = $('s-teams'), bad = [];
        if (T.lang && T.lang.get() !== lang) T.lang.set(lang);
        const cut = e => e.scrollWidth > e.clientWidth + 1;
        const vis = el => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
        const card = (what, s) => {
          if (scr.scrollHeight > scr.clientHeight + 0.5) bad.push(`${what}: scrolls`);
          const o = [...scr.querySelectorAll(`#t-side${s} .tname, #t-side${s} .pk-league, #t-side${s} .pk-ctx`)].filter(cut).map(e => e.textContent); if (o.length) bad.push(`${what}: cut ${o.join(', ')}`);
          const g = scr.querySelector(`#t-side${s} .pk-group`); if (g && (cut(g) || g.scrollHeight > g.clientHeight + 1)) bad.push(`${what}: group cut ${g.textContent}`);
          const small = [...scr.querySelectorAll(`#t-side${s} .btn`)].filter(b => vis(b) && b.getBoundingClientRect().height < 43.5).map(b => b.textContent); if (small.length) bad.push(`${what}: under 44px ${small.join(', ')}`);
        };
        const world = new Set(T.teams.TEAM_LISTS.filter(l => l.world).map(l => l.key));
        D.openTeams('quick');
        const ladder = () => P.view(0).ladder, gi = (s, k) => P.view(s).ladder.findIndex(g => g.key === k);
        const groups = ladder().filter(g => world.has(g.list)).map(g => g.key);
        let cards = 0;
        groups.forEach((k, n) => {
          P.group(0, gi(0, k) - P.view(0).gi);
          const other = groups[(n + 1) % groups.length], j = gi(1, other); if (j >= 0) P.group(1, j - P.view(1).gi);
          const len = P.view(0).group.teams.length;
          for (let i = 0; i < len; i++) { card(`${k} ${P.view(0).team.name}`, 0); cards++; P.step(0, 1); }
          card(`${other} beside ${k}`, 1);
        });
        const fl = what => {
          const m = $('m-filter');
          // the League and Teams columns, the world's own words, whole (Area and Country, the hemispheres' and nations' names, some of them
          // cut before WORLD: measured below against EARLY_CUT, never worse)
          const late = e => [...$('fl-cols').children].slice(2).some(c => c.contains(e));
          const c = [...m.querySelectorAll('.fl-r > b, .fl-nm > b, .fl-h, .fl-nm small')].filter(e => vis(e) && late(e) && (cut(e) || e.scrollHeight > e.clientHeight + 1)).map(e => e.textContent); if (c.length) bad.push(`${what}: cut ${c.join(', ')}`);
          const s = [...m.querySelectorAll('.fl-r')].filter(e => vis(e) && e.getBoundingClientRect().height < 43.5).map(e => e.textContent); if (s.length) bad.push(`${what}: under 44px ${s.slice(0, 3).join(', ')}`);
          if (document.scrollingElement.scrollHeight > innerHeight + 1 || document.scrollingElement.scrollWidth > innerWidth + 1) bad.push(`${what}: the page scrolls`);
        };
        let leagues = 0;
        P.filter(0, '', { dev:'touch' });
        for (let a = 0; a < 2; a++) {                     // the two hemispheres: every country with a world list, each league
          P.filterSel(0, a);
          const countries = P.filterState().cols[1].rows.map((n, i) => [n.name, i]);
          for (const [cn, ci] of countries) {
            P.filterSel(1, ci); const col = P.filterState().cols[2];
            if (!col || col.kind === 'team') continue;
            col.rows.forEach((n, li) => { const g = n.gi != null && P.view(0).ladder[n.gi]; if (g && world.has(g.list)) { P.filterSel(2, li); fl(`Filter ${cn} ${n.name}`); leagues++; } });
          }
        }
        // the Area and Country columns: each row's overflow in px, every area and every country (never a Teams column's row: that picks a side)
        const early = {};
        for (let a = 0; a < P.filterState().cols[0].rows.length; a++) {
          P.filterSel(0, a);
          const c1 = P.filterState().cols[1], n = c1 && c1.kind !== 'team' ? c1.rows.length : 0;
          for (let c = -1; c < n; c++) {
            if (c >= 0) P.filterSel(1, c);
            for (const col of [...$('fl-cols').children].slice(0, 2)) for (const e of col.querySelectorAll('.fl-r > b')) { const o = e.scrollWidth - e.clientWidth; if (vis(e) && o > 1) early[e.textContent] = Math.max(early[e.textContent] || 0, o); }
          }
        }
        P.filterClose();
        D.goHome(); T.home.open('champ'); T.home.setTier(1); T.home.champ();
        const comps = [...document.querySelectorAll('#hc-comps .hc-comp')];
        for (const b of comps) if (cut(b) || b.getBoundingClientRect().height < 43.5) bad.push('Competitions: ' + b.textContent);
        return { bad, early, cards, groups:groups.length, leagues, comps:comps.map(b => b.textContent).join('|'), lang:T.lang ? T.lang.get() : 'en' };
      }, lang);
      ok(!errors.length && r.lang === lang, `${at}: no page errors, the game in ${r.lang} (${errors.join('; ')})`);
      ok(r.cards === 295 && r.groups === 28 && !r.bad.filter(b => !/^Filter|^Competitions/.test(b)).length, `${at}: every world club's card (${r.cards}) in its group's button (${r.groups}), and an Opponent's beside it, nothing cut, under 44px or scrolled (${r.bad.filter(b => !/^Filter|^Competitions/.test(b)).slice(0, 4).join('; ')})`);
      ok(r.leagues === 28 && !r.bad.filter(b => /^Filter/.test(b)).length, `${at}: the Filter's every world league and its Teams (${r.leagues}) whole and 44px (${r.bad.filter(b => /^Filter/.test(b)).slice(0, 4).join('; ')})`);
      const was = EARLY_CUT[`${lang} ${w}x${h}`] || {}, worse = Object.entries(r.early).filter(([t, px]) => px > (was[t] || 1));
      ok(!worse.length, `${at}: the Filter's Area and Country columns cut nothing that was whole before the world leagues, and nothing more (${worse.map(([t, px]) => `${t} +${px}px, was +${was[t] || 0}`).join('; ')})`);
      ok(/\|/.test(r.comps) && !r.bad.filter(b => /^Competitions/.test(b)).length, `${at}: the Competitions tier with Béziers as My Team (${r.comps}) whole`);
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
}

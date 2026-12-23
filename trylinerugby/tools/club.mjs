// Club mode, Club 1: the league engine (the plan's PR 6 in docs/head-coach/, as the owner's decisions of 21 Dec 2026 amend it: adults home
// and away, Kids each club once; other unions in their own country's pyramid where the world's leagues give one; the professional leagues on
// the ladder; your own club at the bottom). Headless, seeded (SEED=11 unless set):
//   0. src/club-pyramid.js is what tools/club-pyramid.mjs gives (England's parents by county, checked against the real 2026-27 moves)
//   1. the pyramids: one parent per league, one top each, every Counties 1 chain reaching National League 1 and the Premiership, no club in
//      two divisions, every start league 6 to 16 clubs (Counties 1 Hertfordshire's five never one), every union's own or England's, every
//      division named from the data with no sponsor's word (no ADM); every division and level half a pip (a tenth in each ability) above
//      each one under it, and going up harder (a side at National League 2 East's norm wins less a level up and less again); a county too
//      small to start in starting next door; a club given by its code only in its union's own pyramid
//   2. the fixtures, 4 to 16 clubs: nobody plays itself, every club once a round (a bye when odd), each pair once at home and once away
//      (22 games in a 12-club league, 26 in a 14), home games n-1 each; Kids each pair once (11 and 13), home games within one of half
//   3. 20 seasons x 50 seeds for England (from every start league) and every world pyramid, adults and Kids: every division the same size
//      every season, no club in two divisions, yours in one and never put out of the floor, promotion and relegation 2 and 2, level means
//      within 1.5 pips of their norms; no club of a chain's own leagues lost to the world; a club of your own starts at the bottom of its
//      union's chain; rivals rise and fall; the same seed the same 20 seasons to the byte; a season under 20 ms of processor time; ALL_TEAMS
//      never changes; no Math.random or rnd drawn
//   4. drift (src/drift.js, driftRow): 30% towards the norm, 0.25 a step of academy, seeded noise, the row handed in untouched
//   5. parity (the plan's Q3): a side at a division's norm row does as well over a season with its games on the match model (coach-model.js)
//      as on simMatch, as a row and as a seven (rested every fourth game); a seven that never rests a little worse (the season's tiredness)
//   6. women the same clubs; a world read back (clubWorldClean) is the world, every season of a hundred too; your own results recorded are
//      the ones the table counts; broken and impossible saves give null; a club of your own always under a code no side has
//   7. the source: club-world.js and drift.js draw nothing from Math.random or rnd, call no Head Coach code, read no money field, write no league's name
//   8. the iPhone game (app/scripts/standalone.mjs, built into a scratch folder): sections 1 to 3 again on its rows, and no professional
//      club's or competition's name, nor a sponsor's, on any division or club in any chain
// node tools/club.mjs       (VERBOSE=1 lists every check)
process.env.SEED ??= '11';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const CHILD = !!process.env.CLUB_CHILD;
const { T, rndCalls } = await import('./harness.mjs');
const C = T.club, X = T.teams, H = T.coach;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const KEYS = ['pace', 'power', 'handling', 'kicking', 'stamina'];
const sum = r => KEYS.reduce((a, k) => a + (+r[k] || 0), 0);
const W = C.world(), DIVS = [...W.divs.values()];
const root = fileURLToPath(new URL('../', import.meta.url));
const tag = CHILD ? '[iPhone] ' : '';

// 0. the generated table
if (!CHILD) {
  const g = spawnSync(process.execPath, [path.join(root, 'tools/club-pyramid.mjs'), '--check'], { encoding:'utf8' });
  ok(g.status === 0, 'src/club-pyramid.js is what tools/club-pyramid.mjs gives: ' + ((g.stdout || '') + (g.stderr || '')).trim());
}

// 1. the pyramids
{
  const pyr = [...new Set(DIVS.map(d => d.p))];
  ok(pyr.join() === 'eng,fra,esp,ita,jpn,arg,rsa,uni', `${tag}eight pyramids: ${pyr.join(', ')}`);
  let parents = 0, bad = [];
  for (const d of DIVS) {
    if (d.t === 0) { if (d.up !== null) bad.push(d.k + ' tops with a parent'); continue; }
    const up = W.divs.get(d.up);
    if (!up || up.p !== d.p || up.t !== d.t - 1) bad.push(d.k + ' -> ' + d.up); else parents++;
  }
  for (const p of pyr) if (DIVS.filter(d => d.p === p && d.t === 0).length !== 1) bad.push(p + ' has not one top');
  ok(!bad.length, `${tag}one parent for every league under a top (${parents}), one top a pyramid${bad.length ? ': ' + bad.join('; ') : ''}`);
  const seen = new Map(), twice = [];
  for (const d of DIVS) for (const id of d.ids) { if (seen.has(id)) twice.push(id + ' in ' + seen.get(id) + ' and ' + d.k); seen.set(id, d.k); }
  ok(!twice.length, `${tag}no club in two divisions (${seen.size} clubs in ${DIVS.length} divisions)${twice.length ? ': ' + twice.slice(0, 5).join('; ') : ''}`);
  const c1 = DIVS.filter(d => d.p === 'eng' && d.t === 6), reach = c1.map(d => C.chainKeys(d.k));
  ok(c1.length === 19 && reach.every(ch => ch.length === 7 && ch[4] === 'nl1' && ch[5] === 'en2' && ch[6] === 'eng'), `${tag}every Counties 1 league's chain (${c1.length}) runs 7 divisions, through National League 1 to England 2 and the Premiership`);
  const sur = C.chainKeys('c1-surrey-sussex').map(C.divName);
  ok(sur.length === 7 && /Surrey\/Sussex/.test(sur[0]) && /^National League 1$/.test(sur[4]), `${tag}Surrey's chain: ${sur.join(', ')}`);
  const starts = DIVS.filter(d => C.startOk(d.k)), floors = DIVS.filter(d => !d.kids.length);
  ok(starts.every(d => d.n >= 6 && d.n <= 16) && !C.startOk('c1-hertfordshire') && W.divs.get('c1-hertfordshire').n === 5, `${tag}${starts.length} of ${floors.length} floors are starts, each 6 to 16 clubs; Counties 1 Hertfordshire (${W.divs.get('c1-hertfordshire').n}) never one`);
  const inChains = DIVS.filter(d => floors.some(f => C.startOk(f.k) && C.chainKeys(f.k).includes(d.k)));
  ok(inChains.every(d => d.n >= 6 && d.n <= 16), `${tag}every division a chain can reach has 6 to 16 clubs (${Math.min(...inChains.map(d => d.n))} to ${Math.max(...inChains.map(d => d.n))})`);
  const names = DIVS.map(d => C.divName(d.k));
  ok(names.every(n => n && !/\bADM\b/.test(n)) && new Set(names).size === names.length, `${tag}every division named from the data, no two alike, no sponsor's word (Lancashire & Cheshire: ${C.divName('c1-lancashire-cheshire')})`);
  for (const [u, p] of [['ENG', 'eng'], ['FRA', 'fra'], ['ESP', 'esp'], ['ITA', 'ita'], ['JPN', 'jpn'], ['ARG', 'arg'], ['RSA', 'rsa'], ['SCO', 'eng'], ['WAL', 'eng'], ['IRE', 'eng'], ['NZL', 'eng'], ['FIJ', 'eng'], ['USA', 'eng']]) {
    const k = C.floorFor({ union:u });
    ok(C.pyramidOf(u) === p && C.div(k) && C.div(k).p === p && C.startOk(k), `${tag}${u} starts in ${p === 'eng' && u !== 'ENG' ? "England's" : 'its own'} pyramid: ${C.divName(k)} (${C.chainKeys(k).map(C.divName).join(' > ')})`);
  }
  const sc = C.floorFor({ union:'ENG', county:'SUR' }), ke = C.floorFor({ union:'ENG', county:'KEN' }), yk = C.floorFor({ union:'ENG', county:'YKS' });
  ok(sc === 'c1-surrey-sussex' && ke === 'c1-kent' && yk === 'c1-yorkshire', `${tag}a county's own Counties 1: Surrey ${sc}, Kent ${ke}, Yorkshire ${yk}`);
  // a county whose own floor is too small to start in starts next door, not at the far end of the country (the review: Hertfordshire's
  // players started in Counties 1 Cumbria)
  const hrt = C.div('c1-hertfordshire').ids.map(id => T.comp.CLUB_COUNTY[id]).find(Boolean), hf = C.floorFor({ union:'ENG', county:hrt });
  const hm = C.create({ union:'ENG', county:hrt, made:{ name:'Herts', row:{ pace:2, power:2, handling:2, kicking:2, stamina:2 } }, seed:1 }), ho = C.offers({ union:'ENG', county:hrt, seed:1 });
  ok(hrt && C.div(hf).up === C.div('c1-hertfordshire').up && hm.chain[0].k === hf && ho.every(id => C.div(hf).ids.includes(id)),
    `${tag}a Hertfordshire (${hrt}) player starts under Hertfordshire's own parent: ${C.divName(hf)} (${C.div(hf).n} clubs, under ${C.divName(C.div(hf).up)}), offers ${ho.join(', ')}, a club of their own there too`);
  const far = [];
  for (const c of new Set(Object.values(T.comp.CLUB_COUNTY))) {
    const own = DIVS.filter(d => d.p === 'eng' && !d.kids.length && d.ids.some(id => T.comp.CLUB_COUNTY[id] === c));
    if (!own.length) continue;
    const f = C.floorFor({ union:'ENG', county:c }), shared = k => { const a = C.chainKeys(k); return C.chainKeys(f).filter(x => a.includes(x)).length; };
    if (!own.some(d => d.k === f) && !own.some(d => shared(d.k) >= C.chainKeys(f).length - 2)) far.push(`${c} to ${C.divName(f)}`);
  }
  ok(!far.length, `${tag}every English county with a club in a floor starts in its own floor or one under the same Regional 2${far.length ? ': ' + far.join('; ') : ''}`);
  // a club given by its code plays in the union's own pyramid (the review: a French coach with a Kent club was given England's chain)
  const kent = C.div('c1-kent').ids[0], fr = C.div(C.floorFor({ union:'FRA' })).ids[0], uni = C.div('za4').ids[0];
  const pyrOf = (u, id) => { const j = C.create({ union:u, id, seed:1 }); return j ? j.p : 'null'; };
  const got = [['FRA', kent], ['FRA', fr], ['SCO', kent], ['ENG', fr], ['RSA', uni], ['ENG', uni]].map(([u, id]) => `${u} ${id} ${pyrOf(u, id)}`);
  ok(got.join() === [`FRA ${kent} null`, `FRA ${fr} fra`, `SCO ${kent} eng`, `ENG ${fr} null`, `RSA ${uni} uni`, `ENG ${uni} null`].join(), `${tag}a club given by its code only in the union's own pyramid (South Africa's universities for South Africa, England's for a union with none): ${got.join(', ')}`);
  const herts = C.div('c1-hertfordshire').ids[0], east = C.div('jp4-1');
  ok(C.create({ union:'ENG', id:herts }) === null && (east.n >= 6 || C.create({ union:'JPN', id:east.ids[0] }) === null) && C.create({ union:'ENG', id:'NOPE' }) === null, `${tag}no job starts in a league too small (Counties 1 Hertfordshire's ${C.div('c1-hertfordshire').n}, ${C.divName('jp4-1')}'s ${east.n}) or with a club in no pyramid`);
  // every level at least CLUB.step above the one under it on this build (the iPhone's rows give three of England's levels the same points:
  // the lift makes the climb), and what a promoted side feels: a side at National League 2 East's norm, in place of each division's weakest
  const tiers = new Map(); for (const d of DIVS) if (!tiers.has(d.p + '/' + d.t)) tiers.set(d.p + '/' + d.t, d.k);
  const flat = [], lifts = [], none = { drift:{}, made:null }, dm = (k, a) => C.div(k).ids.reduce((x, id) => x + C.rowOf(none, id)[a], 0)/C.div(k).n;
  for (const [key, k] of tiers) {
    const [p, t] = key.split('/'), under = tiers.get(p + '/' + (+t + 1));
    if (under && KEYS.some(a => C.norm(k)[a] < C.norm(under)[a] + C.CLUB.step/5 - 1e-6)) flat.push(`level ${C.divName(under)} to ${C.divName(k)}: ${KEYS.map(a => a + ' ' + C.norm(under)[a].toFixed(2) + ' to ' + C.norm(k)[a].toFixed(2)).join(', ')}`);
  }
  for (const d of DIVS) {
    if (sum(W.lift.get(d.k)) > 1e-9) lifts.push(`${C.divName(d.k)} +${sum(W.lift.get(d.k)).toFixed(2)}`);
    for (const c of d.kids) if (KEYS.some(a => dm(d.k, a) < dm(c, a) + C.CLUB.step/5 - 1e-6)) flat.push(`${C.divName(c)} to ${C.divName(d.k)}: ${KEYS.map(a => a + ' ' + dm(c, a).toFixed(2) + ' to ' + dm(d.k, a).toFixed(2)).join(', ')}`);
  }
  ok(!flat.length, `${tag}every division and every level at least ${C.CLUB.step} pips above each one under it, ${C.CLUB.step/5} in each of the five, in every pyramid${flat.length ? ': ' + flat.slice(0, 4).join('; ') : ''}; lifted in club mode (${lifts.length} of ${DIVS.length} divisions): ${lifts.slice(0, 12).join(', ') || 'none'}${lifts.length > 12 ? ' and more' : ''}`);
  const feel = k => {
    let w = 0, dr = 0, n = 0;
    for (let s = 1; s <= (CHILD ? 100 : 200); s++) {
      const j = C.create({ union:'ENG', county:'SUR', made:{ name:'Test', id:'YOU', row:C.norm('nl2-east') }, seed:s }), i = j.chain.findIndex(c => c.k === k), you = j.id;
      const weak = j.chain[i].ids.filter(x => x !== you).sort((a, b) => X.rateOf(C.rowOf(j, a)) - X.rateOf(C.rowOf(j, b)) || (a < b ? -1 : 1))[0];
      j.chain[0].ids = j.chain[0].ids.filter(x => x !== you).concat(weak); j.chain[i].ids = j.chain[i].ids.filter(x => x !== weak).concat(you);
      const fx = C.fixtures(j, i);
      fx.forEach((rd, r) => rd.forEach((p, f) => { if (!p.includes(you)) return; const m = C.result(j, i, r, f, fx), us = p[0] === you ? m.hs : m.as, th = p[0] === you ? m.as : m.hs; n++; if (us > th) w++; else if (us === th) dr++; }));
    }
    return 100*(w + dr/2)/n;
  };
  const fe = ['nl2-east', 'nl1', 'en2'].map(feel);
  ok(fe[0] > fe[1] && fe[1] > fe[2], `${tag}going up is harder (one level and two): a side at National League 2 East's norm wins ${fe.map((x, i) => `${x.toFixed(1)}% in ${C.divName(['nl2-east', 'nl1', 'en2'][i])}`).join(', ')}`);
  const offers = C.offers({ union:'ENG', county:'SUR', seed:4 }), sd = C.div(sc);
  const weak = sd.ids.slice().sort((a, b) => X.rateOf(W.byId.get(a)) - X.rateOf(W.byId.get(b)) || (a < b ? -1 : 1)).slice(0, Math.ceil(sd.n/2));
  ok(offers.length === 3 && new Set(offers).size === 3 && offers.every(id => weak.includes(id)) && JSON.stringify(offers) === JSON.stringify(C.offers({ union:'ENG', county:'SUR', seed:4 })), `${tag}three offers from the bottom half of the county's Counties 1, the same for the same seed: ${offers.join(', ')}`);
}

// 2. the fixtures
{
  const probs = [];
  for (let n = 4; n <= 16; n++) for (const single of [false, true]) {
    const R = C.rounds(n, single), games = Array(n).fill(0), home = Array(n).fill(0), pairs = new Map();
    for (const rd of R) {
      const once = new Set();
      for (const [h, a] of rd) {
        if (h === a) probs.push(`${n}: ${h} plays itself`);
        if (once.has(h) || once.has(a)) probs.push(`${n}: twice in a round`);
        once.add(h); once.add(a); games[h]++; games[a]++; home[h]++;
        const k = Math.min(h, a) + '-' + Math.max(h, a); pairs.set(k, [...(pairs.get(k) || []), h]);
      }
      if (once.size !== n - (n % 2)) probs.push(`${n}: a round of ${once.size}`);
    }
    if (pairs.size !== n*(n - 1)/2) probs.push(`${n}: ${pairs.size} pairs`);
    for (const [k, hs] of pairs) if (single ? hs.length !== 1 : hs.length !== 2 || hs[0] === hs[1]) probs.push(`${n} ${single ? 'single' : 'double'}: pair ${k} ${hs.join('/')}`);
    const want = single ? n - 1 : 2*(n - 1);
    if (games.some(g => g !== want)) probs.push(`${n}: games ${Math.min(...games)} to ${Math.max(...games)}, not ${want}`);
    if (single ? home.some(h => h < Math.floor((n - 1)/2) || h > Math.ceil((n - 1)/2)) : home.some(h => h !== n - 1)) probs.push(`${n} ${single ? 'single' : 'double'}: home ${Math.min(...home)} to ${Math.max(...home)}`);
    if (R.length !== (single ? 1 : 2)*(n % 2 ? n : n - 1)) probs.push(`${n}: ${R.length} rounds`);
  }
  ok(!probs.length, `${tag}4 to 16 clubs: nobody plays itself, every club once a round (a bye when odd), every pair once at home and once away (home games n-1 each), Kids every pair once (home within one of half)${probs.length ? ': ' + probs.slice(0, 6).join('; ') : ''}`);
  const g = (n, single) => C.rounds(n, single).flat().filter(p => p.includes(0)).length, h = (n, single) => { const c = Array(n).fill(0); for (const [x] of C.rounds(n, single).flat()) c[x]++; return [...new Set(c)].sort().join(' or '); };
  ok(g(12) === 22 && g(14) === 26 && g(12, true) === 11 && g(14, true) === 13 && h(12, true) === '5 or 6', `${tag}adults ${g(12)} games in a 12-club league and ${g(14)} in a 14 (home ${h(12)} and ${h(14)}); Kids ${g(12, true)} and ${g(14, true)}, home ${h(12, true)} in 12`);
  const job = C.create({ union:'ENG', county:'SUR', id:'COB', seed:3 }), fx = C.fixtures(job, 0), mine = fx.flat().filter(p => p.includes('COB'));
  const again = C.fixtures(C.create({ union:'ENG', county:'SUR', id:'COB', seed:3 }), 0), other = C.fixtures(C.create({ union:'ENG', county:'SUR', id:'COB', seed:4 }), 0);
  ok(mine.length === 2*(job.chain[0].ids.length - 1) && mine.filter(p => p[0] === 'COB').length === job.chain[0].ids.length - 1 && JSON.stringify(fx) === JSON.stringify(again) && JSON.stringify(fx) !== JSON.stringify(other),
    `${tag}a job's own Counties 1 (${job.chain[0].ids.length} clubs): ${mine.length} games, ${mine.filter(p => p[0] === 'COB').length} at home, the same on reload, another seed another order`);
}

// 3. twenty seasons
const SEEDS = CHILD ? 12 : 50, YEARS = 20;
// a season's time as the processor's own time in this process (user and system), so other work on the machine never counts against it
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system)/1000; };
const snapAll = () => JSON.stringify(X.ALL_TEAMS.map(t => [t.id, ...KEYS.map(k => t[k])]));
{
  const before = snapAll(), r0 = rndCalls();
  const starts = [
    ...DIVS.filter(d => d.p === 'eng' && C.startOk(d.k)).map(d => ({ union:'ENG', floor:d.k })),
    ...['FRA', 'ESP', 'ITA', 'JPN', 'ARG', 'RSA'].map(u => ({ union:u })),
    { union:'RSA', uni:true },
  ];
  const sizeBad = [], twice = [], lost = [], swaps = [], put = [], madeBad = [], times = [], gone = new Set();
  const level = new Map();   // pyramid/tier -> [sum of (mean - norm), count]
  let seasons = 0, rises = 0, falls = 0, moved2 = 0, tracked = 0, youMoves = 0;
  for (const [si, s] of starts.entries()) for (let seed = 1; seed <= SEEDS; seed++) for (const kids of [false, true]) {
    if (kids && seed > SEEDS/5) continue;   // Kids: a fifth of the seeds
    const made = seed % 3 === 0 && !s.uni, d = s.floor ? C.div(s.floor) : C.div(C.floorFor({ union:s.union }));
    const tally = {}; for (const id of d.ids) { const c = T.comp.CLUB_COUNTY[id]; if (c) tally[c] = (tally[c] || 0) + 1; }
    const county = Object.entries(tally).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0] || null;
    const pick = s.uni ? C.div('za4').ids[seed % C.div('za4').n] : d.ids[(seed*7) % d.n];
    const job = made ? C.create({ union:s.union, county, made:{ id:'YOU', row:{ pace:2, power:2, handling:2, kicking:2, stamina:2 } }, seed, kids })
      : C.create({ union:s.union, id:pick, seed, kids });
    if (!job) { madeBad.push(`${s.union} ${s.floor || ''} seed ${seed}: no job`); continue; }
    if (made) { const f = C.floorFor({ union:s.union, county }); if (!(job.chain[0].k === f && job.chain[0].ids.includes('YOU') && job.chain.length === C.chainKeys(f).length && job.chain.at(-1).k === C.chainKeys(f).at(-1))) madeBad.push(`${s.union} ${county} seed ${seed}`); }
    const sizes = job.chain.map(c => c.ids.length), base = new Map(job.chain.flatMap((c, i) => c.ids.map(id => [id, i])));
    const natives = job.chain.flatMap(c => C.div(c.k).ids);
    for (let y = 0; y < YEARS; y++) {
      const t0 = cpu(), r = C.seasonEnd(job); times.push(cpu() - t0); seasons++;
      const now = job.chain.map(c => c.ids.length);
      if (now.join() !== sizes.join()) sizeBad.push(`${job.chain[0].k} seed ${seed} year ${y + 1}: ${now.join(',')}`);
      const all = job.chain.flatMap(c => c.ids);
      if (new Set(all).size !== all.length) twice.push(`${job.chain[0].k} seed ${seed} year ${y + 1}`);
      if (job.chain.filter(c => c.ids.includes(job.id)).length !== 1) lost.push(`${job.chain[0].k} seed ${seed} year ${y + 1}`);
      for (let i = 0; i < job.chain.length - 1; i++) if (r.up[i].length !== 2 || r.down[i + 1].length !== 2) swaps.push(`${job.chain[i].k} ${r.up[i].length} up ${r.down[i + 1].length} down`);
      if (r.out.includes(job.id)) put.push(`${job.chain[0].k} seed ${seed} year ${y + 1}`);
      if (y === YEARS - 1 || y % 5 === 4) { const inPlay = new Set([...job.chain.flatMap(c => c.ids), ...C.pool(job)]); for (const id of natives) if (!inPlay.has(id)) gone.add(id); }
      youMoves += Math.abs(r.you.move);
      for (const [i, c] of job.chain.entries()) {
        const dv = C.div(c.k), key = dv.p + '/' + dv.t, m = c.ids.reduce((a, id) => a + sum(C.rowOf(job, id)), 0)/c.ids.length - sum(C.norm(c.k));
        const L = level.get(key) || [0, 0, -Infinity, Infinity]; L[0] += m; L[1]++; L[2] = Math.max(L[2], m); L[3] = Math.min(L[3], m); level.set(key, L);
      }
    }
    for (const [id, i0] of base) {
      if (id === job.id) continue;
      const i1 = job.chain.findIndex(c => c.ids.includes(id)); tracked++;
      if (i1 > i0) rises++; else if (i1 >= 0 && i1 < i0) falls++;
      if (i1 >= 0 && Math.abs(i1 - i0) >= 2) moved2++;
    }
  }
  ok(!sizeBad.length, `${tag}${seasons} seasons (${YEARS} a job, ${SEEDS} seeds, every start league in England and every world pyramid, adults and Kids): every division the same size every season${sizeBad.length ? ': ' + sizeBad.slice(0, 4).join('; ') : ''}`);
  ok(!twice.length && !lost.length, `${tag}no club in two divisions, yours in exactly one${twice.length + lost.length ? ': ' + [...twice, ...lost].slice(0, 4).join('; ') : ''}`);
  ok(!swaps.length, `${tag}2 up and 2 down between every pair of neighbours every season${swaps.length ? ': ' + swaps.slice(0, 4).join('; ') : ''}`);
  ok(!put.length, `${tag}you are never put out of the floor (in its bottom two you stay)${put.length ? ': ' + put.slice(0, 4).join('; ') : ''}`);
  ok(!gone.size, `${tag}no club of a chain's own leagues ever lost to the world: in the chain or among the floor's spare clubs, every fifth season${gone.size ? ': ' + [...gone].slice(0, 6).join(', ') : ''}`);
  ok(!madeBad.length, `${tag}a club of your own starts at the bottom of its union's chain, the whole chain above it${madeBad.length ? ': ' + madeBad.slice(0, 4).join('; ') : ''}`);
  const lv = [...level.entries()].map(([k, [s, n, hi, lo]]) => [k, s/n, hi, lo]);
  ok(lv.every(([, m]) => Math.abs(m) <= 1.5), `${tag}level means within 1.5 pips of their norms over the 20 years: ${lv.map(([k, m]) => k + ' ' + (m >= 0 ? '+' : '') + m.toFixed(2)).join(', ')}`);
  ok(rises > 0 && falls > 0 && moved2 > 0, `${tag}rivals rise and fall: of the clubs in each chain at the start (${tracked} over every job), ${rises} higher after 20 years, ${falls} lower, ${moved2} two divisions or more from where they began; your own club went up or down ${youMoves} times in ${seasons} seasons`);
  // a season's time: the biggest chain (England's seven divisions, 85 clubs, about 1,000 matches) on its own, after a warm-up, 200 seasons;
  // the long run above printed beside it (its slowest seasons are the garbage collector's, thousands of jobs in)
  times.sort((a, b) => a - b);
  const big = C.create({ union:'ENG', county:'SUR', id:'COB', seed:99 }), own = [];
  for (let y = 0; y < 20; y++) C.seasonEnd(big);
  const wall = []; for (let y = 0; y < 200; y++) { const t0 = cpu(), w0 = performance.now(); C.seasonEnd(big); own.push(cpu() - t0); wall.push(performance.now() - w0); }
  wall.sort((a, b) => a - b);
  own.sort((a, b) => a - b);
  const q = (a, f) => a[Math.min(a.length - 1, Math.floor(a.length*f))].toFixed(2);
  ok(+q(own, 0.5) < 20 && +q(own, 0.95) < 20, `${tag}a season under 20 ms: England's whole chain (${big.chain.reduce((a, c) => a + c.ids.length, 0)} clubs) median ${q(own, 0.5)} ms, 95th ${q(own, 0.95)} ms, slowest ${q(own, 1)} ms of 200 (processor time; by the clock median ${q(wall, 0.5)} ms); over the ${times.length} seasons above median ${q(times, 0.5)} ms, 99th ${q(times, 0.99)} ms`);
  ok(snapAll() === before, `${tag}ALL_TEAMS never changes (Quick Match and Career read it)`);
  ok(rndCalls() === r0, `${tag}nothing drawn from Math.random or the game's rnd (${rndCalls() - r0})`);
  // the same seed the same twenty years, to the byte; another seed another
  const run = (seed, kids = false) => { const j = C.create({ union:'ENG', county:'SUR', id:'COB', seed, kids }); const out = []; for (let y = 0; y < YEARS; y++) out.push(JSON.stringify(C.seasonEnd(j).tables)); return JSON.stringify(j) + out.join(''); };
  ok(run(7) === run(7) && run(7) !== run(8) && run(7, true) === run(7, true), `${tag}the same seed the same twenty years to the byte (every table and the world), another seed another`);
  // a world in progress: the same tables whatever was drawn before them
  const j = C.create({ union:'FRA', made:{ id:'YOU', row:{ pace:3, power:3, handling:3, kicking:3, stamina:3 } }, seed:5 });
  const t1 = JSON.stringify(C.table(j, 1, 10)); for (let i = 0; i < 50; i++) Math.random(); const t2 = JSON.stringify(C.table(j, 1, 10));
  ok(t1 === t2, `${tag}a table part-way through a season the same whatever was drawn before it`);
}

// 4. drift
if (!CHILD) {
  const D = C.DRIFT, row = { pace:2, power:2.5, handling:2, kicking:1.5, stamina:2 }, was = JSON.stringify(row), norm = { pace:3, power:3, handling:3, kicking:3, stamina:3 };
  const keep = D.noise; D.noise = 0;
  const a = C.driftRow(row, { norm, academy:1, seed:1 }), b = C.driftRow(row, { norm, academy:2, seed:1 }), z = C.driftRow(row, { norm, academy:0, seed:1 });
  D.noise = keep;
  const s0 = sum(row), want = s0 + 0.3*(sum(norm) - s0);
  ok(Math.abs(sum(a) - want) < 1e-9 && Math.abs(sum(b) - sum(a) - 0.25) < 1e-9 && Math.abs(sum(a) - sum(z) - 0.25) < 1e-9, `driftRow: 30% towards the norm (${s0} to ${sum(a).toFixed(2)}, the norm ${sum(norm)}), 0.25 pips a step of academy`);
  ok(KEYS.every(k => Math.abs((a[k] - row[k]) - (sum(a) - s0)/5) < 1e-9), 'driftRow: spread evenly over the five abilities, so a side keeps its shape');
  const s1 = C.driftRow(row, { norm, seed:9 }), s2 = C.driftRow(row, { norm, seed:9 }), s3 = C.driftRow(row, { norm, seed:10 });
  const spread = []; for (let i = 0; i < 4000; i++) spread.push(sum(C.driftRow(norm, { norm, seed:i })) - sum(norm));
  const sd = Math.sqrt(spread.reduce((x, v) => x + v*v, 0)/spread.length);
  ok(JSON.stringify(s1) === JSON.stringify(s2) && JSON.stringify(s1) !== JSON.stringify(s3) && Math.abs(sd - D.noise) < 0.03, `driftRow: seeded (the same seed the same row, another another), a year's luck spread ${sd.toFixed(3)} pips (DRIFT.noise ${D.noise})`);
  ok(JSON.stringify(row) === was && !('id' in a), 'driftRow: the row handed in untouched, a new row back');
  const hi = C.driftRow({ pace:5, power:5, handling:5, kicking:5, stamina:5 }, { norm:30, academy:2, seed:3 });
  ok(KEYS.every(k => hi[k] <= 5 && hi[k] >= 1), 'driftRow: every ability kept within 1 to 5');
}

// 5. parity: the match model and simMatch over a season (the plan's Q3)
if (!CHILD) {
  const job = C.create({ union:'ENG', county:'SUR', made:{ id:'YOU', row:C.norm('c1-surrey-sussex') }, seed:1 });
  const rowR = { ...C.norm('c1-surrey-sussex') }, d = job.chain[0];
  const xi = H.firstSeven(H.poolNew({ name:'x', ...rowR }, 5).men).map(m => ({ ...m, form:0, fit:0, rs:0 })), blend = { ...rowR, ...H.blendOf(xi, null, 0) };
  const season = (seed, how) => {
    const j = { ...job, seed, mine:{} }, fx = C.fixtures(j, 0);
    let pts = 0, w = 0, dr = 0, n = 0, run = 0;
    fx.forEach((rd, r) => rd.forEach((p, f) => {
      if (!p.includes('YOU')) return;
      const home = p[0] === 'YOU', opp = C.rowOf(j, home ? p[1] : p[0]);
      let us, them;
      if (how === 'sim') { const m = C.result(j, 0, r, f, fx); us = home ? m.hs : m.as; them = home ? m.as : m.hs; }
      else {
        const rs = how === 'nonstop' ? run : run % 4;
        const side = how === 'row' ? { row:rowR, home } : { men:xi.map(m => ({ ...m, rs })), row:blend, home };
        const m = H.model(side, { row:opp, home:!home }, { seed:C.seedFor(seed, 1, 0, r, f) });
        us = m.score[0]; them = m.score[1];
      }
      run++; n++;
      if (us > them) { w++; pts += 4; } else if (us === them) { dr++; pts += 2; }
    }));
    return { share:(w + dr/2)/n, pts };
  };
  const N = 400, avg = how => { let s = 0, p = 0; for (let i = 0; i < N; i++) { const x = season(1000 + i, how); s += x.share; p += x.pts; } return { share:s/N, pts:p/N }; };
  const sim = avg('sim'), row = avg('row'), rest = avg('rested'), non = avg('nonstop'), pc = x => (100*x).toFixed(1);
  ok(Math.abs(row.share - sim.share) <= 0.02, `parity: a side at Counties 1's norm, its ${d.ids.length*2 - 2} games on the match model as a row, wins ${pc(row.share)}% against simMatch's ${pc(sim.share)}% (within 2 points; ${N} seasons)`);
  ok(Math.abs(rest.share - sim.share) <= 0.02, `parity: as a seven rested every fourth game (never past 3 starts in a row) ${pc(rest.share)}% (within 2 points of simMatch)`);
  ok(non.share <= rest.share + 0.005 && rest.share - non.share <= 0.04, `parity: a seven that never rests ${pc(non.share)}%, a little under the rested seven (the season's tiredness, slight: at most 4 points; 1,200 seasons give 3.5)`);
}

// 6. read back, your results, broken saves
if (!CHILD) {
  const job = C.create({ union:'ENG', county:'KEN', made:{ id:'YOU', row:{ pace:3, power:2, handling:3, kicking:2, stamina:3 } }, seed:21 });
  for (let y = 0; y < 3; y++) C.seasonEnd(job);
  const fx = C.fixtures(job, C.your(job)), r = fx.findIndex(rd => rd.some(p => p.includes('YOU'))), p = fx[r].find(p => p.includes('YOU'));
  ok(C.record(job, r, { hs:p[0] === 'YOU' ? 40 : 0, as:p[0] === 'YOU' ? 0 : 40, ht:p[0] === 'YOU' ? 8 : 0, at:p[0] === 'YOU' ? 0 : 8 }) && !C.record(job, 999, {}), 'your own result recorded for a round you play, never for one that is not');
  const row = C.table(job, C.your(job), r + 1).find(x => x.id === 'YOU');
  ok(row.W >= 1 && row.TF >= 8 && row.PF >= 40, `the table counts your recorded result (W ${row.W}, PF ${row.PF}, TF ${row.TF})`);
  const back = C.clean(JSON.parse(JSON.stringify(job)));
  ok(JSON.stringify(back) === JSON.stringify(job), `a world read back is the world (${JSON.stringify(job).length} bytes after three seasons)`);
  const broken = [null, 7, [], {}, { chain:[] }, { ...job, chain:[{ k:'nowhere', ids:[] }] }, { ...job, id:'ZZZ' }, { ...job, chain:job.chain.slice().reverse() }];
  ok(broken.every(b => C.clean(b) === null), 'broken worlds give null (no chain, an unknown division, a chain out of order, a club of yours nowhere in it)');
  // a club of your own: a code nobody has (the review: FAR and GUI refused with a bare null, ASH, KIN and BAY taken twice, a long code
  // made and then lost on reload)
  const codes = new Set([...X.ALL_TEAMS, ...X.NATIONS].map(t => t.id)), row3 = { pace:3, power:3, handling:3, kicking:3, stamina:3 };
  const asked = [['Farnham Phoenix', 'FAR'], ['Guildford Griffins', 'GUI'], ['Ashford Eagles', 'ASH'], ['Kingston Kestrels', 'KIN'], ['Bayonne Blues', 'BAY'], ['Hogwarts', 'HOGWARTS1'], ['Ab', 'ab'], ['', '']];
  const got = asked.map(([name, id]) => { const j = C.create({ union:'ENG', county:'SUR', made:{ name, id, row:row3 }, seed:1 }); return j && [name, id, j, C.clean(JSON.parse(JSON.stringify(j)))]; });
  ok(got.every(g => g && /^[A-Z]{3}$/.test(g[2].id) && !codes.has(g[2].id) && g[2].made.id === g[2].id && g[2].chain[0].ids.includes(g[2].id) && JSON.stringify(g[3]) === JSON.stringify(g[2])),
    `a club of your own always gets a code no side has, kept on reload: ${got.map(g => g ? `${g[0] || '(no name)'} asked ${g[1] || 'nothing'}, ${g[2].id}` : 'null').join('; ')}`);
  const mine2 = C.create({ union:'ENG', county:'SUR', made:{ name:'Your Club', id:'YOU', row:row3 }, seed:1 }), many = new Set();
  for (let i = 0; i < 300; i++) many.add(C.code('Farnham ' + i, 'FAR'));
  ok(mine2.id === 'YOU' && mine2.made.name === 'Your Club' && C.code('Farnham Phoenix', 'FAR') === C.code('Farnham Phoenix', 'FAR') && [...many].every(c => !codes.has(c)),
    `the code asked for kept when free (YOU), the same name the same code (Farnham Phoenix ${C.code('Farnham Phoenix', 'FAR')}), never a side's`);
  ok(C.clean({ ...JSON.parse(JSON.stringify(mine2)), id:'YOUR', made:{ ...mine2.made, id:'YOUR' } }) === null && C.clean({ ...JSON.parse(JSON.stringify(mine2)), id:'COB', made:{ ...mine2.made, id:'COB' } })?.made === null,
    'a save whose code is not three capitals gives null, and a club of your own under a real club\'s code is not one');
  // impossible worlds (the review: a 3-club division read back, then a club in two divisions and the sizes 3 to 4; a chain cut short or
  // with no floor accepted)
  const base = C.create({ union:'ENG', county:'SUR', id:'COB', seed:3 }), cp = () => JSON.parse(JSON.stringify(base));
  const three = cp(); three.chain[1].ids = three.chain[1].ids.slice(0, 3);
  const five = cp(); five.chain[2].ids = five.chain[2].ids.slice(0, 5);
  const cut = cp(); cut.chain = cut.chain.slice(0, 2);
  const nofloor = cp(); nofloor.chain = nofloor.chain.slice(1); nofloor.chain[0].ids.push('COB');
  const nostart = cp(); nostart.chain = C.chainKeys('c1-hertfordshire').map(k => ({ k, ids:C.div(k).ids.slice() })); nostart.id = nostart.chain[0].ids[0];
  const big = cp(); big.chain[0].ids = big.chain[0].ids.concat(C.div('c1-hampshire').ids).slice(0, 17);
  // a club twice (Codex on PR 82: WEY replaced by EAS was accepted, and EAS played itself), in one division or in two
  const twice = cp(); twice.chain[0].ids[twice.chain[0].ids.findIndex(x => x !== 'COB' && x !== twice.chain[0].ids[0])] = twice.chain[0].ids[0];
  const two = cp(); two.chain[1].ids[0] = two.chain[0].ids[0] === 'COB' ? two.chain[0].ids[1] : two.chain[0].ids[0];
  const bad = { three, five, cut, nofloor, nostart, big, twice, two };
  ok(Object.values(bad).every(b => C.clean(b) === null) && JSON.stringify(C.clean(cp())) === JSON.stringify(base),
    `impossible worlds give null (a division of 3 or 5 clubs, one of 17, a chain cut to 2 divisions, one with no floor, one from a floor too small to start in, a club twice in a division or in two); a whole one reads back${Object.entries(bad).filter(([, b]) => C.clean(b) !== null).map(([k]) => ' FAIL ' + k).join('')}`);
  // a hundred seasons read back every season: the same world (the review: drift kept past ±10 while clean cut it to 10, so 7 of 5,000
  // reloads changed the tables, the first seed 10, year 83). Past ±20 every ability is at 1 or 5 whatever the row, so that bound loses nothing.
  // Every club's row for the new year is the one the drift gave it (Codex on PR 82: an ability stopped at 1 or 5 had its share spread over the
  // other four, so WEY read 1.859 for the 1.765 it was given), ability by ability, to what a save keeps.
  const hashOf = id => { let h = 0x811C9DC5; for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0; return h; };   // clubIdHash's own
  let reads = 0, changed = 0, stopped = 0, off = 0, rows = 0, first = '';
  for (const opt of [{ union:'ENG', county:'SUR' }, { union:'SCO' }, { union:'JPN' }]) for (let seed = 1; seed <= 10; seed++) {
    const f = C.floorFor(opt), j = C.create({ ...opt, id:C.div(f).ids[seed % C.div(f).n], seed });
    for (let y = 0; y < 100; y++) {
      const was = JSON.parse(JSON.stringify(j));
      C.seasonEnd(j); reads++;
      if (Object.values(j.drift).some(Array.isArray)) stopped++;
      if (seed <= 3 && y % 5 === 0) for (const id of new Set([...j.chain.flatMap(c => c.ids), ...Object.keys(j.drift)])) {
        if (id === j.id) continue;
        const at = j.chain.findIndex(c => c.ids.includes(id)), k = j.chain[Math.max(0, at)].k;
        const want = C.driftRow(C.rowOf(was, id), { norm:C.norm(k), academy:C.academy(was, id), seed:C.seedFor(was.seed, was.year, 50, hashOf(id), 0) }), got = C.rowOf(j, id);
        rows++; for (const a of Object.keys(want)) off = Math.max(off, Math.abs(want[a] - got[a]));
      }
      if (JSON.stringify(C.clean(JSON.parse(JSON.stringify(j)))) !== JSON.stringify(j)) { changed++; first ||= `${opt.union} seed ${seed} year ${j.year}`; }
    }
  }
  const lossless = [-25, -20, 20, 25].every(dv => JSON.stringify(C.rowOf({ drift:{ COB:dv }, made:null }, 'COB')) === JSON.stringify(C.rowOf({ drift:{ COB:Math.sign(dv)*C.CLUB.drift }, made:null }, 'COB')));
  ok(rows > 1000 && stopped > 0 && off < 0.002, `every rival's new row is the one its drift gave, ability by ability, one at 1 or 5 too: ${rows} rows, the most out ${off.toFixed(4)}; ${stopped} seasons with an ability stopped at 1 or 5`);
  ok(!changed && lossless, `a hundred seasons read back every season the same world: ${reads} reloads, ${changed} changed${first ? ' (first ' + first + ')' : ''}; drift kept to ±${C.CLUB.drift}, past which a row is the same`);
  const junk = C.clean({ ...JSON.parse(JSON.stringify(job)), drift:{ ...job.drift, ZZZ:'x', [job.chain[0].ids[0]]:99 }, mine:{ a:{}, 3:{ hs:'7', as:-5 } }, extra:1 });
  ok(junk && !('extra' in junk) && !('ZZZ' in junk.drift) && junk.drift[job.chain[0].ids[0]] === C.CLUB.drift && junk.mine[3].hs === 7 && junk.mine[3].as === 0 && !('a' in junk.mine), 'a world with junk in it cleaned: stray fields gone, drift and results kept in bounds');
}

{
  const w = C.create({ union:'ENG', county:'SUR', id:'COB', seed:3, cat:'women' }), m = C.create({ union:'ENG', county:'SUR', id:'COB', seed:3 });
  ok(w.cat === 'women' && m.cat === 'men' && JSON.stringify(w.chain) === JSON.stringify(m.chain) && JSON.stringify(C.seasonEnd(w).tables) === JSON.stringify(C.seasonEnd(m).tables), `${tag}women play the same clubs (the owner's decision): the same chain and the same season`);
}

// 7. the source
if (!CHILD) {
  const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
  const src = ['club-world.js', 'drift.js', 'club-pyramid.js'].map(f => [f, strip(fs.readFileSync(path.join(root, 'src', f), 'utf8'))]);
  ok(src.every(([, s]) => !/Math\.random|\brnd\(/.test(s)), 'club-world.js, drift.js and club-pyramid.js draw nothing from Math.random or rnd (comments aside)');
  ok(src.every(([, s]) => !/headCoach|\bhc[A-Z]\w*\(/.test(s)), "no Head Coach code called (its own seeded stream, driftRng): the engine reads Head Coach only behind M.hc (tools/coach.mjs section 7)");
  ok(src.every(([, s]) => !/\b(?:funds|wage|wages|staff|ground|board|ledger)\b/.test(s)), 'no money: no field named funds, wage, staff, ground, board or ledger');
  const lits = src.flatMap(([, s]) => [...s.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map(m => m[1]));
  ok(!lits.some(l => /\b(?:Counties|Regional|National League|Premiership|Championship|Top 14|Pro D2|Nationale|Serie A|League One|URBA|Super League|Varsity)\b/.test(l)), "no league's name written in the engine (they come from the data, so the iPhone game's plain names show)");
  ok(!lits.some(l => /\b(?:he|his|him|man|men|she|her)\b/i.test(l) && l !== 'men'), 'no phrase names a side by sex (the category itself aside)');
}

// 8. the iPhone game
if (!CHILD) {
  const { standalone, LEAGUE_NAMES, CLUB_NAMES } = await import('../../app/scripts/standalone.mjs');
  const { copyWww } = await import('../../app/scripts/copy-www.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'club-iphone-'));
  try {
    copyWww(dir);
    fs.writeFileSync(path.join(dir, 'game.js'), standalone());
    const out = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env:{ ...process.env, GAME:path.join(dir, 'index.html'), CLUB_CHILD:'1', CLUB_REAL:JSON.stringify([...Object.keys(LEAGUE_NAMES).filter(k => LEAGUE_NAMES[k][0] !== k), ...Object.values(CLUB_NAMES).map(n => n[0])]) }, encoding:'utf8', maxBuffer:32*1024*1024 });
    const lines = ((out.stdout || '') + (out.stderr || '')).trim().split('\n').filter(Boolean);
    for (const l of lines.filter(l => /^FAIL|Error/.test(l))) console.log(l);
    const last = lines.at(-1) || '';
    ok(out.status === 0 && /0 failed/.test(last), `the iPhone game (standalone.mjs, staged in a scratch folder): ${last}`);
  } finally { fs.rmSync(dir, { recursive:true, force:true }); }
} else {
  const real = new Set(JSON.parse(process.env.CLUB_REAL || '[]')), places = new Set(X.ALL_TEAMS.map(t => t.name));
  const shown = new Set();
  for (const d of DIVS) { shown.add(C.divName(d.k)); for (const id of d.ids) shown.add(W.byId.get(id).name); }
  const pro = [...shown].filter(n => /wasps|saracens|premiership|top 14|united rugby|currie cup|super rugby|\bADM\b|pro d2|nationale|divisi[oó]n de honor|serie a|league one|\burba\b|torneo del interior|top (?:east|west|kyushu)|super league a|gold cup|varsity/i.test(n) || (real.has(n) && !places.has(n)));
  ok(real.size > 5 && !pro.length, `${tag}no professional club's or competition's name, nor a sponsor's, on any division or club (${shown.size} names)${pro.length ? ': ' + pro.slice(0, 6).join(', ') : ''}; the top: ${C.divName('eng')}, ${C.divName('en2')}, ${C.divName('fra')}, ${C.divName('rsa')}`);
  ok(T.ratings.CLUB_RATED && !Object.keys(T.ratings.CLUB_RATED).length, `${tag}the iPhone's rows (no club rated from its table): the levels read from them, Counties 1 ${sum(C.norm('c1-surrey-sussex')).toFixed(2)} to the Premiership ${sum(C.norm('eng')).toFixed(2)} pips`);
}
console.log(`${tag}Club 1 league engine: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;

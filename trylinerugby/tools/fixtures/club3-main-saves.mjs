// Writes tools/fixtures/club3-main-saves.json: Head Coach saves made by main as it was before Club 3 (4b954fb: club mode, Under-20s and
// Watch, no Call), by that build's own code, for tools/club-call.mjs to load. The build is taken from git and loaded through the harness:
//   git archive 4b954fb trylinerugby | tar x -C /tmp/main
//   GAME=/tmp/main/trylinerugby/index.html node tools/fixtures/club3-main-saves.mjs
// club: a club alone, seven games in, a seven of its own set. nation: a nation alone, at its first close season with two Under-20s picked
// to promote. both: a nation and a club started apart, the nation two Tests into its Championship and the club at the top of its ladder in
// the week Club 3 calls its two best players up (best), each with a seven of its own.
import fs from 'node:fs';
process.env.SEED = '7';
const { T, reseed } = await import('../harness.mjs');
const C = T.club, H = T.coach, memory = {}, out = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 22); Date.now = () => (now += 997);
Object.assign(T.debug.settings(), { played:99, half:0, diff:1, kids:false });
const grab = (k, more) => { T.teams.save(); const s = JSON.parse(memory['tryline.v1']); out[k] = { ...(s.club ? { club:s.club } : {}), ...(s.coach ? { coach:s.coach } : {}), ...more }; };
const club = seed => { const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0] }); C.mode = true; return j; };
const must = (v, say) => { if (!v) throw new Error(say); };
const own = job => { const s = H.sheet(job), m = H.squadMen(job).find(x => !s.xi.includes(x.id) && !x.knock); must(H.swap(m.pos, m.id), 'no swap'); };   // a bench player on by hand
{
  reseed(1); C.job = null; H.set(null);
  const j = club(5); for (let g = 0; g < 7; g++) H.sim(); own(j); grab('club');
}
{
  reseed(2); C.job = null; C.mode = false;
  const h = H.start({ nat:'WAL', cat:'men', seed:9 }); H.skip('year', {}); for (const m of h.youth.slice(0, 2)) H.youthPick(m.id); grab('nation');
}
{
  reseed(3); C.job = null; C.mode = false;
  const h = H.start({ nat:'SCO', cat:'men', seed:4 }); H.announce(); H.sim(); H.sim(); own(h);
  const j = club(21); while (j.stage === 'tests') H.sim(); C.advance();
  const top = j.chain.length - 1, a = j.chain[C.your(j)].ids, b = j.chain[top].ids, x = b[3]; a[a.indexOf(j.id)] = x; b[3] = j.id; a.sort(); b.sort(); C.newSeason();   // to the top division, in another's place
  const start = Math.round(C.fixtures(j, top).length*0.45); while (H.ahead(j).round < start) H.sim();
  const best = j.pool.filter(m => !m.knock).sort((p, q) => H.overall(q) - H.overall(p) || p.id - q.id).slice(0, 2).map(m => m.id);
  for (const id of best) if (!H.sheet(j).xi.includes(id)) H.swap(H.man(j, id).pos, id);
  if (!j.sheet) H.sheetSet(H.sheet(j));
  must(best.every(id => j.sheet.xi.includes(id)), 'the two best are not both in the seven');
  grab('both', { best });
}
fs.writeFileSync(new URL('./club3-main-saves.json', import.meta.url), JSON.stringify(out) + '\n');
console.log(Object.entries(out).map(([k, s]) => `${k}: ${JSON.stringify(s).length} bytes, club ${s.club ? s.club.stage + ' ' + s.club.round : '-'}, nation ${s.coach ? s.coach.stage + ' ' + s.coach.year : '-'}`).join('\n'));
process.exit(0);

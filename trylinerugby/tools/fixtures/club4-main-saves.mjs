// Writes tools/fixtures/club4-main-saves.json: club saves made by the build before club money (e769431: Club 3 and its follow-ups, no
// money anywhere), by that build's own code, for tools/club-money.mjs section 9 to load. The build is taken from git and loaded through the
// harness:
//   git archive e769431 trylinerugby | tar x -C /tmp/before
//   GAME=/tmp/before/trylinerugby/index.html node tools/fixtures/club4-main-saves.mjs
// A club alone in every stage: start (before its first game), mid (round 15 or so), last (every game left lost, so it ends at the foot),
// close, sacked. Both jobs: b-week (a Test of the Championship next), b-late (the club's season over), b-summer (the club in its close
// season, the nation's summer to come), b-close (one close season for both), b-sacked (the three clubs asking), b-wait (one taken, waiting
// in its close season for the nation's summer).
import fs from 'node:fs';
process.env.SEED = '7';
const { T, reseed } = await import('../harness.mjs');
const C = T.club, H = T.coach, memory = {}, out = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 22); Date.now = () => (now += 997);
Object.assign(T.debug.settings(), { played:99, half:0, diff:1, kids:false });
const must = (v, say) => { if (!v) throw new Error(say); };
const grab = k => { T.teams.save(); const s = JSON.parse(memory['tryline.v1']); out[k] = { club:s.club, ...(s.coach ? { coach:s.coach } : {}) }; must(!('funds' in s.club), 'this build has club money already'); };
const club = seed => { C.job = null; H.set(null); const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0] }); C.mode = true; return j; };
const lose = j => H.recordAs(j, H.ahead(j), { us:0, them:40, ut:0, tt:6 }, { s:H.sheet(j), stats:null, layer:'instant' });
const nation = () => { C.mode = false; const h = H.get(); if (h.stage === 'squad') H.announce(H.squadPick(h)); else if (h.stage === 'tests') H.sim(); else if (h.stage === 'done') H.advance(); };
const on = (j, bad, end) => { let g = 0; while (!end() && g++ < 400) { if (C.next().job === 'nation') { nation(); continue; } C.mode = true; if (j.stage === 'tests') { if (bad) lose(j); else H.sim(); } else if (j.stage === 'done') C.advance(); else if (j.stage === 'close') C.newSeason(); } must(end(), 'never got there'); };
{
  reseed(1); let j = club(5); grab('start');
  for (let g = 0; g < 14; g++) H.sim(); grab('mid');
  j = club(6); while (j.stage === 'tests') lose(j); grab('last');
  C.advance(); must(j.stage === 'close', 'not the close season'); grab('close');
  C.newSeason(); while (j.stage === 'tests') lose(j); C.advance(); must(j.stage === 'sacked', 'not sacked'); grab('sacked');
}
{
  reseed(2); const j = club(9);
  for (let s = 1; s <= 2; s++) { while (j.stage === 'tests') H.sim(); if (s === 2) j.uw = 100; C.advance(); if (s === 1) C.newSeason(); }
  must(C.callTake(), 'no Call'); C.newSeason();
  on(j, false, () => C.next().job === 'nation' && H.get().stage === 'tests'); grab('b-week');
  on(j, false, () => j.stage === 'done' && C.next().job === 'club'); grab('b-late');
  C.mode = true; C.advance(); must(j.stage === 'close' && C.next().job === 'nation', 'no summer to come'); grab('b-summer');
  on(j, false, () => H.get().stage === 'close' && j.stage === 'close'); grab('b-close');
  C.mode = true; C.newSeason(); on(j, true, () => j.stage === 'sacked'); grab('b-sacked');
  must(C.take(j.offers[0]) && j.stage === 'close', 'the new club does not wait'); grab('b-wait');
}
fs.writeFileSync(new URL('./club4-main-saves.json', import.meta.url), JSON.stringify(out) + '\n');
console.log(Object.entries(out).map(([k, s]) => `${k}: ${JSON.stringify(s).length} bytes, club ${s.club.stage} season ${s.club.year} round ${s.club.round}, nation ${s.coach ? s.coach.stage + ' ' + s.coach.win + ' ' + s.coach.year : '-'}`).join('\n'));
process.exit(0);

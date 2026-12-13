// Check the staged game, including the case where an earlier app cached results.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { standalone } from './standalone.mjs';
const out = path.resolve(process.argv[2]);
const js = readFileSync(path.join(out,'game.js'),'utf8');
assert.equal(js===standalone(),true,'Staged game differs from the standalone build');
for (const file of ['ratings.json','results.json','sw.js']) assert(!existsSync(path.join(out,file)));
process.env.GAME=path.join(out,'index.html');
const {T} = await import('../../trylinerugby/tools/harness.mjs');
const X=T.teams;
assert.equal(X.ALL_TEAMS.length,569);
assert.equal(new Set(X.ALL_TEAMS.map(t=>t.id)).size,569);
for (const cat of ['men','women','minis']) assert.equal(X.natList(cat).length,12);
for (const team of [...X.ALL_TEAMS,...X.natList('women'),...X.natList('minis')]) {
  for (const key of ['place','w','d','l','pf','pa']) assert(!(key in team),team.id+' '+key);
  for (const key of ['pace','power','handling','kicking','stamina']) assert(Number.isInteger(team[key]) && team[key]>=1 && team[key]<=5,team.id+' '+key);
  assert(Number.isFinite(X.overallOf(team)));
}
assert.equal(T.real.RESULTS.on,false);
assert.deepEqual(T.ratings.BUNDLED.men,{});
assert.deepEqual(T.ratings.BUNDLED.women,{});
assert.deepEqual(T.ratings.CLUB_RATED,{});
let requests=0, reads=0;
globalThis.fetch=async()=>{ requests++; throw Error('Unexpected request'); };
globalThis.localStorage.getItem=()=>{reads++;return null;};
globalThis.Capacitor={isNativePlatform:()=>true,Plugins:{}};
for (const protocol of ['capacitor:','https:']) for (const onLine of [true,false]) {
  globalThis.location={protocol};
  Object.defineProperty(globalThis.navigator,'onLine',{value:onLine,configurable:true});
  assert.equal(T.real.boot(),false);
  assert.equal(T.ratings.boot(),false);
  assert.equal(T.real.now(),null);
}
assert.equal(requests,0);
assert.equal(reads,0);
console.log('Standalone checks passed. 569 unique team records, no historical fields, no feed requests or cache reads on boot.');

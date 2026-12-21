// Check the staged game, including the case where an earlier app cached results.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { standalone, CLUB_NAMES, LEAGUE_NAMES, WORLD_CLUBS } from './standalone.mjs';
const testers = process.argv.includes('--testers');   // the TestFlight testers' build, with the Full Game open
const out = path.resolve(process.argv.slice(2).find(a=>a!=='--testers'));
const js = readFileSync(path.join(out,'game.js'),'utf8');
assert.equal(js===standalone({testers}),true,testers ? "Staged game differs from the testers' build" : 'Staged game differs from the standalone build');
for (const file of ['ratings.json','results.json','sw.js']) assert(!existsSync(path.join(out,file)));
process.env.GAME=path.join(out,'index.html');
const {T} = await import('../../trylinerugby/tools/harness.mjs');
const X=T.teams;
const SIDES=571+WORLD_CLUBS;   // 571, and the world's amateur leagues' clubs (trylinerugby/docs/clubs-world.json: 196, and South Africa's 99 since 21 Dec 2026)
assert.equal(WORLD_CLUBS,295);
assert.equal(X.ALL_TEAMS.length,SIDES);
assert.equal(new Set(X.ALL_TEAMS.map(t=>t.id)).size,SIDES);
for (const cat of ['men','women','minis']) assert.equal(X.natList(cat).length,12);
for (const team of [...X.ALL_TEAMS,...X.natList('women'),...X.natList('minis')]) {
  for (const key of ['place','w','d','l','pf','pa']) assert(!(key in team),team.id+' '+key);
  for (const key of ['pace','power','handling','kicking','stamina']) assert(Number.isInteger(team[key]) && team[key]>=1 && team[key]<=5,team.id+' '+key);
  assert(Number.isFinite(X.overallOf(team)));
}
// no professional club's or competition's name on any side, list or group
const shown=[...X.ALL_TEAMS.flatMap(t=>[t.name,t.full,t.league]),...X.TEAM_LISTS.flatMap(l=>[l.name,l.county])].filter(Boolean);
// a real name gone, unless it is another side's place here (South Africa's: the school Rondebosch's web name is UCT's place) or a league already plain (South Africa Schools).
// No string in the bundle may even start with it (a leftover 'Wasps RFC' fails), save the full name of a side the game shows (Middelburg Tech, Pirates Amateurs, Dings Crusaders)
const places=new Set(Object.values(CLUB_NAMES).map(n=>n[1])), jsq=s=>s.replace(/\\/g,'\\\\').replace(/'/g,"\\'"), req=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const sideNames=new Set(X.ALL_TEAMS.map(t=>jsq(t.name)));
for (const was of [...Object.keys(LEAGUE_NAMES).filter(k=>LEAGUE_NAMES[k][0]!==k),...Object.values(CLUB_NAMES).map(n=>n[0])]) if (!places.has(was)) {
  assert(!shown.includes(was),'Still named: '+was);
  for (const [str] of js.matchAll(new RegExp("'"+req(jsq(was))+"(?:[^'\\\\]|\\\\.)*'",'g'))) assert(str!=="'"+jsq(was)+"'" && sideNames.has(str.slice(1,-1)),'Still named: '+was+' (in '+str+')');
}
assert(!shown.some(n=>/wasps|saracens|premiership|top 14|united rugby|currie cup|super rugby|\bADM\b/i.test(n)),'A professional name is left');
for (const [id,[,now]] of Object.entries(CLUB_NAMES)) assert.equal(X.ALL_TEAMS.find(t=>t.id===id).name,now);
// the world's amateur leagues: every list and league by its plain name, and no club by a company's, a sponsor's or a professional club's word
const world=X.TEAM_LISTS.filter(l=>l.world), plain=new Set(Object.values(LEAGUE_NAMES).map(n=>n[0])), worldClubs=world.flatMap(l=>l.teams);
assert.equal(worldClubs.length,WORLD_CLUBS);
for (const t of worldClubs) assert(plain.has(t.league) && !t.full,'A world club with its real league or name: '+t.id+' '+t.league);
for (const l of world) assert(/^(?:France|Spain|Italy|Japan|Buenos Aires|Argentina Interior|South Africa|Western Cape|Universities|Schools)(?: \d)?$/.test(l.name),'A world list not by its country and level: '+l.name);
assert(!shown.some(n=>/pro d2|nationale|divisi[oó]n de honor|serie a|league one|\burba\b|torneo del interior|top (?:east|west|kyushu)|super league a|gold cup|varsity/i.test(n)),'A world league by its real name');
assert(!worldClubs.some(t=>/toyota|kintetsu|docomo|kyuden|mazda|secom|kurita|chugoku|yakult|momotaro|maruwa|meiji|yasuda|hitachi|daigas|shimadzu|tsusho|yaskawa|mitsubishi|niterra|\bbank\b|\bhino\b|\bnec\b|\bntt\b|\bjr\b|\bgas\b|servette|lazio|fiamme|newman|hind[uú]|alumni|\bcasi\b|\bsic\b|champagnat|matreros|tilos|regatas|jockey|duendes|\btala\b|marista|curne/i.test(t.name)),'A world club by a company, a sponsor or its own name');
// South Africa's (21 Dec 2026): no mining company or sponsor, no professional side's word, and every side with a usual name by its place
assert(!worldClubs.some(t=>/northam|platinum|sibanye|stillwater|sishen|sanlam|steinweg|pick n pay|carlton|castle|\bfnb\b|fairtree|emeris|\bbull[se]\b|sharks|stormers|lions|cheetahs|pumas|griquas|leopards|griffons|valke|crusaders|harlequins|all blacks|western province|villager|maties|tuks|ikey|shimlas|\bwits\b|madibaz|paarl boys|grey college|affies|paul roos|bishops/i.test(t.name)),'A South African side by a company, a sponsor, a professional side or its own name');
assert.equal((js.match(/leagueKin\(t\.league\) === leagueKin\(lg\)/g)||[]).length,2,'South Africa and the Celtic league: one league for the free tier and the rivals');
for (const cat of X.TEAM_LISTS) assert.equal(new Set(cat.teams.map(t=>t.name)).size,cat.teams.length,'Two sides share a name: '+cat.name);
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
// in the app with nothing bought: the release keeps the Full Game's locks, the testers' build opens them, and neither has Add Your Team while STORE_IMPORT is false (src/store.js)
T.store.setNative(true); T.store.setBought([]);
for (const f of T.store.FULL_HAS.filter(f=>f!=='import')) assert.equal(T.store.has(f),testers,'Full Game lock: '+f);
assert.equal(T.store.has('import'),T.store.IMPORT&&testers);
if (!T.store.IMPORT) assert.equal(T.store.offered('import'),false,'Add Your Team must stay out of the app until STORE_IMPORT is true');
assert.equal(T.store.seasonFree(),true,"A career's first season is free");
assert.equal(X.ALL_TEAMS.filter(t=>!t.legend).every(t=>T.store.teamFree(t)),testers);
assert.equal(T.store.bought().length,0);
console.log((testers ? 'TESTERS ONLY, not for the App Store. ' : '')+'Standalone checks passed. '+SIDES+' unique team records ('+WORLD_CLUBS+' of them in the world\'s amateur leagues), no historical fields, no feed requests or cache reads on boot.');

// Championship persistence and detail migration, independent of the browser bundle.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root = new URL('../src/', import.meta.url);
// Restoring or saving a championship also reads and updates personal bests.
const source = ['lang.js','achievements.js','persistence.js','championship.js'].map(f => fs.readFileSync(new URL(f, root),'utf8')).join('\n');
// achievements.js too since build 11: every save and restore now keeps the Career bests (careerBests) and writes the personal bests (records) into the save, so persistence.js cannot run without them
const context = vm.createContext({ console, Date, Math, localStorage:{ getItem(){return null;}, setItem(k,v){context.stored=v;} } });
vm.runInContext(`const NATIONS = Array.from({length:6},(_,i)=>({id:'AA'+String.fromCharCode(65+i),name:'Side '+i,pace:3,power:3,handling:3,kicking:3})), CLUBS=[], DEFAULT_TEAM=NATIONS[0], POOLS=[NATIONS, CLUBS], ALL_TEAMS=POOLS.flat(), ABILITIES=[['pace'],['power'],['handling'],['kicking']], BUDGET=12, teamBudget=()=>BUDGET, teamLevelOf=()=>null, MAX_CUSTOM=12, EARLY={games:3}; let practice=null, M=null; const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)); let randomCalls=0; const rnd=()=>{randomCalls++;return .5;}; const rateOf=t=>12;\n` + source, context);
const run = s => vm.runInContext(s, context);
const data = fs.readFileSync(new URL('data.js', root), 'utf8');
run(data.match(/^const staminaOf .*\nconst abilityOf .*$/m)[0]);   // data.js's ability readers, which cleanTeam and cleanSide call
run('const KITS = { on:true };\n' + fs.readFileSync(new URL('kit-design.js', root), 'utf8'));   // the kit designs (1.8): cleanTeam and cleanSide keep a side's design and third colour through kitClean
run('const TEAM_LISTS=[];\n' + data.match(/^const POOL_OLD [\s\S]*?\n}$/m)[0] + '\n' + data.match(/^const TEAM_CATS .*\nconst catOf .*$/m)[0]);   // and its list keys and categories, which cleanSettings and cleanSide read
run(fs.readFileSync(new URL('goal-kicks.js', root), 'utf8').match(/^const metresMade = .*$/m)[0]);   // the metres a card shows, which recordChampResult keeps
let checks=0;
const ok=(expr,msg)=>{assert.ok(run(expr),msg);checks++;};
run(`newChamp(NATIONS[0],NATIONS.slice(1)); const initialId=champ.id; const detail={conv:{att:2,made:1},pen:{att:1,made:1},dg:{att:1,made:0},tk:{att:9,made:7},duelN:{att:3,won:2},gain:123.7};`);
ok('randomCalls === 0', 'season identifier consumes no simulation RNG');
run(`function play(headless=false){M={champ:true,headless,score:[20,10],tries:[3,2],stats:{}}; for(const k of ['conv','pen','dg','tk','duelN']) {M.stats[k]={};for(const f in detail[k])M.stats[k][f]=[detail[k][f],0];}M.stats.gain=[detail.gain,0];recordChampResult();} play();`);
ok('champ.round===1 && seasonSummary().detailedMatches===1 && seasonSummary().stats.tk.made===7 && seasonSummary().stats.gain===124','user stats recorded and rounded');
ok('champ.results[0].filter(r=>r.stats).length===1','simulated matches have no details');
run('recordChampResult();');ok('champ.round===1','duplicate finish ignored');
run(`const clean=cleanChamp(champ); clean.results[0][0].stats.tk.made=100; const bad=cleanChamp(clean);`);
ok('bad && !bad.results[0][0].stats && bad.results[0][0].hs===20','invalid detail dropped without discarding score');
run(`const before=champ.round; practice={}; M.champResultDone=false;recordChampResult(); practice=null; M.demo=true;recordChampResult();M.demo=false;M.two=true;recordChampResult();M.two=false;`);
ok('champ.round===before','practice demo and two-player isolated');
run('play(true);');ok('champ.round===2 && seasonSummary().legacyMatches===1','explicit headless score recording has no detailed stats');
run('play();play();play();');
ok('champ.round===5 && champHistory.length===1 && seasonSummary().played===5 && seasonSummary().pointsFor===100 && seasonSummary().detailedMatches===4','five rounds aggregate and archive');
run('champ.results[0][0].hs=21;');ok('champHistory[0].results[0][0].hs===20','history is independent snapshot');
run('champ.results[0][0].hs=20; archiveChampionship();save();const saved=JSON.parse(stored);restore(saved);archiveChampionship();');
ok('champHistory.length===1 && champ.id===initialId','reload and revisit do not duplicate');
run('champ=null;save();restore(JSON.parse(stored));');ok('champ===null && champHistory.length===1 && savedHonours().seasons===1','start fresh retains saved history');
run(`const legacy=JSON.parse(JSON.stringify(champHistory[0]));delete legacy.id;for(const rd of legacy.results)for(const r of rd)delete r.stats;restore({champ:legacy,champHistory:[]}); const legacyId=champ.id;save();restore(JSON.parse(stored));archiveChampionship();`);
ok('champHistory.length===1 && champ.id===legacyId && seasonSummary().legacyMatches===5','legacy completed season archives once with stable ID');
run(`const finished=champ;champ=null;for(let i=0;i<12;i++){const c=JSON.parse(JSON.stringify(finished));c.id='test-'+i;archiveChampionship(c);}`);
ok('champHistory.length===10 && champHistory[0].id===\'test-2\' && savedHonours().seasons===10','history bounded to latest ten seasons');
run(`restore({champ,champHistory:[null,{round:5},...champHistory,champHistory[9]],seasonSerial:'bad'});`);
ok('champHistory.length===10 && new Set(champHistory.map(c=>c.id)).size===10','bad history ignored and duplicate IDs filtered');
run('restore({settings:{sound:false}});');
ok('champHistory.length===10 && settings.sound===false', 'partial settings restore preserves history');
console.log(`Season data: ${checks} checks passed`);

// The iPhone release's game: the web game with its own generated ratings and no results or rankings feed. The web bundle
// (trylinerugby/game.js) stays untouched. npm run sync:ios stages it into www and checks it (scripts/check-standalone.mjs).
// node scripts/standalone.mjs <new-output-directory>
// node scripts/standalone.mjs --replace <directory>   replaces a staging directory made before (copyWww empties it first)
// --testers   the same game with the Full Game open, for TestFlight testers only (npm run sync:ios:testers). Never attach it to an
//             App Store version: App Review must find the locks and the purchase. check-standalone.mjs refuses it without --testers.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { copyWww } from './copy-www.mjs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../trylinerugby/', import.meta.url));
const skills = ['pace','power','handling','kicking','stamina'];
// Stable game-only skill points from the team code and broad competition band.
// Keep IDs and array indices unchanged for old saves.
function points(id,base) {
  const seed = createHash('sha256').update('tryline-game-v1/'+id).digest();
  const values = [1,1,1,1,1];
  const total = base + seed[0]%3;
  for (let i=5; i<total; i++) {
    let j = seed[i]%5;
    while (values[j]===5) j=(j+1)%5;
    values[j]++;
  }
  return values;
}
function clubBase(group,line) {
  if (group==='NATIONS') return 18;
  if (/league:'Counties [345]/.test(line)) return 5;
  if (/league:'Counties [12]/.test(line)) return 7;
  if (/league:'Regional 2/.test(line)) return 8;
  if (/league:'Regional 1/.test(line)) return 10;
  if (/league:'National League/.test(line) || ['SCOTLAND','ENGLAND_TWO'].includes(group)) return 11;
  if (group==='WORLD' && /league:'South Africa Schools'/.test(line)) return 5;   // South Africa's schools (under-19): the scale's floor, as Counties 3 to 5 (WORLD_BAND, src/ratings.js)
  if (group==='WORLD') return /league:'(?:Serie A Girone|División de Honor B Grupo|Varsity Shield)/.test(line) ? 10 : 11;   // the world's amateur leagues: Regional 1's points a level under each country's amateur top flight, else National League's (WORLD_BAND, src/ratings.js)
  if (['CLUBS','COUNTIES','LOCAL'].includes(group)) return 8;
  return 14;
}
/* The iPhone game names no professional club or competition (the owner, 16 December 2026). Old boys' clubs, nicknames and Quins
   stay; the two local clubs that share a professional club's name go by where they play, and the professional leagues get plain
   names. Codes, list keys, kits and abilities stay, so saves carry on. The web game keeps its names. */
export const CLUB_NAMES = { WAP:['Wasps','Acton'], SAA:['Saracens Amateur','Southgate'] };
export const LEAGUE_NAMES = {   // the real name: its plain name, then its short one for the team screen's groups
  'English Premiership':['England League 1','League 1'],
  'English Championship':['England League 2','League 2'],
  'Top 14':['France League','League'],
  'United Rugby Championship':['Celtic and Italian League','League'],
  'Currie Cup':['South Africa League 2','League 2'],
  'Super Rugby Pacific':['Pacific League','Pacific League'],
  'Counties 1 ADM Lancashire & Cheshire':['Counties 1 Lancashire & Cheshire'],
};
/* The world's amateur leagues (trylinerugby/docs/clubs-world.json, src/clubs-world.js; the owner, 18 Dec 2026: plain league names on the
   iPhone, France League 2 and the like): each league by its plain name, the research's own. Their lists are already named by country and
   level (France 2), and their clubs are places, in both games. */
const WORLD = JSON.parse(fs.readFileSync(path.join(root,'docs/clubs-world.json'),'utf8'));
for (const l of WORLD.lists) for (const g of l.leagues) LEAGUE_NAMES[g.league]=g.plain.slice();
export const WORLD_CLUBS = WORLD.clubs.length;
/* South Africa's clubs, universities and schools (the owner, 21 Dec 2026): the web game shows a side's usual name (webName), the iPhone game
   its place (name), a town, suburb or ground, or a town and a plain word where two share it (Paarl Gold, Rondebosch High). */
for (const c of WORLD.clubs) if (c.webName) CLUB_NAMES[c.id]=[c.webName,c.name];
const SOUTH_AFRICA_TOP = ['South Africa League 1','League 1'];   // its four sides of the United Rugby Championship: still one league with Dublin's for the free tier and the rivals (leagueKin)
/* The parts of the build, for measuring each alone (the full build has them all): data rewrites the teams' abilities, removes their
   last-season places and records, and empties the bundled rankings and club ratings; feeds turns the results and
   rankings requests off and takes the labels that showed a place or a ranking date; names swaps the names above. testers opens everything the Full Game has
   (never Add Your Team, while STORE_IMPORT is false) without writing a purchase to the save, so a later release build locks again. */
export function standalone({ data = true, feeds = true, names = true, testers = false } = {}) {
  let js=fs.readFileSync(path.join(root,'game.js'),'utf8');
  function change(pattern,value) {
    if (!pattern.test(js)) throw Error('Unexpected source layout: '+pattern);
    js=js.replace(pattern,()=>value);
  }
  if (data) {
    const start=js.indexOf('const NATIONS = [');
    const end=js.indexOf('const RATINGS_BUNDLED = ');
    if (start<0 || end<start) throw Error('Missing team sections');
    let group='', count=0;
    const rows=js.slice(start,end).split('\n').map(line=>{
      const match=line.match(/^const ([A-Z_]+) = \[/);
      if (match) group=match[1];
      if (line.startsWith('function localCounties()')) group='LOCAL';
      if (line.startsWith('function worldLeagues()')) group='WORLD';
      const team=line.match(/^\s*\{ id:'([A-Z]{3})',.*pace:\d/);
      if (!team) return line;
      const v=points(team[1],clubBase(group,line));
      count++;
      return line.replace(/pace:\d, power:\d, handling:\d, kicking:\d, stamina:\d/,skills.map((s,i)=>s+':'+v[i]).join(', '))
        .replace(/, place:\d+(?:, w:\d+, d:\d+, l:\d+, pf:\d+, pa:\d+)?/g,'');
    }).join('\n');
    if (count!==571+WORLD_CLUBS || /\b(?:place|pf|pa):\d/.test(rows)) throw Error('Check squad coverage and historical fields: '+count);
    js=js.slice(0,start)+rows+js.slice(end);
    const men=['ARG','AUS','ENG','FIJ','FRA','IRE','ITA','JPN','NZL','RSA','SCO','WAL'];
    const women=['AUS','CDN','ENG','FIJ','FRA','IRE','ITA','NZL','RSA','SCO','USA','WAL'];
    change(/const NAT_MEN = .*?\nconst NAT_WOMEN = \{[^]*?\n\};/,
      'const NAT_MEN = '+JSON.stringify(men)+';\nconst NAT_WOMEN = '+JSON.stringify(Object.fromEntries(women.map(id=>[id,points('women/'+id,18)])))+';');
    change(/const RATINGS_BUNDLED = [^\n]+/,'const RATINGS_BUNDLED = { date:"", men:{}, women:{} };');
    change(/const CLUB_RATED = \{[^]*?\n\};[^]*?if \(LOCAL_RERATE\) Object.assign\(CLUB_RATED, LOCAL_STEPPED\);/,'const CLUB_RATED = {};');
    change(/function localRated\(t\) \{[^]*?\n\}/,'function localRated(t) { return null; }');
  }
  if (feeds) {
    change(/const ratingsLine = [^\n]+/,"const ratingsLine = () => T_('TryLine Game Ratings');");
    change(/const RESULTS = \{ on:true,/, 'const RESULTS = { on:false,');
    for (const name of ['ratingsBoot','resultsBoot']) change(new RegExp('function '+name+'\\(\\) \\{[^]*?\\n\\}'),'function '+name+'() { return false; }');
    change(/const myLeagueLine = [^\n]+/,"const myLeagueLine = t => (t && t.league ? (t.custom ? t.league : T_(t.league)) : '');");
    change(/: c\.league \? `<span>\$\{esc\(c\.custom .*? : '';/,": esc(myLeagueLine(c));");
    change(/: c\.league \? \(c\.custom .*? : '';/,": myLeagueLine(c);");
    if (js.replace(/LANG_WORDS\.\w+ = \{[^]*?\n\};/g, '').includes('Last Season')) throw Error('Check remaining historic labels');   // the languages' tables keep the phrase as a key only
  }
  if (names) {
    const jsq=s=>s.replace(/\\/g,'\\\\').replace(/'/g,"\\'"), req=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');   // a name as the source writes it (Paarl Boys\' High), and as a pattern
    for (const [id,[was,now]] of Object.entries(CLUB_NAMES)) change(new RegExp("\\{ id:'"+id+"', name:'"+req(jsq(was))+"',(?: full:'[^']*',)?"),"{ id:'"+id+"', name:'"+jsq(now)+"',");
    change(/const SOUTH_AFRICA = \[[^]*?\n\];/,js.match(/const SOUTH_AFRICA = \[[^]*?\n\];/)[0].replaceAll("league:'United Rugby Championship'","league:'"+SOUTH_AFRICA_TOP[0]+"'"));
    change(/t\.league === lg\) out\.add\(keyOf\(t\)\)/,'leagueKin(t.league) === leagueKin(lg)) out.add(keyOf(t))');
    change(/rival = t => !!lg && t\.league === lg;/,'rival = t => !!lg && leagueKin(t.league) === leagueKin(lg);');
    const shorts=[...Object.values(LEAGUE_NAMES),SOUTH_AFRICA_TOP].filter(n=>n[1]).map(([full,short])=>"'"+full+"':'"+short+"'").join(', ');
    change(/const LEAGUE_SHORT = \{[^}]*\};/,'const LEAGUE_SHORT = { '+shorts+' };\nconst leagueKin = l => (l === \''+SOUTH_AFRICA_TOP[0]+'\' ? \''+LEAGUE_NAMES['United Rugby Championship'][0]+'\' : l);');
    for (const [was,[now]] of Object.entries(LEAGUE_NAMES)) {
      if (!js.includes("'"+was+"'")) throw Error('League not found: '+was);
      js=js.replaceAll("'"+was+"'","'"+now+"'");
    }
  }
  if (testers) change(/  return storeAnyFan\(\) \|\| storeBought\.includes\(STORE_FULL\);/,"  return true;   // testers' build: the Full Game is open");
  new vm.Script(js);
  return js;
}
if (process.argv[1]===fileURLToPath(import.meta.url)) {
  const testers=process.argv.includes('--testers'), args=process.argv.slice(2).filter(a=>a!=='--testers'), replace=args[0]==='--replace', out=replace ? args[1] : args[0];
  if (!out || args.length!==(replace ? 2 : 1)) throw Error('Usage: node scripts/standalone.mjs [--testers] [--replace] <staging-directory>');
  if (!replace && fs.existsSync(out)) throw Error('Specify a new staging directory, or --replace one made before');
  const js=standalone({testers});
  copyWww(out);
  fs.writeFileSync(path.join(out,'game.js'),js);
  console.log((testers ? 'TESTERS ONLY, Full Game open: ' : 'Standalone candidate ')+'staged in '+out);
}

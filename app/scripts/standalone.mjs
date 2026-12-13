// The iPhone release's game: the web game with its own generated ratings and no results or rankings feed. The web bundle
// (trylinerugby/game.js) stays untouched. npm run sync:ios stages it into www and checks it (scripts/check-standalone.mjs).
// node scripts/standalone.mjs <new-output-directory>
// node scripts/standalone.mjs --replace <directory>   replaces a staging directory made before (copyWww empties it first)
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
  if (['CLUBS','COUNTIES','LOCAL'].includes(group)) return 8;
  return 14;
}
/* The two halves, for measuring each alone (the full build is both): data rewrites the teams' abilities, removes their
   last-season places and records, and empties the bundled rankings and club ratings; feeds turns the results and
   rankings requests off and takes the labels that showed a place or a ranking date. */
export function standalone({ data = true, feeds = true } = {}) {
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
      const team=line.match(/^\s*\{ id:'([A-Z]{3})',.*pace:\d/);
      if (!team) return line;
      const v=points(team[1],clubBase(group,line));
      count++;
      return line.replace(/pace:\d, power:\d, handling:\d, kicking:\d, stamina:\d/,skills.map((s,i)=>s+':'+v[i]).join(', '))
        .replace(/, place:\d+(?:, w:\d+, d:\d+, l:\d+, pf:\d+, pa:\d+)?/g,'');
    }).join('\n');
    if (count!==569 || /\b(?:place|pf|pa):\d/.test(rows)) throw Error('Check squad coverage and historical fields: '+count);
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
    change(/const ratingsLine = [^\n]+/,"const ratingsLine = () => 'TryLine Game Ratings';");
    change(/const RESULTS = \{ on:true,/, 'const RESULTS = { on:false,');
    for (const name of ['ratingsBoot','resultsBoot']) change(new RegExp('function '+name+'\\(\\) \\{[^]*?\\n\\}'),'function '+name+'() { return false; }');
    change(/const myLeagueLine = [^\n]+/,"const myLeagueLine = t => t && t.league || '';");
    change(/: c\.league \? `<span>\$\{esc\(c\.league\)\}.*? : '';/,": esc(myLeagueLine(c));");
    change(/: c\.league \? c\.league \+ .*?Last Season' : '';/,": myLeagueLine(c);");
    if (js.includes('Last Season')) throw Error('Check remaining historic labels');
  }
  new vm.Script(js);
  return js;
}
if (process.argv[1]===fileURLToPath(import.meta.url)) {
  const args=process.argv.slice(2), replace=args[0]==='--replace', out=replace ? args[1] : args[0];
  if (!out || args.length!==(replace ? 2 : 1)) throw Error('Usage: node scripts/standalone.mjs [--replace] <staging-directory>');
  if (!replace && fs.existsSync(out)) throw Error('Specify a new staging directory, or --replace one made before');
  const js=standalone();
  copyWww(out);
  fs.writeFileSync(path.join(out,'game.js'),js);
  console.log('Standalone candidate staged in '+out);
}

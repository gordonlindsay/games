// Exercise the commentary selector against the game's own strike physics,
// actual crowd model and both fixture orders without running a browser.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read = name => readFileSync(new URL('../src/' + name,import.meta.url), 'utf8');
const data = read('data.js');
const x = vm.createContext({CUT_IN:0.22, hyp:Math.hypot, isHuman:()=>false, traitBand:()=>1,
  clamp:(n,a,b)=>Math.max(a,Math.min(b,n)), BED:null, career:null, cup:null, champ:null});
vm.runInContext(read('lang.js') + data.slice(data.indexOf('const KICK ='),data.indexOf('const HALF_SECONDS'))+   // lang.js: T_ and K_, in English
  read('goal-kicks.js') + read('grounds.js') + read('booth-scores.js') +
  '\nthis.ground=DAY_GROUNDS.club;', x);
let d, m, checks=0;
function start() {
  x.BED = {mood:{gain:{}},a:{state:'running'}};
  m = x.M = {score:[0,0], nat:[{kicking:4},{kicking:4}], phase:'play', tries:[0,0], clock:118,
    halfLen:120, half:1, ball:{state:'dead'}, stats:{conv:{att:[0,0],made:[0,0]}},
    rules:{points:{try:5,conversion:2,penalty:3,dropGoal:3}}};
  d = {match:m, now:2, ground:x.ground};
}
function eq(a,b,where) { assert.deepEqual(a,b,where); checks++; }
function cue(id, expected, team=0) {
  const before = JSON.stringify(m), result = x.selectedScore(d,id,team);
  eq(JSON.stringify(m),before,'Match state changed at '+id);
  eq(result ? JSON.parse(JSON.stringify(result)) : null,expected,id);
}
function kick(kind,y,power,wind=0,dist=40) {
  const wx = kind === 'conversion' ? 99-Math.abs(y-35)*0.2 : 110-dist;
  const g=x.goalOf(0,wx,y,kind,null,{x:0,y:wind,mph:Math.abs(wind)/0.44704});
  x.strikeGoal(g,power,0);
  g.judged=true;
  m.phase='cut';m.cut={kind:'goal',g};m.goal=g;
  return g;
}
start();
m.score=[7,0];
eq(kick('conversion',35,.175).res,'barIn');cue('convert','01');
m.goal.judged=false;cue('convert',null);
m.goal.judged=true;cue('convert',null,1);
m.cut=null;m.phase='play';cue('drop',null);
eq(kick('conversion',10,.51,6).grade,'Wind##why the kick missed');cue('miss','02');
// The same kick in French: the grade stays the data phrase, so the wind's line still plays, and the banner shows it in French
vm.runInContext(read('lang-fr.js')+"\nlangCode='fr';",x);
eq(kick('conversion',10,.51,6).grade,'Wind##why the kick missed');cue('miss','02');eq(x.T_(m.goal.grade),'Le vent\u00a0!','French wind banner');
vm.runInContext("langCode='en';",x);eq(x.T_(m.goal.grade),'Wind','English wind banner');
eq(kick('conversion',10,.51,9).res,'wideR');cue('miss',null);
eq(kick('conversion',60,.51,-6).res,'wideL');cue('miss','02');
m.goal.grade='Pure Strike';cue('miss',null);
eq(kick('conversion',10,.55,6).res,'post');cue('miss',null);
eq(kick('conversion',4,.63).res,'goal');cue('convert','19');
eq(kick('conversion',66,.63).res,'goal');cue('convert','19');
m.rules.points.conversion=3;cue('convert',null);
m.rules.points={try:5};cue('convert',null);
start();m.score=[3,0];
eq(kick('penalty',35,.3).res,'short');cue('miss','21');
eq(kick('penalty',35,.71).res,'goal');cue('penalty','23');
eq(kick('penalty',35,.71,0,39.99).res,'goal');cue('penalty',null);
const shallow=kick('penalty',35,.65);
eq(shallow.res,'goal');eq(shallow.X.h<4,true);cue('penalty',null);
kick('penalty',35,.645);cue('penalty','01');
start();m.phase='break';m.hooter=true;cue('half','31');
m.score=[6,3];cue('half','31');
m.score=[5,5];m.tries=[1,1];cue('half','29');
m.score=[5,7];m.stats.conv={att:[1,1],made:[0,1]};cue('half','30');
m.score=[7,5];cue('half',null);
m.stats.conv={att:[1,1],made:[1,0]};cue('half','30');
m.rules.points.conversion=1;cue('half',null);
m.rules.points.conversion=2;m.stats.conv.att[1]=2;cue('half',null);
m.half=2;cue('half',null);
m.phase='play';m.hooter=false;m.score=[10,11];cue('close','33');
m.clock=95;cue('close',null);m.clock=118;
m.score=[10,12];cue('close',null);m.score=[10,11];
m.hooter=true;cue('close',null);
m.half=3;m.golden=true;m.score=[15,10];cue('golden','32');
m.score=[13,10];cue('golden',null);
m.golden=false;cue('golden',null);
function restore() {
  // Away led 3-0. Two unconverted tries and a penalty put the hosts 13-3 up.
  // Two away tries tie the fixture. The second conversion restores the lead.
  m.score=[0,3];cue('penalty',null,1);
  m.score=[13,3];cue('ahead',null,0);
  m.score=[13,13];cue('equal',null,1);
  m.score=[13,15];m.phase='cut';
  m.cut={kind:'goal',g:{kind:'conversion',team:1,judged:true,res:'goal',ok:true,wy:35}};
}
const noReply={id:'22',reply:false};
start();restore();cue('convert','22',1);
const level=()=>x.dayGroundMood(m,d);
eq(x.selectedCrowdLevel(d,level()),level());
eq(x.selectedReplyAllowed(d,'22'),false);
d.now+=.54;eq(x.selectedCrowdLevel(d,level())<level()*.2,true);
eq(x.selectedReplyAllowed(d,'22'),false);
d.now+=.52;eq(x.selectedReplyAllowed(d,'22'),true);
eq(x.selectedReplyAllowed(d,'19'),true);
x.BED.a.state='suspended';eq(x.selectedReplyAllowed(d,'22'),false);
x.BED.a.state='running';d.now+=2.4;eq(x.selectedCrowdLevel(d,level()),level());
eq(x.selectedReplyAllowed(d,'22'),false);
start();restore();x.BED=null;cue('convert',noReply,1);
start();restore();m.score=[13,16];cue('convert',null,1);
start();restore();m.score=[15,15];cue('convert',null,1);
start();restore();d={now:3,match:m};cue('convert',null,1);
start();restore();m.champ=true;x.champ={round:0,user:2,fixtures:[[[1,2]]]};cue('convert',noReply,1);
start();restore();m.career=true;x.career={season:{round:0,user:3,fixtures:[[[0,1],[3,2]]]}};cue('convert','22',1);
start();restore();m.cup='county';x.cup={round:1,user:2,fixtures:[]};cue('convert',noReply,1);
console.log(checks+' score commentary checks passed');

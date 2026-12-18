// node tools/booth-play.mjs
// Exercise actual match decision paths, independently of audio and the distribution build.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const sections=['lang','contact','calls','duels','maul','set-pieces','booth-play'];   // lang: T_ and K_, in English
const code=sections.map(f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8')).join('\n');
let checks=0;
const equal=(actual,expected,label)=>{assert.deepEqual(actual,expected,label); checks++};
const blank=()=>{};
const fresh=()=>{
  const d={now:3}, heard=[], decisions=[], M={duels:'instant',stepN:1,nat:[{},{}],half:1,poss:0,phase:'play',players:[],stats:{turnovers:0,intercepts:0,gain:[0,0]},ball:{state:'held',carrier:{team:0}},tags:[]};
  const ctx={
    d,M,selectedCue:id=>heard.push(id),dayCurrent:()=>M.demo||M.headless||ctx.practice?null:d,
    practice:null,settings:{sound:true,commentary:true},document:{hidden:false},
    STEP:1/60,clamp:(x,a,b)=>Math.max(a,Math.min(x,b)),dirOf:t=>t?-1:1,oppLine:t=>t?10:110,hyp:Math.hypot,
    powerOf:()=>3,diffOf:()=>({turnover:0}),cpuSide:()=>false,isHuman:t=>t===0,ctrlOf:t=>M.ball.carrier,
    catOf:()=>'men',maxSpeed:()=>7,inputOf:()=>null,hexRgb:()=>[250,250,250],showCol:()=>'#fff',RM:true,
    say:blank,sfx:blank,buzz:blank,heat:blank,rnd:()=>.99,ruckSet:()=>false,
    releaseTo:t=>ctx.setCarrier({team:t}),setCarrier:p=>{M.ball.state='held'; M.ball.carrier=p; M.poss=p.team},
    restart:reason=>decisions.push(reason),put:Object.assign,toWorld:(t,x,y)=>({x,y}),
    scoreTry:p=>decisions.push(ctx.selectedPlayEvent(d,'try',p.team)),
    matchdayEvent:(id,team)=>decisions.push([id,team]),
  };
  vm.runInNewContext(code,ctx);
  return {d,M,ctx,heard,decisions};
};
// Ruck with early support is only quick if the attacking side gets the ball promptly.
for(const [options,rolls,expect,ref] of [
  [{},[.6,.6],['10'],[]], [{waited:.34},[.6,.6],[],[]], [{fronted:.45},[.6,.6],[],[]],
  [{tA:.6},[.6,.6],[],[]], [{tier:'dom'},[.6,.6],[],[]], [{tier:undefined},[.6,.6],[],[]],
  [{},[.01,.3],[],['ruckPenalty']], [{},[.7,.02],[],[['turnover',1]]],
]){
  const {ctx,heard,decisions}=fresh();ctx.rnd=()=>rolls.shift();
  ctx.resolveRuck({kind:'ruck',x:60,y:35,team:0,tier:'wrap',tA:.3,tD:.8,...options});
  equal(heard,expect,'ruck');equal(decisions,ref,'ruck outcome');equal(rolls,[],'no extra draws');
}
// The second announcement of the same break on the On Fire banner is not another break.
for(const [gap,interruption,expected] of [
  [2,null,'11'], [8,null,'11'],[8.1,null,null],[.2,null,null],[2,'half',null],[2,'intercept',null],[2,'turnover',null],[2,'try',null],[2,'other team',null],[2,'loose',null],[2,'scrum',null],[2,'ruck','11'],
]){
  const {ctx,d,M}=fresh(), brk=()=>ctx.selectedPlayEvent(d,'break',0);
  equal(brk(),null,'first break');equal(brk(),null,'duplicate banner');
  switch(interruption){
    case 'other team':M.ball.carrier.team=1;break;
    case 'loose':M.ball.state='loose';ctx.selectedPlayFrame(d);M.ball.state='held';break;
    case 'scrum':case 'ruck': M.phase='set';M.set={kind:interruption};ctx.selectedPlayFrame(d);M.phase='play';break;
    default:if(interruption)ctx.selectedPlayEvent(d,interruption,0);
  }
  d.now+=gap; M.stepN++;equal(brk(),expected,'same passage '+interruption);
}
// A race requires two credible runners, onside, in play and in space.
for (const which of ['race','offside','restart','wide','missing','near','stationary','late','down','twice','muted','drill','reverse']) {
  const {M,d,ctx,heard}=fresh();
  const a={team:0,x:46,y:35,down:0,vx:4,vy:0}, b={team:1,x:73,y:35,down:0,vx:-5,vy:0};
  const f={kind:'kick',team:0,x0:45,x1:60,y1:35,t:.3,T:1.4,onside:new Set([a])};
  M.ball={state:'air',f}; M.players=[a,b];
  if(which==='offside')f.onside.clear();
  if(which==='restart')f.kind='restart';
  if(which==='wide')f.y1=71;
  if(which==='missing')M.players.pop();
  if(which==='near')b.x=63;
  if(which==='stationary')b.vx=0;
  if(which==='late')f.t=1.1;
  if(which==='down')a.down=1;
  if(which==='muted')ctx.settings.commentary=false;
  if(which==='drill')ctx.practice={};
  if(which==='reverse'){f.team=1;f.x0=75;f.onside=new Set([b]);}
  ctx.selectedPlayFrame(d);if(which==='twice')ctx.selectedPlayFrame(d);
  equal(heard,['race','twice','reverse'].includes(which)?['12']:[],which);
}
// Clean theft versus retain or overthrow, using both interactive and auto paths.
for (const which of ['stolen','retain','overthrow','auto','auto retain']){
  const {ctx,M,heard}=fresh(), c=M.cut={team:0,t:1,arrive:1,catchH:3.3,reach:[2.4,2.4],jump:[null,.45]};
  if(which==='retain')c.jump[0]=.45;
  if(which==='overthrow')c.jump[1]=null;
  if(which.startsWith('auto')){M.nat=[{handling:3},{handling:3}];ctx.rnd=()=>which==='auto'?.99:.3;ctx.autoLineout(c)}
  else {ctx.updateLineout(c,.016);c.t=1.6;ctx.updateLineout(c,.016);}
  equal(heard,['stolen','auto'].includes(which)?['14']:[],which);
}
// A genuine shove in either direction, once, no starting advantage or imminent pushover.
for(const [x,pos,eff,expected] of [[60,.8,1,[]],[60,1.4,1,['17']],[60,-1.6,-.7,['17']],[60,1.6,-.1,[]],[101,1.7,1,[]],[20,-1.7,-1,[]]]){
  const {ctx,M,heard}=fresh(), c=M.cut={x,pos,mine:1+eff,theirs:1};
  ctx.selectedScrumDrive(c);ctx.selectedScrumDrive(c);equal(heard,expected,'scrum at '+x);
}
// The try announcement must only replace the immediate maul result and never a golden winner.
for(const team of [0,1])for(const cut of [false,true])for(const golden of [false,true]){
  const {ctx,M,decisions,d}=fresh();M.golden=golden;
  const p={team,x:team?11:109,y:35}, c=M.cut={k:{c:p},team,cut,men:[p],x:p.x,y:p.y,fwd:1.3,lat:0};
  M.players=[p];ctx.maulResult(c,'try');if(cut){equal(decisions,[],'no early verdict');c.after();}
  equal(decisions,[golden?null:'18'],'maul over line');
  equal(ctx.selectedPlayEvent(d,'try',team),null,'no stale maul');
}
// The broadcast can call either side without moving the possession marker.
for(const team of [0,1]){
  const {ctx,M,decisions}=fresh();const p={team};ctx.setCarrier(p);
  ctx.possCall(p,'Intercepted',true);ctx.possCall(p,'Picked Up',false);
  equal(decisions,[['intercept',team]],'interception on each side');
  equal(M.tags.length,team?0:2,'only a human gets a marker');
}
{
  const {ctx,decisions}=fresh();
  ctx.applyDuel({kind:'block',out:'intercept',own:0,U:{team:0},O:{team:1},K:{x:40,y:20}});
  equal(decisions,[['intercept',0]],'duel interception');
  equal(ctx.selectedPlayEvent(ctx.d,'knockOn',0),null,'no forward-pass inference');
}
console.log(checks+' play commentary checks passed');

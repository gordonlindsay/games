// Play both ways through the real game and its sound graph. No microphone or network.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { readGameSource } from './source.mjs';
process.env.SEED='5840';
const pcm=fs.readFileSync(new URL('./sound.mjs',import.meta.url),'utf8');
const audio=vm.runInNewContext(pcm.slice(pcm.indexOf('const bad = []'),pcm.indexOf('const voiceNodes'))+';({makeFake,bad})');
const {Ctx}=audio.makeFake();
globalThis.AudioContext=class extends Ctx {
  createStereoPanner(){return this.node('pan',{pan:this.createGain().gain});}
  createDelay(max){assert.equal(max,.2);return this.node('delay',{delayTime:this.createGain().gain});}
};
const {T}=await import('./harness.mjs');
const D=T.debug, S=D.settings(), B=T.matchday, A=T.sound, el=id=>document.getElementById(id);
// The DOM stub creates an element for any id, so check the actual markup.
const page=readGameSource();
assert.ok(!/\bid=["']md-(?:plan[^"']*|fieldCalls|presentation|adaptive|audition)["']/.test(page),'retired matchday controls are absent');
assert.ok(!/\bid=["'](?:m-matchday|md-(?:open|pause|view[^"']*|g-[^"']*|rain|night|day|auto))["']/.test(page),'no manual venue or weather controls');
assert.ok(/\bid=["']pz-commentary["']/.test(page) && /\bid=["']pz-sound["']/.test(page),'audio controls live on pause');
T.teams.restore({settings:{presentation:false,fieldCalls:false,commentary:false,venue:'county',weather:'night'}});
assert.ok(S.presentation && S.fieldCalls && !S.commentary,'only the commentary preference is restored');
assert.equal(S.venue,'auto');assert.equal(S.weather,'auto');
// Isolate the crowd mix from introductions and on-field voices.
Object.assign(S,{presentation:false,fieldCalls:false,played:7});
const clubs=T.teams.CLUBS.slice(0,2), nations=T.teams.NATIONS.slice(0,2);
assert.notEqual(clubs[0].id,clubs[1].id);assert.notEqual(clubs[0].kit,clubs[1].kit);
const pick=(nat,id,round)=>B.groundFor({nat,cup:id},{id,round}).id;
assert.equal(pick(clubs),'club');assert.equal(pick(nations),'international');
assert.equal(pick([clubs[0],nations[1]]),'club');
assert.equal(pick(clubs,'county',1),'club');assert.equal(pick(clubs,'county',2),'county');
assert.equal(pick(nations,'county',2),'county');assert.equal(pick(clubs,'tour',2),'international');
assert.equal(pick(nations,'tour',2),'international');
for (const cat of ['men','women']) {
  const tour=[T.cups.cupTourSide(cat),T.teams.NATIONS.find(t=>t.id==='NZL')];
  assert.equal(pick(tour,'tour',0),'international');
  assert.equal(pick(tour,'tour',1),'international');
}
for (const two of [true,false]) {
  S.sound=false;
  D.startMatch(0,0,false,{two});assert.equal(B.venue().id,'international');D.exitMatch();
  D.startMatch(clubs[0],clubs[0],false,{two});assert.equal(B.venue().id,'club');D.exitMatch();
}
S.sound=true;
const levels=[];
for(const [venue,echo] of [['club',0],['county',.052],['international',.114]]) {
  const teams=venue==='international'?nations:clubs;
  assert.ok(D.startMatch(...teams,false));
  const m=T.M, d=B.state();
  if (venue==='county') d.ground=B.groundFor({...m,cup:'county'}, {id:'county',round:2});
  d.weather='day';
  const g=B.venue();
  assert.equal(g.id,venue);assert.equal(m.cup==null||!m.cup,true);
  m.phase='play';m.cut=null;m.set=null;
  const home=m.players.find(p=>!p.team),away=m.players.find(p=>p.team);
  Object.assign(m.ball,{state:'held',carrier:home,x:56,y:33});
  A.frame();const bed=A.voices().find(v=>v.key==='bed');assert.ok(bed.sides);
  assert.equal(bed.nodes.find(n=>n.kind==='delay')?.delayTime.value||0,echo);
  const read=()=>{A.ctx().currentTime+=.2;B.tick(.2);A.frame();return d.mood;};
  const base=read();levels.push(base);assert.ok(d.crowdSide<0);
  m.ball.x=80;const approach=read();assert.ok(approach>base);
  m.ball.x=96;const red=read();assert.ok(red>approach);
  for(let i=0;i<10;i++)read();
  assert.ok(read()<red);
  m.ball.x=56;m.ball.carrier=away;const turnover=read();assert.ok(d.crowdSide>0);
  for(let i=0;i<10;i++)read();
  const awayBase=read();assert.ok(awayBase<turnover&&awayBase<base);
  m.ball.x=11;assert.ok(read()>awayBase);m.ball.state='air';assert.ok(read()>awayBase);
  m.ball.state='held';m.half=2;m.clock=m.halfLen-10;
  for(let i=0;i<10;i++)read();
  const close=read();m.score=[0,8];assert.ok(read()<close);
  m.score=[0,7];assert.equal(read(),close);
  d.talking='voice';assert.ok(B.mood(m,d)<close);d.talking='';
  m.cut={kind:'goal',g:{judged:false}};assert.ok(read()<base);
  m.cut=null;D.pause();A.frame();assert.ok(!A.bedOn());
  el('pz-commentary').click();assert.ok(S.commentary && T.M.paused);
  el('pz-commentary').click();assert.ok(!S.commentary && !S.fieldCalls);
  assert.equal(S.venue,'auto');assert.equal(B.venue().id,venue);
  D.resume();A.frame();assert.ok(A.bedOn());D.exitMatch();A.off();assert.equal(A.live(),0);
}
assert.ok(levels[0]<levels[1]&&levels[1]<levels[2]);
assert.equal(audio.bad.length,0);
Object.assign(S,{sound:false,presentation:true,fieldCalls:true});
for(const [diff,international,on] of [[0,false,false],[2,true,false],[1,false,true],[2,false,true]]) {
  Object.assign(S,{diff,international});
  const fixture=clubs;
  assert.ok(D.startMatch(...fixture,false));B.skip();
  const m=T.M, carrier=m.players[7];
  assert.equal(m.cpuIdentity,T.opposition.identity(fixture[1]));
  // An unopposed runner a metre out should carry on every active team plan.
  m.phase='play';m.set=null;carrier.x=11;T.chase.setCarrier(carrier);
  assert.equal(T.opposition.choice(carrier,4)?.type,on?'carry':undefined);
  D.pause();assert.equal(D.navLayer().id,'m-pause');
  assert.equal(B.venue().id,'club');
  assert.equal(m.cpuPlan,'team');assert.ok(m.adaptive);
  assert.ok(!('cpuPlan' in S) && !('adaptive' in S));
  D.resume();D.exitMatch();
}
D.startMatch(0,1,false);D.pause();
for(const code of ['ShiftLeft','ShiftRight','Tab','Space','Enter']){
  let blocked=false;
  const ev={code,target:el('pz-sound'),preventDefault:()=>{blocked=true;}};
  T.onKey(ev,true);T.onKey(ev,false);
  assert.ok(!el('m-pause').hidden&&!blocked,'native key '+code);
}
D.resume();D.exitMatch();
console.log('Three grounds passed. Fixture selection, both directions, possession, the 22, score, hush, voice ducking, echoes, pause, resume and teardown. Simulated audio.');

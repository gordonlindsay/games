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
  // The ground reads the crowd's held excitement, which the bed's frame steps (src/sound.js crowdFrame), so the crowd steps first, as in the game's frame
  // (boot.js: soundFrame before matchdayFrame), in two steps of 0.1 s, its own largest (2026-12-19; until then the ground read the instant crowdTarget)
  const read=()=>{for(let k=0;k<2;k++){A.ctx().currentTime+=.1;A.frame();}B.tick(.2);return d.mood;};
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
  // the margin on the ground alone: stepped, the crowd would take the 8 as an away score and sink (src/sound.js crowdStep), which is not what this checks
  const close=read();m.score=[0,8];assert.ok(B.mood(m,d)<close);
  m.score=[0,7];assert.equal(B.mood(m,d),close);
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
// The try (the owner played build 13 on 2026-12-19: "the sounds I'm not really hearing ... a white noise cheer when I scored the try"). The ground holds up
// after a home try while the roar plays, as the crowd's excitement does, instead of falling to its rest as the instant reading goes to 0 in the try's set;
// and the try's own call ducks it to three quarters, every other voice to half as before
{
  Object.assign(S,{sound:true,commentary:true,presentation:false,fieldCalls:false});
  assert.ok(D.startMatch(...clubs,false));
  const m=T.M,d=B.state(),c=A.ctx();d.weather='day';
  const home=m.players.find(p=>!p.team);
  const tick=n=>{for(let i=0;i<n;i++){for(let k=0;k<2;k++){c.currentTime+=.1;A.frame();}B.tick(.2);}};
  m.phase='play';m.cut=null;m.set=null;
  Object.assign(m.ball,{state:'held',carrier:home,x:105,y:33});
  tick(15);
  const before=d.mood, e0=A.crowd.excitement();
  assert.ok(e0>0.6 && before>B.venue().base+0.2,`5m out the crowd is up (${e0.toFixed(2)}, mood ${before.toFixed(2)})`);
  m.score[0]+=5;m.tries[0]++;m.phase='set';m.set={kind:'try',team:0,x:110,y:33};Object.assign(m.ball,{state:'dead',carrier:null,x:110});
  assert.equal(A.crowd.target(m,0).e,0,'in the try\'s set the instant reading is 0');
  B.event('try',0);tick(2);
  const held=A.crowd.excitement();
  assert.ok(held>=0.55,`the held excitement stays up after a home try (${held.toFixed(2)})`);
  assert.ok(d.talking && d.tryCall===d.token,`the try's own call is on air (${d.talking})`);
  const talk=d.talking;d.talking='';const open=B.mood(m,d);d.talking=talk;
  assert.ok(open>=before*0.9,`the ground holds up under the roar: ${open.toFixed(2)} after the try, ${before.toFixed(2)} before it`);
  assert.ok(Math.abs(B.mood(m,d)-open*0.75)<1e-9,`the try's call ducks the ground to three quarters (${(B.mood(m,d)/open).toFixed(2)})`);
  d.token++;
  assert.ok(Math.abs(B.mood(m,d)-open*0.5)<1e-9,`any other voice still halves it (${(B.mood(m,d)/open).toFixed(2)})`);
  d.talking='replay';d.tryCall=null;assert.ok(Math.abs(B.mood(m,d)-open*0.5)<1e-9,'a replay\'s voice too');d.talking='';
  D.exitMatch();A.off();
}
// The stands' ceiling (the review of 2026-12-19): an international ground, late in a one-score game, a home attack on the line. The mood rises past 1 at a
// fraction of the rate, so the crowd at full cry stays 6 dB or more under the try's roar (tools/browser.mjs measures it through the bus); under 1 nothing changes.
// Against a915b06's src/grounds.js the mood here was 2.1
{
  Object.assign(S,{sound:true,commentary:true,presentation:false,fieldCalls:false});
  assert.ok(D.startMatch(...nations,false));
  const m=T.M,d=B.state(),c=A.ctx();d.weather='day';
  const home=m.players.find(p=>!p.team);
  for(const p of m.players)Object.assign(p,{x:60,y:p.team?65:5,vx:0,vy:0,down:0,bind:null});
  m.phase='play';m.cut=null;m.set=null;m.half=2;m.clock=m.halfLen-20;m.score=[3,5];
  Object.assign(home,{x:109,y:35,vx:6});Object.assign(m.ball,{state:'held',carrier:home,x:109,y:35,last:0,f:null});
  for(let i=0;i<30;i++){for(let k=0;k<2;k++){c.currentTime+=.1;A.frame();}B.tick(.2);}
  const g=B.venue(),top=d.mood,raw=g.base+0.085+A.crowd.excitement()*g.edge+g.late;
  assert.ok(g.id==='international'&&A.crowd.excitement()>0.95&&!d.talking,`full cry at an international ground, nobody talking (${A.crowd.excitement().toFixed(2)}, ${d.talking||'-'})`);
  assert.ok(raw>2&&top<1.5&&Math.abs(top-(1+(raw-1)*0.4))<0.01,`past 1 the stands rise at 0.4 of the rate: ${raw.toFixed(2)} becomes ${top.toFixed(2)}`);
  m.score=[0,0];m.half=1;m.clock=0;m.ball.x=56;home.x=56;home.vx=0;
  for(let i=0;i<30;i++){for(let k=0;k<2;k++){c.currentTime+=.1;A.frame();}B.tick(.2);}
  const open=g.base+0.085+A.crowd.excitement()*g.edge;
  assert.ok(open<1.15&&Math.abs(d.mood-(1+(open-1)*0.4))<0.01&&open-d.mood<0.07,`and 54m out, nearly at rest, it is ${d.mood.toFixed(3)}, ${open.toFixed(3)} before`);
  D.exitMatch();A.off();
}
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
console.log('Three grounds passed. Fixture selection, both directions, possession, the 22, score, hush, voice ducking, echoes, pause, resume and teardown; the ground held up after a home try and the try\'s call ducking it to three quarters; the stands\' ceiling past 1. Simulated audio.');

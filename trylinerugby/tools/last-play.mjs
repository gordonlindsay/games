import assert from 'node:assert/strict';
process.env.SEED='49';const {T,reseed}=await import('./harness.mjs');
function fixture(t=1,half=2,x=60,y=35,margin=1,human=false) {
  reseed(49);
  T.newMatch(0,1,{cpuPlan:'team',headless:true,halfLen:120,diff:1,humans:[!!t||human,!t||human],duels:'off'});
  const m=T.M, p=m.players.find(q=>q.team===t);
  Object.assign(m,{half,phase:'play',clock:120,hooter:true,set:null,cut:null});
  m.score[t]=7+margin;m.score[1-t]=7;
  m.players.forEach((q,i)=>Object.assign(q,{x:25+i*3,y:10,down:5,bind:null,vx:0,vy:0,offside:0}));
  Object.assign(p,{x,y,down:0});T.chase.setCarrier(p);
  return {m,p};
}
function step(n) {for(let i=0;i<n;i++) T.update(T.STEP);}
let kicks=0;
for(const t of [0,1])for(const half of [1,2])for(const y of [1,16,35,53,69])for(const x of [11,60,109]){
  const {m}=fixture(t,half,x,y);
  for(let i=0;i<40 && m.ball.state==='held';i++) step(1);
  assert.equal(m.ball.f?.kind,'kick');
  assert(y<35?m.ball.f.y1<0:m.ball.f.y1>70);
  for(let i=0;i<180 && m.phase==='play';i++) step(1);
  assert.equal(m.half,2);assert.equal(!!m.over,half===2);assert.equal(m.score[t],8);kicks++;
}
for(const margin of [0,-1,-7]){
 const {m,p}=fixture(1,2,94,35,margin);p.fromKick=true;step(60);assert.equal(m.stats.kicks,0);assert.equal(m.ball.carrier,p);
}
{
 const {m,p}=fixture(0,2,60,35,1,true);step(40);assert.equal(m.ball.carrier,p);
}
{
 const {m,p}=fixture();m.hooter=false;m.clock=117;step(40);assert.equal(m.ball.carrier,p);
 m.clock=120;step(1);assert.equal(m.ball.f?.kind,'kick');
}
{
 const {m}=fixture();for(const q of m.players)q.down=0;
 T.debug.penalty(1,32,35);for(let i=0;i<110 && m.set?.kind==='penalty';i++)step(1);
 assert.equal(m.set?.kind,'tap');
}
for(const free of [true,false]){
 const {m,p}=fixture();m.hooter=false;m.clock=60;
 const mates=m.players.filter(q=>q.team===1&&q!==p),opp=m.players.filter(q=>q.team===0);
 function at(q,x,y){Object.assign(q,{down:0,x,y})}
 at(mates[0],63,36);at(opp[0],56,34);at(opp[1],56,37);
 if(free)at(mates[1],63,48);
 p.hold=0.35;step(1);
 assert.equal(p.phaseCarry,!free);
 if(free)assert.equal(m.ball.f?.target,mates[1]);
 else {
  const target=T.chase.matchTargets().get(mates[0]);assert(Math.abs(target.y-p.y)<2);
  T.chase.setCarrier(mates[0]);assert(!mates[0].phaseCarry);
 }
}
console.log(kicks,'touch exits, plus human control, score, clock, penalty, support and passing checks passed');
{
 const {m,p}=fixture();m.hooter=false;m.clock=40;
 const mates=m.players.filter(q=>q.team===1);
 mates.forEach((q,i)=>Object.assign(q,{down:0,x:62+i*0.8,y:35+(i%2?1:-1)*i*4}));
 T.chase.placeBall(60,35);
 const s={team:1,kind:'ruck',x:60,y:35,t:1,then:T.contact.resolveRuck};
 T.contact.startSet(s);
 const shape=T.chase.matchTargets();
 const line=mates.map(q=>shape.get(q)).filter(q=>q&&q.x>65);
 assert(line.length>=4 && Math.max(...line.map(q=>q.y))-Math.min(...line.map(q=>q.y))>=30);
 step(65);
 assert.equal(m.ball.carrier?.team,1);assert(m.ball.carrier.fromRuck);
 step(15);
 assert.equal(m.ball.f?.kind,'pass');
 console.log('Retained ruck: backs reset in depth and play goes wide');
}
{
 const {m,p}=fixture(1,2,60,35,-1);
 step(15);assert.equal(m.ball.carrier,p);
 const q=m.players.find(r=>r.team===0);
 m.side[0].human=false;
 Object.assign(q,{down:0,x:80,y:20});
 T.chase.setCarrier(q);step(15);
 assert.equal(m.ball.f?.kind,'kick');assert.equal(m.ball.f.team,0);
 console.log('Possession change after the hooter passed');
}

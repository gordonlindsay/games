import assert from 'node:assert/strict';
process.env.SEED='91';
const {T,reseed}=await import('./harness.mjs');
for(const [diff,window,grace] of [[0,0,.25],[1,.48,.32],[2,0,.15]]) {
  T.newMatch(0,1,{arcade:true,halfLen:120,diff,headless:true,humans:[true,false],cpuPlan:'team'});
  const m=T.M,p=m.players[0];
  m.phase='play';m.set=null;
  for(const q of m.players) Object.assign(q,{x:q.team?83:45,y:18+q.n,down:0,bind:null});
  T.chase.setCarrier(p);p.quick=true;p.hold=.46;
  assert.equal(T.space.held(p),window>0);
  p.hold=.49;assert(!T.space.held(p));
  reseed(91);T.knock.catchBall(p,'pass');
  assert.equal(p.grace,grace);assert(!T.space.held(p));
  console.log('Level',diff,'restart delay',window,'catch grace',p.grace);
}

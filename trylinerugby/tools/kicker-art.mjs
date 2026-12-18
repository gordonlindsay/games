// After building, node tools/kicker-art.mjs. Exercise the match camera using
// the real rig manifest, with transparent pages in place of decoded WebP.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
process.env.SEED ??= '421';
const { T,reseed,rndCalls } = await import('./harness.mjs');
const B=T.behind, D=T.debug, A=T.matchday, K=T.kick, S=D.settings();
const atlas=JSON.parse(readFileSync(new URL('../assets/players/players.json',import.meta.url)));
Object.assign(S,{ presentation:false,sound:false,cam:2,played:10,diff:1,hints:false,coach:false,fieldCalls:false,adaptive:false,tut:D.TUT_IDS.slice() });
function install() {
  B.artInstall(atlas,atlas.pages.map(()=>({ w:256,h:256,data:new Uint8ClampedArray(256*256*4) })));
  Object.assign(B.ART,{img:{data:new Uint8ClampedArray(256*256*4)},scratch:{width:256,height:256},sg:{putImageData(){}}});
}
function paint() {
  const draws=[], angles=[];
  globalThis.__ctxSpy = (name,args) => {
    for (const v of args) if (typeof v==='number') assert(Number.isFinite(v),name);
    if (name==='rotate') angles.push(args[0]);
    if (name!=='drawImage' || args.length!==9) return;
    const slot=[...B.ART.map.values()].find(s=>s.cv===args[0] && s.x===args[1] && s.y===args[2]);
    if (!slot) return;
    const n=Math.floor((slot.key%16384)/4);
    const clip=Object.keys(B.ART.ids).find(k=>B.ART.ids[k]===Math.floor(n/64));
    draws.push([clip,n%8]);
  };
  const calls=rndCalls(), bakes=B.BV.bakes, m=T.M;
  const state=()=>JSON.stringify([m.players.map(p=>[p.x,p.y,p.vx,p.vy]),m.score,m.clock,m.ball.x,m.ball.y,m.cut.g.L,m.cut.g.aim,m.cut.g.m]);
  const before=state();
  try { D.drawCut(); } finally { globalThis.__ctxSpy=null; }
  assert.equal(state(),before); assert.equal(rndCalls(),calls); assert.equal(B.BV.bakes,bakes);
  return {draws,angles};
}
let count=0;
for (const [w,h] of [[568,320],[844,390],[1024,768]]) {
  for (const [kind,weather] of [['conversion','rain'],['penalty','night'],['drop','day']]) {
    D.view(w,h); reseed(421); D.startMatch(0,1,false); A.state().weather=weather; install();
    D.goalKick(0,88,25,kind); const c=T.M.cut,g=c.g;
    const drop=kind==='drop', run=drop?K.KICK.dropT:K.KICK.runup;
    if(drop) g.rush=[];
    c.t=1; g.stage=drop?'hold':'aim';
    assert.deepEqual(paint().draws,[['carryidle',0]]);
    const baked=B.ART.baked;
    D.setRM(true); const still=paint(); c.t+=0.69;
    assert.deepEqual(paint().angles,still.angles); D.setRM(false);
    assert.equal(B.ART.baked,baked,'one atlas cell during aim');
    K.strikeGoal(g,g.ctr,g.aim);
    const stages=[[0.06,drop?'run':'carry'],[run-0.17,'run'],[run-0.08,'kick',0],[run-0.01,'kick',1],[run,'kick',1],[run+K.KICK.hitStop+0.12,'kick',2],[run+0.58,'idle']];
    for (const [time,clip,frame] of stages) {
      c.t=1+time; g.tStrike=1+run;
      g.stage=time>=run?'flight':drop?'drop':'runup';
      g.st=Math.min(run,time);
      const {draws}=paint();
      assert.equal(draws.length,1);
      assert.equal(draws[0][0],clip);
      if(frame!=null)assert.equal(draws[0][1],frame);
      count++;
    }
    A.end(); assert.equal(paint().draws.length,0,'non-match fallback');
    A.begin(); B.artOff(); assert.equal(paint().draws.length,0,'no art loaded');
    D.exitMatch();
  }
}
console.log('Match kicker passed',count,'pose samples, plus idle cache, reduced motion, fallback and simulation checks.');

// Exercise the live matchday observer and the actual break handlers. No saved
// fixture is loaded in the game. These positions only exist in this test.
import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.SEED = '377';
const { T, rndCalls } = await import('./harness.mjs');
const B=T.matchday, D=T.debug, S=D.settings(), $=id=>document.getElementById(id);
const click=id=>$(id).click();
function start(opts={}) {
  if (T.M && !T.M.demo) D.exitMatch();
  Object.assign(S,{sound:false,commentary:false,fieldCalls:false,hints:true,cam:4,adaptive:false,presentation:false,played:10},opts);
  D.setRM(false);D.startMatch(0,1,false);
  const m=T.M;
  Object.assign(m,{phase:'play',cut:null,set:null,clock:m.halfLen/4});
  const [c,q]=m.players.filter(p=>p.team===0), a=m.players.find(p=>p.team===1);
  for(const p of m.players) Object.assign(p,{x:p.team?90:10,y:35,vx:0,vy:0,down:0,bind:null});
  Object.assign(c,{x:55,y:35,vx:5,hold:.4});Object.assign(q,{x:52,y:46,vx:5});
  Object.assign(a,{x:66,y:35,vx:-3});
  Object.assign(m.ball,{state:'held',carrier:c,f:null});T.sides.setCtrl(0,c);
  return {m,c,q,a,d:B.state()};
}
function run({m,c,q,a},n) {
  for(let i=0;i<n;i++) {
    c.hold+=1/60;c.x+=5/60;q.x+=5/60;a.x-=3/60;m.stepN++;
    B.tick(1/60);
  }
}
function hit(scene,tier='wrap'){
  const {m,c,a}=scene;
  m.contact=c.bind=a.bind={c,q:a,tier,t:0,T:.5};a.bindOff={x:.7,y:0};
  run(scene,5);
}
function fly({m,c,q},to=q) {
  const f={kind:'pass',x0:c.x,y0:c.y,team:0,target:q};
  Object.assign(m.ball,{state:'air',carrier:null,f});
  for(let i=1;i<19;i++){
    Object.assign(m.ball,{x:c.x+(to.x-c.x)*i/19,y:c.y+(to.y-c.y)*i/19,z:1.3});
    m.stepN++;B.tick(1/60);
  }
  T.chase.setCarrier(to);
}
const stop=(kind='half')=>{T.M.phase='break';D.showBreak(kind);};
const pitch=()=>$('br-pitch').innerHTML;
const signature=()=>JSON.stringify([T.M.clock,T.M.stepN,T.M.tries,T.M.score,T.M.stats,rndCalls()]);
// Full time has no second button (the owner, 26 Dec 2026: "the current interview button shows Q&A but with no real point to it"): nothing to press, and
// a press that comes anyway opens nothing. The press ask over a result in Manage now (src/ui-coach-interview.js, tools/coach-interview-page.mjs).
const full=(d,what='')=>{
  assert.equal($('br-more').hidden,true,'no button at full time '+what);click('br-more');
  assert.equal(d.sheet||null,null,what);assert.equal($('br-scorecard').hidden,false,what);assert.equal($('br-sheet').hidden,true,what);
};
{
  const scene=start(),{c,q,a,d,m}=scene;
  const n=rndCalls();
  assert.equal(B.candidate(),q);
  run(scene,76);hit(scene);
  assert.equal(d.coach.miss.time,'10:00');
  assert.equal(d.coach.miss.width,11);
  assert(d.coach.miss.path.length>=4);
  assert.equal(d.coach.miss.runner.length,d.coach.miss.tackler.length);
  assert.equal(d.coach.miss.runner.at(-1)[1],46);
  assert.equal(d.coach.miss.tackler.at(-1)[1],35);
  assert(d.coach.carry.gain>=5);
  assert.equal(d.cue,null);
  const copy=JSON.stringify(d.coach.miss);
  m.contact=c.bind=q.bind=a.bind=null;
  c.y=20;q.y=30;const origin=[c.x,c.y];
  fly(scene);run(scene,310);
  assert.equal(JSON.stringify(d.coach.miss),copy,'pooled poses were copied');
  assert(d.coach.pass.path.length>=4,'sampled flight, not only end points');
  assert.deepEqual(d.coach.pass.path[0],origin);
  assert.deepEqual(d.coach.pass.path.at(-1),[d.passMap[0][2],30]);
  assert.equal(rndCalls(),n);
  m.score=[5,12];m.tries=[1,2];stop();
  assert.equal($('br-more').hidden,false);
  assert.match($('br-analysis').innerHTML,/11 m/);
  const before=signature();
  click('br-more');
  assert.equal($('br-scorecard').hidden,true);assert.equal($('br-board').hidden,false);
  assert.match(pitch(),/possible pass/);assert.match(pitch(),/stroke-dasharray/);
  assert.equal((pitch().match(/<animateTransform/g)||[]).length,3);
  assert.match($('br-moment').textContent,/10:00/);
  assert.doesNotMatch(pitch(),/NaN|Infinity|undefined/);
  click('br-again');click('br-next');
  assert.equal($('br-insight').textContent,'Use the width');
  assert.doesNotMatch(pitch(),/stroke-dasharray/);
  click('br-next');assert.equal($('br-insight').textContent,'Attack the gap');
  T.onKey({code:'Escape'},true);
  assert.equal($('br-sheet').hidden,true);assert.equal($('br-scorecard').hidden,false);
  assert.equal(signature(),before);
  D.setRM(true);click('br-more');assert.doesNotMatch(pitch(),/<animate/);
  assert.equal($('br-again').hidden,true);assert.match(pitch(),/polyline/);
  click('br-back');assert.equal(signature(),before);
  click('br-go');assert.equal(m.half,2);assert.equal(m.phase,'set');
  m.score=[19,17];m.tries=[3,3];m.stats.tk.att[0]=9;m.stats.tk.made[0]=6;
  stop('full');const final=signature();full(d);
  assert.equal(signature(),final);assert.equal(m.phase,'break');
}
{
  const s=start(),{d,a,m}=s;
  run(s,12);fly(s,a);stop();
  assert.equal(d.passMap,undefined,'an interception is not a completed pass');
  assert.equal(d.coach.pick.time,'10:00');assert(d.coach.pick.distance>0);
  assert.match($('br-analysis').innerHTML,/intercepted/);
  click('br-more');assert.match(pitch(),/interception/);assert.doesNotMatch(pitch(),/possible pass/);
  click('br-back');m.half=2;stop('full');full(d);
}
for (const mode of ['fleeting','marked','broken','changed','passed','restart','late','charging']) {
  const s=start(),{m,c,q,a,d}=s;
  if(mode==='marked') Object.assign(a,{x:q.x+1,y:q.y});
  run(s,mode==='fleeting'?9:69);
  if(mode==='changed') {T.chase.setCarrier(q);T.chase.setCarrier(c);}
  if(mode==='passed') {fly(s);T.chase.setCarrier(c);}
  if(mode==='restart') {m.phase='set';B.tick(1/60);m.phase='play';}
  if(mode==='late') { q.down=10;run(s,120); }
  if(mode==='charging') {T.sides.side(0).charging=true;run(s,8);}
  hit(s,mode==='broken'?'broken':'wrap');
  assert.equal(d.coach.miss,undefined,mode);
}
{
  const s=start(), {m,d}=s;
  stop();assert.equal($('br-more').hidden,true,'no invented move');
  m.phase='play';run(s,50);S.hints=false;stop();assert.equal($('br-more').hidden,true);
  m.score=[0,0];m.tries=[0,0];stop('full');full(d);assert.equal(d.sheet,null);
  m.stats.conv.att[0]=3;m.stats.conv.made[0]=2;stop('full');full(d);
  S.hints=true;stop('full');full(d);
  for(const mode of ['two','careerPro','kids','headless']) {
    m[mode]=true;stop('full');full(d,mode);m[mode]=false;
  }
  // and in every kind of match it was in: a Championship's, a cup's, a career's with the whole team, and a nation's and a club's in Manage, played (26 Dec 2026)
  for(const mode of ['champ','cup','career','hc']) {
    const was=m[mode];m[mode]=mode==='hc'?{ids:[],names:[]}:true;stop('full');full(d,mode);m[mode]=was;
  }
}
// The board is half time's alone, as it was: its markup, and nothing left of the Interview's
{
  const page=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8'),styles=fs.readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  const sheet=page.slice(page.indexOf('<section id="br-sheet"'),page.indexOf('</section>',page.indexOf('<section id="br-sheet"')));
  assert.match(sheet,/id="br-pitch"/);assert.match(sheet,/id="br-again"/);assert.match(sheet,/id="br-next"/);
  assert.doesNotMatch(page+styles,/br-interview|br-topics|br-q[0-2]|br-question|br-reply|Pitchside interview/);
}
D.exitMatch();
console.log('Coach’s board passed. Verified sampled paths, alternatives, reduced motion, control flow, result integrity, and no Interview at full time.');

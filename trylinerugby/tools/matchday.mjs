// The browser's local speech and audio devices are stand-ins, the match is the real engine.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
process.env.SEED = '122';
const speech = [];
let active = null, remote = false, checks = 0, frames = null;
const ok = (v, msg) => { assert.ok(v,msg); checks++; };
const eq = (v, want, msg) => { assert.deepEqual(v,want,msg); checks++; };
const complete = () => { const u = active; active = null; if (u) u.onend?.(); };
globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text=text; } };
globalThis.speechSynthesis = {
  get speaking() { return !!active; },
  getVoices() { return ['Daniel','Serena','Eddy'].map(name=>({name,lang:'en-GB',localService:!remote})); },
  speak(u) { if (active) throw Error('Voice overlap'); active = u; speech.push(u); u.onstart(); },
  cancel() { active = null; }
};
Object.defineProperty(globalThis, 'requestAnimationFrame', { configurable:true, get:()=>fn=>{frames=fn;},set(){} });
const {T, rndCalls, padStub, reseed, segOf} = await import('./harness.mjs');
const D = T.debug, S = D.settings(), B = T.matchday, $ = id=>document.getElementById(id);
const start = ({weather = 'night', ...extra} = {}) => {
  if (T.M && !T.M.demo) D.exitMatch();
  Object.assign(S,{sound:true,commentary:true,fieldCalls:true,presentation:true,cam:4,played:9,diff:1,kids:false,international:false}, extra);
  D.startMatch(0,1,false);
  B.state().weather = weather; // Pin the fixture under test, never a saved preference.
  return T.M;
};
const tick = n => { for (let i=0;i<n;i++) B.tick(1/60); };
// Old saves cannot turn off automatic gameplay, but keep the user's sound preference.
{
  const html = fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  for(const id of ['md-plan','md-adaptive','md-fieldCalls','md-presentation','md-audition','md-view2','md-open','md-pause','md-commentary','m-matchday','md-weather','md-rain','md-g-'])
    ok(!html.includes('id="'+id), id+' was retired');
  T.teams.restore({settings:{sound:true,commentary:false,fieldCalls:false,presentation:false,weather:'rain',venue:'county',adaptive:false,cpuPlan:'direct',cam:2,camPick:true}});
  eq(S.commentary,false); eq(S.fieldCalls,true); eq(S.presentation,true); eq(S.cam,3);
  eq(S.adaptive,undefined);eq(S.cpuPlan,undefined);
  eq(S.weather,'auto'); eq(S.venue,'auto');
  for (const key of ['sound','commentary']) ok(html.includes('id="pz-'+key+'"'), key+' on pause');
  D.startMatch(0,1,false); ok(B.state().intro>0); eq(active,null);
  eq(T.M.cpuPlan,'team');eq(T.M.adaptive,true);
  $('md-skip').click();eq(B.state().intro,0);
  $('pz-commentary').click();eq(S.commentary,false,'hidden pause controls cannot change settings');
  const attrs={}, saved=localStorage.setItem;
  let prefs;
  localStorage.setItem=(_key,value)=>{prefs=JSON.parse(value).settings;};
  const controls=['sound','commentary'].map(key=>$('pz-'+key));
  const originals=controls.map(ctrl=>ctrl.setAttribute);
  controls.forEach(ctrl=>{ctrl.setAttribute=(k,v)=>{if(k==='aria-pressed') attrs[ctrl.id]=v;};});
  D.pause();
  eq(attrs['pz-commentary'],'false');eq(attrs['pz-sound'],'true');
  $('pz-commentary').click();eq(S.commentary,true);eq(prefs.commentary,true);
  $('pz-sound').click();eq(S.sound,false);eq(prefs.sound,false);eq(S.commentary,true);
  eq(attrs['pz-commentary'],'true');eq(attrs['pz-sound'],'false');
  $('pz-sound').click();eq(S.sound,true);eq(prefs.sound,true);
  $('pz-commentary').click();eq(S.commentary,false);eq(prefs.commentary,false);
  eq(prefs.weather,'auto');eq(prefs.venue,'auto');eq(D.paused(),true);
  controls.forEach((ctrl,i)=>{ctrl.setAttribute=originals[i];});
  localStorage.setItem=saved;
  eq(active,null); D.resume();D.exitMatch();
}
const m = start();
eq(B.conditions(),'night'); eq(m.clock,0); eq(m.adaptive,true);
eq(active.text,'England against France.'); eq(active.voice.name,'Daniel');
const step = m.stepN, framesAt = performance.now() + 100;
for (let i=0;i<73;i++) frames(framesAt+i*1000/60);
eq(m.clock,0); eq(m.stepN,step); eq($('md-skip').hidden,false);
complete(); tick(55);
eq(active.voice.name,'Serena'); ok(active.text.includes('lights'));
$('md-skip').click(); eq(active,null); eq(B.state().intro,0); eq($('md-skip').hidden,true);
frames(framesAt+77*1000/60); ok(m.stepN>step);
D.pause(); ok(D.paused());eq(D.navLayer().id,'m-pause');
segOf('cam',1).children[2].click();
eq(B.conditions(),'night');eq(S.cam,3);eq(m.paused,true);eq($('pz-cam-back').hidden,false);
$('pz-cam-back').click();eq($('pz-cam-back').hidden,true);eq(m.paused,true);
T.onKey({code:'Escape',preventDefault(){}},true);
eq($('m-pause').hidden,true);eq(m.paused,false);eq(B.conditions(),'night');
D.exitMatch(); eq(B.state(),null); eq(active,null);
{
  start({weather:'day'}); D.pause();
  eq(active,null); eq($('md-skip').hidden,true); eq(B.state().intro,0);
  D.resume(); tick(240); eq(active,null);
  D.exitMatch();
}
const scene = (cam=4, side=1, extra={}) => {
  const m = start({cam,diff:0,presentation:false,...extra});
  m.phase='play'; m.cut=null; m.set=null;
  const mine=m.players.filter(p=>p.team===0), them=m.players.filter(p=>p.team===1);
  const c=mine[3],q=mine[4];
  for(const p of m.players) Object.assign(p,{x:p.team===0?15:88,y:40,down:0,vx:0,vy:0,bind:null});
  Object.assign(c,{x:56,y:34,vx:4,hold:0.4});Object.assign(q,{x:53,y:34+side*10,vx:4});
  Object.assign(m.ball,{x:c.x,y:c.y,state:'held',carrier:c,f:null});
  T.sides.setCtrl(0,c); return {m,c,q,a:them[0]};
};
// A learner may hear a call without commentary. At higher levels the same
// lane remains open for a normal pass and coaching, with no prompt or lock.
for(const [diff,kids,international,help] of [[0,true,false,true],[0,false,false,true],[1,false,false,false],[2,false,false,false],[2,false,true,false]]) {
  const {c,q}=scene(4,1,{diff,kids,international,commentary:false});
  eq(B.candidate(),q);tick(13);
  eq(!!B.state().cue,help);eq(!!active,help);eq(B.cue(c,q),help?'Here!':'');
  eq(T.contact.shownPass(c).to===q,true);
  if(help) {
    for(const phrase of ['I’m on!', 'I’m open!', 'Here!']) {
      complete(); tick(426); eq(B.cue(c,q),phrase);eq(active.text,phrase);
    }
  } else {
    const r=T.M.players[0];
    Object.assign(r,{x:c.x-3,y:c.y-5,vx:3,vy:0});
    eq(T.contact.shownPass(c).to===r,true,'no hidden hold on a previous receiver');
  }
  D.exitMatch();
}
for (const cam of [0,1,3,4,5]) for (const side of [-1,1]) {
  const {m,c,q,a}=scene(cam,side), n=rndCalls();
  eq(B.candidate(),q);tick(5);eq(active,null);tick(6);
  eq(B.cue(c,q),'Here!');
  eq(active.text,B.cue(c,q));eq(active.voice.name,'Eddy');
  eq(rndCalls(),n,'calls use no game randomness');
  const count=speech.length;
  Object.assign(a,{x:q.x,y:q.y+2});tick(1);
  eq(active,null);eq(B.cue(c,q),'');eq(B.candidate(),null);
  a.x=98;tick(120);eq(speech.length,count,'rapid repeats are silent');
  m.phase='break'; tick(60);eq(speech.length,count);D.exitMatch();
}
for (const [label,alter] of [
  ['carrier under pressure',({a,c})=>{a.x=c.x+2; a.y=c.y;}],
  ['closing lane',({a,c,q})=>{a.x=c.x; a.y=(c.y+q.y)/2;}],
  ['marked receiver',({a,q})=>{a.x=q.x+3;a.y=q.y;}],
  ['temporary gap',({a,q})=>{a.x=q.x+7;a.y=q.y;}],
  ['behind touchline',({q})=>q.y=70],
  ['contact',({c})=>c.bind={}],['too early',({c})=>c.hold=0.03],
  ['ahead',({q})=>q.x=57],['already passing',()=>T.sides.side(0).pass={mode:'hold',t:.2}],
  ['charging',()=>T.sides.side(0).charging=true],['two players',({m})=>m.two=true],
  ['career pro',({m})=>m.careerPro=true],['paused',({m})=>m.paused=true],
  ['hidden',()=>document.hidden=true],['calls off',()=>S.fieldCalls=false]
]) {
  const s=scene();alter(s);const n=speech.length;tick(35);
  eq(speech.length,n,label);eq(B.state().cue,null,label);
  document.hidden=false; s.m.two=false;s.m.paused=false;D.exitMatch();
}
{
  const {c,q}=scene(4,-1,{sound:false}); tick(20);
  eq(active,null);eq(B.cue(c,q),'Here!'); D.exitMatch();
  const n=speech.length;
  start({sound:false}); tick(300); B.event('try',0); tick(25); eq(speech.length,n); D.exitMatch();
}
{
  const {m}=scene(); S.fieldCalls=false;
  B.event('break');eq(active.text,'Through the gap!');
  B.event('intercept');eq(active.text,'Through the gap!');
  m.score[0]=5;m.tries[0]=1;B.event('try',0);tick(16);eq(active.text,'First try of the match!');
  complete();B.event('turnover');eq(active,null,'keep quiet after the score');
  tick(324);B.event('turnover');eq(active.text,'Possession changes hands.');
  complete();tick(355);B.event('turnover');eq(active,null,'phrase spacing');
  m.score[1]=5;m.tries[1]=1;B.event('try',1);tick(16);eq(active.text,'That try levels it!');
  complete();m.score[1]=7;B.event('convert');tick(15);eq(active.text,'Over it goes.');
  complete();B.event('penalty',1);tick(15);eq(active.text,'France put the penalty over.');
  complete();B.event('drop',0);tick(15);eq(active.text,'Drop goal for England!');
  complete();m.score[0]=10;B.event('try',0);tick(16);eq(active.text,'That puts them ahead!');
  D.pause();eq(active,null);D.resume();tick(40);eq(active,null);
  m.phase='break';B.event('half');tick(33);eq(active.text,'England lead 10 to 7 at the break.');
  complete();m.score=[12,12];B.event('full');tick(30);eq(active.text,'All square at full time.');D.exitMatch();
}
{
  remote=true;const {c,q}=scene();tick(17);eq(active,null);eq(B.cue(c,q),'Here!');
  S.fieldCalls=false;tick(130);B.event('chase');eq($('md-caption').textContent,'The chase is on!');eq($('md-caption').hidden,false);
  D.pause();eq($('md-caption').hidden,true);D.exitMatch();remote=false;
}
// Move another runner into the favoured support position just after a
// call. The target shown, a real tap and a phone press/release must agree.
for (const kind of ['tap','lift','tilt','lane','disabled','timeout','long']) {
  const {m,c,q,a}=scene(4,1,{sound:false});
  const input=T.sides.inputOf(0);
  input.jx=input.jy=0;
  tick(11);eq(B.cue(c,q),'Here!');
  const r=m.players[0];
  Object.assign(r,{x:c.x-3,y:c.y-5,vx:3,vy:0});
  eq(T.contact.pickReceiver(c,0)===r,true,'default choice has moved');
  eq(T.contact.shownPass(c).to===q,true,'caller still selected');
  if(kind==='tap' || kind==='lift') {
    input.aDown=kind==='lift';input.aPressed=true;
    T.contact.handleUser(T.STEP);tick(1);
    if(kind==='lift') {
      eq(m.ball.state,'held');eq(T.contact.shownPass(c).to===q,true);
      input.aDown=false; T.contact.handleUser(T.STEP);
    }
    eq(m.ball.state,'air');eq(m.ball.f.target===q,true,'ball goes to the highlighted caller');
  } else {
    if(kind==='tilt') input.jx=-1;
    if(kind==='lane') Object.assign(a,{x:c.x-1.5,y:c.y+4});
    if(kind==='disabled') S.fieldCalls=false;
    if(kind==='long') {
      // With the hold setting the length (PASS_LEN, 2026-12-19) a skip goes over the nearest man on its own side, and takes a longer hold
      const PL=T.contact.PASS_LEN, len=!!(PL&&PL.on);
      if(len) Object.assign(r,{y:c.y+5});
      input.aDown=true;input.aPressed=true;
      for(let i=0;i<(len?30:13);i++){T.contact.handleUser(T.STEP);tick(1);}
      const ring=T.contact.shownPass(c);
      eq(ring.gold,true);eq(ring.skip===r,true,'long pass uses the normal near man');
      input.aDown=false;
    } else {
      tick(kind==='timeout'?45:1);
      eq(T.contact.shownPass(c).to===r,true,kind+' gives control back');
      eq(B.cue(c,q),'');
    }
    input.jx=0;
  }
  D.exitMatch();
}
// A completed try must never reopen or count the result again when a film ends.
{
  const {m,c}=scene(4,1,{sound:false});
  for(let i=0;i<100;i++){m.stepN++;c.x=m.ball.x=100+i*.1;B.tick(T.STEP);}
  c.x=m.ball.x=110.02;T.arcade.scoreTry(c);
  ok(B.replayReady());ok(B.replayDuration()>1.6);
  m.phase='break';D.showBreak('half');eq($('br-replay').hidden,false);
  const shape=()=>JSON.stringify([m.phase,m.half,m.stepN,m.tries,m.score,m.clock,S.cam]);
  const before=shape();const click=id=>$(id).click();
  click('br-replay');ok(B.watching());eq($('md-replay-close').hidden,false);
  for (let j=0;j<12;j++) frames(framesAt+2000+j*1000/60);
  eq(before,shape());eq($('m-break').inert,true);
  click('md-replay-close');eq(B.watching(),false);eq($('m-break').inert,false);eq(before,shape());
  click('br-replay');T.onKey({code:'Space',preventDefault(){}},true);eq(B.watching(),false);eq(before,shape());
  click('br-replay');
  const gp={index:0,mapping:'standard',connected:true,buttons:Array.from({length:16},()=>({value:0,pressed:false})),axes:[0,0]};
  D.padConnected(gp);padStub([gp]);gp.buttons[9]={pressed:true,value:1};T.pollPads();
  eq(B.watching(),false);eq(before,shape());D.padGone(0);padStub([]);
  click('br-replay');
  for (let j=0;j<200&&B.watching();j++) B.watchFrame(.05);
  eq(B.watching(),false);eq(before,shape());eq($('m-break').hidden,false);eq($('md-replay-close').hidden,true);
  click('br-go');eq(m.half,2);eq(m.tries[0],1);
  D.exitMatch();eq(B.replayReady(),false);
}
{
  const {m}=scene();m.phase='break';D.showBreak('half');eq($('br-replay').hidden,true);B.watch();eq(B.watching(),false);
  $('br-go').click();D.exitMatch();
  D.startMatch(0,1,false,{two:true});D.pause();
  eq(T.M.two,true);eq(B.candidate(),null);
  eq($('pz-cam').hidden,true);eq(S.cam,4);eq(S.fieldCalls,true);
  D.resume();D.exitMatch();
}
// Real strike, score, camera release and restart. End the first line a
// second after it starts and leave the second one hanging into live play.
{
  const {m}=scene(4,1,{fieldCalls:false,coach:false});
  m.score=[0,5];m.wind={a:0,mph:0};reseed(122);
  D.goalKick(1,22,35,'conversion');
  const step=()=>{T.update(T.STEP);B.tick(T.STEP);};
  ok(m.goal.ok,'fixed conversion scores');
  for (let i=0;i<350&&!active;i++) step();
  eq(m.goal.judged,true);eq(m.score[1],7);eq(active.text,'Over it goes.');
  for (let i=0;i<60;i++) step();
  eq(active.voice.name,'Daniel');eq(B.state().answer,null);
  complete();
  for (let i=0;i<11;i++) step();
  eq(active,null,'a breath between the two voices');
  for (let i=0;i<4;i++) step();
  eq(active.voice.name,'Serena');eq(active.text,'A try alone won’t do now.');
  for (let i=0;i<360 && m.ball.f?.kind!=='restart';i++) step();
  eq(m.phase,'play');eq(m.ball.f?.kind,'restart');ok(active);
  for (let i=0;i<240 && m.ball.f?.kind==='restart';i++) step();
  eq(active,null,'do not speak over the return');
  D.exitMatch();
}
const verdict=(g={},id='convert')=>{
  const {m}=scene(4,1,{fieldCalls:false});
  m.phase='set';m.set={kind:'score'};m.score=[7,7];
  m.goal={kind:'conversion',team:0,ok:true,judged:true,wy:35,W:{y:0},...g};
  B.event(id,0);tick(12);
  eq(active.voice.name,'Daniel');return m;
};
for (const [event,g,line] of [
  ['convert',{wy:5},'lovely angle'],
  ['convert',{wy:35},'Every kicker'],
  ['convert',{W:{y:-4}},'crosswind'],
  ['convert',{res:'barIn'},'judgement'],
  ['penalty',{kind:'penalty',dist:40},'touch'],
  ['penalty',{kind:'penalty',dist:21},'taken the three'],
  ['miss',{ok:false,res:'post'},'hate that sound'],
  ['miss',{ok:false,res:'wideL',grade:'Wind##why the kick missed'},'still day'],
  ['drop',{kind:'drop'},'take three']
]) {
  const m=verdict(g,event);complete();tick(15);
  eq(active.voice.name,'Serena');ok(active.text.includes(line),event);
  m.phase='play';tick(1);eq(active,null);D.exitMatch();
}
for (const reason of ['error','pause','hidden','changed score','resume play','expired','sound','commentary','unjudged','cancel','full']) {
  const m=verdict({judged:reason!=='unjudged'});
  const n=speech.length;
  if(reason==='error') { const u=active;active=null;u.onerror(); }
  else if(reason==='cancel') {const stale=active.onend;D.pause();stale();D.resume();}
  else {
    if(reason==='expired') tick(200);
    complete();
    if(reason==='pause') {D.pause();D.resume();}
    if(reason==='hidden') {document.hidden=true;tick(1);document.hidden=false;}
    if(reason==='changed score') m.score[1]++;
    if(reason==='resume play') m.phase='play';
    if(reason==='sound') S.sound=false;
    if(reason==='commentary') S.commentary=false;
    if(reason==='full') {m.over=true;B.event('full');}
  }
  tick(20);eq(speech.length,n,reason);eq(B.state().answer,null,reason);D.exitMatch();
}
{
  const m=verdict();complete();tick(15);complete();
  B.event('convert');tick(12);eq(active.text,'Two more!');complete();tick(16);
  eq(active,null,'leave space after the last exchange');
  tick(1500);B.event('convert');tick(12);eq(active.text,'Converted!');complete();tick(16);
  eq(active,null,'same observation held back for longer');
  tick(1500);m.goal.wy=8;B.event('convert');tick(12);complete();tick(16);
  ok(active.text.includes('angle'));D.exitMatch();
}
{
  const {m}=scene(4,1,{fieldCalls:false});
  m.nat=[{...m.nat[0],custom:true,name:'PRIVATE'},m.nat[1]];
  B.event('penalty',0);tick(12);eq(active.text,'Penalty goes over.');complete();
  m.stats.tk.att=[6,5];m.stats.tk.made=[3,4];m.score=[3,0];m.phase='break';
  B.event('half');tick(31);eq(active.text,'Half time. 3 to nil.');complete();tick(15);
  eq(active.voice.name,'Serena');ok(active.text.includes('4 missed tackles'));
  m.half=2;m.phase='set';m.set={kind:'kickoff'};tick(1);eq(active,null);
  D.exitMatch();
}
// Exercise the real crowd graph on the existing audio stand-in without including any browser discovery code.
const audioSource=fs.readFileSync(new URL('./sound.mjs',import.meta.url),'utf8');
const fake=vm.runInNewContext(audioSource.slice(audioSource.indexOf('const bad = []'),audioSource.indexOf('const voiceNodes'))+';({makeFake,bad})');
globalThis.AudioContext=fake.makeFake().Ctx;
{
  const {m,c}=scene(4,1,{weather:'rain',fieldCalls:false});
  const A=T.sound; A.frame(); ok(A.bedOn());
  const bed=A.voices().find(v=>v.key==='bed'); ok(bed.mood); ok(bed.srcs.length>=3,'rain layer');
  const sample = () => { A.ctx().currentTime+=.2; B.tick(.2); A.frame(); return B.state().mood; };
  const start=sample();m.ball.x=108;const threat=sample();ok(threat>start);
  m.half=2; m.clock=m.halfLen-10;B.state().close=true;const late=sample();ok(late>threat);
  B.event('break');ok(sample()<late,'ducking');complete();
  m.cut={kind:'goal',g:{judged:false}};ok(sample()<start,'kick hush');
  D.pause();A.frame();ok(!A.bedOn());A.off();eq(A.live(),0);eq(fake.bad.length,0);D.exitMatch();
}
// The directional signal follows the location of the pass ring rather than
// the OS speech channel. Inspect the actual graph, scheduled time and gains.
{
  const A=T.sound,ctx=A.ctx();
  ctx.createStereoPanner=function(){return this.node('panner',{pan:{value:0}});};
  for (const cam of [0,1,3,4,5]) for(const side of [-1,1]) {
    const {c,q,a}=scene(cam,side);
    ctx.state='running';const before=rndCalls();tick(12);
    const v=B.state().hands;ok(v);eq(v.key,'support');ok(A.voices().includes(v));
    eq(v.srcs.length,3);ok(v.end-v.t<0.15);eq(rndCalls(),before);
    const stereo=v.nodes.find(n=>n.kind==='panner');
    eq(stereo.on===v.out,true);ok(v.srcs.every(n=>n.on.on.on===stereo));
    const behind=cam!==0&&cam!==5;
    eq(stereo.pan.value,behind?side*10/14:-3/12);
    eq(v.srcs[0].on.frequency.value,(behind?side:-side)>0?1450:1090);
    ok(Math.abs(v.out.gain.value-(1.06-Math.hypot(q.x-c.x,q.y-c.y)*.024))<1e-6);
    Object.assign(a,{x:q.x+2,y:q.y});tick(1);
    eq(B.state().hands,null);eq(active,null);ok(v.nodes.every(n=>n.off));D.exitMatch();
  }
  const cues=[];
  remote=true;
  // a caller is only a tap's reach away once the hold sets the length (PASS_LEN, 2026-12-19): 10m across, short of the pan's 0.9 stop, and 16m before it
  const PL=T.contact.PASS_LEN, wide=PL&&PL.on?10:16;
  for(const delta of [6,wide]) {
    const {c,q}=scene(4,-1);q.y=c.y-delta;tick(12);
    const v=B.state().hands;ok(v);eq(active,null);eq(B.cue(c,q),'Here!');
    cues.push({pan:v.nodes.find(n=>n.kind==='panner').pan.value,gain:v.out.gain.value});
    D.pause();ok(v.nodes.every(n=>n.off));eq(B.state().hands,null);D.exitMatch();
  }
  ok(cues[1].pan<cues[0].pan);eq(cues[1].pan,wide===16?-.9:-wide/14);ok(cues[1].gain<cues[0].gain);
  remote=false;
  ctx.createStereoPanner=undefined;
  scene();tick(12);const v=B.state().hands;
  ok(v.srcs.every(n=>n.on.on.on===v.out),'older browsers still get the clap');
  ok(active);S.sound=false;A.off();eq(active,null);eq(B.state().hands,null);ok(v.nodes.every(n=>n.off));D.exitMatch();
  for(const option of [{sound:false},{fieldCalls:false},{diff:1},{diff:2},{diff:2,international:true}]) {
    scene(4,1,option);ctx.state='running';tick(14);
    eq(B.state().hands,null);eq(active,null);D.exitMatch();
  }
  scene();ctx.state='suspended';const n=ctx.resumes;tick(14);
  eq(B.state().hands,null);eq(ctx.resumes,n);
  ctx.state='running';tick(38);eq(B.state().hands,null,'no late wake-up');eq(active,null,'no stale shout');
  D.exitMatch();A.off();eq(A.live(),0);eq(fake.bad.length,0);
}
console.log('Matchday: '+checks+' checks passed. Speech and Web Audio devices simulated.');

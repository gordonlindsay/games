import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
process.env.SEED='122';
globalThis.fetch=undefined;
const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const waves=JSON.parse(read('../src/booth-audio.js').match(/const BOOTH_PCM = (.+);/)[1]);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const fingerprints=new Map(Object.entries(waves).map(([key,w])=>[hash(Buffer.from(w,'base64')),key]));
function identify(buf){
  const data=buf.getChannelData(0), bytes=Buffer.alloc(data.length*2);
  for(let i=0;i<data.length;i++)bytes.writeInt16LE(data[i]*32768,2*i);
  const key=fingerprints.get(hash(bytes));assert(key,'The game emitted unknown PCM');return key;
}
const sound=read('./sound.mjs');
const fake=vm.runInNewContext(sound.slice(sound.indexOf('const bad = []'),sound.indexOf('const voiceNodes'))+';({makeFake,bad})');
const {T,reseed}=await import('./harness.mjs');
globalThis.AudioContext=fake.makeFake().Ctx;
const D=T.debug,A=T.sound,K=T.kick,S=D.settings(),B=T.matchday,dt=T.STEP;
S.sound=true;A.unlock();
const c=A.ctx();
const clips=()=>c.nodes.filter(v=>v.kind==='buffer'&&v.buffer?.sampleRate===24000);
let baseline=0;
const found=()=>clips().slice(baseline).map(n=>identify(n.buffer));
const expect=(...list)=>assert.deepEqual([...found()],list);
const active=()=>clips().filter(n=>!n.off);
function start({venue='club',weather='day',...extra}={}){
 if(T.M&&!T.M.demo) D.exitMatch();
 assert.equal(active().length,0);
 Object.assign(S,{sound:true,commentary:true,fieldCalls:false,coach:false,tut:D.TUT_IDS.slice(),hints:false,presentation:false,played:9,diff:1,kids:false,international:false,...extra});
 baseline=clips().length;D.startMatch(0,1,false);
 // Exercise every opening clip by changing only the running fixture.
 const cup=venue==='county'?'county':undefined;
 B.state().ground=B.groundFor({nations:venue==='international',cup},{id:cup,round:2});
 B.state().weather=weather;
 const m=T.M;m.phase='play';m.cut=null;m.set=null;
 Object.assign(m.ball,{carrier:m.players[2],state:'held',f:null});m.poss=m.ball.carrier.team;
 A.frame();return m;
}
function step(n=1){for(let i=0;i<n;i++){B.tick(dt);c.currentTime+=dt;assert(active().length<=1);}}
function end(){assert.equal(active().length,1);const n=active()[0];step(Math.ceil(n.buffer.duration/dt));n.onended();assert.equal(active().length,0)}
assert.equal(fingerprints.size,40);
assert(!Object.hasOwn(waves,'convert'));
assert.equal(waves['13n'],undefined);
A.SAMPLE.bufs[A.FILES.bed[0][0]]={buf:c.createBuffer(1,15*8000,8000),lead:0};
for(const [venue,weather,key] of [['club','rain','25p'],['county','night','27p'],['international','night','24p'],['club','day','26p'],['international','day','28n']]){
 start({venue,weather,presentation:true});step(31);expect(key);assert.equal(active().length,1);B.skip();step(30);expect(key);assert.equal(active().length,0);
}
let m=start();B.event('break',0);expect('07n');B.event('break',0);expect('07n');
end();step(45);m.stepN++;B.event('break',0);expect('07n','11n');const prev=active()[0];
m.tries=[1,0];m.score=[5,0];B.event('try',0);step(16);expect('07n','11n','first');assert(prev.off);assert.equal(B.state().talking,'first');
D.pause();assert.equal(active().length,0);D.resume();step(150);expect('07n','11n','first');
for(const [ev,key]of [['turnover','09n'],['intercept','03n']]){
 start(); B.event(ev,1);expect(key);end();step(320);B.event(ev,0);expect(key);step(1250);B.event(ev,0);expect(key,key);end();
}
for(const off of [{sound:false},{commentary:false}]){
 m=start(off); B.event('break'); B.event('intercept');m.score=[5,0];m.tries=[1,0];B.event('try',0);step(90);expect();
}
m=start();m.half=2;m.score=[9,10];m.clock=m.halfLen-20;step(2);expect('33n');end();step(360);expect('33n');
m=start();m.half=3;m.golden=true;m.score=[12,7];m.tries=[2,1];B.event('try',0);step(16);expect('32n');end();
m=start();m.phase='break';m.half=1;B.event('half');step(33);expect('31n');end();m.phase='play';step(20);expect('31n');
m=start();m.phase='break';m.half=1;B.event('half');step(33);end();step(20);expect('31n','31p');m.phase='play';step(1);assert.equal(active().length,0);
D.exitMatch();assert.equal(fake.bad.length,0);console.log('Verified exact recordings, all five openings, skip, mute, two breaks, first try, turnovers, interceptions, late gap, a golden try and both half-time cutoffs.');

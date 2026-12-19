// Real game, virtual speaker clock. Drive actual goal-kick verdicts including
// CPU skip, not artificial day event claims about a kick.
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
const run=(code,skip='normal',testPace=null)=>{
 if(T.M&&!T.M.demo)D.exitMatch();
 reseed(122);
 Object.assign(S,{tut:D.TUT_IDS.slice(),hints:false,sound:true,commentary:true,fieldCalls:false,coach:false,presentation:false,cam:4,played:9,diff:1,kids:false,international:false});
 const n=clips().length;
 D.startMatch(0,1,false);B.state().weather='day';
 const m=T.M, pace=testPace??T.clarity.matchPace();let acc=0;
 m.phase='play';m.cut=null;m.set=null;m.wind={mph:0,a:0};A.frame();
 let g=null,verdict=null,launch=null,catchAt=null,skipped=false;
 const half=+code>=29;
 const stamp=()=>+c.currentTime.toFixed(4);
 if(half){
   m.phase='break';m.half=1;m.hooter=true;
   if(code==='30'){m.tries=[1,1];m.score=[5,7];m.stats.conv={att:[1,1],made:[0,1]};}
   if(code==='29'){m.tries=[1,1];m.score=[7,7];m.stats.conv={att:[1,1],made:[1,1]};}
   D.showBreak('half');verdict=stamp();
 }else{
   if(code==='22'){
     m.score=[0,3];B.event('penalty',1);
     m.score=[13,3];B.event('penalty',0);
     m.tries=[2,2];m.score=[13,13];B.event('try',1);
   }else{
     m.tries=[0,1];m.score=[0,5];
   }
   const pen=code==='21'||code==='23';
   const y=code==='02'?10:code==='19'?4:35;
   const x=pen?50:21+Math.abs(y-35)*.2;
   const wind=code==='02'?6:0;
   const goal=K.goalOf(1,x,70-y,pen?'penalty':'conversion',null,{x:0,y:wind,mph:wind/.44704});
   let chosen;
   for(let i=110;i<=1000;i++){
     const z=K.strikeGoal(goal,i/1000,0);
     if(code==='01'?z.res==='barIn':code==='02'?(z.grade==='Wind##why the kick missed' && z.res==='wideR'&&z.X.h>3&&z.X.y<39.2):
          code==='21'?z.res==='short':z.res==='goal'&&z.X.h>4){ chosen=i/1000; break; }
   }
   assert.ok(chosen,'no real strike for '+code);
   goal.cpu={m:chosen,aim:0};
   D.goalKick(1,x,70-y,goal.kind,goal);g=m.goal;
 }
 const active=new Map(), calls=[];
 for(let i=0;i<15/dt;i++){
   c.currentTime+=dt;
   for(const [node,call]of active)if(!node.off&&stamp()>=call.start+call.duration-0.00005){
     node.onended();call.end=stamp();active.delete(node);
   }
   A.frame();
   if(!half){
     if(m.cut&&((skip==='early'&&!g.judged&&m.cut.t>=.31)||(skip==='late'&&g.judged&&m.cut.t>=m.cut.skipAt&&!skipped))){
       T.inputs[0].aPressed=true; skipped=true;
     }
     acc+=dt*pace;while(acc>=dt){T.update(dt);acc-=dt;}
     if(g.judged&&verdict==null)verdict=stamp();
     if(m.phase==='play'&&m.ball.f?.kind==='restart')launch??=stamp();
     if(launch&&!m.ball.f)catchAt??=stamp();
   }
   B.tick(dt);
   const incoming=clips().slice(n+calls.length);
   for(const node of incoming){
     assert.ok(node.started);
     const call={key:identify(node.buffer),start:stamp(),duration:node.buffer.duration};
     active.set(node,call);calls.push(call);
   }
   for(const [node,call]of active)if(node.off){
     call.cut=stamp();active.delete(node);
   }
   if(catchAt || (half&&stamp()-verdict>6)) break;
 }
 const rel=where=>where==null?'-':(where-verdict).toFixed(3);
 console.log(code,skip,pace,'boot',rel(launch),'live',rel(catchAt),calls.map(k=>k.key+' '+rel(k.start)+'..'+rel(k.start+k.duration)+(k.cut?' CUT '+rel(k.cut):k.end?' finished':' still playing')).join(' / '));
 D.exitMatch();
 return {calls,code,skip,launch,catchAt};
};
let failures=0, passes=0;
for(const pace of [null,1])for(const code of ['02','01','19','22','23','21','31','30','29']){
 for(const mode of +code>=29?['normal']:['normal','early','late']){
  const r=run(code,mode,pace);
  const expected=[code+'n'];
  if(!['21','29'].includes(code)&&!(pace===1&&mode==='late'&&code==='01')) expected.push(code+'p');
  const interrupted=r.calls.some(line=>!line.end||line.cut||(r.catchAt && line.end>r.catchAt));
  const wrongKeys=r.calls.map(line=>line.key).join(',')!==expected.join(',');
  if(interrupted||wrongKeys)failures++;else passes++;
 }
}
assert.equal(fake.bad.length,0);
if(failures)throw Error(failures+' audio scenarios need review');
console.log(passes,'scoring and half-time exchanges verified against the PCM assets');

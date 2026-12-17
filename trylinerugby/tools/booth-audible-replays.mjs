// node tools/booth-audible-replays.mjs, or set GAME to the self-contained HTML.
// Exercise WebAudio scheduling and exact speaker PCM separately from the
// event and physics checks in booth-replays.mjs. No browser voices or network.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
process.env.SEED = '122';
globalThis.fetch = undefined;
const read = p=>fs.readFileSync(new URL(p, import.meta.url),'utf8');
const snd = read('./sound.mjs');
const fake=vm.runInNewContext(snd.slice(snd.indexOf('const bad = []'), snd.indexOf('const voiceNodes'))+';({makeFake,bad})');
const source=read('../src/booth-audio.js');
const expected=JSON.parse(source.match(/^const BOOTH_PCM = (.*);/m)[1]);
const digest=data=>createHash('sha256').update(data).digest('hex');
const clips=new Map();
for (const id of ['34','35','36']) for (const suffix of ['n','p']) {
  const key=id+suffix, data=Buffer.from(expected[key],'base64');
  assert(data.length>24000 && data.length<24000*9);
  const rms=Math.sqrt(new Int16Array(data.buffer,data.byteOffset,data.byteLength/2).reduce((s,n)=>s+n*n,0)/(data.length/2));
  assert(rms>150,key+' is silent');
  clips.set(digest(data),key);
}
assert.equal(clips.size,6);
function identify(node) {
  const samples=node.buffer.getChannelData(0), pcm=Buffer.alloc(samples.length*2);
  for(let i=0;i<samples.length;i++) pcm.writeInt16LE(Math.round(samples[i]*32768),2*i);
  const name=clips.get(digest(pcm));
  assert(name,'Unexpected recording');
  assert.equal(node.buffer.duration,pcm.length/48000);
  return name;
}
globalThis.AudioContext=fake.makeFake().Ctx;
const {T, fireDoc}=await import('./harness.mjs');
const A=T.sound, D=T.debug, S=D.settings(), B=T.matchday, $=s=>document.getElementById(s);
Object.assign(S,{sound:true,commentary:true,fieldCalls:false,presentation:false,cam:0,diff:1,coach:false});
B.close();D.view(844,390);A.unlock();
const ctx=A.ctx(), voices=()=>ctx.nodes.filter(n=>n.kind==='buffer'&&n.buffer?.sampleRate===24000);
const live=()=>voices().filter(n=>!n.off);
const current=()=>{assert.equal(live().length,1);return live()[0]};
function setup(full){
  S.sound=S.commentary=true;
  T.newMatch(0,1,{halfLen:240,diff:1,duels:'live',headless:false});
  D.setMode('match');D.setTwo(false);B.begin();
  const m=T.M,c=m.players[3];
  Object.assign(m,{phase:'play',set:null,cut:null});
  Object.assign(c,{x:97.5,y:44,vx:8,vy:0,fx:1,fy:0});
  Object.assign(m.ball,{state:'held',carrier:c,x:c.x,y:c.y,f:null});
  for(let i=0;i<96;i++){m.stepN++; c.x+=8*T.STEP; B.record(T.STEP)}
  T.arcade.scoreTry(c);
  const d=B.state();assert(d.lastTry);
  // A short real replay forces the extension for the measured pair duration.
  // Synthetic cue assignment only. The separate fixture test verifies spotting.
  d.reel=['34','35','36'].map(booth=>({...d.lastTry,booth}));
  Object.assign(m,{phase:'break',over:full});
  D.showBreak(full?'full':'half');
  return d;
}
function advance(dt){
  B.watchFrame(dt); ctx.currentTime+=dt;
  assert(live().length<=1,'two voices overlapping');
}
function complete(node){
  assert.equal(node,current());assert.equal(typeof node.onended,'function');
  node.onended();assert(node.off);assert(!node.stops.length);assert.equal(node.onended,null);
}
function fullRun(full,dt,cat){
  const d=setup(full), record=[];let last=voices().length,start=0,end=0,node;
  if(cat) T.M.nat=T.M.nat.map(t=>({...t,cat}));
  $('br-reel-all').click();assert(B.watching());
  for(let step=0;step<2500 && B.watching();step++){
    const t=ctx.currentTime;
    if(node&&t>=start+node.buffer.duration-1e-7){
      complete(node);end=t;node=null;
    }
    advance(dt);
    if(node) assert(!node.off,'Cut short '+identify(node)+' '+(t-start).toFixed(3)+' of '+node.buffer.duration+'s');
    if(voices().length!==last){
      assert.equal(voices().length,++last);assert(!node);
      node=current();assert(node.started&&node.on);start=t;
      const key=identify(node);
      assert.equal(key.slice(0,2),d.watch.voice);
      if(key.endsWith('p'))assert(start-end>=.23-dt-1e-5 && start-end<=.23+dt+1e-5,'Wrong handover '+(start-end));
      record.push(key);
    }
  }
  assert(!B.watching()&&!node&&!live().length&&!d.talking);
  assert.deepEqual(record,cat ? ['34n','34p'] : ['34n','34p','35n','35p','36n','36p']);B.end();
  console.log(full?'full':'half', Math.round(1/dt)+' fps',record.join(' '),'complete, no overlap');
}
fullRun(true,1/20,'women');fullRun(true,1/20,'minis');
fullRun(true,1/20);fullRun(false,1/60);
for(const scenario of ['skip-lead','skip-gap','skip-reply','cancel-match','hide-lead','hide-gap','mute','no-commentary','no-sound','menu-change','late-ended']){
  const d=setup(true);
  if(scenario==='no-commentary')S.commentary=false;
  if(scenario==='no-sound')S.sound=false;
  const count=voices().length;
  $('br-replay').click();advance(.05);assert(d.watch);
  if(scenario.startsWith('no-')){
    for(let i=0;i<70&&d.watch;i++)advance(.05);
    assert.equal(voices().length,count);B.end();continue;
  }
  const lead=current(), oldEnd=lead.onended;
  assert.equal(identify(lead),'36n');
  if(['skip-gap','skip-reply','hide-gap'].includes(scenario)){
    complete(lead);assert(d.watch.answerAt>0);
  }
  if(scenario==='skip-reply'){
    for(let i=0;i<6;i++)advance(.05);
    assert.equal(identify(current()),'36p');
  }
  const old=d.watch, oldReply=old.playReply, active=live()[0], before=voices().length;
  if(scenario==='cancel-match')B.end();
  else if(scenario.startsWith('hide-')){
    document.hidden=true;fireDoc('visibilitychange');advance(.05);
    document.hidden=false;fireDoc('visibilitychange');
  }else if(scenario==='mute'){S.sound=false;A.off();S.sound=true;A.shown()}
  else if(scenario==='menu-change'){$('m-break').hidden=true;advance(.05)}
  else $('md-replay-close').click();
  if(active) assert(active.stops.length && active.off && !active.onended,scenario+' did not stop');
  assert(!d.talking);
  if(scenario==='late-ended'){
    $('br-replay').click();advance(.05);
    const next=current();assert.notEqual(next,lead);
    oldEnd();oldReply?.();
    assert.equal(current(),next); assert.equal(d.watch.answerAt??0,0);B.stop();
  } else {
    oldEnd();oldReply?.();
    for(let i=0;i<12&&d.watch;i++)advance(.05);
    assert.equal(voices().length,before,scenario+' leaked audio');
  }
  assert.equal(live().length,0);
  B.end();
}
assert.equal(fake.bad.length,0);
console.log('6/6 PCM hashes matched. 11 skip, stale callback, background, menu, mute and cancellation checks passed.');

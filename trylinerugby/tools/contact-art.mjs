// Render the actual contact scenes against the shipping atlas manifest, using
// blank pages in Node. The offline WebKit preview exercises the actual pixels.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
process.env.SEED ??= '421';
const { T, reseed, rndCalls } = await import('./harness.mjs');
const D=T.debug, B=T.behind, S=D.settings();
const manifest = JSON.parse(readFileSync(new URL('../assets/players/players.json',import.meta.url)));
const page = { w:256,h:256,data:new Uint8ClampedArray(256*256*4) };
function loadArt() {
  B.artInstall(manifest,manifest.pages.map(()=>page));
  Object.assign(B.ART,{img:{data:new Uint8ClampedArray(256*256*4)},scratch:{width:256,height:256},sg:{putImageData(){}}});
}
let samples=0;
function paint(m, draw, mode) {
  const clips=[];
  globalThis.__ctxSpy = (method, args) => {
    for(const n of args) if(typeof n==='number')assert.ok(Number.isFinite(n),mode+' '+method);
    if(method!=='drawImage'||args.length!==9)return;
    const hit=[...B.ART.map.values()].find(s=>s.cv===args[0]&&s.x===args[1]&&s.y===args[2]);
    if(hit) clips.push(Object.keys(B.ART.ids).find(k=>B.ART.ids[k]===Math.floor((hit.key%16384)/256)));
  };
  const state=()=>JSON.stringify([m.phase,m.clock,m.score,m.stepN,m.players.map(p=>[p.x,p.y,p.vx,p.vy,p.down]),m.ball.x,m.ball.y,m.ball.state,m.cut?.t,m.cut?.pos,m.cut?.ang]);
  const sim=state(), n=rndCalls(), budget=B.BV.bakes;
  try{ draw(); }finally{ globalThis.__ctxSpy=null; }
  assert.equal(rndCalls(),n,mode+' random draws');
  assert.equal(state(),sim,mode+' simulation state');
  if(mode!=='ruck')assert.equal(B.BV.bakes,budget,mode+' open-play tint budget');
  samples++;return clips;
}
Object.assign(S,{presentation:false,commentary:false,sound:false,fieldCalls:false,hints:false,coach:false,diff:1,played:11,tut:D.TUT_IDS.slice()});
for(const [w,h,cam,weather,two] of [[568,320,1,'night',false],[844,390,5,'rain',false],[1024,768,0,'day',false],[844,390,0,'night',true]]) {
  for(const [kind,bodies,times] of [
    ['scrum',6,[.52,1.18,1.56,2.3]],['maul',8,[.55,1.3,1.9,2.4]],['lineout',7,[.7,1.6,2,2.35]],
    ['tackle',2,[.5,.91,1.1]],['pass',3,[.5,.77]],['past',2,[.5,.84]],['block',3,[.5,.68]],['ruck',0,[.4]]
  ]) {
    if(two&&['ruck','block','past','pass','tackle'].includes(kind))continue;
    Object.assign(S,{cam,weather});D.releaseAll();reseed(421);D.view(w,h);
    assert.ok(D.startMatch(0,1,false,{two,levels:[1,1]}));loadArt();
    const m=T.M,[c,hp]=m.players.filter(p=>!p.team),[q,guard]=m.players.filter(p=>p.team);
    Object.assign(m,{phase:'play',cut:null,set:null});
    for(const [p,x,y] of [[c,60.4,35],[hp,58.4,35],[q,61,35.9],[guard,61.4,34.3]])
      Object.assign(p,{x,y,vx:0,vy:0,fx:p.team?-1:1,fy:0,down:0,bind:null});
    if(kind==='scrum')T.stamina.startScrum({team:0,x:60,y:35});
    else if(kind==='maul')T.maul.form({c,mate:hp,q,maul:{cut:true}});
    else if(kind==='lineout'){
      T.lineout(0,60,5);m.set.then(m.set);
      Object.assign(m.cut,{throwT:1,flight:1.1,arrive:2.1,catchH:3.57,jump:[1.56,1.71]});
    } else if(kind==='ruck'){
      T.contact.tackle(c,q,{tier:'wrap'});
      for(let i=0;i<27;i++)D.render(T.STEP);
      assert.equal(m.set.kind,'ruck');
      const clips=paint(m,()=>D.render(T.STEP),kind);
      if(cam!==0) {
        assert.ok(clips.includes('place')||clips.includes('land'),JSON.stringify(clips));
        for(const reduced of [false,true]) {
          D.setRM(reduced);paint(m,()=>D.render(T.STEP),kind);
          const r=B.BV.ruck,at=D.pr(B.BV.cam,m.set.x,m.set.y,0);
          assert.equal(r.carrier,c);assert.equal(r.tackler,q);
          assert.ok(r.half&&r.half.team===c.team);
          assert.ok(Math.hypot(r.ball.base.sx-at.sx,r.ball.base.sy-at.sy)<0.01);
          assert.ok(B.BV.bakes<=7);
        }
        D.setRM(false);
      }
      D.exitMatch(); continue;
    } else T.forceDuel(kind);
    assert.equal(m.cut.kind,kind);
    for(const t of times) {
      m.cut.t=t;
      if(kind==='maul')Object.assign(m.cut,{ang:t>1?.21:0,engaged:t>=1,fwd:t>1?.44:0});
      if(kind==='lineout'&&t>2.1)Object.assign(m.cut,{winner:0,outcome:'caught',decidedAt:2.1});
      const clips=paint(m,D.drawCut,kind);
      assert.equal(clips.length,bodies,kind+' '+t+' '+JSON.stringify(clips));
      D.setRM(true);
      const still=paint(m,D.drawCut,kind);
      assert.equal(still.length,bodies,kind+' reduced motion');
      D.setRM(false);
    }
    B.artOff();assert.equal(paint(m,D.drawCut,kind).length,0,kind+' vector fallback');
    D.exitMatch();
  }
}
console.log('Contact art passed in '+samples+' samples, including reduced motion, no art and shared screens.');

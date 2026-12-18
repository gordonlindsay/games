// node tools/booth-replays.mjs after building, or GAME=... for a portable game.
// These tests use the real replay recorder, score, tackle, highlight and rendering code.
import assert from 'node:assert/strict';
process.env.SEED ??= '477';
const { T, rndCalls, reseed } = await import('./harness.mjs');
const D = T.debug, A = T.matchday, S = D.settings();
Object.assign(S,{sound:false, commentary:false, presentation:false, fieldCalls:false});
D.view(844,390);
const $ = id => document.getElementById(id);
function setup(team,wing = false){
  T.newMatch(0,1,{halfLen:240, diff:1, duels:'live', headless:false});
  D.setMode('match'); D.setTwo(false); A.begin();
  const m = T.M, allies = m.players.filter(p=>p.team===team), opponents = m.players.filter(p=>p.team!==team);
  const c = allies[wing ? 6 : 3], r = allies[2], q = opponents[4], dir = team ? -1:1, line=team?10:110;
  Object.assign(m,{phase:'play',set:null,cut:null});
  for(const p of m.players) Object.assign(p,{x:60,y:34,vx:0,vy:0,down:0,bind:null,bite:0,biteTo:null});
  Object.assign(m.ball,{state:'held',carrier:c,x:c.x,y:c.y,f:null});
  return {m,c,r,q,allies,opponents,dir,line};
}

function finish(team,id,issue=''){
  const {m,c,r,q,opponents,dir,line}=setup(team);
  const side = team?-1:1, towards = id==='34'?-side:side;
  for(let k=0;k<=150;k++) {
    const t = k/60, feint = t-1.5;
    m.stepN++; m.dclock=t;
    if(k===90&&issue!=='stale')c.dumAt=t;
    c.y=35+side*11; c.x=line-dir*(2.5-t)*7;
    r.x=issue==='standing'?line-dir*8:c.x-dir*3; r.y=c.y+towards*5.5;
    q.x=line-dir*3; q.y=c.y+(issue==='straight'?0:1)*towards*Math.min(3,Math.max(0,feint*5));
    q.bite=feint>=0&&feint<0.6&&issue!=='no dummy'?0.6-feint:0; q.biteTo=r;
    if (issue==='cover') opponents[0].x=line;
    m.ball.carrier=issue==='touch'&&k<28?r:c;
    if(issue==='touch' && k>=28 && k<48) {
      const u=(k-28)/20;
      Object.assign(m.ball,{state:'air',f:{kind:'pass'},carrier:null,x:r.x+u*(c.x-r.x),y:r.y+u*(c.y-r.y),z:1});
    } else Object.assign(m.ball,{state:'held',f:null});
    A.record(T.STEP);
  }
  T.arcade.scoreTry(c);
  const shot=A.state().lastTry;
  assert(shot?.frames.length>25);
  assert.equal(shot.booth,issue?undefined:id,team+'/'+id+'/'+issue);
  assert(A.drawReplay(0.2));
  return {m,shot};
}

function stop(team,issue=''){
  const {m,c,q,dir,line}=setup(team,issue!=='centre');
  const edge=team?0:70, inward=team?1:-1, start=line-dir*(issue==='midfield'?40:16);
  for(let k=0;k<=150;k++) {
    const t=k/60, turn=Math.min(1,Math.max(0,t-1));
    m.stepN++;
    c.x=start+dir*(issue==='early'?Math.min(t*5.3,12):Math.min(12,Math.max(0,t-.55)*7));
    c.y=edge+inward*(issue==='straight'?4:10-6*turn);
    q.x=start+dir*(2+Math.min(10,t*4.6)); q.y=edge+inward*(issue==='near'?4:16-Math.min(12,t*5.5));
    if(t>2.25&&issue!=='no bind'){
      q.bind={c,q,t:t-2.25,T:.25}; q.bindOff={x:.45*dir,y:.2*inward};
    }
    A.record(T.STEP);
  }
  q.bind=null;
  T.contact.tackle(c,q,{tier:'wrap'});
  assert.equal(m.set.kind,'ruck');
  if(issue==='different tackler')m.set.tackler=m.players.find(p=>p.team!==team&&p!==q);
  const before=rndCalls();A.record(T.STEP);
  assert.equal(before,rndCalls());
  const d=A.state();
  assert(!d.lastTry && !d.rolling && !A.replayReady());
  assert.equal(d.reel?.[0].booth,issue?undefined:'36',team+'/'+issue);
  if(issue)return;
  const shot=d.reel[0];
  assert.equal(shot.credit,1-team);assert.equal(shot.team,team);
  assert(shot.frames.length>30 && shot.frames.length<=60);assert(shot.tackle);
  A.record(T.STEP);assert.equal(d.reel.length,1);
  return {m,shot};
}

for (const t of [0,1]) {
  for (const issue of ['','straight','standing','no dummy','stale','touch']) finish(t,'34',issue);
  for (const issue of ['','straight','standing','no dummy','stale','cover']) finish(t,'35',issue);
  for (const issue of ['','centre','straight','midfield','near','different tackler','no bind','early']) stop(t,issue);
}

// Drive actual sticks through the gesture, AI, contact and scoring logic.
// No adjustments to positions, decisions or results after each kick-off.
function scripted(team,id){
  reseed(5);
  S.cam=0;
  const cover=id==='36', inside=id==='34';
  T.newMatch(0,1,{halfLen:240,diff:0,duels:'off',humans:cover?[true,true]:[team===0,team===1]});
  D.setMode('match');D.setTwo(cover);A.begin();
  const m=T.M, allies=m.players.filter(p=>p.team===team), opponents=m.players.filter(p=>p.team!==team);
  const c=allies[cover?6:3], q=opponents[4], r=allies[4], dir=team?-1:1, line=team?10:110;
  Object.assign(m,{phase:'play',set:null,cut:null,dclock:10,clock:10,poss:team});
  for(const p of m.players) Object.assign(p,{x:50,y:5+p.n*8,vx:0,vy:0,down:0,side:-1});
  Object.assign(c,{x:line-dir*(cover?14:16),y:cover?12:48,vx:cover?0:8*dir,hold:2});
  Object.assign(m.ball,{state:'held',carrier:c,x:c.x,y:c.y,f:null,last:team});
  T.sides.setCtrl(team,c);
  const inp=T.sides.inputOf(team);
  if (cover) {
    Object.assign(q,{x:c.x,y:22,vx:4*dir,vy:-6});
    T.sides.setCtrl(1-team,q);
  } else {
    Object.assign(q,{x:c.x+(inside?10:14)*dir,y:inside?47:49});
    Object.assign(r,{x:c.x-3*dir,y:inside?42:54,vx:8*dir});
  }
  const pull=[.6,.2,.1,.1,.5,.9];
  for(let k=0;k<240&&m.phase==='play';k++){
    if(cover) {
      const def=T.sides.inputOf(1-team), dx=line-3*dir-q.x,dy=6-q.y, norm=Math.hypot(dx,dy)||1;
      inp.jx=k<30?0:dir*.9; inp.jy=k<30?0:-.43;
      def.jx=dx/norm; def.jy=dy/norm;
    } else {inp.jx=dir*(pull[k-27]??1);inp.jy=0;}
    T.update(T.STEP); A.record(T.STEP);
  }
  assert.equal(A.state().reel?.[0]?.booth,id,'stick inputs '+team+'/'+id);
  A.end();
}
for(const t of [0,1]) for(const code of ['34','35','36']) scripted(t,code);

const a=finish(0,'34').shot, b=finish(1,'35').shot, {m,shot:c}=stop(1);
const d=A.state(); d.reel=[a,b,c];m.phase='break';m.over=true;D.showBreak('full');
assert.equal($('br-film-count').textContent,'Cover tackle · H1');
assert.equal($('br-film-name').textContent.split(' ')[0],m.nat[0].id);
const snapshot=()=>JSON.stringify([m,m.stats,rndCalls()]);
const before=snapshot();
for(const u of [0,.35,.7,.94,1])assert(A.drawReplay(u));
A.watch(true);
const seen=new Set();
for(let k=0;k<450&&A.watching();k++){
  const w=d.watch; seen.add(w.at);
  assert(!w.voice);
  A.watchFrame(.05);
}
assert(!A.watching());assert.deepEqual([...seen],[0,1,2]);assert.equal(snapshot(),before);
S.sound=S.commentary=true;
A.watch(true);
const heard=new Set();
for(let k=0;k<565&&A.watching();k++){
  const w=d.watch;
  A.watchFrame(.05);
  if (w.voice) heard.add(w.voice);
}
assert.deepEqual([...heard],['34','35','36']);
assert(!A.watching()); assert.equal(snapshot(),before);
A.watch();A.watchFrame(.03);const now=d.watch;assert.equal(now.voice,'36');
A.stop();assert(!now.voice&&!A.watching());A.end();
console.log('40 classification cases, six real stick runs, labels, sequential playback, skip and no simulation changes passed');

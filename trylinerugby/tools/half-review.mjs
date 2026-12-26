// Real possession and break handlers with the local page harness.
import assert from 'node:assert/strict';
process.env.SEED ??= '441';
const { T, rndCalls } = await import('./harness.mjs');
const D = T.debug, B = T.matchday, S = D.settings();
const $ = id=>document.getElementById(id), el = $('br-analysis');
const text = ()=>el.innerHTML;
function start(opts={}) {
  Object.assign(S,{sound:false,presentation:false,cam:4,adaptive:false,hints:true});
  D.startMatch(0,1,false,opts);
  return T.M;
}
function ball(x,y,team=0,recipient=0,kind='pass') {
  const m=T.M, p=m.players[recipient*7+1];
  Object.assign(p,{x,y});
  Object.assign(m.ball,{state:'air',f:{kind,team,x0:x+1,y0:y+2}});
  T.chase.setCarrier(p);
}
let m=start();
ball(51,10,1,1);ball(52,12,0,1);ball(53,12,0,0,'kick');
assert.equal(B.state().passMap,undefined);
for(let i=0;i<16;i++)ball(55+i,8+i%5);
const points = B.state().passMap;
assert.equal(points.length,12);
assert.equal(points[0][2],59);
assert.equal(points[11][2],70);
m.players[1].x=14;
assert.equal(points[11][2],70);
const seed = rndCalls();
m.phase='break';D.showBreak('half');
assert.equal(el.hidden,false);
assert.match(text(),/12 of 12 catches were in the left third/);
assert.match(text(),/right wing/);
assert.equal(text().match(/<circle /g).length,12);
assert.doesNotMatch(text(),/NaN|undefined/);
const repeat=text();
D.showBreak('half');
assert.equal(repeat,text());
assert.equal(rndCalls(),seed);
assert.deepEqual(m.score,[0,0]);
S.cam=0;D.showBreak('half');
assert.match(text(),/bottom wing/);
Object.assign(m.stats.tk,{made:[2,0],att:[6,0]});D.showBreak('half');
assert.match(text(),/missed 4 of 6 tackles/);
S.hints=false;D.showBreak('half');
assert.equal(el.hidden,true);assert.equal(text(),'');S.hints=true;
D.showBreak('half');$('br-go').click();
assert.equal(m.half,2);
ball(33,6);assert.equal(points[11][2],70);
D.showBreak('full');
assert.equal(el.hidden,true);assert.equal(text(),'');
assert.equal($('m-break').classList.contains('has-analysis'),false);
D.exitMatch();
m=start();D.showBreak('half');
assert.match(text(),/No completed passes/);
for(let i=0;i<5;i++)ball(62+i,32);
D.showBreak('half');assert.match(text(),/Stretch the line/);
for(const flag of ['kids','careerPro','two']){
  m[flag]=true;D.showBreak('half');assert.equal(el.hidden,true);m[flag]=false;
}
D.exitMatch();
m=start();Object.assign(m.stats.conv,{att:[2,0],made:[1,0]});
D.showBreak('half');assert.match(text(),/1 of 2 conversions/);
D.exitMatch();
// the metres it speaks of are the ones the full-time card shows: never the look ahead's too (the review of 26 Dec 2026: "You gained 1154 m", really 251)
m=start();for(let i=0;i<4;i++)ball(40+i*4,12+i*16);m.stats.gain=[500,0];m.ahead=[454,0];
D.showBreak('half');assert.match(text(),/You gained 46 m carrying the ball/);
D.exitMatch();
console.log('Half-time analysis passed. Verified pass map, exclusions, coaching choices and restart.');

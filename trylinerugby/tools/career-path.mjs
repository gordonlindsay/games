import assert from 'node:assert/strict';
import {T} from './harness.mjs';
const C=T.career,X=T.teams,L=T.careerLife,S=T.seven;
const roundtrip=cr=>assert.deepEqual(C.clean(JSON.parse(JSON.stringify(cr))).path,cr.path);
const start=n=>C.start({name:'Sam',club:X.CLUBS[0],num:n,pos:n<4?'F':'B',proMode:true});
function play(cr,hit=true){
  assert(C.play());const m=T.M;
  assert.equal(m.careerP.n,cr.num);assert(m.careerPro);
  m.half=2;m.score=[14,7];m.tries=[2,1];
  if(hit)Object.assign(m.careerLifeStats,{complete:3,metres:16});
  m.careerDeeds={tries:0,tackles:hit?2:0,goals:0};
  const before=cr.totals.matches;
  T.arcade.endHalf();T.debug.exitMatch();
  assert.equal(cr.totals.matches,before+1);roundtrip(cr);
}
for(let n=1;n<=7;n++){
  const cr=start(n);assert.equal(C.overall(cr.skills),61);
  assert.equal(cr.num,n);C.open();assert(L.choose(0));assert(!L.choose(1));play(cr);
  assert.deepEqual(cr.path.form,[1]);assert.equal(cr.path.games[n-1],1);
  const other=n<4?7:1,skills={...cr.skills};
  assert(S.change(cr,other,true));assert(!S.change(cr,3,true));roundtrip(cr);
  play(cr,false);skills.handling++;assert(cr.path.log.some(v=>v.includes("teammate you helped")));assert.equal(cr.path.review,true);assert(S.story(cr).story);
  assert(L.choose(1));assert.equal(cr.num,n);assert.equal(cr.path.second,other);assert.deepEqual(cr.skills,skills);
  assert(S.change(cr,other));assert.equal(cr.num,other);assert.equal(cr.path.second,n);
  S.open();S.open(true);roundtrip(cr);
}
const cr=start(4);
for(let i=0;i<45&&!cr.path.caps;i++){
  if(cr.phase==='transfer'){C.sign('');continue}
  if(!C.ahead(cr)){C.advance('ENG');continue}
  C.open();let d=L.dilemma(cr);
  if(d){let j=d.opts.findIndex(o=>['mate','help','camp','stay','lead'].includes(o.code));assert(L.choose(j<0?0:j));}
  C.trainDone({id:['pass','cones','kick'][i%3],stars:2});play(cr);
}
assert.equal(cr.path.caps,1);assert(cr.path.captain);
console.log(cr.totals,cr.path.log.slice(-4));
const legacy=C.create({club:X.CLUBS[0],pos:'F',num:2});legacy.totals.matches=9;C.set(C.clean(legacy));S.migrate(C.get());C.open();assert.equal(C.get().num,2);assert.equal(C.get().totals.matches,9);assert(C.get().path);
console.log('All seven positions, trials, career saves, armband and international cap passed.');
// Exercise the actual pass flight and catch hooks, including a turnover.
{
  const r=start(4);C.play();
  const me=T.M.careerP,friend=T.M.players.find(p=>p.team===0&&p!==me),enemy=T.M.players.find(p=>p.team===1);
  for(const receiver of [friend,enemy]){
    T.M.phase='play';T.chase.setCarrier(me);T.contact.doPass(me,friend,{});
    T.chase.setCarrier(receiver);
    assert.equal(T.M.careerLifeStats.complete,1);
  }
  T.debug.exitMatch();
}
for(const [camp,hits,hit,expected] of [[true,2,true,true],[false,2,true,false],[false,3,true,true],[true,4,false,false]]){
  const r=start(4);r.totals.matches=9;r.season.round=4;
  for(const k in r.skills)r.skills[k]=50;
  r.path.route=camp?'camp':'club';r.path.form=Array.from({length:4},(_,i)=>Number(i<hits));
  assert(S.assessment(r));play(r,hit);assert.equal(S.ready(r),expected);
}
console.log('Completed pass, interception and national assessment boundaries passed.');
for(const [club,lang,q] of [[X.CLUBS[0],'eng',/fish and chips/],[X.FRANCE[0],'fr',/snails/],[X.JAPAN[0],'ja',/sushi/],[X.CELTIC.find(t=>t.id==='TRE'),'it',/pizza/]]){
 const r=C.start({name:'Sam',club,num:7,pos:'B'});
 r.path.bond='mate';r.totals.matches=5;r.path.route='club';
 if(lang!=='eng'){
   assert.equal(S.story(r).q,'Lost in translation');assert(L.choose(0));roundtrip(r);
   r.totals.matches++;
 }
 assert.match(S.story(r).q,q);assert(L.choose(1));assert(!L.choose(1));roundtrip(r);
 assert(r.path.meals.includes(lang));r.totals.matches=9;r.season.round=1;
 if(lang!=='eng'){
   assert.equal(S.story(r).q,'The local paper calls');assert(L.choose(0));roundtrip(r);
   assert(r.path.interviews.includes(lang));r.totals.matches++;
 }
 assert(!S.story(r));
}
console.log('Meals, language lessons, follow-up interviews and reload passed');

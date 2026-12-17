// node tools/opposition.mjs 30 runs one set of matches per difficulty and plan.
// node tools/opposition.mjs 90 --compare-team groups the same fixtures under Standard and Team by the CPU squad's underlying style.
// Add --opening to compare the preview fixture with first-match help, in Adults.
// A solo stick in Top view uses world coordinates. No synthetic scores or power boosts.
import assert from 'node:assert/strict';
process.env.SEED ??= '7101';
const opening = process.argv.includes('--opening');
if (opening) globalThis.TRYLINE_PREVIEW=true;
const { T, reseed, rndCalls } = await import('./harness.mjs');
const { PROFILES, casualStep } = await import('./bot.mjs');
const count = Number(process.argv[2] ?? 3);
assert.ok(Number.isInteger(count) && count>0);
const plans = ['standard','team','wide','direct','territory'];
function play(seed, diff, cpuPlan, opening = false) {
  const before=rndCalls();
  reseed(seed); T.debug.releaseAll();
  const a = opening ? 0 : seed%6, b = opening ? 1 : (a+1+seed%5)%6;
  T.newMatch(a,b,{cpuPlan,early:opening,headless:true,halfLen:120,diff,humans:[true,false],duels:'live',arcade:true,adaptive:true});
  const m = T.M, state={wobT:0,defT:0,lag:0};
  let steps=0, time=0, last=null, passes=0, wide=0, kicks=0, carries=0, holder=null;
  while (!m.over && steps++<100000) {
    casualStep(PROFILES.casual,state);
    T.update(T.STEP);
    const ball=m.ball, flight=ball.f;
    if (flight!==last && flight?.team===1) {
      if (flight.kind==='kick') kicks++;
      if (flight.kind==='pass') {
        passes++;
        if (Math.abs(flight.y1-flight.y0)>=6) wide++;
      }
    }
    last=flight;
    const c = ball.state==='held' && ball.carrier.team===1 && m.phase==='play' && !m.contact ? ball.carrier : null;
    if (c) {
      time += T.STEP;
      if (c!==holder) carries++;
    }
    holder=c;
  }
  assert.ok(m.over && m.players.every(p=>Number.isFinite(p.x+p.y)));
  return {passes,wide,kicks,carries,time,pts:m.score[1],against:m.score[0],wins:+(m.score[1]>m.score[0]),steps,draws:rndCalls()-before};
}
function cases() {
  const D=T.debug, O=T.opposition, settings=D.settings();
  const automatic=()=>{
    assert.equal(T.M.cpuPlan,'team');
    assert.equal(T.M.cpuIdentity,O.identity(T.M.nat[1]));
    assert.equal(T.M.adaptive,true);
  };
  assert.ok(!('cpuPlan' in settings) && !('adaptive' in settings));
  settings.sound=false;
  if (opening) {
    D.openTeams('quick');
    document.getElementById('t-go').click();
    automatic();
    assert.equal(T.M.early,true);
    D.exitMatch();
  }
  const ratings = {pace:3,handling:3,power:3,stamina:3,kicking:3};
  assert.equal(O.identity(ratings),'standard');
  assert.equal(O.identity({...ratings,kicking:5}),'territory');
  assert.equal(O.identity({...ratings,pace:5,handling:5}),'wide');
  assert.equal(O.identity({...ratings,power:5}),'direct');
  assert.equal(O.identity({...ratings,power:5,realBase:ratings}),'standard','temporary form does not reroll a style');
  const distribution={};
  for (const side of T.teams.ALL_TEAMS) {
    const key=O.identity(side);
    assert.ok(plans.includes(key) && key!=='team');
    assert.equal(O.identity({...side,id:'X',name:'Changed'}),key,'a name never picks the strategy');
    distribution[key]=(distribution[key]||0)+1;
  }
  console.log('In-game styles',distribution);
  // A saved override must not carry over to the next opponent.
  T.teams.restore({settings:{diff:1,cpuPlan:'wide',adaptive:false}});
  assert.ok(!('cpuPlan' in settings) && !('adaptive' in settings));
  const styles=new Set();
  for (const away of T.teams.natList('men')) {
    if (styles.has(O.identity(away))) continue;
    assert.ok(D.startMatch(0,away,false));
    automatic();
    styles.add(T.M.cpuIdentity);
    D.pause(); T.matchday.open('pause'); T.matchday.close(); D.resume();
    automatic();
    D.exitMatch();
  }
  assert.ok(styles.size>1,'different opponents play to their own ratings');
  // The engine also accepts explicit plans for the controlled trials below.
  T.newMatch(0,1,{cpuPlan:'wide',arcade:true,diff:1,headless:true,halfLen:120});
  const m=T.M, p=m.players[7], r=m.players[8];
  Object.assign(m,{phase:'play',set:null,cut:null,clock:0});
  for (const q of m.players) Object.assign(q,{x:q.team?100:10,y:6,down:0,bind:null,offside:0});
  Object.assign(p,{x:60,y:35});
  Object.assign(r,{x:63,y:46});
  Object.assign(m.players[0],{x:56,y:35});
  T.chase.setCarrier(p);
  const before=rndCalls(), pick=()=>O.choice(p,4);
  assert.equal(pick()?.to,r);
  Object.assign(m.players[1],{x:61.5,y:40.5});
  assert.equal(pick(),undefined,'a defender cuts the lane');
  Object.assign(m.players[1],{x:10,y:6});
  for (const key of ['offside','down','bind']) {
    r[key]=1; assert.equal(pick(),undefined,key); r[key]=0;
  }
  r.x=58; assert.equal(pick(),undefined,'no forward target'); r.x=63;
  m.cpuPlan='direct'; assert.equal(pick()?.type,'carry');
  m.spr[1].m=.1; assert.equal(pick()?.to,r,'low energy favours the support run');m.spr[1].m=1;
  m.cpuPlan='team'; m.cpuIdentity='direct';
  assert.equal(pick()?.type,'carry','a fresh forward carries');
  m.phaseCount=2; assert.equal(pick()?.to,r,'after two rucks a direct side can go wide'); m.phaseCount=0;
  m.spr[1].m=.1; assert.equal(pick()?.to,r,'spent sprint reserves favour support'); m.spr[1].m=1;
  m.nat[1]={...m.nat[1],stamina:2}; m.clock=100; assert.equal(pick()?.to,r,'clock fatigue also favours support');
  m.clock=0; assert.equal(pick()?.type,'carry','recovery restores the original plan');
  m.cpuIdentity='wide'; assert.equal(pick()?.to,r,'a fresh wide side uses the lane');
  Object.assign(p,{x:80,y:35});Object.assign(m.players[0],{x:76,y:35});
  m.cpuPlan='territory';assert.equal(pick()?.type,'territory');
  m.cpuPlan='team'; m.cpuIdentity='territory';
  assert.equal(pick()?.type,'territory','open territory');
  Object.assign(m.players[1],{x:30,y:35});
  assert.equal(pick()?.type,'carry','avoid kicking to deep cover');
  m.players[1].down=1; assert.equal(pick()?.type,'territory','cover must be on its feet');
  Object.assign(m.players[1],{x:10,y:6,down:0});
  p.x=93;m.players[0].x=89;assert.equal(pick()?.type,'clear');
  m.half=2;m.clock=110;m.score=[14,7];assert.equal(pick()?.type,'carry','keep possession when chasing');
  m.score=[7,14];assert.equal(pick()?.type,'clear','a lead allows the clearance');
  m.players[0].x=98;assert.equal(pick()?.type,'carry','keep the clean break');
  for(const key of ['two','kids','demo','international','careerPro','contact']) {
    m[key]=true;assert.equal(pick(),undefined,key);m[key]=false;
  }
  m.side[0].level=0;assert.equal(pick(),undefined,'Easy');m.side[0].level=1;
  m.arcade=false;assert.equal(pick(),undefined,'tool or drill');m.arcade=true;
  const rules=m.rules;m.rules={};assert.equal(pick(),undefined,'age-grade rules');m.rules=rules;
  m.cpuPlan='standard';assert.equal(pick(),undefined);
  assert.equal(rndCalls(),before,'choosing an action draws no additional random value');
  console.log('Automatic opponent styles passed for saved games, eligibility, support, pressure, fatigue, score and field position.');
}
cases();
{
  assert.deepEqual(Object.keys(T.opposition.styles),plans);
  for (const key of [null,'bad','toString',{},'__proto__']) assert.equal(T.opposition.plan(key),'standard');
  for (const d of [1,2]) assert.deepEqual(play(3497,d,'standard'),play(3497,d,undefined));
}
const groups = opening || process.argv.includes('--compare-team');
for (const diff of (opening ? [1] : [1,2])) for (const plan of (groups ? ['standard','team'] : plans)) {
  const table={};
  for (let i=0;i<count;i++) {
    const game=play(7101+i,diff,plan,opening);
    for (const style of (groups && !opening ? ['all',T.M.cpuIdentity] : ['all'])) {
      const sums=table[style] ??= {matches:0};
      sums.matches++;
      for (const k in game) sums[k]=(sums[k]||0)+game[k];
    }
  }
  for(const [style,sums] of Object.entries(table)) {
    console.log(JSON.stringify({diff,plan,style,...sums,meanCarry:+(sums.time/sums.carries).toFixed(3)}));
  }
}

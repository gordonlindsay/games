// node tools/try-replay.mjs after building. Exercise the real score hook and the
// vector fallback so no DOM, canvas, sound or asset downloads are required.
import assert from 'node:assert/strict';
process.env.SEED ??= '11';
const { T, inputs, rndCalls, padStub } = await import('./harness.mjs');
const D = T.debug, A = T.matchday, S = D.settings();
Object.assign(S, { sound:false, presentation:false, commentary:false, fieldCalls:false });
D.view(844,390);

function match(team = 0, weather = 'day', extra = {}) {
  T.newMatch(0,1,{ halfLen:240, diff:1, duels:'live', headless:false, ...extra });
  D.setMode('match'); D.setTwo(false);
  A.begin();
  if (A.state()) A.state().weather = weather;
  assert.equal(A.replayReady(),false);
  assert.equal(A.replayDuration(),0);
  assert.equal(A.drawReplay(0),false);
  const m = T.M, c = m.players.filter(p => p.team === team)[3];
  const dir = team ? -1 : 1, finish = team ? 9.6 : 110.4;
  Object.assign(m,{ phase:'play', set:null, cut:null });
  Object.assign(c,{ x:finish-34*dir, y:team ? 5 : 34, vx:8*dir, vy:0, fx:dir, fy:0, down:0 });
  Object.assign(m.ball,{ state:'held', carrier:c, x:c.x, y:c.y, z:0, f:null });
  return { m,c,dir,finish };
}

function run({ m,c,dir,finish }, count = 290) {
  const seed = rndCalls();
  for (let i=count; i>=1; i--) {
    m.stepN++;
    c.x = m.ball.x = finish-8*dir*i*T.STEP;
    A.tick(T.STEP);
  }
  c.x = m.ball.x = finish;
  assert.equal(rndCalls(),seed,'recording cannot perturb the next play');
}

function trace(u) {
  // Offscreen canvas draws are also counted by the spy. Warm the pitch texture
  // at this heading so the comparison covers only the displayed layers.
  assert(A.drawReplay(u));
  let saves = 0, layers = 0;
  const runners = [], rain = [];
  globalThis.__ctxSpy = (name,args) => {
    for (const v of args) if (typeof v === 'number') assert(Number.isFinite(v),name);
    if (name === 'save') saves++;
    if (name === 'restore') assert(--saves >= 0);
    if (name === 'translate') runners.push(args);
    if (name === 'lineTo') rain.push(args);
    if (name === 'drawImage') layers++;
  };
  try { assert(A.drawReplay(u)); } finally { globalThis.__ctxSpy = null; }
  assert.equal(saves,0);
  assert(layers > 0 && runners.length > 0);
  return { runners, rain:rain.slice(-125), layers };
}

for (const [team,weather,cam,kind] of [[0,'rain',0,'half'],[1,'night',3,'full'],[0,'day',1,'full']]) {
  S.cam = cam;
  const play = match(team,weather), { m,c } = play;
  run(play);
  T.arcade.scoreTry(c);
  assert(A.replayReady());
  const shot = A.state().lastTry;
  assert.equal(shot.team,team);
  assert.equal(shot.weather,weather);
  assert.equal(shot.frames.length,60);
  assert(shot.span >= 3.8 && shot.span <= 4.1);
  assert(A.replayDuration() > 5 && A.replayDuration() <= 6);
  assert.equal(shot.frames.at(-1).held,m.players.indexOf(c));
  assert.equal(shot.frames.at(-1).x,play.finish);
  assert(shot.cutAt > shot.frames[0].t && shot.cutAt < shot.frames.at(-1).t);
  assert.equal(shot.detail,'Long run');
  assert.equal(m.ball.carrier,null);
  m.phase = 'break'; m.over = kind === 'full';
  D.showBreak(kind);
  const before = () => JSON.stringify([m,inputs,T.behind.BV,S,rndCalls()]);
  const state = before(), write = localStorage.setItem;
  localStorage.setItem = () => assert.fail('a replay must not write to storage');
  const start = trace(0), mid = trace(0.5), end = trace(1);
  assert.notDeepEqual(start.runners,end.runners);
  // Same saved instant, different projection. A change in magnification alone
  // would not centre the ball carrier in one shot and lead him in the other.
  const cut = shot.cutAt;
  shot.cutAt = 0;
  assert.notDeepEqual(trace(0).runners,start.runners);
  assert.deepEqual(trace(1),end,'the final shot is still the chosen touchline');
  shot.cutAt = cut;
  D.setRM(true);
  const reduced = trace(0.2);
  shot.cutAt = 0;
  assert.deepEqual(trace(0.2),reduced,'reduced motion never cuts between cameras');
  D.setRM(false); shot.cutAt = cut;
  assert(before() === state,'drawing must leave the match, controls and live camera untouched');
  assert.equal(A.drawReplay(NaN),false);
  A.state().weather = weather === 'day' ? 'rain' : 'day';
  for (const p of m.players) p.x = p.y = 1;
  assert.deepEqual(trace(0.5),mid,'later movement and weather cannot rewrite a score');
  D.view(667,375); D.setRM(true);
  trace(0.25);
  D.view(844,390); D.setRM(false);
  localStorage.setItem = write;
  A.end();
  assert(!A.replayReady());
}

for (const why of ['short','cut','set','maul','jump','gap','hidden','paused','auto','demo','headless']) {
  const play = match(0,'day',{ [why]:true }), { m,c } = play;
  if (why === 'hidden') document.hidden = true;
  if (why === 'paused') m.paused = true;
  run(play,why === 'short' ? 5 : 80);
  if (why === 'cut') m.cut = { kind:'goal' };
  if (why === 'set' || why === 'maul') m.phase = why;
  if (why === 'jump') m.players[0].y += 12;
  if (why === 'gap') m.stepN += 35;
  A.scoreReplay(c.team);
  assert(!A.replayReady(),why);
  document.hidden = false;
}

// A cut followed by a tap-through must not splice old footage onto a new score.
for (const phase of ['set','cut','maul']) {
  const play = match();
  run(play,90);
  play.m.phase = phase;
  A.tick(T.STEP);
  play.m.phase = 'play';
  run(play,8);
  A.scoreReplay(0);
  assert(!A.replayReady(),phase);
}

const play = match(1);
play.m.players[0].bind = {};  // partial contact data is safe to ignore
run(play);
Object.assign(play.m.ball,{ state:'loose', carrier:null, z:0 });
A.scoreReplay(1);
assert.equal(A.state().lastTry.frames.at(-1).held,-1);
assert(A.drawReplay(1));
run(play,4);
A.scoreReplay(1);
assert(!A.replayReady(),'an unfilmable new score must not offer a stale replay');
A.end();
// A complete reel. Score both ways, insert a short unfilmable try, evict
// two ordinary tries and finish with another unfilmable score. The menu must
// name the actual try shown, never the later unrecorded one.
{
  const {m} = match(), $ = id => document.getElementById(id);
  const d = A.state(), score = (n, count) => {
    const team = n%2, c=m.players.filter(p=>p.team===team)[3], dir=team ? -1 : 1;
    const finish = team ? 9.6 : 110.4;
    Object.assign(m,{ phase:'play', set:null, cut:null, half:n<=3?1:2, clock:n*6 });
    Object.assign(c,{ y:team ? 5 : 34, vx:8*dir, vy:0, fx:dir, fy:0, down:0 });
    Object.assign(m.ball,{ state:'held', carrier:c, x:c.x, y:c.y, z:0, f:null });
    d.weather = ['rain','night','day'][n%3];
    run({m,c,dir,finish},count); T.arcade.scoreTry(c);
  };
  score(1,90);
  m.phase='break'; D.showBreak('half');
  assert.equal($('br-reel').hidden,false);
  for (const key of ['prev','next','all']) assert($('br-reel-'+key).hidden);
  assert.equal($('br-film-name').textContent,'FRA 01:00');
  assert.equal($('br-film-count').textContent,'Try 1 · H1');
  for (const n of [2,3,4,5,6,7,8]) score(n,n===4||n===8?4:65+15*n);
  assert.equal(A.replayReady(),false);
  // Every filmed try since 25 Dec 2026 (the owner: "all tries at half time and full time"; DAY_REEL). Until then the reel kept the
  // best four clips, [2,5,6,7] here, so the numbers below moved with it. 4 and 8 are too short to film.
  assert.deepEqual(d.reel.map(c=>c.number),[1,2,3,5,6,7]);
  assert.equal(d.reel[1].detail,'Scores level');
  assert.deepEqual(d.reel.map(c=>c.weather),['night','day','rain','day','rain','night']);
  assert(d.reel.every(c=>c.frames.length<=60));
  assert.equal(new Set(d.reel.map(c=>c.frames[0].poses)).size,6);
  m.phase='break';m.over=true;D.showBreak('full');
  assert.equal(A.replayReady(),true);
  assert.equal($('br-film-count').textContent,'Try 7 · H2');
  for (const key of ['prev','next','all']) assert(!$('br-reel-'+key).hidden);
  const before=()=>JSON.stringify([m,inputs,T.behind.BV,S,rndCalls()]);
  const snapshot=before(), write=localStorage.setItem;
  localStorage.setItem=()=>assert.fail('reel writes to storage');
  $('br-reel-next').click(); assert.equal(d.reelAt,0);
  assert.equal($('br-film-count').textContent,'Try 1 · H1');
  $('br-reel-prev').click(); assert.equal(d.reelAt,5);
  $('br-replay').fire('keydown',{code:'ArrowLeft'});
  assert.equal($('br-film-count').textContent,'Try 6 · H2');
  assert.equal($('br-film-name').textContent,'ENG 46:00');
  $('br-replay').click(); assert.equal(d.watch.at,4);
  $('br-reel-next').click(); assert.equal(d.reelAt,4,'no switching from the hidden menu');
  A.watchFrame(0.05);
  $('md-replay-close').click(); assert(!A.watching());
  const runMenu = (id) => {
    $(id).click(); const seen=new Set();
    for(let j=0;j<800&&A.watching();j++) {
      seen.add(d.watch.at); assert.equal(d.watch.length,A.replayDuration());
      A.watchFrame(0.05);
    }
    assert(!A.watching()); assert.equal(d.reelAt,4);
    assert.equal($('m-break').inert,false);
    return [...seen];
  };
  assert.deepEqual(runMenu('br-replay'),[4]);
  assert.deepEqual(runMenu('br-reel-all'),[0,1,2,3,4,5]);
  $('br-reel-all').click();
  T.onKey({code:'Escape',preventDefault(){}},true);
  assert(!A.watching()); assert(before()===snapshot,'the reel must not alter the score, inputs or simulation');
  localStorage.setItem=write; A.end();
  match(); assert(!A.state().reel); A.end();
}
// The two that start by themselves (the owner, 25 Dec 2026): your own try at once, before its conversion, and every try at the break.
{
  const $ = id => document.getElementById(id), key = code => T.onKey({code,preventDefault(){}},true);
  const scored = (team,extra={}) => { const p = match(team,'day',extra); S.presentation = true; if (A.state()) A.state().intro = 0; run(p); T.arcade.scoreTry(p.c); return p; };
  const until = () => { let n=0; while (n++ < 200 && T.M.phase === 'set' && T.M.set.kind === 'try' && !A.tryDue()) T.update(T.STEP); return A.watching(); };
  const watched = () => { let n=0; while (A.watching() && n++ < 900) A.watchFrame(0.05); return n; };
  let {m} = scored(0);
  assert.equal(A.tryDue(),false,'the try has its moment first');
  assert(until()); assert(m.set.t <= A.SHOW.at && m.set.kind === 'try' && !m.cut,'before the conversion');
  assert(A.state().watch.live && $('md-replay-close').textContent === 'Skip' && !$('md-replay-close').hidden);
  const held = JSON.stringify([m.score,m.stepN,m.clock,rndCalls()]);
  key('Enter'); assert(A.watching(),'a press still going from the play does not skip it');
  for (let i=0;i<10;i++) A.watchFrame(0.05);
  assert.equal(JSON.stringify([m.score,m.stepN,m.clock,rndCalls()]),held,'the world holds');
  inputs[0].aPressed = true; key('Enter'); assert(!A.watching() && !inputs[0].aPressed,'a key skips it, and is no pass');
  assert($('md-replay-close').hidden && m.set.t <= A.SHOW.after + 1e-9);
  for (let i=0;i<30 && !m.cut;i++) T.update(T.STEP);
  assert(m.cut?.kind === 'goal','then the conversion'); assert(!A.tryDue());
  m = scored(0).m; assert(until()); assert(watched() < 110,'about five seconds, left alone'); assert.equal(m.set.kind,'try');
  m = scored(0).m; assert(until()); D.pause(); assert(!A.watching() && m.paused,'Pause ends it'); D.resume(); assert(!until(),'once only');
  scored(1); assert(!until(),'never the computer\u2019s try');
  D.setTwo(true); for (const t of [0,1]) { scored(t,{ humans:[true,true] }); D.setTwo(true); assert(until(),'Two Player: each player\u2019s'); A.stop(); } D.setTwo(false);
  scored(0,{ auto:true }); assert(!until(),'never AI v AI');
  // the break
  m = scored(0).m; m.set = null; m.phase = 'play'; T.arcade.endHalf();
  let w = A.state().watch; assert(w?.auto && !$('m-break').hidden && $('md-replay-close').textContent === 'Skip','half time plays the tries');
  assert.deepEqual(w.list,[0]); watched(); assert.equal(m.phase,'break'); assert(!$('m-break').inert,'then the half-time screen');
  $('br-go').click(); assert.equal(m.half,2);
  Object.assign(m,{ phase:'play', set:null, half:2 }); A.state().rolling = null; { const c = m.players[8]; Object.assign(c,{ y:5, vx:-8, fx:-1, down:0 }); Object.assign(m.ball,{ state:'held', carrier:c, f:null }); run({ m, c, dir:-1, finish:9.6 }); T.arcade.scoreTry(c); }
  m.set = null; m.phase = 'play'; T.arcade.endHalf(); w = A.state().watch;
  assert(m.over && w?.auto,'and full time'); assert.deepEqual(w.list.map(i => A.state().reel[i].team),[0,1],'every try of the match, both sides');
  for (let i=0;i<10;i++) A.watchFrame(0.05); $('md-replay-close').click(); assert(!A.watching(),'Skip ends the lot'); assert.equal($('br-go').textContent,'Continue');
  m = match(0).m; S.presentation = true; A.state().intro = 0; m.phase = 'play'; m.set = null; T.arcade.endHalf(); assert(!A.watching() && !$('m-break').hidden,'no tries: straight to the screen');
  // the press that skipped it, made twice, is never Second Half, Continue or Pause: a key, a controller's A and its Start; and it ends (the review, 25 Dec 2026)
  { const now = performance.now.bind(performance); let on = 0; performance.now = () => now() + on;
    const gp = { index:0, mapping:'standard', connected:true, buttons:Array.from({length:17},() => ({pressed:false,value:0})), axes:[0,0,0,0] }; D.padConnected(gp); padStub([gp]);
    const push = i => { for (const v of [1,0]) { gp.buttons[i] = { pressed:!!v, value:v }; T.pollPads(); } }, ate = code => { let n = 0; T.onKey({ code, preventDefault(){ n++; } },true); return n > 0; };
    const reel = () => { m = scored(1).m; m.set = null; m.phase = 'play'; T.arcade.endHalf(); for (let i=0;i<10;i++) A.watchFrame(0.05); assert(A.watching()); };
    for (const k of ['Enter','Space']) { reel(); key(k); assert(!A.watching()); on += 120; assert(ate(k),k+' twice is held'); on += 300; assert(ate(k),'and a mash for as long as it goes on'); on += 500; if (k === 'Enter') assert(!ate(k),'then it presses again'); }
    for (const b of [0,9]) { reel(); push(b); assert(!A.watching()); for (let i=0;i<3;i++) { on += 150; push(b); } assert(m.phase === 'break' && m.half === 1 && !$('m-break').hidden,'a controller\u2019s button '+b+' mashed starts nothing'); on += 600; push(9); assert.equal(m.half,2,'then Start is Second Half'); }
    m = scored(0).m; assert(until()); for (let i=0;i<10;i++) A.watchFrame(0.05); push(9); on += 120; push(9); key('Escape'); assert(!A.watching() && !m.paused,'nor Pause after your own try\u2019s'); on += 600; push(9); assert(m.paused); D.resume();
    padStub([]); delete performance.now; }
  // a Golden Try has just been replayed when full time comes up: the highlights have the others, and never the same clip twice running
  for (const other of [true,false]) { m = scored(1).m; if (!other) A.state().reel = null; Object.assign(m,{ phase:'play', set:null, half:3, golden:true }); const c = m.players[3]; Object.assign(c,{ y:30, vx:8, fx:1, down:0 }); Object.assign(m.ball,{ state:'held', carrier:c, f:null }); A.state().rolling = null; run({ m, c, dir:1, finish:110.4 }); T.arcade.scoreTry(c);
    assert(until() && A.state().watch.live,'my Golden Try, there and then'); A.stop(); for (let i=0;i<30 && !m.over;i++) T.update(T.STEP); assert(m.over); assert.deepEqual(A.state().watch?.list,other ? [0] : undefined); assert.equal(A.state().reel.length,other ? 2 : 1,'and it stays in the reel for its button'); A.stop(); }
  // but my try in normal time, replayed then, is in them when the Golden Try is theirs (Codex on PR 115)
  { m = scored(0).m; assert(until() && A.state().watch.live); A.stop(); for (let i=0;i<200 && m.set?.kind === 'try';i++) T.update(T.STEP); Object.assign(m,{ phase:'play', set:null, cut:null, half:3, golden:true }); const c = m.players.find(p => p.team === 1 && p.role === 3) || m.players.find(p => p.team === 1); Object.assign(c,{ y:30, vx:-8, fx:-1, down:0 }); Object.assign(m.ball,{ state:'held', carrier:c, f:null }); A.state().rolling = null; run({ m, c, dir:-1, finish:9.6 }); T.arcade.scoreTry(c);
    for (let i=0;i<400 && !m.over;i++) T.update(T.STEP); assert(m.over); assert.deepEqual(A.state().watch?.list.map(i => [A.state().reel[i].team,A.state().reel[i].period]),[[0,'H'+1],[1,'ET']],'mine and their Golden Try'); A.stop(); }
  m = match(0).m; A.state().intro = 0; const d = A.state(), many = A.REEL.tries + 3;
  for (let n=1;n<=many;n++) { const c = m.players[3]; Object.assign(m,{ phase:'play', set:null, cut:null }); Object.assign(c,{ y:30, vx:8, fx:1, down:0 }); Object.assign(m.ball,{ state:'held', carrier:c, f:null }); run({ m, c, dir:1, finish:110.4 },40); T.arcade.scoreTry(c); }
  assert.equal(d.reel.length,A.REEL.tries); assert.equal(d.reel[0].number,4,'the memory it may take has an end: the oldest go first');
  S.presentation = false; $('m-break').hidden = true; A.end();
}
// A Head Coach match you play, its team talk and the highlights at one half time: the tries first, then the talk over the card, then the card.
{
  const $ = id => document.getElementById(id), H = T.coach, talk = () => !$('m-talk').hidden;
  const kick = () => { H.end(); H.start({ nat:'ENG', cat:'men', seed:5 }); H.announce(); assert(H.playGo(),'a Test kicks off'); S.presentation = true; A.state().intro = 0; return T.M; };
  const film = m => { const c = m.players[3]; Object.assign(m,{ phase:'play', set:null, cut:null }); Object.assign(c,{ x:80, y:34, vx:8, vy:0, fx:1, fy:0, down:0 }); Object.assign(m.ball,{ state:'held', carrier:c, x:c.x, y:c.y, z:0, f:null }); run({ m, c, dir:1, finish:110.4 }); T.arcade.scoreTry(c); };
  const whistle = m => { Object.assign(m,{ phase:'play', set:null, cut:null }); T.arcade.endHalf(); };
  for (const how of ['left alone','skipped']) {
    const m = kick(); film(m); whistle(m);
    assert(A.watching() && A.state().watch.auto && !talk(),`${how}: the tries play, no talk over them`); assert(H.halfTalkOn() && !H.talkUp());
    if (how === 'skipped') { for (let i=0;i<10;i++) A.watchFrame(0.05); $('md-replay-close').click(); } else for (let n=0; A.watching() && n < 900; n++) A.watchFrame(0.05);
    assert(!A.watching() && talk() && H.talkUp().half && $('m-break').inert,`${how}: then the talk, over the half-time card`);
    assert(H.talkTap('keep')); H.talkDone(); assert(!talk() && !$('m-break').hidden && !$('m-break').inert,'then the card'); assert.equal(m.hc.talk.id,'keep');
    $('br-go').click(); assert.equal(m.half,2); assert(!talk()); D.exitMatch();
  }
  let m = kick(); whistle(m); assert(!A.watching() && talk(),'no try filmed: the talk at once'); H.talkDone(); D.exitMatch();
  m = kick(); film(m); whistle(m); D.exitMatch(); assert(!talk() && !A.watching(),'the match left during the highlights: no talk left behind');
  S.presentation = false; H.end(); $('m-break').hidden = true;
}
// A goal goes into the reel through the actual verdict. Reproduce both playing
// directions and keep a normal conversion, a miss and a skipped kick out.
{
  const {m} = match(), d = A.state(), K = T.kick;
  const kick = (team,kind,why='') => {
    const p=m.players.find(p=>p.team===team);
    const g=K.goalOf(team,team ? 42 : 79,team ? 42 : 18,kind,p,{mph:0,x:0,y:0});
    K.strikeGoal(g,g.ctr,why === 'miss' ? 0.55 : K.aimFor(g,g.ctr));
    assert.equal(g.ok,why !== 'miss');
    Object.assign(g,{ stage:'flight', started:true, tStrike:1, watch:!!team, skipped:why==='skipped' });
    const cut = {kind:'goal',g,inp:inputs[0],t:g.tStrike+K.KICK.hitStop+g.X.t-0.004,exit:-1,acc:0};
    Object.assign(m,{phase:'cut',cut,goal:g});
    T.update(T.STEP);
    assert(g.judged);
    return g;
  };
  const a = kick(0,'penalty'), b = kick(1,'drop');
  assert.deepEqual(d.reel.map(c=>c.detail),['Penalty','Drop goal']);
  assert.deepEqual(d.reel[0].kick.L,a.L);
  assert.deepEqual(d.reel[1].kick.X,b.X);
  b.X.y=9; a.L.A.h=82;
  assert.notEqual(d.reel[0].kick.L.A.h,82);
  assert.notEqual(d.reel[1].kick.X.y,9);
  kick(1,'conversion'); // the kick puts France ahead
  assert.equal(d.reel.at(-1).detail,'Conversion');
  kick(1,'conversion'); kick(0,'penalty','miss'); kick(0,'penalty','skipped');
  assert.equal(d.reel.length,3);
  Object.assign(m,{phase:'break',cut:null,goal:null}); D.showBreak('half');
  const snap=()=>JSON.stringify([m,inputs,T.behind.BV,S,rndCalls()]);
  const before=snap();
  assert.equal(document.getElementById('br-film-count').textContent,'Conversion · H1');
  D.view(568,320);
  A.watch(true);
  const seen=new Set();
  for(let j=0;j<470&&A.watching();j++) {
    seen.add(d.watch.at);
    A.watchFrame(0.05);
  }
  assert(!A.watching()); assert.deepEqual([...seen],[0,1,2]); D.view(844,390);
  assert.equal(snap(),before);
  A.end();
}

// The introduction neither simulates nor primes the opening pass. A held
// direction must be released before it can take control of the live match.
{
  S.presentation=true;
  D.startMatch(0,1,false);
  A.state().weather='rain';
  const m=T.M;
  const frozen=()=>JSON.stringify([m,T.behind.BV,S,rndCalls()]);
  const before=frozen();
  for (const [w,h] of [[568,320],[844,390],[1024,768]]) {
    D.view(w,h);
    A.draw();
    A.tick(0.25);
  }
  assert.equal(frozen(),before);
  assert.equal(A.state().opening.frames.length,1);
  const press=(code,repeat=false)=>T.onKey({code,repeat,preventDefault(){}},true);
  press('KeyJ'); press('KeyK'); press('KeyL'); press('ArrowLeft');
  const empty=()=>inputs.every(i=>!i.keys.size&&!i.aPressed&&!i.bPressed&&!i.cPressed&&!i.world().mag);
  assert(empty());
  press('Space'); assert.equal(A.state().intro,0);
  press('ArrowLeft',true); assert(empty());
  assert.equal(A.state().opening,null);
  press('ArrowLeft'); assert(!empty()); T.onKey({code:'ArrowLeft'},false);
  D.exitMatch(); D.startMatch(0,1,false);
  const gp={index:0,mapping:'standard',connected:true,buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0.7,0,0,0]};
  D.padConnected(gp); padStub([gp]);
  for (const i of [0,1,4,15]) gp.buttons[i]={pressed:true,value:1};
  T.pollPads(); assert(empty()); assert.equal(A.state().intro,0);
  T.pollPads(); assert(empty());
  gp.axes[0]=0; T.pollPads();
  gp.axes[0]=0.8; T.pollPads(); assert(!empty());
  D.exitMatch();
}
console.log('Match broadcast passed for both ends, kick verdicts, camera cuts, weather, control isolation and interrupted play.');

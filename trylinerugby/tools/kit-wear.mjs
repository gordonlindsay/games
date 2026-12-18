// Run with node tools/kit-wear.mjs after building. The rendering tests
// use the real player manifest and a small synthetic material swatch.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
process.env.SEED ??= '421';
const { T, rndCalls } = await import('./harness.mjs');
const D = T.debug, A = T.matchday, B = T.behind, K = T.kits, S = D.settings();
Object.assign(S,{ sound:false, commentary:false, fieldCalls:false, presentation:false, cam:5 });
D.view(844,390);
function start(weather, extra = {}) {
  T.newMatch(0,1,{ halfLen:120, diff:1, duels:'live', headless:false, ...extra });
  D.setMode('match'); D.setTwo(false); A.begin();
  if (A.state()) A.state().weather = weather;
  const m = T.M, c = m.players[3];
  Object.assign(m,{ phase:'play', set:null, cut:null });
  Object.assign(c,{ x:74, y:34, vx:8, vy:0, fx:1, fy:0, down:0 });
  Object.assign(m.ball,{ state:'held', carrier:c, x:c.x, y:c.y, z:0, f:null });
  return { m,c, d:A.state() };
}
function tick(m, n = 1) {
  while (n-- > 0) { m.stepN++; A.tick(T.STEP); }
}
for (const weather of ['day','night','rain']) {
  const { m,c,d } = start(weather), other = m.players[0];
  const calls = rndCalls(), keys = Object.keys(c);
  tick(m);
  const a = d.wear.get(c), b = d.wear.get(other);
  assert.equal(a.grade,0);
  c.bind = { c }; tick(m);
  const mark = a.stain;
  assert(mark > 0); tick(m,15); assert.equal(a.stain,mark);
  c.bind = null; c.down = 1; tick(m);
  assert(a.grade & 7,'first contact leaves a mark');
  if (weather === 'rain') assert.equal(a.grade >> 3,2,'soaked after a fall');
  const first = a.stain;
  tick(m,25); A.tick(T.STEP);
  assert.equal(a.stain,first,'remaining down counts once');
  assert.equal(b.stain,0,'no transfer to a team-mate');
  c.down = 0; tick(m);
  c.x -= 10; tick(m);
  assert.equal(a.run,0,'restart does not rack up metres');
  m.paused = true; c.down = 1; tick(m,5); m.paused = false;
  assert.equal(a.stain,first);
  c.down = 0; m.phase = 'break'; tick(m,5);
  assert.equal(a.stain,first);
  m.phase = 'play';
  for (let n=0;n<100;n++) {
    c.down = 0; tick(m); c.down = 1; tick(m);
    other.x += 0.44; tick(m);
  }
  assert.equal(a.grade,weather === 'rain' ? 21 : 3);
  assert((b.grade & 7) <= 1);
  assert.deepEqual(Object.keys(c),keys,'no new player fields');
  assert.equal(rndCalls(),calls);
}
for (const attr of ['demo','headless','auto']) {
  const { m,d } = start('rain',{ [attr]:true });
  tick(m,5); assert(!d?.wear);
}

const { m,c,d } = start('rain');
const man = JSON.parse(readFileSync(new URL('../assets/players/players.json',import.meta.url)));
man.hair = {};
const pages = man.pages.map(() => ({ w:256, h:256, data:new Uint8ClampedArray(256*256*4) }));
B.artInstall(man,pages);
const art = B.ART;
art.img = { data:new Uint8ClampedArray(256*256*4) };
art.scratch = { width:256, height:256 }; art.sg = { putImageData() {} };
const pose = { ...K.sprite('carry',2,2,false,K.lookOf(c)) };
pose.row = [...pose.row]; pose.row[0] = pose.row[1] = pose.row[2] = 0;
const pixels = pages[0].data;
for (let j=0;j<pixels.length;j+=4) {
  pixels[j] = 158;
  pixels[j+1] = 16*(1 + (j >> 2)%man.parts.length);
  pixels[j+2] = pixels[j+3] = 255;
}
const state = {}, calls = rndCalls();
const bake = s => K.cell(c,s,pose,1,true);
tick(m);
const base = bake(state), before = art.img.data.slice(), n = art.baked;
tick(m,10); assert.equal(bake(state),base);
assert.equal(art.baked,n,'no re-bake while the grade holds');
c.down=1; tick(m);
assert.notEqual(bake(state),base); assert.equal(art.baked,n+1);
const after = art.img.data.slice(), changes = new Set();
for (let y=0;y<pose.row[4];y++) for (let x=0;x<pose.row[3];x++) {
  const j = 4*(y*256 + x);
  if (after[j] !== before[j] || after[j+1] !== before[j+1] || after[j+2] !== before[j+2]) changes.add(pixels[j+1] >> 4);
  assert.equal(after[j+3],before[j+3]);
}
assert.deepEqual([...changes].sort(),[1,2,3,4,5,8],'only clothing and boots change');
bake({ wearShot:0 }); assert.deepEqual(art.img.data,before,'a clean replay stays clean');
bake({ wearShot:state.wear }); assert.deepEqual(art.img.data,after,'the same pose keeps the same stain');
c.down=0;
for (let i=210;i>0;i--) {
  c.x = m.ball.x = 110.4 - 8*i*T.STEP; tick(m);
}
c.x = m.ball.x = 110.4; A.scoreReplay(0);
const shot=d.lastTry;
assert(shot); assert.equal(shot.art[3].wearShot,d.wear.get(c).grade);
const grade = shot.art[3].wearShot;
d.wear.get(c).grade=0; d.weather='day';
bake(shot.art[3]); assert.equal(shot.art[3].wear,grade,'clip retains recorded kit');
assert.equal(rndCalls(),calls);
D.render(T.STEP); c.vy = 5; tick(m); D.render(T.STEP);
const runner = B.BV.men.get(c);
assert(runner.ay > 0,'the runner banks on changing direction');
D.setRM(true); tick(m); D.render(T.STEP);
assert.equal(runner.ay,0,'reduced motion does not bank');
D.setRM(false);
console.log('Kit wear passed for dry, wet, resets, fall and bind edges, cache, atlas channels, replay, banking and reduced motion.');

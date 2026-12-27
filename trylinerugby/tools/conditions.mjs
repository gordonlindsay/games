// Phone-size render and gameplay parity checks for src/conditions.js, using the
// normal bundle and the existing canvas spy. No browser or image library required.
process.env.SEED ??= '11';
const { T, rndCalls, reseed, bot, inputs } = await import('./harness.mjs');
const D = T.debug, settings = D.settings();
let passed = 0;
function check(value, why) { if (!value) throw Error(why); passed++; }
function start(camera, weather, opts = {}) {
  T.matchday.end();
  Object.assign(settings, { cam:camera, weather:opts.headless===false?'auto':weather });
  T.newMatch(0, 1, { halfLen:120, diff:1, headless:true, duels:'off', ...opts });
  D.setMode('match'); D.setTwo(T.M.two);
  if (!T.M.headless && !T.M.demo) {
    T.matchday.begin();
    T.matchday.state().weather = weather;
  }
}
function frame(draw = () => D.render(T.STEP)) {
  let drops = 0, lit = false, depth = 0, invalid = false, stamp = null, terraces = 0;
  let rain = false, move = null, direction = 0;
  let back = null, at = null, colour = '', wash = null;
  const scarves = [];
  let field = null, strips = 0, shadows = 0, prints = 0, rotated = null, rotations = 0;
  const before = rndCalls();
  globalThis.__ctxSpy = (k, a) => {
    if (a.some(v => typeof v === 'number' && !Number.isFinite(v))) invalid = true;
    if (k === 'save') depth++;
    if (k === 'restore' && --depth < 0) invalid = true;
    if (k === 'drawImage' && a[0].width === 1024 && a[0].height === 96) {
      terraces++; stamp = a[0];
      if (a.length === 9 && (a[3] <= 0 || a[4] <= 0 || a[7] <= 0 || a[8] <= 0)) invalid = true;
      if (a.length === 5) back = { x:a[1], y:a[2], w:a[3], h:a[4] };
    }
    if (k === 'drawImage' && a[0].width === 960 && a[0].height === 560) {
      field = a[0]; strips++;
      if (a.length === 9 && !(a[3] > 0 && a[4] > 0 && a[7] > 0 && a[8] > 0)) invalid = true;
    }
    if (k === 'drawImage' && a[0].width === 840 && a[0].height === 840) rotated = a[0];
    if (k === 'drawImage' && a.length === 5 && a[0].width === 960 && a[0].height === 560) rotations++;
    if (k === 'drawImage' && a[0].width === 112 && a[0].height === 80) shadows++;
    if (k === 'fillStyle' && a[0] === 'rgba(77,47,22,.30)') prints++;
    if (k === 'drawImage' && a[0].width === 256 && a[0].height === 256 && a[3] === a[4]) lit = true;
    if (k === 'drawImage' && a.length === 5 && a[1] === 0 && a[2] <= 0 && a[3] > 120)
      wash = { canvas:a[0], top:a[2], height:a[4] };
    if (k === 'fillStyle') colour = a[0];
    if (k === 'translate') at = a;
    if (at && k === 'fillRect' && a[2] === 4*a[3] && a[3] > 1 && a[3] < 8 && a[0] === -a[2]/2 && a[1] === -a[3]/2)
      scarves.push({ x:at[0], y:at[1], colour });
    if (k === 'strokeStyle') rain = a[0] === 'rgba(234,250,255,.34)' || a[0] === 'rgba(220,239,255,.22)';
    if (k === 'moveTo') move = a;
    if (k === 'lineTo' && rain && move) { drops++; direction += a[0] - move[0]; }
    if (k === 'stroke' || k === 'restore') rain = false;
  };
  try { draw(); } finally { globalThis.__ctxSpy = null; }
  check(!invalid && depth === 0, 'finite coordinates, positive image sizes and balanced canvas state');
  check(before === rndCalls(), 'weather never draws a random number');
  return { field, strips, prints, shadows, rotated, rotations, drops, lit, stamp, terraces, direction, back, scarves, wash };
}
let stamp = null;
for (const [w, h] of [[568, 320], [667, 375], [844, 390], [932, 430]]) {
  D.view(w, h);
  for (const cam of [0, 1, 2, 3, 4, 5]) for (const away of [false, true]) {
    const label = w + 'x' + h + ', camera ' + cam + ', away ' + away;
    start(cam, 'day', { humans:[!away, away] });
    const dry = frame();
    check(!dry.drops && !!dry.stamp === !!cam && !dry.lit && !dry.wash, 'daylight has an unlit ground at ' + label);
    check(dry.field && (cam ? dry.strips > 1 && dry.strips <= 96 && dry.shadows > 0 : dry.strips === 1),
      'cached grass and visible player shadows at ' + label);
    settings.weather = 'rain';
    T.M.wind = { mph:10, a:cam && cam !== 5 ? Math.PI/2 : 0 };
    const wet = frame();
    check(wet.drops >= 38 && wet.drops <= 138, 'rain density capped at ' + label);
    check((cam && cam !== 5 && away ? -1 : 1)*wet.direction > 0, 'rain follows the crosswind at ' + label);
    check(cam ? !!wet.stamp : !wet.stamp, 'stands in perspective views only at ' + label);
    D.setRM(true);
    const still = frame();
    check(still.field === wet.field && wet.field === dry.field, 'surface reused at ' + label);
    check(!still.drops && still.stamp === wet.stamp, 'reduced motion leaves the static stadium at ' + label);
    D.setRM(false);
    settings.weather = 'night';
    const night = frame();
    check(!night.drops && night.terraces === wet.terraces && night.wash.canvas === wet.wash.canvas,
      'same stadium and lighting surface, no rain at night at ' + label);
    if (cam) {
      stamp ||= night.stamp;
      check(stamp === night.stamp && wet.stamp === stamp, 'one reusable seat texture at ' + label);
      if (cam <= 2) check(night.lit, 'the floodlights are visible at ' + label);
    }
  }
}
// Impressions deepen only on a fresh fall and persist when changing views.
D.view(844, 390);
start(2, 'rain');
const m = T.M, runner = m.players[0], grass = frame().field;
runner.down = 1;
check(frame().prints > 0 && !frame().prints, 'a fall scuffs the wet grass once');
settings.cam = 5;
const sideFrame = frame();
check(sideFrame.field === grass && !sideFrame.prints, 'the same scuff stays put in Side');
runner.down = 0; frame(); runner.down = 1;
check(frame().prints > 0, 'another fall leaves a fresh mark');
settings.weather = 'day';
check(!frame().prints, 'the dry ground has no new wet divots');

// Only live play leaves marks. The same oblique heading is reused on a kick.
for (const team of [0,1]) {
  start(2, 'rain', { humans:[team === 0,team === 1] });
  D.goalKick(team, team ? 28 : 92, 24, 'penalty');
  T.M.cut.t = 1; T.M.players[0].down = 1;
  const a = frame(() => D.drawCut()), b = frame(() => D.drawCut());
  check(a.rotated && a.rotated === b.rotated && a.rotations === 1 && b.rotations === 0,
    'one rotation per diagonal kick for team ' + team);
  check(!a.prints && !b.prints, 'a cutaway cannot mark up the live field for team ' + team);
}

// A penalty reads the actual gust, not the base wind. For a central kick the
// camera looks along +x, so +/-y is right/left on screen.
D.view(844, 390);
start(2, 'rain');
D.goalKick(0, 88, 35, 'penalty');
T.M.cut.t = 1;
for (const y of [-5, 0, 5]) {
  T.M.goal.W = { x:0, y, mph:Math.abs(y)*2 };
  const shot = frame(() => D.drawCut());
  check(shot.drops > 0 && Math.sign(shot.direction) === Math.sign(y), 'rain and flag agree at the posts');
}
for (const reduced of [false, true]) {
  D.setRM(reduced);
  const cut = T.M.cut;
  cut.t = 0.08;
  check(frame().terraces > 1, 'both backdrops remain during entry');
  cut.t = 1;
  check(frame().terraces === 1, 'paint the unobstructed close-up once');
  cut.exit = 0.08;
  check(frame().terraces > 1, 'the pitch returns on exit');
  cut.exit = 0;
}
D.setRM(false);
// Follow a full-power 50-metre penalty upwards. No seam where the camera
// moves beyond the original top of the canvas.
start(2, 'night');
D.goalKick(0, 60, 35, 'penalty');
{
  const K = T.kick, c = T.M.cut, g = c.g;
  g.W = { x:18*0.44704, y:0, mph:18 };
  K.bandOf(g); K.strikeGoal(g, 1, 0);
  g.stage = 'flight'; g.tStrike = 1;
  c.t = g.tStrike + K.KICK.hitStop + g.X.t/2;
  const { wash } = frame(() => D.drawCut());
  check(wash.top < -10 && Math.abs(wash.top + wash.height - 390) < 0.01, 'tilt covers the whole sky');
  D.view(2560, 1440);
  const { canvas } = frame(() => D.drawCut()).wash;
  check(canvas === wash.canvas && canvas.width*canvas.height <= 1024*1024, 'resized lighting surface capped at 4 MiB');
  D.view(844, 390);
}
start(2, 'night', { headless:false, duels:'live' });
T.forceDuel('pass'); T.M.cut.t = 0.5;
check(frame(() => D.drawCut()).stamp === stamp, 'the passing close-up keeps the terrace');
T.matchday.state().weather = 'rain';
T.M.wind = { mph:10, a:Math.PI/2 };
for (const team of [0, 1]) {
  T.M.cut.own = team;
  check(frame(() => D.drawCut()).direction*(team ? -1 : 1) > 0, 'duel rain follows the player camera');
}
start(2, 'night', { headless:false, duels:'live' });
T.scrum(0, 50, 35);
for (let i = 0; i < 100; i++) T.update(T.STEP);
check(T.M.cut?.kind === 'scrum' && frame(() => D.drawCut()).stamp === stamp, 'the scrum has the same backdrop');
// A club's own ground, in the three pictures that give the stands a horizon and no camera: its fourth step's stands are higher than its third's, as they
// are in play (the review of #134: the two were the same there), and nobody else's county ground moves.
for (const [name, go] of [['a kick at goal', () => { D.goalKick(0, 88, 24, 'penalty'); T.M.cut.t = 1; }], ['a duel', () => { T.forceDuel('pass'); T.M.cut.t = 0.5; }],
  ['a scrum', () => { T.scrum(0, 50, 35); for (let i = 0; i < 100; i++) T.update(T.STEP); }]]) {
  const high = ground => { start(2, 'night', { headless:false, duels:'live' }); T.matchday.state().ground = ground; go(); return frame(() => D.drawCut()).back.h; };
  const club = [0, 1, 2, 3, 4].map(step => high(T.matchday.groundFor({ hc:{ ground:{ step, fill:0.9, home:0 } } }))), county = high({ ...T.matchday.groundFor({ hc:{ ground:{ step:2, fill:0.9, home:0 } } }), fill:null, home:null });
  check(club[3] > 1.3*club[2] && club[4] > 1.05*club[3] && county > club[2] && county < club[3], `${name}: a club's stands by step ${club.map(h => h.toFixed(1)).join(', ')}, a county final's ${county.toFixed(1)}`);
}

// Check the actual player path and draw count, including reuse of the atlas.
function play(weather) {
  reseed(927);
  for (const input of inputs) {
    input.keys.clear();
    Object.assign(input, { jx:0, jy:0, latPeak:null, aDown:false, bDown:false, cDown:false,
      aPressed:false, bPressed:false, cPressed:false, gest:null });
  }
  const before = rndCalls();
  start(2, weather);
  for (let i = 0; i < 900; i++) {
    bot(0);
    const { jx, jy } = inputs[0]; inputs[0].jx = jy; inputs[0].jy = -jx;
    T.update(T.STEP); D.render(T.STEP);
  }
  const m = T.M;
  return JSON.stringify([rndCalls() - before, m.clock, m.score, m.stats, m.ball.x, m.ball.y, m.ball.state,
    m.players.map(p => [p.x, p.y, p.vx, p.vy, p.down])]);
}
const baseline = play('day');
for (const weather of ['rain', 'night']) check(play(weather) === baseline, weather + ' leaves seeded play unchanged');

// The same crowd cue drives the scarves, including with sound off. Stays inside
// the scoring team's seats, never on the field, and stops when the cue expires.
Object.assign(settings, { presentation:false, sound:false, commentary:false, fieldCalls:false });
for (const team of [0, 1]) {
  start(2, team ? 'rain' : 'night', { headless:false });
  const m = T.M, p = m.players.find(p => p.team === team);
  Object.assign(m, { phase:'play', set:null });
  Object.assign(p, { x:60, y:35 });
  Object.assign(m.ball, { state:'held', carrier:p, x:p.x, y:p.y });
  T.sides.setCtrl(team, p);
  check(!frame().scarves.length, 'no reaction before play');
  T.matchday.event('break');
  for (const action of ['break', 'try']) {
    if (action === 'try') T.calls.scoreTry(p);
    const { back:b, scarves:s } = frame();
    check(b && s.length > 0 && s.length <= 9, 'restrained reaction for a ' + action);
    check(s.every(a => a.colour === m.kit[team].fill && a.y > b.y && a.y < b.y + b.h &&
      Math.floor((a.x - b.x)*2/b.w) === team), 'scarves stay in the right seats');
    if (action === 'break') {
      const q = m.players.find(q => q !== p && q.team === team);
      Object.assign(q, { x:60, y:42 });
      T.calls.doPass(p, q, { sure:true });
      check(frame().scarves.length > 0, 'a pass does not interrupt the reaction');
    }
    D.setRM(true);
    check(!frame().scarves.length, 'no movement in the stand in reduced motion');
    D.setRM(false);
    T.matchday.tick(4);
    check(!frame().scarves.length, 'reaction has finished');
  }
  T.matchday.end();
}
start(2, 'rain', { demo:true });
const menu = frame();
check(!menu.stamp && !menu.drops, 'the menu demo stays dry');
T.practice.start('defend');
const drill = frame();
check(!drill.stamp && !drill.drops, 'the training ground keeps its own backdrop');
console.log('Match conditions: ' + passed + ' checks passed');

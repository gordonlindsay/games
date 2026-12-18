// Optional timing audit. Run node tools/call-window.mjs 160 20 and again at 30 and 60.
// Alternate seeded Minis and Juniors halves. In each live opportunity,
// attempt a normal short pass after 0.4s, but only if the original runner is
// still the highlighted, unmarked target. No forced catches or match edits.
import assert from 'node:assert/strict';
const count = Number(process.argv[2] ?? 20), rate = Number(process.argv[3] ?? 60);
assert.ok(Number.isSafeInteger(count) && count >= 1 && [20,30,60].includes(rate),
  'Expected a positive number of halves and a frame rate of 20, 30 or 60 Hz');
const dt = 1/rate, delay = Math.round(0.4*rate);
process.env.SEED ??= '2501';
const { T, bot, reseed, kickBot, dropBot } = await import('./harness.mjs');
const { PROFILES, casualStep } = await import('./bot.mjs');
const D = T.debug, S = D.settings(), B = T.matchday;
Object.assign(S,{ played:10, cam:4, presentation:false, sound:false,
  hints:false, coach:false, fieldCalls:true });
const tally = { halves:0, calls:0, changed:0, alreadyPassed:0, tapped:0, directedToTarget:0, tapMisses:0 };
const taps = { minis:0, juniors:0 };
for (let i=0;i<count;i++) {
  D.releaseAll();
  reseed(59190+i);
  S.diff = 0; S.kids = i%2 === 0;
  assert.ok(D.startMatch(i%6,(i+1)%6,false));
  const m = T.M, d = B.state(), state = { wobT:0, defT:0, lag:0 }, input = T.sides.inputOf(0);
  d.weather='rain';
  assert.equal(m.kids,S.kids);
  assert.equal(T.sides.levelOf(0),0);
  let frame = 0, acc = 0, pending = null;
  function step() {
    if (m.tut) D.tutPlay();
    if (m.phase === 'menu') document.getElementById('p-tap').click();
    // Minis fixes the aim. The usual bot would wait forever for the arrow to turn.
    const cut = m.phase === 'cut' && m.cut;
    if (m.kids && cut?.kind === 'goal' && !cut.g.watch) {
      input.jx = input.jy = 0;
      (cut.g.type === 'drop' ? dropBot : kickBot)(cut,{aim:cut.g.aim});
    } else if (i%4 < 2) bot(0); else casualStep(PROFILES.casual,state);
    // The harness steers on Top. Convert its world direction for a behind view.
    if (S.cam && m.phase==='play') [input.jx,input.jy] = [input.jy,-input.jx];
    let tap = null;
    if (pending) {
      const { c,q } = pending.cue;
      const shown = d.cue === pending.cue && m.ball.carrier === c && !m.contact &&
        m.phase === 'play' && T.contact.shownPass(c);
      if (!shown || shown.to !== q || shown.marked || !B.cue(c,q)) {
        if (m.ball.f?.kind==='pass' && m.ball.f.target === q) tally.alreadyPassed++;
        else tally.changed++;
        pending = null;
      } else if (frame >= pending.at) {
        tap = q;
        input.aDown=false; input.aPressed=true;
        input.bPressed=input.bDown=input.cPressed=false;
        taps[m.kids ? 'minis' : 'juniors']++;
        tally.tapped++; pending = null;
      }
    }
    T.update(T.STEP);
    if (tap) {
      if (m.ball.f?.kind==='pass' && m.ball.f.target === tap) tally.directedToTarget++;
      else tally.tapMisses++;
    }
  }
  // As in boot.js, the match runs at its own pace but calls age in real time.
  while (!m.over && m.phase !== 'break' && frame < 600*rate) {
    if (m.stop > 0) { D.frameStep(dt); acc = 0; }
    else {
      acc += dt*T.clarity.matchPace();
      while (acc >= T.STEP) { step(); acc -= T.STEP; }
    }
    const previous = d.cue;
    B.tick(dt);
    frame++;
    if (d.cue && d.cue !== previous) {
      tally.calls++; pending = { cue:d.cue, at:frame+delay };
      assert.equal(T.contact.shownPass(d.cue.c).to,d.cue.q);
      assert.ok(B.cue(d.cue.c,d.cue.q));
    }
  }
  assert.equal(m.phase,'break',`Half ${i+1} stalled in ${m.cut?.kind || m.set?.kind || m.phase} at ${m.clock}s`);
  assert.ok(m.players.every(p=>Number.isFinite(p.x+p.y)));
  if (pending) tally.changed++; // Half-time ended the opportunity.
  tally.halves++; D.exitMatch();
}
console.log(JSON.stringify({rate,...tally,taps}));
if (count>=10) assert.ok(taps.minis>0 && taps.juniors>0, 'Expected at least one eligible tap at each difficulty');
assert.equal(tally.calls,tally.changed+tally.alreadyPassed+tally.tapped);
assert.equal(tally.tapMisses,0);

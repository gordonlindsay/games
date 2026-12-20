// node tools/whistles.mjs
// The referee's whistles at every stoppage, from AI v AI matches played headless (the spy hears every cue request; sfx() itself is silent headless).
// The owner, 2026-12-20: "Lacking whistle when there is kick off half time etc or a penalty or try etc". A probe of 12 matches on 61ecceb found 77 of
// 85 lineouts with no whistle. Offered a whistle at every stoppage: "Don't for every stoppage it's excessive", and he picked the ball into touch alone.
// So the ball into touch gets one pea from restartNow (src/match.js), a penalty its own blast, kick-offs and tries a pea, half time the long whistle;
// scrums, a held maul and drop-outs are quiet; and no step ever plays two whistles at once.
import assert from 'node:assert/strict';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const W = new Set(['whistle', 'penalty', 'long', 'fulltime']);
let fired = [];
globalThis.__sfxSpy = k => fired.push(k);
let passed = 0;
const ok = (c, m) => { assert.ok(c, m); passed++; };
const sets = {}, halves = [];
let doubles = 0, overs = 0;
for (let g = 0; g < 12; g++) {
  T.newMatch(g % 6, (g + 1) % 6, { cpuPlan:'team', headless:true, halfLen:240, diff:1, humans:[false, false], duels:'off' });
  const M = T.M; let n = 0, recent = [], cur = null;
  const close = () => { if (cur) (sets[cur.key] ??= []).push(cur.w); cur = null; };
  while (!M.over && n < 200000) {
    fired = []; const halfWas = M.half, setWas = M.set;
    T.update(T.STEP); n++;
    const whs = fired.filter(k => W.has(k));
    if (whs.length > 1) doubles++;
    recent.push([n, whs]); while (recent.length && n - recent[0][0] > 6) recent.shift();
    const s = M.set;
    if (s !== setWas) {
      close();
      if (s) cur = { key:s.kind + (s.label ? ':' + s.label.replace(/ [A-Z]{2,4}$/, '') : ''), w:recent.slice(0, -1).flatMap(r => r[1]).concat(whs) };
    } else if (cur) cur.w.push(...whs);
    if (M.half !== halfWas) halves.push(whs);
  }
  close(); if (M.over) overs++;
}
const all = (pre, k) => Object.entries(sets).filter(([key]) => key.startsWith(pre)).flatMap(([, v]) => v);
const each = (pre, test, what) => {
  const v = all(pre); ok(v.length > 0, `${pre}: some were played`);
  const bad = v.filter(w => !test(w)).length;
  ok(bad === 0, `${pre}: ${what} (${v.length - bad} of ${v.length})`);
};
const one = k => w => w.filter(x => x === k).length >= 1;
ok(overs === 12, 'every match finished');
ok(doubles === 0, `no step plays two whistles at once (${doubles})`);
each('lineout:Into Touch', one('whistle'), 'a pea when the ball goes into touch');
const none = w => !w.includes('whistle');
each('scrum:Knock-On', none, 'no pea for a knock-on scrum');
each('scrum:Held Up', none, 'no pea for a maul held up');
each('penalty', one('penalty'), 'a penalty blast for every penalty');
each('kickoff', one('whistle'), 'a pea before every kick-off');
each('try', one('whistle'), 'a pea for every try');
each('dropout', none, 'no pea for a 22 drop-out');
ok(all('lineout:Kick to Touch').every(w => !w.includes('whistle')), 'no second whistle for a penalty kicked to touch: the penalty blew, the boot is the cue');
ok(halves.length === 12 && halves.every(w => w.length === 1 && w[0] === 'long'), `half time: the long whistle alone (${JSON.stringify(halves)})`);

// After the hooter a dead ball ends the half: the long whistle, never a pea with it (the audit's "pea and long together")
T.newMatch(0, 1, { cpuPlan:'team', headless:true, halfLen:240, diff:1, humans:[false, false], duels:'off' });
const M = T.M; M.clock = 999; M.hooter = true; fired = [];
T.chase.restart('touchLoose', 0, 60, 0);
ok(M.half === 2 && fired.includes('long') && !fired.includes('whistle'), `a ball into touch after the hooter: half time on the long whistle alone (${fired.join(', ')})`);
console.log(`Whistles: ${passed} passed, 0 failed`);

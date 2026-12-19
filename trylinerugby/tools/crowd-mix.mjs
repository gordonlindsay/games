// The crowd's own automation around a try, a cheer and a groan, from the real game in the Node harness, for tools/browser.mjs to play through Chrome's bus
// (Node has no audio). Each case plays a moment of a match on the audio stand-in of tools/sound.mjs, as the game's frame does (the crowd's step, then the
// matchday director's), and writes down every value the game sets on the crowd bed (its swell, its stage's gain and tone, the murmur and the excited
// loop, the ground's mood) and every crowd sound it plays, timed from the moment (the try, the verdict, the turnover). Prints JSON; changes nothing.
// node tools/crowd-mix.mjs [root of another copy of the game]   (2026-12-19: the owner played build 13, "It still looks like a white noise cheer when I
// scored the try", and the review found nothing had measured the try with the director, which every match you play has)
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(process.argv[2] || fileURLToPath(new URL('../', import.meta.url)));
process.env.SEED = '5840';
const pcm = fs.readFileSync(path.join(root, 'tools/sound.mjs'), 'utf8');
const audio = vm.runInNewContext(pcm.slice(pcm.indexOf('const bad = []'), pcm.indexOf('const voiceNodes')) + ';({makeFake,bad})');
const { Ctx } = audio.makeFake();
globalThis.AudioContext = class extends Ctx {
  constructor() { super(); this.sampleRate = 48000; }
  createStereoPanner() { return this.node('pan', { pan:this.createGain().gain }); }
  createDelay() { return this.node('delay', { delayTime:this.createGain().gain }); }
};
const { T } = await import(path.join(root, 'tools/harness.mjs'));
const D = T.debug, S = D.settings(), B = T.matchday, A = T.sound;
const STEP = 0.05, LEAD = 3.5, AFTER = 6.5;                 // the frame's step; the seconds before the moment the render keeps, and after it
// the cases: whose ground (none: no director, as in AI v AI), late in a one-score game, and the moment
const CASES = [
  ...['none', 'club', 'club late', 'international', 'international late'].map(g => ({ ground:g, kind:'try' })),
  ...['none', 'club', 'international'].flatMap(g => ['convert', 'miss', 'break', 'groan', 'relief'].map(kind => ({ ground:g, kind }))),
];
const out = [];
for (const C of CASES) {
  const [ground, late] = C.ground.split(' '), director = ground !== 'none';
  Object.assign(S, { presentation:false, fieldCalls:false, played:7, sound:true, commentary:true });
  const teams = ground === 'international' ? T.teams.NATIONS.slice(0, 2) : T.teams.CLUBS.slice(0, 2);
  D.startMatch(...teams, false);
  if (!director) B.end();                                   // no director: the crowd stage sets the level alone, as in AI v AI
  const m = T.M, d = B.state(), c = A.ctx();
  if (d) d.weather = 'day';
  const heard = [];
  globalThis.__sfxSpy = k => { if (['roar', 'cheer', 'groan'].includes(k)) heard.push([c.currentTime, k]); };
  const home = m.players.find(p => p.team === 0), away = m.players.find(p => p.team === 1);
  m.phase = 'play'; m.cut = null; m.set = null;
  for (const p of m.players) Object.assign(p, { x:60, y:p.team === 0 ? 5 : 65, vx:0, vy:0, down:0, bind:null });
  if (late) { m.half = 2; m.clock = m.halfLen - 20; m.score = [3, 5]; }
  const carry = (p, x, vx) => { Object.assign(p, { x, y:35, vx }); Object.assign(m.ball, { state:'held', carrier:p, x, y:35, last:p.team, f:null }); };
  let bed = null;
  const step = () => {
    c.currentTime += STEP; A.frame();
    if (!bed && (bed = A.voices().find(v => v.key === 'bed'))) { bed.rouse = c.createGain(); bed.murmur = c.createGain(); }   // the recorded crowd's two loops, so their automation is written down too
    if (d) B.tick(STEP);
  };
  const run = s => { for (let i = 0; i < Math.round(s/STEP); i++) step(); };
  // before the moment: a home attack on the line at full cry (the try, the line break), at rest (a kick at goal), a home attack 3m out (lost: the groan),
  // an away one 3m from the home line (lost: the relief)
  if (C.kind === 'try') carry(home, 109, 6);
  else if (C.kind === 'break') carry(home, 104, 6);
  else if (C.kind === 'groan') carry(home, 107, 2);
  else if (C.kind === 'relief') carry(away, 13, -2);
  else { m.phase = 'set'; m.set = { kind:'goal', team:0, x:100, y:35 }; Object.assign(m.ball, { state:'dead', carrier:null, x:100 }); }
  run(LEAD + 3);
  if (C.kind === 'convert' || C.kind === 'miss') { m.cut = { kind:'goal', g:{ judged:false } }; run(2.5); }   // the kick in the air: the director hushes the ground
  const t0 = c.currentTime, e0 = A.crowd.excitement();
  if (C.kind === 'try') {                                   // the order the game has it (goal-kicks.js, scoreTry): the director's call, then the roar
    m.score[0] += 5; m.tries[0]++; m.phase = 'set'; m.set = { kind:'try', team:0, x:110, y:35 }; Object.assign(m.ball, { state:'dead', carrier:null, x:110 });
    B.event('try', 0); A.sfx('roar');
  } else if (C.kind === 'convert' || C.kind === 'miss') {   // the verdict (goal-kicks.js, settleGoal)
    m.cut.g.judged = true; if (C.kind === 'convert') m.score[0] += 2;
    B.event(C.kind, 0); A.sfx(C.kind === 'convert' ? 'cheer' : 'groan');
  } else if (C.kind === 'break') { B.event('break', 0); A.sfx('cheer'); }   // edge.js, lineBroken: the director's swell, then the cheer
  else if (C.kind === 'groan') { carry(away, 107, -2); B.event('turnover', 1); }   // the crowd's own step says the groan
  else { carry(home, 13, 2); B.event('turnover', 0); }      // and the relief, a cheer
  run(AFTER);
  if (C.kind === 'convert' || C.kind === 'miss') m.cut = null;
  const P = { swell:bed.swell.gain, crowd:bed.crowd.gain, tone:bed.tone.frequency, rouse:bed.rouse.gain, murmur:bed.murmur.gain, mood:bed.mood && bed.mood.gain };
  const from = t0 - LEAD, params = {};
  for (const [k, p] of Object.entries(P)) {
    if (!p) continue;
    let init = p.value;                                     // a value before the window: the last one set (the approach is long enough for every glide to settle)
    const ev = [];
    for (const e of p.log) { const t = e[0] === 'cancel' ? e[1] : e[2]; if (t < from) { if (e[0] !== 'cancel') init = e[1]; } else ev.push(e[0] === 'cancel' ? ['cancel', t - from] : [e[0], e[1], t - from, ...e.slice(3)]); }
    params[k] = { init, ev };
  }
  out.push({ name:C.ground + ' ' + C.kind, ground:director ? ground : null, kind:C.kind, at:LEAD, e:e0, mood:d ? d.mood : null,
    sounds:heard.filter(([t]) => t >= t0 - 1e-9).map(([t, k]) => [t - from, k]), params });
  globalThis.__sfxSpy = null;
  D.exitMatch(); A.off();
}
if (audio.bad.length) { console.error('a value a browser would refuse: ' + JSON.stringify(audio.bad.slice(0, 3))); process.exit(1); }
console.log(JSON.stringify(out));

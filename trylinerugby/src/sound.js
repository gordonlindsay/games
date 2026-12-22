/* =========================================================
   Sound: recordings where there are good ones, and every effect also built here from layers of Web Audio oscillators and
   filtered noise. It starts after a tap.

   A sound is a voice: a small graph with its own gain, gone when its time is up. The recordings (assets/sounds: ElevenLabs and CC0, with sources
   listed in assets/sounds/LICENCES.md) are fetched
   and decoded once, after the first tap, in the background.
   Until a sound's recording is in, or if it cannot be had (offline on a first visit, a failed fetch or decode), its recipe in
   SND plays instead, so nothing goes silent. Every voice runs into one bus (a low cut for what a phone speaker cannot play,
   a top cut, a limiter, a trim and a hard ceiling), so nothing can clip however many play at once.
   Variation is Math.random (which take, its speed and level), and only once a real context is running: the game's rnd() is
   never used, and headless runs, Sound Off and a page with no audio fetch nothing and draw nothing at all.
   The sound test page loads this very file; soundRender draws a sound silently so it can be measured.
   ========================================================= */
const SOUND = {
  highpass:75, lowpass:11000,                                // the bus: a phone cannot play under the first, and over the second is only hiss
  limiter:{ threshold:-12, knee:6, ratio:12, attack:0.003, release:0.16 },
  trim:0.62,                                                 // takes back the make-up gain a compressor adds by itself. Every level below sits under this
  ceiling:[0.62, 0.89],                                      // the curve after it: straight up to the first, bending so nothing passes the second
  maxNodes:120, maxVoices:14, reserve:24,                    // live nodes the voices may hold (the bus's six are not counted), and room kept for the largest recipe
  level:{ whistle:1, penalty:1, long:1, fulltime:1, magnet:1, teamsheet:1, message:1, press:1, applause:1, horn:0.55, kick:1.2, kickoff:1.55, strike:1.2, post:1.25, pass:2, catch:0.9, fumble:0.45, bounce:1, tackle:0.72, hit:1.35, whiff:1.25, trip:1.5, whoosh:0.6, tick:6.5, tap:1.7, gather:1.6, roar:0.85, cheer:0.55, groan:0.58 },   // one number a sound: what the ears ask for goes here
  wakeTries:3, wakeGap:0.4, pendAge:0.25,                    // taps a stuck context gets before it is rebuilt (iOS can leave one stuck), their spacing, and how stale a held sound may be
  // the crowd's loudness, recording and recipe alike. 3.2 (1 before, about 10 dB quieter) since the owner played build 13 on 2026-12-19: "the new sounds have
  // loaded, or well, some of them have ... the sounds I'm not really hearing": the bed sat about 20 dB under the effects, near silent on a phone speaker.
  // The roar went from 0.6 to 0.85 with it, so a try still stands 6 dB over the crowd at full cry (tools/browser.mjs measures both)
  bed:{ peak:3.2, fadeIn:1.6, fadeOut:0.35 },
  // the recipe only, where its recording came in louder: dB up, so a cold cache or a failed file sounds as loud as the recording it stands in for.
  // The owner's takes of 2026-12-20 (61ecceb) measured 2.4 to 3.9 dB over their recipes, the magnet 8.4 to 10.4, in tools/browser.mjs (local Chrome, then CI)
  lift:{ tackle:10**(3.1/20), trip:10**(2.8/20), whiff:10**(3.45/20), magnet:10**(9.4/20) },
  // the fewest seconds between two of the same sound: past this they only pile up. Unlisted: 0.03
  gap:{ penalty:0.6, fulltime:1, applause:1, message:0.35, magnet:0.07, roar:0.9, cheer:0.6, groan:0.6, long:0.5, horn:0.5, whistle:0.12, post:0.1, tick:0.05, tap:0.04, catch:0.05, bounce:0.05, pass:0.04, gather:0.25 },
  // which sound gives way when there are too many: the lowest first, then the oldest. A voice is never cut for a lesser one
  rank:{ whistle:3, penalty:3, fulltime:3, applause:2, long:3, horn:3, roar:2, cheer:2, groan:2, strike:2, post:2, hit:2, kick:2, kickoff:2, tackle:2 },
  // a recording each time: how far its speed may move either way (pitch with it). Unlisted: 0.04
  vary:{ fulltime:0.01, long:0.02, penalty:0.02, message:0, pass:0.07, whoosh:0.07, whiff:0.07, bounce:0.05, roar:0.02, cheer:0.02, groan:0.02, post:0.015 },
  // the crowd bed under a roar or a cheer: [up, hold, back, full]. It goes to up from a crowd at rest and to full from a crowd at full cry (the excitement at 1),
  // in between by the excitement (bedSwellTo), over a quarter of a second; holds so many seconds; settles back to 1 over so many.
  // The roar's up was 2.2 until 2026-12-19: over a bed 10 dB louder it brought the crowd's own loops level with the roar, the wash the owner heard as "a white
  // noise cheer". Then 1.4 from any crowd, until the review of 2026-12-19 measured the try with the matchday director: a try is scored at full cry, and a crowd
  // at full cry lifted 1.4 more left the roar under 6 dB clear of it. Hence full. The swell is the crowd's rise to meet the roar or the cheer, and a crowd
  // already at full cry has no rise left: its loops give way instead, a sidechain's dip, while the recording (the same crowd erupting) carries the moment.
  // Under a roar it dips to 0.8; under a cheer to 0.5, since a cheer is quieter than the crowd at full cry it may play over (a line break 5m out was 2.8 dB
  // under it with no director). From rest it still rises, as at a drop goal from range or the booth's welcome at an international ground. The cheer's up is
  // 1.35 (1.6 until the review): a conversion's cheer with no director stood only 3.3 dB over the crowd rising under it. tools/browser.mjs measures them all
  swell:{ roar:[1.4, 1.4, 2.4, 0.8], cheer:[1.35, 0.7, 1.6, 0.5] },
  // The crowd's excitement, 0 to 1, read from the play every frame (crowdTarget, crowdStep): the owner, 2026-12-19, "Home crowd growing louder when running towards tryline".
  // far, near, line: metres from the line the carrier attacks. Nothing beyond far, build[0] by near (the 22), build[1] by line (the 5m), 1 on the line itself.
  // pace: forward speed in m/s that adds all of pace[1]; clear: a run with nobody standing in front of him (a line break). Both count more the nearer the line.
  // away: the share of that an away attack builds; its own measure is the home crowd's tension, which darkens the tone and takes up to tense of the level off.
  // rise, fall: seconds to move most of the way up and down; sink: the fall when an attack near the line is lost. lost: how near the line it must have been,
  // groan: how excited it must have got, for the groan (a home attack) or the relief (an away one). joy: held for after seconds once the home side scores.
  // gain: the bed's level at 0 and at 1 where the matchday director does not set it; tone: its low-pass in Hz at 0 and at 1; dip: the level for sink seconds after a lost attack
  // rouse: the recorded crowd's excited loop over its murmur (the owner, 2026-12-19: "Yes make new recordings"). Silent up to rouse[0] of the excitement,
  // rouse[1] of it at 1, and the murmur under it down to rouse[2] there: an equal-power crossfade, so the excited crowd takes over rather than the murmur growing.
  // With the bed 10 dB up (bed.peak, 2026-12-19) the build is a little narrower, so the roar still clears it: gain[1] 1.75 to 1.4 and rouse[1] 1 to 0.7. At rest
  // the crowd is 10 dB louder, at full cry about 5 dB, and the excitement still adds about 7 dB, the tone opening with it
  crowd:{ far:50, near:22, line:5, build:[0.2, 0.65], pace:[8, 0.12], clear:0.2, away:0.45, tense:0.3,
    rise:0.3, fall:0.9, sink:0.2, sinkFor:1.6, lost:10, groan:0.4, joy:0.55, after:2.6,
    gain:[0.85, 1.4], tone:[3200, 12000], q:0.707, dip:0.65, glide:0.12, every:0.08, rouse:[0.15, 0.7, 0.5] },
  loadTries:3, loadGap:20,                                   // a recording that failed is asked for again at a later tap, this many times, this many seconds apart
};
// the key every sfx() call uses, and the name on the sound test page, in the page's order
const SOUND_NAMES = {
  whistle:'Pea Whistle', penalty:'Penalty', long:'Half Time', fulltime:'Full Time', horn:'Stadium Hooter', kick:'Kick', kickoff:'Kick-off', strike:'Goal Strike', post:'Post Clang',
  pass:'Pass', catch:'Catch', fumble:'Fumble', bounce:'Ball Bounce', tackle:'Tackle', hit:'Big Hit', whiff:'Whiff', trip:'Trip', whoosh:'Whoosh',
  tick:'Tick', tap:'Menu Tap', gather:'Gather', roar:'Crowd Roar', cheer:'Cheer', groan:'Groan',
  magnet:'Selection Magnet', teamsheet:'Team Sheet', message:'New Message', press:'Newspaper', applause:'Changing Room Applause',
};
// These cues use synthesis only. All other effects keep a recipe for a cold cache or a failed decode.
const SOUND_SYNTH = ['kickoff', 'tick', 'tap', 'gather'];
// The recordings, by key: [file in assets/sounds, seconds of sound in it, and for the crowd's loops the seconds of margin either side of it], a take each.
// rouse is no sound of its own: the excited crowd's loop, layered over the bed's recording as a home attack nears the line (bedRouse).
// Written by tools/sound-make.py
// sound-make: files from here
const SOUND_FILES = {
  tackle:[['tackle-0.94ebd990d0.m4a', 0.512], ['tackle-1.bbbd884213.m4a', 0.512], ['tackle-2.b310d80a3d.m4a', 0.512]],
  pass:[['pass-0.eda535ea0d.m4a', 0.149333], ['pass-1.7d682e84aa.m4a', 0.128], ['pass-2.db65b252be.m4a', 0.106667]],
  catch:[['catch-0.346604bd67.m4a', 0.128], ['catch-1.5eccddc419.m4a', 0.149333], ['catch-2.c43b8d2ef3.m4a', 0.149333]],
  kick:[['kick-0.9a118871ed.m4a', 0.256], ['kick-1.706e4e8a8c.m4a', 0.256], ['kick-2.47e47014a3.m4a', 0.256]],
  bounce:[['bounce-0.c8f19a6d27.m4a', 0.213333], ['bounce-1.bb9ee801f9.m4a', 0.213333], ['bounce-2.cc6b8ddeb1.m4a', 0.213333]],
  whoosh:[['whoosh-0.95de910210.m4a', 0.106667], ['whoosh-1.a734fa8a5b.m4a', 0.106667], ['whoosh-2.ff9a60a1b9.m4a', 0.170667]],
  whistle:[['whistle-0.67c69302ac.m4a', 0.704], ['whistle-1.53bace36f8.m4a', 0.704], ['whistle-2.8f8bd798fb.m4a', 0.704]],
  penalty:[['penalty-0.585a4775cb.m4a', 1.216], ['penalty-1.41d3f63118.m4a', 1.216], ['penalty-2.f75c3ec07d.m4a', 1.216]],
  long:[['long-0.1240b940b6.m4a', 2.005333], ['long-1.9cf7028420.m4a', 2.005333]],
  fulltime:[['fulltime-0.da955762dc.m4a', 3.008], ['fulltime-1.ae57c858da.m4a', 3.008]],
  horn:[['horn-0.5e853d6325.m4a', 1.514667], ['horn-1.7645b61949.m4a', 1.514667]],
  hit:[['hit-0.f8d1db3a62.m4a', 0.704], ['hit-1.3c01e0fe72.m4a', 0.704], ['hit-2.adc29b1ccc.m4a', 0.704]],
  trip:[['trip-0.3dc5215935.m4a', 0.512], ['trip-1.e895eb10ec.m4a', 0.512]],
  whiff:[['whiff-0.4a9624762e.m4a', 0.405333], ['whiff-1.654ebb1e1e.m4a', 0.405333]],
  magnet:[['magnet-0.e54654ff90.m4a', 0.512], ['magnet-1.f5df56e12d.m4a', 0.512]],
  teamsheet:[['teamsheet-0.daae1652a9.m4a', 0.704]],
  message:[['message-0.b82f0cfab5.m4a', 0.618667]],
  press:[['press-0.35774eb4d6.m4a', 0.917333]],
  applause:[['applause-0.c3c5e9423c.m4a', 2.517333], ['applause-1.613545be8f.m4a', 2.517333]],
  bed:[['bed-0.b941174b4f.m4a', 10.048, 0.042667]],
  rouse:[['rouse-0.3ea284e6c9.m4a', 12.394667, 0.042667]],
  roar:[['roar-0.ae5bd64390.m4a', 4.8], ['roar-1.b456386e7f.m4a', 4.608]],
  cheer:[['cheer-0.76aed0cb0d.m4a', 2.410667], ['cheer-1.2d866df7b6.m4a', 2.410667]],
  groan:[['groan-0.0193c6ee97.m4a', 2.154667], ['groan-1.ce07fc81c5.m4a', 2.154667]],
  strike:[['strike-0.ef07d6d4dc.m4a', 0.426667], ['strike-1.4335da66d0.m4a', 0.405333]],
  post:[['post-0.533a9c8f66.m4a', 1.002667], ['post-1.fc3534fe13.m4a', 1.002667]],
  fumble:[['fumble-0.f004113141.m4a', 0.512], ['fumble-1.f7b3380943.m4a', 0.512]],
};
// sound-make: files to here
const SOUND_BASE = 'assets/sounds/';
const SAMPLE = { state:'idle', bufs:{}, tries:0, at:-1e9 };   // bufs: file -> { buf, lead } once decoded
let AC = null, NOISE = null, PINK = null, BUS = null, BED = null, soundUnlocked = false, soundWakes = 0, soundWakeAt = -1;
const VOICES = [], soundPend = [], soundLast = {};

/* ---------- the parts every recipe is made of ---------- */
const sndVary = (x, pct) => x*(1 + (Math.random()*2 - 1)*pct);
function sndNoiseMake(a) {                                   // two and a half seconds of white and of pink (warmer: the crowd), made once and looped from a random point
  if (NOISE) return;
  const n = Math.floor(a.sampleRate*2.5), w = a.createBuffer(1, n, a.sampleRate), p = a.createBuffer(1, n, a.sampleRate), wd = w.getChannelData(0), pd = p.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) {
    const x = Math.random()*2 - 1;
    wd[i] = x; b0 = 0.99765*b0 + x*0.0990460; b1 = 0.96300*b1 + x*0.2965164; b2 = 0.57000*b2 + x*1.0526913;
    pd[i] = (b0 + b1 + b2 + x*0.1848)*0.2;
  }
  NOISE = w; PINK = p;
}
function sndCeiling() {                                      // straight to the knee, then a bend to the ceiling. An odd length, so silence stays exactly silence
  const [k, c] = SOUND.ceiling, n = 2049, out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i/(n - 1)*2 - 1, m = Math.abs(x); out[i] = Math.sign(x)*(m <= k ? m : k + (c - k)*Math.tanh((m - k)/(c - k))); }
  return out;
}
function sndBus(a) {
  const input = a.createGain(), hp = a.createBiquadFilter(), lp = a.createBiquadFilter(), lim = a.createDynamicsCompressor(), trim = a.createGain(), top = a.createWaveShaper(), L = SOUND.limiter;
  hp.type = 'highpass'; hp.frequency.value = SOUND.highpass; hp.Q.value = 0.5;
  lp.type = 'lowpass'; lp.frequency.value = SOUND.lowpass; lp.Q.value = 0.5;
  lim.threshold.value = L.threshold; lim.knee.value = L.knee; lim.ratio.value = L.ratio; lim.attack.value = L.attack; lim.release.value = L.release;
  trim.gain.value = SOUND.trim; top.curve = sndCeiling();
  input.connect(hp); hp.connect(lp); lp.connect(lim); lim.connect(trim); trim.connect(top); top.connect(a.destination);
  return { input };
}
function sndVoice(a, into, key) {
  const out = a.createGain(), t = a.currentTime + 0.002;
  out.gain.value = (SOUND.level[key] == null ? 1 : SOUND.level[key])*sndVary(1, 0.06); out.connect(into);
  return { a, t, key, out, nodes:[out], srcs:[], end:t, rank:SOUND.rank[key] || 1, born:t };
}
const sndAdd = (V, node) => { V.nodes.push(node); return node; };
function sndRun(V, src, t0, t1, offset) {                    // a source starts and stops on time, and the voice lasts as long as its last one
  if (offset == null) src.start(t0); else src.start(t0, offset);
  src.stop(t1 + 0.02); V.srcs.push(src); V.end = Math.max(V.end, t1 + 0.03);
}
function sndEnv(p, t0, peak, att, dur) {                     // up fast, then the long fall a struck thing makes: 60 dB down by the end of dur
  const top = Math.max(peak, 0.0002);
  p.setValueAtTime(top*0.001, t0); p.linearRampToValueAtTime(top, t0 + att); p.exponentialRampToValueAtTime(top*0.001, t0 + Math.max(dur, att + 0.004));
}
function sndCurve(p, t0, pts, scale) {                       // [seconds, level] by straight lines, and an exponential fall into the last: a swell
  p.setValueAtTime(Math.max(0.0001, pts[0][1]*scale), t0 + pts[0][0]);
  pts.slice(1).forEach(([s, v], i) => { const at = t0 + s, x = Math.max(0.0001, v*scale); if (i === pts.length - 2) p.exponentialRampToValueAtTime(x, at); else p.linearRampToValueAtTime(x, at); });
}
// { type, f, to, glide, at, dur, peak, att, det, dest, curve } one oscillator through its own gain
function sndTone(V, o) {
  const a = V.a, t0 = V.t + (o.at || 0), osc = sndAdd(V, a.createOscillator()), g = sndAdd(V, a.createGain());
  osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t0);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + (o.glide || o.dur));
  if (o.det) osc.detune.value = o.det;
  if (o.curve) sndCurve(g.gain, t0, o.curve, o.peak); else sndEnv(g.gain, t0, o.peak, o.att || 0.004, o.dur);
  osc.connect(g); g.connect(o.dest || V.out);
  sndRun(V, osc, t0, t0 + o.dur);
  return osc;
}
// { white, kind, f, to, q, at, dur, peak, att, dest, curve } noise through one filter and its own gain
function sndBurst(V, o) {
  const a = V.a, t0 = V.t + (o.at || 0), src = sndAdd(V, a.createBufferSource()), f = sndAdd(V, a.createBiquadFilter()), g = sndAdd(V, a.createGain());
  src.buffer = o.white ? NOISE : PINK; src.loop = true;
  f.type = o.kind || 'bandpass'; f.frequency.setValueAtTime(o.f, t0); f.Q.value = o.q || 0.7;
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t0 + (o.glide || o.dur));
  if (o.curve) sndCurve(g.gain, t0, o.curve, o.peak); else sndEnv(g.gain, t0, o.peak, o.att || 0.002, o.dur);
  src.connect(f); f.connect(g); g.connect(o.dest || V.out);
  sndRun(V, src, t0, t0 + o.dur, Math.random()*2);
}
function sndFilter(V, kind, f, q, dest) { const n = sndAdd(V, V.a.createBiquadFilter()); n.type = kind; n.frequency.value = f; n.Q.value = q; n.connect(dest || V.out); return n; }
function sndLfo(V, type, rate, depth, into, t1) {            // a slow oscillator moving a parameter
  const l = sndAdd(V, V.a.createOscillator()), g = sndAdd(V, V.a.createGain());
  l.type = type; l.frequency.value = rate; g.gain.value = depth; l.connect(g); g.connect(into);
  sndRun(V, l, V.t, t1);
  return l;
}

/* A pea whistle: a tone near 2.8 kHz, with the pea rattling its pitch and level together about 36 times a second, and the breath behind it.
   blasts: [start, length] in seconds. The rattle speeds up as the blast goes, and differs each time. */
function sndPea(V, blasts, level) {
  const a = V.a, t = V.t, f0 = sndVary(2800, 0.03), [lastAt, lastLen] = blasts[blasts.length - 1], t1 = t + lastAt + lastLen;
  const env = sndAdd(V, a.createGain()), body = sndAdd(V, a.createGain()), tone = sndAdd(V, a.createOscillator()), over = sndAdd(V, a.createOscillator()), overG = sndAdd(V, a.createGain());
  body.gain.value = 0.68; body.connect(env); env.connect(V.out);
  tone.type = 'sine'; over.type = 'sine'; over.frequency.value = f0*2.01; overG.gain.value = 0.1;
  tone.connect(body); over.connect(overG); overG.connect(body);
  env.gain.setValueAtTime(0.0001, t);
  tone.frequency.setValueAtTime(f0, t);
  const pea = sndLfo(V, 'triangle', 36, f0*0.042, tone.frequency, t1);
  const am = sndAdd(V, a.createGain()); am.gain.value = 0.32; pea.connect(am); am.connect(body.gain);
  for (const [at, len] of blasts) {
    const s = t + at, e = s + len;
    env.gain.setValueAtTime(0.0001, s); env.gain.linearRampToValueAtTime(level, s + 0.014); env.gain.linearRampToValueAtTime(level*0.86, e - 0.045); env.gain.exponentialRampToValueAtTime(0.0001, e);
    tone.frequency.setValueAtTime(f0*0.94, s); tone.frequency.exponentialRampToValueAtTime(f0, s + 0.03);   // the note scoops up as the breath arrives
    tone.frequency.setValueAtTime(f0, e - 0.05); tone.frequency.exponentialRampToValueAtTime(f0*0.965, e);  // and sags as it goes
    pea.frequency.setValueAtTime(sndVary(33, 0.1), s); pea.frequency.linearRampToValueAtTime(sndVary(42, 0.1), e);
  }
  sndRun(V, tone, t, t1); sndRun(V, over, t, t1);
  // the breath: noise on the same note, through the same envelope
  const br = sndAdd(V, a.createBufferSource()), brF = sndAdd(V, a.createBiquadFilter()), brG = sndAdd(V, a.createGain());
  br.buffer = NOISE; br.loop = true; brF.type = 'bandpass'; brF.frequency.value = f0; brF.Q.value = 3; brG.gain.value = 0.55;
  br.connect(brF); brF.connect(brG); brG.connect(body);
  sndRun(V, br, t, t1, Math.random()*2);
}
/* A crowd: three bands of pink noise and a few low voices through one formant, all under one swell, wavering so it never sits still.
   o: { curve, peak, bands:[[f, to, q, level]], voices:[f, to], formant:[f, to, q], voice, wobble:[rate, depth] } */
function sndCrowd(V, o) {
  const a = V.a, T = o.curve[o.curve.length - 1][0], t1 = V.t + T;
  const swell = sndAdd(V, a.createGain()), waver = sndAdd(V, a.createGain());
  waver.gain.value = 1; waver.connect(swell); swell.connect(V.out);
  sndCurve(swell.gain, V.t, o.curve.map(([s, v], i) => [i && i < o.curve.length - 1 ? s*sndVary(1, 0.06) : s, v]), o.peak);
  sndLfo(V, 'sine', sndVary(o.wobble[0], 0.2), o.wobble[1], waver.gain, t1);
  for (const [f, to, q, level] of o.bands) sndBurst(V, { f:sndVary(f, 0.06), to:to && sndVary(to, 0.06), q, at:0, dur:T, peak:level, att:0.02, dest:waver,
    curve:[[0, 1], [T*0.97, 1], [T, 0.01]] });
  if (o.voices) {
    const form = sndFilter(V, 'bandpass', o.formant[0], o.formant[2], waver);
    form.frequency.setValueAtTime(o.formant[0], V.t); form.frequency.exponentialRampToValueAtTime(o.formant[1], t1);
    const f0 = sndVary(1, 0.05);
    [0.92, 1, 1.09].forEach((m, i) => sndTone(V, { type:'sawtooth', f:o.voices[0]*f0*m, to:o.voices[1]*f0*m, dur:T, peak:o.voice, det:(i - 1)*9, dest:form, curve:[[0, 1], [T*0.97, 1], [T, 0.01]] }));
  }
}
function sndPat(V, at, f, peak) {                            // leather on a hand
  sndTone(V, { f, to:f*0.56, at, dur:0.055, peak });
  sndBurst(V, { white:true, f:1300, q:1.1, at, dur:0.028, peak:peak*0.42 });
}

/* ---------- the recordings ---------- */
function sndDecode(a, ab) {                                  // the promise form, or the callback form an older Safari has
  return new Promise((ok, no) => { try { const p = a.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); } catch (e) { no(e); } });
}
// Where the sound starts. Each file is AAC with 1024 samples of the encoder's priming at 48 kHz, and a whole number of 1024-sample frames
// long, so a decoder that kept the priming (one that ignores the MP4's edit list) hands back exactly one frame more than the table's length
const sndLead = (buf, d) => (buf.duration - d > 512/48000 ? 1024/48000 : 0);
function sndLoad() {                                         // the first gesture starts the load, later gestures retry only missing files
  const a = AC;
  if (!a || SAMPLE.state !== 'idle' || typeof fetch !== 'function' || typeof a.decodeAudioData !== 'function') return;
  const todo = [], len = {}, priority = {};
  for (const rows of Object.values(SOUND_FILES)) rows.forEach(([f, d, m], i) => {
    if (SAMPLE.bufs[f]) return;
    len[f] = d + 2*(m || 0);
    priority[f] = i;
    todo.push(f);
  });
  if (!todo.length) { SAMPLE.state = 'done'; return; }
  const now = performance.now();
  if (SAMPLE.tries >= SOUND.loadTries || now - SAMPLE.at < SOUND.loadGap*1000) return;   // offline, say: the recipes play, and a later tap asks again
  SAMPLE.state = 'loading'; SAMPLE.tries++; SAMPLE.at = now;
  // Give each effect one take before fetching alternates. A slow file must not block all the other cues on a phone.
  todo.sort((x, y) => priority[x] - priority[y]);
  async function loadNext() {
    while (todo.length) {
      const f = todo.shift();
      let timer;
      const abort = typeof AbortController === 'function' ? new AbortController() : null;
      try {
        const deadline = new Promise((_, reject) => {
          timer = setTimeout(() => { if (abort) abort.abort(); reject(new Error('Audio timed out')); }, 12000);
        });
        const load = fetch(SOUND_BASE + f, abort ? { signal:abort.signal } : {})
          .then(r => { if (!r.ok) throw new Error('no ' + f); return r.arrayBuffer(); })
          .then(ab => sndDecode(a, ab));
        const buf = await Promise.race([load, deadline]);
        SAMPLE.bufs[f] = { buf, lead:sndLead(buf, len[f]) };
      } catch (_) { /* This take stays on its fallback until the next retry. */ }
      finally { clearTimeout(timer); }
    }
  }
  Promise.all(Array.from({ length:Math.min(4, todo.length) }, () => Promise.resolve().then(loadNext)))
    .then(() => { SAMPLE.state = Object.keys(len).every(f => SAMPLE.bufs[f]) ? 'done' : 'idle'; });
}
const soundTakes = k => (SOUND_FILES[k] || []).filter(([f]) => SAMPLE.bufs[f]).map(([f, d, m]) => [SAMPLE.bufs[f], d, m || 0]);
const sndHas = k => (SOUND_FILES[k] || []).some(([f]) => SAMPLE.bufs[f]);
function sndSample(V, k, amt, take) {                              // a recording: one of its takes, a little faster or slower, louder or softer, each time. False when none is in
  const takes = soundTakes(k);
  if (!takes.length) return false;
  // A debut and a farewell have distinct applause. Match by file, even if an earlier take has yet to decode.
  const specific = take != null && SOUND_FILES[k][take];
  const [b, d] = (specific && takes.find(([b]) => b === SAMPLE.bufs[specific[0]])) || takes[Math.floor(Math.random()*takes.length)];
  const src = sndAdd(V, V.a.createBufferSource());
  let rate = sndVary(1, SOUND.vary[k] == null ? 0.04 : SOUND.vary[k]), gain = sndVary(1, 0.08);
  if (k === 'bounce') { gain *= 0.45 + 0.55*amt; rate *= 1 + (1 - amt)*0.15; }   // a smaller hop: softer and a little higher, as the recipe
  src.buffer = b.buf; src.playbackRate.value = rate; V.out.gain.value *= gain;
  src.connect(V.out);
  sndRun(V, src, V.t, V.t + d/rate, b.lead);
  return true;
}

/* ---------- the recipes. V is the voice, amt how hard (only the bounce uses it) ---------- */
const SND = {
  whistle(V) { sndPea(V, [[0, sndVary(0.3, 0.1)]], 0.13); },
  penalty(V) { sndPea(V, [[0, sndVary(0.94, 0.04)]], 0.15); },
  long(V) { sndPea(V, [[0, sndVary(1.48, 0.05)]], 0.13); },
  fulltime(V) { sndPea(V, [[0, 0.21], [0.4, 0.25], [0.96, sndVary(1.5, 0.04)]], 0.13); },
  horn(V) {                                                  // a stadium hooter: two detuned reeds and a fifth, opening up as it sounds
    const f = sndVary(185, 0.02), T = sndVary(1, 0.04), form = sndFilter(V, 'lowpass', 600, 0.9), curve = [[0, 0], [0.07, 1], [T*0.82, 0.86], [T, 0.01]];
    form.frequency.setValueAtTime(600, V.t); form.frequency.exponentialRampToValueAtTime(1500, V.t + 0.14);
    sndTone(V, { type:'sawtooth', f:f*0.97, to:f, glide:0.08, dur:T, peak:0.15, curve, dest:form });
    sndTone(V, { type:'sawtooth', f:f*0.97, to:f, glide:0.08, dur:T, peak:0.15, det:7, curve, dest:form });
    sndTone(V, { type:'sawtooth', f:f*1.455, to:f*1.5, glide:0.08, dur:T, peak:0.09, det:-5, curve, dest:form });
  },
  kick(V) {                                                  // the boot's thump, a knock a small speaker can play, the leather's slap, and air as it leaves
    sndTone(V, { f:sndVary(135, 0.08), to:52, dur:0.16, peak:0.55 });
    sndTone(V, { type:'triangle', f:sndVary(340, 0.08), to:170, dur:0.06, peak:0.5 });
    sndBurst(V, { white:true, f:sndVary(2300, 0.1), q:1.1, dur:0.035, peak:0.32, att:0.001 });
    sndBurst(V, { white:true, f:1400, to:2600, q:0.9, at:0.02, dur:0.16, att:0.02, peak:0.05 });
  },
  kickoff(V) {
    // The boot compresses the ball. Keep the contact short, with a little texture for phone speakers.
    const pitch = sndVary(1, 0.045);
    sndTone(V, { f:154*pitch, to:102*pitch, glide:0.018, dur:0.125, peak:0.36, att:0.003 });
    sndBurst(V, { f:255*pitch, to:170*pitch, q:1.18, dur:0.17, peak:1.73, att:0.003 });
    sndBurst(V, { f:690*pitch, to:420*pitch, q:0.92, dur:0.101, peak:1.07, att:0.0015 });
    sndBurst(V, { f:1580*pitch, q:0.85, dur:0.055, peak:0.65, att:0.001 });
    sndBurst(V, { f:870*pitch, to:405*pitch, q:0.75, at:0.007, dur:0.187, peak:0.33, att:0.016 });
  },
  strike(V) {                                                // the same with more of everything, and a longer flight away
    sndTone(V, { f:sndVary(115, 0.06), to:44, dur:0.17, peak:0.58 });
    sndTone(V, { type:'triangle', f:sndVary(285, 0.06), to:140, dur:0.08, peak:0.6 });
    sndBurst(V, { white:true, f:sndVary(1900, 0.1), q:0.9, dur:0.05, peak:0.5, att:0.001 });
    sndTone(V, { f:sndVary(720, 0.05), to:640, dur:0.09, peak:0.05 });
    sndBurst(V, { white:true, f:1100, to:2800, q:0.8, at:0.02, dur:0.34, att:0.03, peak:0.07 });
  },
  post(V) {                                                  // a ball's dull thud, then a metal tube ringing: partials that do not line up, the high ones gone first
    const f = sndVary(830, 0.05);
    sndTone(V, { f:190, to:120, dur:0.07, peak:0.24 });
    sndBurst(V, { white:true, f:2800, q:1, dur:0.012, peak:0.12, att:0.001 });
    [[1, 0.2, 0.75], [1.506, 0.12, 0.55], [2.31, 0.07, 0.32], [3.43, 0.035, 0.18]].forEach(([m, peak, dur]) => sndTone(V, { f:f*m*sndVary(1, 0.004), dur:dur*sndVary(1, 0.08), peak, att:0.002 }));
  },
  pass(V) {                                                  // a swish, and the fingers leaving the ball
    sndBurst(V, { white:true, f:sndVary(900, 0.1), to:sndVary(2100, 0.1), q:1.4, dur:0.09, att:0.025, peak:0.11 });
    sndTone(V, { type:'triangle', f:sndVary(560, 0.1), to:380, dur:0.025, peak:0.07 });
  },
  catch(V) {                                                 // the ball into two hands
    sndPat(V, 0, sndVary(260, 0.1), 0.2);
    sndTone(V, { type:'triangle', f:sndVary(520, 0.1), to:330, dur:0.025, peak:0.07 });
  },
  fumble(V) {                                                // patted once, twice, three times, and on to the grass
    const f = sndVary(320, 0.08), g1 = sndVary(0.08, 0.2), g2 = g1 + sndVary(0.09, 0.2);
    sndPat(V, 0, f, 0.18); sndPat(V, g1, f*0.86, 0.15); sndPat(V, g2, f*1.08, 0.12);
    sndTone(V, { f:150, to:85, at:g2 + 0.12, dur:0.09, peak:0.2 });
    sndBurst(V, { kind:'lowpass', f:1500, at:g2 + 0.12, dur:0.03, peak:0.16 });
  },
  bounce(V, amt) {                                           // a hollow ball on grass: a low note falling, its hollow, and the turf's tick. A smaller hop is softer and a little higher
    const h = 0.45 + 0.55*amt, f = sndVary(165, 0.1)*(1 + (1 - amt)*0.25);
    sndTone(V, { f, to:f*0.58, dur:0.09, peak:0.36*h });
    sndTone(V, { type:'triangle', f:f*2.6, to:f*1.9, dur:0.04, peak:0.17*h });
    sndBurst(V, { kind:'lowpass', f:1800, dur:0.03, peak:0.3*h, att:0.001 });
  },
  tackle(V) {                                                // the body, the chest's air, cloth, and the grass scuffed after
    sndTone(V, { f:sndVary(100, 0.08), to:46, dur:0.13, peak:0.46 });
    sndBurst(V, { f:sndVary(420, 0.1), to:260, q:0.9, dur:0.09, peak:0.85 });
    sndBurst(V, { white:true, f:1700, q:0.8, dur:0.04, peak:0.08 });
    sndBurst(V, { white:true, kind:'highpass', f:2400, to:1100, q:0.5, at:0.035, dur:0.2, att:0.02, peak:0.045 });
  },
  hit(V) {                                                   // a Big Hit: more body, a punch, the grass thrown up, and the crowd's breath in
    sndTone(V, { f:sndVary(82, 0.06), to:36, dur:0.24, peak:0.55 });
    sndTone(V, { type:'triangle', f:sndVary(190, 0.08), to:85, dur:0.09, peak:0.36 });
    sndBurst(V, { kind:'lowpass', f:520, dur:0.22, peak:1 });
    sndBurst(V, { white:true, f:2600, to:1200, q:0.6, at:0.05, dur:0.3, att:0.02, peak:0.09 });
    sndBurst(V, { f:620, to:480, q:2, at:0.06, dur:0.6, att:0.12, peak:0.5 });
  },
  whiff(V) {                                                 // arms through air and nothing there
    sndBurst(V, { white:true, f:sndVary(2100, 0.12), to:650, q:1.6, dur:0.14, att:0.03, peak:0.13 });
    sndBurst(V, { kind:'lowpass', f:600, at:0.05, dur:0.1, att:0.02, peak:0.09 });
  },
  trip(V) {                                                  // a tap on the ankle, a scuff, and a foot coming down
    sndTone(V, { type:'square', f:sndVary(620, 0.08), to:380, dur:0.05, peak:0.24 });   // the part a phone speaker can play: it carries the cue
    sndTone(V, { type:'triangle', f:sndVary(440, 0.1), to:240, dur:0.035, peak:0.15 });
    sndBurst(V, { white:true, f:1500, to:800, q:0.9, at:0.015, dur:0.1, att:0.006, peak:0.1 });
    sndTone(V, { f:150, to:90, at:0.06, dur:0.05, peak:0.13 });
  },
  whoosh(V) {                                                // a body going past
    const T = sndVary(0.26, 0.12);
    sndBurst(V, { white:true, f:650, to:sndVary(1700, 0.15), q:1, dur:T, att:T*0.36, peak:0.1 });
    sndBurst(V, { kind:'lowpass', f:900, dur:T*0.8, att:T*0.3, peak:0.16 });
  },
  tick(V) {                                                  // a small bright click: a cue in play
    const f = sndVary(1480, 0.03);
    sndTone(V, { f, dur:0.04, peak:0.08, att:0.001 });      // long enough to be heard, and it is the only sound for several cues in play
    sndTone(V, { f:f*2, dur:0.016, peak:0.03, att:0.001 });
  },
  tap(V) {                                                   // a round soft press: the menus
    sndTone(V, { f:sndVary(760, 0.03), to:560, dur:0.05, peak:0.075, att:0.002 });
    sndBurst(V, { white:true, f:2400, q:1, dur:0.008, peak:0.018, att:0.001 });
  },
  gather(V) {                                                // the ring's man has the ball by a call (src/calls.js): the catch's slap, then two bright notes going up, a fifth apart, that a phone speaker carries
    const f = sndVary(660, 0.04);
    sndPat(V, 0, sndVary(280, 0.08), 0.16);
    sndTone(V, { type:'triangle', f, at:0.03, dur:0.08, peak:0.09, att:0.003 });
    sndTone(V, { type:'triangle', f:f*1.5, at:0.1, dur:0.16, peak:0.085, att:0.003 });
    sndTone(V, { f:f*3, at:0.1, dur:0.07, peak:0.02, att:0.002 });
  },
  roar(V) {
    sndCrowd(V, { peak:0.9, wobble:[3.4, 0.14], curve:[[0, 0], [0.18, 0.42], [0.52, 1], [1.25, 0.86], [2.1, 0.46], [3.4, 0.012]],
      bands:[[380, 440, 0.6, 0.62], [950, 1100, 0.6, 0.62], [2100, 2300, 0.9, 0.34]], voices:[238, 300], formant:[780, 980, 1.2], voice:0.05 });
  },
  cheer(V) {
    sndCrowd(V, { peak:0.7, wobble:[4.6, 0.16], curve:[[0, 0], [0.12, 0.6], [0.34, 1], [0.92, 0.68], [2.1, 0.012]],
      bands:[[520, 600, 0.6, 0.38], [1150, 1400, 0.7, 0.62], [2300, 2500, 1.2, 0.36]], voices:[300, 372], formant:[1050, 1300, 1.5], voice:0.05 });
  },
  groan(V) {                                                 // falling: the note and the vowel both drop, from "oh" to "ooh"
    sndCrowd(V, { peak:0.75, wobble:[2.6, 0.1], curve:[[0, 0], [0.18, 1], [0.6, 0.74], [1.8, 0.012]],
      bands:[[420, 250, 1, 0.72], [900, 520, 1.4, 0.32]], voices:[218, 150], formant:[520, 340, 1.8], voice:0.11 });
  },
  magnet(V) {
    sndPat(V, 0, 650, 0.09);
    sndBurst(V, { white:true, f:3100, dur:0.055, peak:0.04 });
  },
  teamsheet(V) {
    sndBurst(V, { white:true, f:3500, dur:0.25, att:0.035, peak:0.10 });
    sndPat(V, 0.08, 870, 0.135);
  },
  message(V) {
    sndTone(V, { type:'triangle', f:210, dur:0.43, peak:0.055, curve:[[0, 0], [0.03, 1], [0.34, 0.9], [0.43, 0.01]] });
    sndTone(V, { f:420, dur:0.36, att:0.04, peak:0.02 });
  },
  press(V) {
    for (const at of [0, 0.13, 0.29]) sndBurst(V, { white:true, f:3200, to:1500, at, att:0.038, dur:0.26, peak:0.115 });
  },
  applause(V) {
    for (let i = 0; i < 7; i++) sndBurst(V, { white:true, f:sndVary(1600, 0.3), at:i*0.16, dur:0.18, peak:i < 5 ? 0.37 : 0.18 });
  },
};

/* ---------- playing them ---------- */
const soundLive = () => VOICES.reduce((n, v) => n + v.nodes.length, 0);
function sndKill(v) {
  for (const s of v.srcs) { try { s.stop(); } catch (e) { /* already stopped */ } }
  for (const n of v.nodes) { try { n.disconnect(); } catch (e) { /* already gone */ } }
  const i = VOICES.indexOf(v); if (i >= 0) VOICES.splice(i, 1);
  if (BED === v) BED = null;
}
function soundSweep() {                                      // a voice whose time is up leaves the graph
  if (!AC) return;
  const now = AC.currentTime;
  for (const v of VOICES.slice()) if (now >= v.end) sndKill(v);
}
function sndRoom(rank) {                                     // room for one more: the lowest and oldest give way. False when only as good or better is left, so the new one is dropped
  const over = () => VOICES.length >= SOUND.maxVoices || soundLive() + SOUND.reserve > SOUND.maxNodes;
  while (over()) {
    let pick = null;
    for (const v of VOICES) if (v !== BED && v.rank <= rank && (!pick || v.rank < pick.rank || (v.rank === pick.rank && v.born < pick.born))) pick = v;
    if (!pick) return false;
    sndKill(pick);
  }
  return true;
}
function sndStart(a, into, k, amt, synth, take) {                  // the one way a sound becomes a voice, heard or measured: its recording if one is in (synth: the recipe all the same), else its recipe
  const V = sndVoice(a, into, k), how = amt == null ? 1 : Math.max(0, Math.min(1, amt));
  try { if (synth || !sndSample(V, k, how, take)) { if (SOUND.lift[k]) V.out.gain.value *= SOUND.lift[k]; SND[k](V, how); } } catch (e) { sndKill(V); return null; }   // a sound that fails is a silence, never a stopped game
  return V;
}
function soundPlay(k, amt, synth, take) {
  if (!SND[k]) return;
  const a = ac(); if (!a || document.hidden) return;
  if (a.state !== 'running') {                               // not awake yet (the first tap is often this): held a moment. Scheduled now, they would all go off together when it wakes
    if (soundPend.length < 4) soundPend.push({ k, amt, synth, take, at:performance.now() });
    return;
  }
  soundSweep();
  const now = a.currentTime, gap = SOUND.gap[k] == null ? 0.03 : SOUND.gap[k];
  if (soundLast[k] != null && now - soundLast[k] < gap) return;
  if (!sndRoom(SOUND.rank[k] || 1)) return;
  soundLast[k] = now;
  const V = sndStart(a, BUS.input, k, amt, synth, take);
  if (V) { VOICES.push(V); if (SOUND.swell[k]) bedSwell(k); }
}
function sndWoke() {                                         // the context is running: what was held plays if it is still fresh
  if (!AC || AC.state !== 'running') return;
  soundWakes = 0;
  const fresh = soundPend.splice(0).filter(p => performance.now() - p.at <= SOUND.pendAge*1000);
  for (const p of fresh) soundPlay(p.k, p.amt, p.synth, p.take);
}
function ac() {
  if (!settings.sound) return null;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;                                   // the tools run with no audio at all: nothing is built and no random number drawn
    if (!AC || AC.state === 'closed') {
      AC = new Ctx(); BUS = null; soundUnlocked = false;
      for (const k of Object.keys(soundLast)) delete soundLast[k];   // a new context's clock starts again
      AC.onstatechange = sndWoke;
    }
    if (!BUS) { sndNoiseMake(AC); BUS = sndBus(AC); }
    if (AC.state !== 'running') { const p = AC.resume(); if (p && p.then) p.then(sndWoke, () => {}); }
    return AC;
  } catch (e) { return null; }
}
function sfx(k, amt, synth) {                                // synth: the recipe even when the recording is in (the sound test page's comparison)
  if (globalThis.__sfxSpy) globalThis.__sfxSpy(k, M && M.cut ? M.cut.t : null);   // the tools count sounds
  if (k !== 'tap' && (!M || M.demo || M.headless)) return;   // a menu tap plays over the demo; nothing else does
  soundPlay(k, amt, synth);
}

// Only an explicit menu action may play over the demo. This keeps the background match silent.
let menuCuePlayed = false;
function menuSound(k, take) {
  if (!['magnet', 'teamsheet', 'message', 'press', 'applause', 'cheer', 'groan'].includes(k)) return;
  menuCuePlayed = true;
  if (globalThis.__sfxSpy) globalThis.__sfxSpy(k, null, take);
  soundPlay(k, null, false, take);
}
document.addEventListener('click', () => { menuCuePlayed = false; }, true);

/* ---------- the crowd under a match ---------- */
// The bed runs: its sources, then the crowd stage (a low-pass for its tone and a gain for its level, both moved by the excitement), then the swell a roar or a
// cheer lifts, then the ground (matchdayBed: its filters, its mood and the booth's ducking) or straight out. The stage is the same for the recording and the synthesised crowd.
// The recording has two loops into the stage: the murmur, and the excited crowd (the rouse) the excitement fades in over it, each through its own gain
function bedBuild(a, into, synth, crowd) {                   // crowd: { e, tense } to start from, or nothing for the stage left open (soundRender measures it so)
  const V = sndVoice(a, into, 'bed'), S = SOUND.bed, swell = sndAdd(V, a.createGain());
  V.end = Infinity; V.rank = Infinity; V.swell = swell;
  if (typeof matchdayBed === 'function') matchdayBed(V, swell);
  else swell.connect(V.out);
  const level = V.crowd = sndAdd(V, a.createGain()), tone = V.tone = sndFilter(V, 'lowpass', Math.min(a.sampleRate*0.45, crowd ? crowdTone(crowd.e, crowd.tense) : SOUND.crowd.tone[1]), SOUND.crowd.q, level);
  level.gain.value = crowd ? crowdLevel(V, crowd) : 1; level.connect(swell);
  V.out.gain.setValueAtTime(0.0001, V.t); V.out.gain.linearRampToValueAtTime(S.peak, V.t + S.fadeIn);
  const take = !synth && soundTakes('bed')[0];
  if (take) {
    const murmur = V.murmur = sndAdd(V, a.createGain());
    murmur.connect(tone); bedLoop(V, take, murmur); V.sample = true;
    bedRouse(V, crowd);
    murmur.gain.value = V.rouse ? crowdRouse(crowd ? crowd.e : 0)[1] : 1;   // with no rouse in, the murmur is the whole crowd and never gives way
    return V;
  }
  [[620, 0.5, 0.032, 0.13, 1], [1500, 0.7, 0.014, 0.31, 0.83]].forEach(([f, q, level, rate, speed]) => {
    const src = sndAdd(V, a.createBufferSource()), g = sndAdd(V, a.createGain()), flt = sndFilter(V, 'bandpass', sndVary(f, 0.05), q, g);
    src.buffer = PINK; src.loop = true; src.playbackRate.value = speed;
    src.connect(flt); g.connect(tone); g.gain.value = level;
    src.start(V.t, Math.random()*2); V.srcs.push(src);
    const l = sndAdd(V, a.createOscillator()), lg = sndAdd(V, a.createGain());
    l.frequency.value = sndVary(rate, 0.1); lg.gain.value = level*0.3; l.connect(lg); lg.connect(g.gain);
    l.start(V.t); V.srcs.push(l);
  });
  return V;
}
function bedLoop(V, [b, d, m], into) {                      // a recording looped whole, from a random place: the file less its margins, which hold what the codec gets least right
  const a = V.a, src = sndAdd(V, a.createBufferSource());
  src.buffer = b.buf; src.loop = true; src.loopStart = b.lead + m; src.loopEnd = Math.min(b.buf.duration, src.loopStart + d);
  src.connect(into); src.start(Math.max(V.t, a.currentTime), src.loopStart + Math.random()*d*0.9); V.srcs.push(src);
  return src;
}
function bedRouse(V, crowd) {                                // the excited crowd over the recorded murmur, silent at rest, and only once its file is in: a bed already running gets it
                                                             // from bedSync at 0, and crowdFrame glides it up. Never on the synthesised crowd
  const take = V.sample && !V.rouse && V.tone && soundTakes('rouse')[0];
  if (!take) return;
  const g = V.rouse = sndAdd(V, V.a.createGain());
  g.gain.value = crowdRouse(crowd ? crowd.e : 0)[0]; g.connect(V.tone);
  bedLoop(V, take, g);
}
function bedStop() {                                         // fades, then the sweep takes it
  if (!BED) return;
  const v = BED, now = v.a.currentTime, S = SOUND.bed; BED = null;
  v.out.gain.cancelScheduledValues(now); v.out.gain.setTargetAtTime(0, now, S.fadeOut/4);
  for (const s of v.srcs) { try { s.stop(now + S.fadeOut + 0.05); } catch (e) { /* already stopped */ } }
  v.end = now + S.fadeOut + 0.1; v.rank = 0;
}
function bedSync(want, synth) {                              // called every frame. Never builds a context by itself, and waits for the tap that wakes one. synth: the test page's other crowd
  const on = !!want && !!settings.sound && !document.hidden && !!AC && AC.state === 'running' && !!BUS;
  if (!on) { if (BED) bedStop(); return; }
  if (BED && !!BED.sample !== (!synth && sndHas('bed'))) bedStop();   // the recording has come in under the synthesised crowd: one fades out as the other fades in
  if (!BED) { BED = bedBuild(AC, BUS.input, synth, CROWD_MOOD); VOICES.push(BED); }
  else if (BED.sample && !BED.rouse && sndHas('rouse')) bedRouse(BED);   // the excited crowd's file came in after the murmur's: in at 0, and glided up
}
function bedSwell(k) {                                       // a roar or a cheer: the crowd under it rises with it (or, at full cry, gives way to it) and settles
  if (!BED || !BED.swell) return;
  const g = BED.swell.gain, now = BED.a.currentTime, [, hold, back] = SOUND.swell[k], to = bedSwellTo(k, CROWD_MOOD.e);
  g.cancelScheduledValues(now); g.setValueAtTime(Math.max(Math.min(1, to), Math.min(Math.max(1, to), g.value || 1)), now);   // from where it is, between 1 and where it goes
  g.linearRampToValueAtTime(to, now + 0.25); g.setTargetAtTime(1, now + 0.25 + hold, back/3);
}
const bedSwellTo = (k, e) => { const [up, , , full] = SOUND.swell[k]; return up + (full - up)*Math.max(0, Math.min(1, e)); };   // up at rest, full at full cry

/* ---------- the crowd's excitement ----------
   A level from 0 to 1 read off the play: the side with the ball, how near its carrier is to the line he attacks (rising gently from 50m, sharply inside the 22
   and again inside the 5m), his pace forward and a clear run in front of him. The home crowd is the louder: a home attack builds all of it, an away one a share,
   and the home crowd's own measure of the away attack is its tension (a darker, quieter murmur). At a stoppage it settles to a murmur. crowdTarget is that
   reading, and nothing else; crowdStep follows it smoothly, holds it up after a home score while the roar takes over, and drops it, with a groan, when a home
   attack near the line is turned over or held up (an away one stopped there is a cheer of relief). It reads the match and never changes it or draws a random number. */
const CROWD_MOOD = { e:0, tense:0, t:0, at:null, m:null, home:0, att:null, score:null, hold:-1, sink:-1, appliedAt:-1 };
function crowdHome(m) {                                      // the side whose ground it is: the home side of a fixture (booth-scores.js), side 0 when nothing says
  const away = typeof selectedAwaySide === 'function' ? selectedAwaySide(m) : null;
  return away === 0 ? 1 : 0;
}
function crowdNear(d) {                                      // metres from the line he attacks, to how near it the crowd feels he is
  const S = SOUND.crowd, [b22, b5] = S.build;
  if (!(d < S.far)) return 0;
  if (d >= S.near) return b22*Math.pow((S.far - d)/(S.far - S.near), 1.5);
  if (d >= S.line) return b22 + (b5 - b22)*Math.pow((S.near - d)/(S.near - S.line), 1.3);
  return b5 + (1 - b5)*Math.min(1, (S.line - Math.max(0, d))/S.line);
}
// What the play is asking of the crowd now: e (0 to 1), tense (the home crowd's worry at an away attack), team (whose attack, or null), toLine,
// own (the side with the ball or the restart, for a lost attack) and raw (the attack's measure before the away share)
function crowdTarget(m, home = 0) {
  const S = SOUND.crowd, out = { e:0, tense:0, team:null, toLine:null, own:null, raw:0 };
  if (!m || !m.ball || !m.players || !m.score) return out;
  const b = m.ball, set = m.phase === 'set' ? m.set : null, held = b.state === 'held' && b.carrier && m.phase === 'play' && !m.cut;
  if (held) out.own = b.carrier.team;
  else if (set && set.team != null && set.kind !== 'try' && set.kind !== 'score' && set.kind !== 'kickoff') out.own = set.team;
  let team = null, x = b.x, share = 1;
  if (held) team = b.carrier.team;
  else if (m.phase === 'play' && !m.cut && (b.state === 'air' || b.state === 'loose') && b.last != null) team = b.last;   // a pass or a kick in flight: still that side's attack
  else if (set && (set.kind === 'ruck' || set.kind === 'tap')) { team = set.team; x = set.x; }                               // the recycle near the line keeps them up
  else if (set && (set.kind === 'scrum' || set.kind === 'lineout')) { team = set.team; x = set.x; share = 0.6; }
  if (team !== 0 && team !== 1 || !Number.isFinite(x)) return out;                                                         // a stoppage: the murmur
  const dir = team === 0 ? 1 : -1, toLine = Math.max(0, ((team === 0 ? 110 : 10) - x)*dir), near = crowdNear(toLine);
  let raw = near;
  if (held) {
    const c = b.carrier, fwd = Math.max(0, (c.vx || 0)*dir);
    raw += S.pace[1]*Math.min(1, fwd/S.pace[0])*(0.3 + 0.7*near);
    let clear = true;                                        // nobody standing in front of him, in a lane that widens the further ahead it looks
    for (const p of m.players) {
      if (p.team === team || p.down > 0 || p.bind) continue;
      const ahead = (p.x - c.x)*dir;
      if (ahead > -0.5 && Math.abs(p.y - c.y) < 6 + ahead*0.6) { clear = false; break; }
    }
    if (clear) raw += S.clear*(0.5 + 0.5*near);
  }
  raw = Math.min(1, raw*share);
  Object.assign(out, { team, toLine, raw, e:team === home ? raw : raw*S.away, tense:team === home ? 0 : raw });
  return out;
}
// One step of dt seconds. Returns what the crowd says on it: 'groan' (a home attack near the line lost), 'relief' (an away one), or nothing
function crowdStep(C, m, dt, home = 0) {
  const S = SOUND.crowd, T = crowdTarget(m, home);
  let said = null;
  C.t += dt;
  if (C.score && m.score) for (const s of [0, 1]) if (m.score[s] > C.score[s]) {   // a score: the roar has it. A home one holds the crowd up while it plays, an away one lets it down
    if (s === home) C.hold = C.t + S.after; else { C.sink = C.t + S.sinkFor; C.hold = -1; }
    C.att = null;
  }
  C.score = m.score ? m.score.slice() : null;
  if (m.phase === 'goal' || m.cut?.kind === 'goal') C.att = null;   // a kick at goal: its verdict has its own cheer or groan (goal-kicks.js), so a miss's drop-out is not groaned again
  if (C.att && C.att.team !== home && m.cut?.duel && m.cut.good && m.cut.U && m.cut.U.team !== C.att.team) C.att = null;   // an away attack's duel won by the home side's man: its verdict has its own cheer (duels.js), so the turnover after it is not cheered again
  if (C.att && T.own != null && T.own !== C.att.team) {      // the other side has it: turned over, or held up and their restart
    if (C.att.toLine <= S.lost && C.att.peak >= S.groan) {
      said = C.att.team === home ? 'groan' : 'relief';
      if (said === 'groan') { C.sink = C.t + S.sinkFor; C.hold = -1; }
    }
    C.att = null;
  }
  if (T.team != null) {                                      // an attack is followed from inside the 22 until it is back past the far mark
    if (C.att && C.att.team === T.team) { C.att.toLine = Math.min(C.att.toLine, T.toLine); C.att.peak = Math.max(C.att.peak, T.raw); }
    else if (T.toLine <= S.near && T.own === T.team) C.att = { team:T.team, toLine:T.toLine, peak:T.raw };
    if (C.att && C.att.team === T.team && T.toLine > S.far) C.att = null;   // its own side back past the far mark. A ball loose off the other side (a charge-down) is no end of it: whoever gathers says
  }
  let to = T.e, tau = to > C.e ? S.rise : S.fall;
  if (C.t < C.hold) { to = Math.max(to, S.joy); tau = S.fall; }
  else if (C.t < C.sink) { to = 0; tau = S.sink; }
  C.e += (to - C.e)*(1 - Math.exp(-dt/tau));
  C.tense += (T.tense - C.tense)*(1 - Math.exp(-dt/(T.tense > C.tense ? S.rise : S.fall)));
  return said;
}
const crowdTone = (e, tense = 0) => { const [lo, hi] = SOUND.crowd.tone; return lo*Math.pow(hi/lo, Math.max(0, Math.min(1, e)))*(1 - 0.25*tense); };
function crowdLevel(V, C) {                                  // the stage's gain: the excitement where nothing else sets the level, and always the tension and a lost attack's dip
  const S = SOUND.crowd, [lo, hi] = S.gain, e = Math.max(0, Math.min(1, C.e));
  return (V.mood ? 1 : lo + (hi - lo)*e)*(1 - S.tense*(C.tense || 0))*(C.t < C.sink ? S.dip : 1);
}
function crowdRouse(e) {                                     // [the rouse's gain, the murmur's] at this excitement: 0 and 1 up to rouse[0], then the excited crowd takes over
  const [from, top, keep] = SOUND.crowd.rouse, w = Math.max(0, Math.min(1, (e - from)/(1 - from)))*Math.PI/2;
  return [top*Math.sin(w), keep + (1 - keep)*Math.cos(w)];
}
function crowdReset(C) { Object.assign(C, { e:0, tense:0, t:0, at:null, m:null, home:0, att:null, score:null, hold:-1, sink:-1, appliedAt:-1 }); }
function crowdFrame(want) {                                  // every frame, with the bed: the step on the audio clock, then the stage moved smoothly toward it
  const C = CROWD_MOOD, m = typeof M === 'undefined' ? null : M;
  if (typeof hwShown === 'function' && hwShown()) return;   // Head Coach's Watch moves the crowd itself (crowdWatch), whatever match is left behind it
  if (!want || !BED || !BED.tone || !m || !m.ball || m.demo || m.headless) { if (C.m) crowdReset(C); return; }
  const now = BED.a.currentTime;
  if (C.m !== m) { crowdReset(C); C.m = m; C.home = crowdHome(m); C.score = m.score ? m.score.slice() : null; }
  const dt = C.at == null ? 0 : Math.max(0, Math.min(0.1, now - C.at)); C.at = now;
  const said = crowdStep(C, m, dt, C.home);
  if (said === 'groan') sfx('groan'); else if (said === 'relief') sfx('cheer');
  if (C.appliedAt >= 0 && now - C.appliedAt < SOUND.crowd.every && !said) return;   // a few times a second is smooth enough under the glide, and keeps the automation short
  C.appliedAt = now;
  const g = SOUND.crowd.glide;
  BED.tone.frequency.setTargetAtTime(Math.min(BED.a.sampleRate*0.45, crowdTone(C.e, C.tense)), now, g);
  BED.crowd.gain.setTargetAtTime(crowdLevel(BED, C), now, g);
  const [rouse, murmur] = crowdRouse(C.e);
  if (BED.rouse) BED.rouse.gain.setTargetAtTime(rouse, now, g);
  if (BED.murmur && BED.rouse) BED.murmur.gain.setTargetAtTime(murmur, now, g);
}
const crowdExcitement = () => CROWD_MOOD.e;
/* Head Coach's Watch (src/ui-coach-watch.js): no match on the pitch, so the crowd is moved straight from the dots' play, e (0 to 1) the
   ball's nearness to the line it attacks; a few times a second, glided, as crowdFrame moves it. Draws nothing. */
function crowdWatch(e) {
  if (!BED || !BED.tone) return;
  const C = CROWD_MOOD, now = BED.a.currentTime;
  C.e += (Math.max(0, Math.min(1, e)) - C.e)*0.08;
  if (C.appliedAt >= 0 && now - C.appliedAt < SOUND.crowd.every) return;
  C.appliedAt = now;
  const g = SOUND.crowd.glide;
  BED.tone.frequency.setTargetAtTime(Math.min(BED.a.sampleRate*0.45, crowdTone(C.e, 0)), now, g);
  BED.crowd.gain.setTargetAtTime(crowdLevel(BED, { e:C.e, tense:0, t:0, sink:-1 }), now, g);
  const [rouse, murmur] = crowdRouse(C.e);
  if (BED.rouse) BED.rouse.gain.setTargetAtTime(rouse, now, g);
  if (BED.murmur && BED.rouse) BED.murmur.gain.setTargetAtTime(murmur, now, g);
}
function soundFrame(want, synth) { try { soundSweep(); bedSync(want, synth); crowdFrame(want); } catch (e) { /* the frame goes on */ } }

/* ---------- quiet, hidden, off, and waking up ---------- */
function soundQuiet() {                                      // leaving a match: what is sounding fades in a moment, and the crowd with it
  if (!AC) return;
  bedStop();
  const now = AC.currentTime;
  for (const v of VOICES) {
    if (v.end <= now + 0.14) continue;
    v.out.gain.cancelScheduledValues(now); v.out.gain.setTargetAtTime(0, now, 0.03);
    for (const s of v.srcs) { try { s.stop(now + 0.14); } catch (e) { /* already stopped */ } }
    v.end = now + 0.15;
  }
}
function soundCut() {
  if (typeof daySilence === 'function') daySilence();                                        // everything, at once: nothing may be left waiting in a suspended context
  soundPend.length = 0;
  for (const v of VOICES.slice()) sndKill(v);
  BED = null;
}
function soundHidden() {                                     // a hidden page plays nothing and holds nothing
  soundCut();
  if (AC && AC.state === 'running') { const p = AC.suspend(); if (p && p.catch) p.catch(() => {}); }
}
function soundShown() { if (settings.sound && AC && AC.state !== 'running') { const p = AC.resume(); if (p && p.then) p.then(sndWoke, () => {}); } }   // iOS may refuse until the next tap: soundUnlock asks again
function soundOff() { soundCut(); if (AC && AC.state === 'running') { const p = AC.suspend(); if (p && p.catch) p.catch(() => {}); } }   // Sound Off: silent now, and the phone's audio let go
function soundUnlock(event) {                                     // every tap and key: iOS only starts or restarts audio inside one
  if (!settings.sound || event?.target?.closest?.('[data-native-audio]')) return;
  const a = ac(); if (!a) return;
  if (!soundUnlocked) {                                      // the first tap plays one silent sample, the old iOS unlock
    try { const s = a.createBufferSource(); s.buffer = a.createBuffer(1, 1, a.sampleRate); s.connect(a.destination); s.start(0); soundUnlocked = true; } catch (e) { /* the next tap tries again */ }
  }
  if (soundUnlocked) sndLoad();                              // the recordings: once, in the background (a later tap asks again for any that failed)
  if (a.state === 'running') { soundWakes = 0; return; }
  const now = performance.now()/1000;                        // one tap fires several events: they count once
  if (now - soundWakeAt < SOUND.wakeGap) return;
  soundWakeAt = now;
  if (++soundWakes >= SOUND.wakeTries) {                     // still asleep after a few taps (a phone call or a long time away can do this): start again with a new context
    soundWakes = 0; soundCut(); AC.onstatechange = null;
    try { const c = AC.close(); if (c && c.catch) c.catch(() => {}); } catch (e) { /* it is going anyway */ }
    AC = null; BUS = null;
    ac();
  }
}
for (const type of ['touchend', 'pointerup', 'mousedown', 'keydown', 'click']) document.addEventListener(type, soundUnlock, { capture:true, passive:true });
document.addEventListener('visibilitychange', () => { if (document.hidden) soundHidden(); else soundShown(); });
window.addEventListener('pagehide', soundHidden);
window.addEventListener('pageshow', soundShown);
// A press on anything in the menus. It listens after the button's own handler, so pressing Sound On is heard and Sound Off is not. The match's three action buttons make their own sounds
document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('button, summary') : null;
  if (b && !menuCuePlayed && !b.classList.contains('act')) sfx('tap');
});

/* ---------- measuring: the same recipes through the same bus, into an OfflineAudioContext ---------- */
function sndMeasure(d, rate) {
  let peak = 0, clipped = 0, first = -1, lastAt = -1;
  const floor = Math.pow(10, -60/20);
  for (let i = 0; i < d.length; i++) { const m = Math.abs(d[i]); if (m > peak) peak = m; if (m >= 1) clipped++; if (m > floor) { if (first < 0) first = i; lastAt = i; } }
  let sum = 0; const n = lastAt >= first && first >= 0 ? lastAt - first + 1 : 0;
  for (let i = first; i <= lastAt && n; i++) sum += d[i]*d[i];
  const rms = n ? Math.sqrt(sum/n) : 0, db = x => (x > 0 ? 20*Math.log10(x) : -Infinity);
  return { peak, peakDb:db(peak), rms, rmsDb:db(rms), length:n/rate, clipped };
}
function soundRender(keys, o = {}) {                         // keys: a key, 'bed', or a list struck together; o.synth: the recipes even where a recording is in. Resolves to its peak, RMS, length and clipped samples
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, rate = o.rate || 48000, secs = o.secs || 4;
  const a = new Off(1, Math.floor(rate*secs), rate);
  sndNoiseMake(a);
  const bus = sndBus(a);
  for (const k of [].concat(keys)) { if (k === 'bed') bedBuild(a, bus.input, o.synth); else sndStart(a, bus.input, k, o.amt, o.synth); }
  return a.startRendering().then(buf => {
    const m = sndMeasure(buf.getChannelData(0), rate);
    if (o.samples) m.samples = buf.getChannelData(0);
    return m;
  });
}
function buzz(ms, team) {                                  // the phone's vibration, and the rumble on a team's seat (every seat when no team is given)
  if (!M || M.demo || M.headless) return;
  if (team == null) { for (const s of [0, 1]) rumble(s, ms); } else rumble(seatOfTeam(team), ms);
  if (typeof nativeBuzz === 'function' && nativeBuzz(ms)) return;   // the Try Line app: the phone's haptics (native.js)
  if (!navigator.vibrate) return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try { navigator.vibrate(ms); } catch (e) { /* unsupported */ }
}

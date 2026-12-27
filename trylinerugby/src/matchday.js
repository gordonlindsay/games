/* The matchday director watches a human match. It owns no simulation time, never
   moves the ball and never draws from the match's random stream. Short taps can
   stick with a called runner while free. An opposite direction always overrides.
   A missed line is dropped: replaying an old instruction is worse than silence. */
const DAY_TUNE = {
  intro:3.8, wait:2.5, scan:0.065, settle:0.12, callGap:7, callLife:0.65, minGap:9.5,
  carrierGap:4.5, pitchEdge:3, clearLane:1.75, voiceGap:5, samePhrase:24
};
const DAY_CALLS = ['here','on','open'];
// Minis and Juniors share level 0. Use the live difficulty, independent of the
// player's age or commentary. Half-time review still needs dayReceiver at every level.
const dayCallsOn = () => settings.fieldCalls !== false && levelOf(0) === 0 &&
  isHuman(0) && !M.two && !M.auto && !M.careerPro;
let dayState = null, dayPack = null;
// Lines heard only once per fixture can still vary across a rematch.
// Keep this on the page, never in a saved game or the simulation's RNG.
const dayRematch = {welcome:0,dry:0,rain:0,night:0,close:0};
const dayCurrent = () => dayState && dayState.match === M && !practice && !M.demo && (!M.headless || M.skip) ? dayState : null;   // M.skip: Skip to Full Time plays on out of sight, and its tries are still filmed (src/skip-time.js)
const dayIntroOn = () => !!(dayCurrent() && dayState.intro > 0 && !M.paused);

function matchConditions() {
  if (!M || M.demo || practice) return 'day';
  return dayCurrent()?.weather || (M.headless && settings.weather !== 'auto' ? settings.weather : 'day');
}
function dayChooseWeather() {
  // Every device draws locally. A repeatable sequence keeps the same weather after pausing.
  const n = M.nat[0].id.charCodeAt(0) + M.nat[1].id.charCodeAt(0) + Math.floor(M.wind.a * 20) + (M.halfLen || 0);
  return ['day','night','day','rain','night'][Math.abs(Math.floor(n)) % 5] || 'day';
}
function daySilence() {
  if (dayPack) dayPack.stop();
  const d = dayState;
  if (d) {
    d.token++; d.talking = ''; d.pending = null; d.cue = null; d.candidate = null;
    d.since = d.now; d.captionUntil = 0;
    d.answer = d.replyOnAir = null;
    dayStopHands(d);
  }
  const caption = $('md-caption');
  if (caption && !caption.hidden) caption.hidden = true;
}
function daySkipIntro() {
  if (dayState && dayState.intro > 0) {
    dayState.intro = 0;
    dayState.opening = dayState.shirts = null;
    releaseAll();
    if (dayState.talking) daySilence();
    dayState.pending = null;
  }
  $('md-skip').hidden = true;
  document.body?.classList?.remove('md-intro');
}
function matchdayPause() {
  if (dayState?.watch?.live) dayStopReplay();              // a try being replayed: the pause ends it, and Resume goes to the conversion
  daySkipIntro(); daySilence();
  if (dayState) dayState.lastCall = Math.max(dayState.lastCall, dayState.now - DAY_TUNE.callGap + 0.65);
}
function matchdayEnd() {
  if (!dayState) return;
  dayStopReplay(); daySkipIntro(); daySilence(); dayState = null; dayEndAt = -Infinity;   // the hold after a replay (dayHeld) is never the next match's
  s3End(); r3Rest();
}
function matchdayGround() { if (dayState && dayState.match === M) dayState.ground = dayGroundPick(); }   // a club's match says whose ground it is just after it starts (hcArm, src/coach.js)
function matchdayBegin() {
  matchdayEnd();
  if (!M || M.demo || M.headless || M.auto || practice) return;
  const intro = settings.presentation ? DAY_TUNE.intro : 0;
  dayState = { match:M, ground:dayGroundPick(), weather:dayChooseWeather(), now:0, intro, wait:0, next:0, mixAt:0, token:0, talking:'',
    last:{}, lastCall:-100, lastLine:-100, pending:null, since:0, lastKick:null, read:null,
    counts:{}, answer:null, replyOnAir:null, replyTimes:{}, lastReply:-100, hands:null,
    cue:null, candidate:null, callIndex:0, climax:0, second:false, close:false, captionUntil:0, mood:1, tryAsk:false, tryCall:null };
  if (settings.sound && (settings.commentary || dayCallsOn())) dayVoices().prepare();
  if (intro) {
    dayState.openingNumber=boothFixture++;
    const el = $('md-skip');
    el.hidden = false;
    el.setAttribute('aria-label', T_('{0} versus {1}. Skip introduction', sideName(M.nat[0]), sideName(M.nat[1])));
    document.body?.classList?.add('md-intro');
    if (!recordedMatch()) matchdayEvent('welcome');
  }
}
// A voice may be interrupted only by a score, whistle or a fresh on-field cue.
// No polling the audio device in the simulation. Delays use the visible page's clock.
// Returns { line, said }: line the English, the key the recordings and the voice
// pack know; said the same words in the game's language, spoken and captioned.
function dayLine(id) {
  const n = dayRematch[id] ?? dayCurrent()?.counts[id] ?? 0;
  // Only use fixed game names. Never send, read aloud or interpolate player-entered strings.
  const sides = M.nat.map(t => !t.custom && NATIONS.find(n => n.id === t.id && n.name === t.name)?.name);
  const named = M.nat.map((t,i) => sides[i] ? sideName(t) : '');   // the same nations, named in the game's language
  const [a,b] = M.score, both = sides.every(Boolean);
  const points = n => n === 0 ? 'nil' : String(n);
  const pointsSaid = n => n === 0 ? T_('nil##a score of nought') : String(n);
  // One whole sentence each, its places filled with the English for line and the language's for said.
  const say = (phrase, en, shown) => ({ line:langFill(langBare(phrase), en), said:T_(phrase, ...shown) });
  if (id === 'welcome' && both) return say(n%2 ? K_('{0} face {1}.') : K_('{0} against {1}.'), sides, named);
  const t = dayCurrent()?.scorer, scorer = sides[t];
  if (scorer && !n) {
    const en = [scorer], shown = [named[t]];
    if (id === 'drop') return say(K_('Drop goal for {0}!'), en, shown);
    if (id === 'penalty') return say(K_('{0} put the penalty over.'), en, shown);
    if (id === 'try') return say(K_('Try for {0}!'), en, shown);
    if (id === 'try2') return say(K_('{0} are in!'), en, shown);
  }
  if (id === 'half' || id === 'full') {
    const lead = a > b ? 0 : 1, name = both ? sides[lead] : '';
    const hi = Math.max(a,b), lo = Math.min(a,b), score = [points(hi), points(lo)], scoreSaid = [pointsSaid(hi), pointsSaid(lo)];
    if (a === b) return say(K_('Half time. All square at {0} apiece.'), [points(a)], [pointsSaid(a)]);
    if (name) return say(id === 'half' ? K_('{0} lead {1} to {2} at the break.') : K_('{0} win {1} to {2}.'), [name, ...score], [named[lead], ...scoreSaid]);
    return say(id === 'full' ? K_('Full time. {0} to {1}.') : K_('Half time. {0} to {1}.'), score, scoreSaid);
  }
  const line = dayVoices().text(id,n);
  return { line, said:T_(line) };
}
// The second voice has played the game. Pick one detail the engine actually
// observed, at the instant of the kick or the whistle. No guesses about intent,
// player names or where a kick went when the result is unknown.
function dayAnalysis(d, id, team) {
  if (M.golden || d.now - d.lastReply < 24 || !settings.commentary || !settings.sound) return null;
  const half = id === 'half', margin = M.score[team] - M.score[1-team];
  // text: the English (K_), put into the language where it is spoken or shown; said: a line already in it, with a count
  const choose = (key, text, said) => d.now - (d.replyTimes[key] ?? -100) < 75 ? null :
    { key, text, ...(said ? { said } : {}), half, scores:M.score.slice(), expires:d.now + (half ? 7 : 3.2) };
  if (half) {
    const {tk, conv} = M.stats;
    const missed = tk.att[0] + tk.att[1] - tk.made[0] - tk.made[1];
    if (missed >= 4) return choose('missed', missed + ' missed tackles. I’d narrow the line a touch.',
      TN_(missed, '{0} missed tackle. I’d narrow the line a touch.', '{0} missed tackles. I’d narrow the line a touch.'));
    if (conv.att[0]+conv.att[1] > conv.made[0]+conv.made[1] && Math.abs(margin) <= M.rules.points.conversion)
      return choose('points', K_('You do miss those conversions in a tight one.'));
    if (M.tries[0]+M.tries[1] === 0) return choose('defence', K_('No tries. I’d be looking for a change of angle.'));
    return choose('half', !margin ? K_('Level. I’d want that first catch.') :
      Math.abs(margin) <= M.rules.points.try ? K_('One break could change this.') : K_('I’d take it one possession at a time.'));
  }
  if (M.hooter || M.over || !['convert','drop','penalty','miss'].includes(id)) return null;
  const g = M.cut?.g || M.goal;
  if (id === 'drop') return choose('drop', K_('I’d take three like that.'));
  if (!g?.judged || g.team !== team) return null;
  const wide = Math.abs(g.wy - 35) > 22;
  if (id === 'miss') {
    if (g.res === 'post' || g.res === 'bar') return choose('wood', K_('I still hate that sound.'));
    if (g.grade && langBare(g.grade) === 'Wind') return choose('drift', K_('In on a still day.'));
    return wide ? choose('angle', K_('Barely an angle from there.')) : null;
  }
  if (!g.ok || g.kind !== (id === 'convert' ? 'conversion' : 'penalty')) return null;
  if (g.res === 'postIn' || g.res === 'barIn') return choose('lucky', K_('I’d call that judgement!'));
  if (margin > M.rules.points.try && margin - M.rules.points[g.kind] <= M.rules.points.try)
    return choose('cushion', K_('A try alone won’t do now.'));
  if (Math.abs(g.W?.y || 0) > 3) return choose('crosswind', K_('Nicely judged in that crosswind.'));
  if (id === 'penalty') return g.dist >= 35 ? choose('long', K_('I’d have gone for touch. What a boot!')) :
    choose('three', K_('I’d have taken the three too.'));
  if (wide) return choose('touchline', K_('That’s a lovely angle to nail.'));
  if (Math.abs(g.wy - 35) <= 5) return choose('straight', K_('Every kicker wants that spot.'));
  return null;
}
function dayReplyRoom(a, finishing = false) {
  if (!a || !settings.sound || !settings.commentary || M.paused || M.tut || document.hidden ||
      dayWatching() || M.over || a.scores.some((score,t) => score !== M.score[t])) return false;
  if (a.half) return M.phase === 'break' && M.half === 1;
  if (M.hooter) return false;
  if (M.cut) return M.cut.kind === 'goal' && !!M.cut.g?.judged;
  if (M.phase === 'set') return ['score','kickoff','dropout'].includes(M.set?.kind);
  return finishing && M.phase === 'play' && M.ball.f?.kind === 'restart';
}
function dayReplyFrame(d) {
  // A restart becoming live or a player leaving the break cancels the answer.
  if (d.talking === 'reply' && !dayReplyRoom(d.replyOnAir, true)) {
    dayPack.stop(); d.token++; d.talking = ''; d.replyOnAir = null;
  }
  const a = d.answer;
  if (!a) return;
  if (d.pending || d.talking || d.now > a.expires || !dayReplyRoom(a)) { d.answer = null; return; }
  if (a.at > d.now) return;
  if (a.record && !selectedReplyAllowed(d,a.key)) { d.answer=null; return; }
  d.answer = null;
  if (daySpeak('reply', 0, 1, false, a, a.record ? {key:a.record,code:a.key,text:a.text}:null)) {
    d.lastReply = d.replyTimes[a.key] = d.now;
    if (d.talking === 'reply') d.replyOnAir = a;
  }
}
function daySpeak(id, pan, priority, field = false, remark = null, prompt = null) {
  const d = dayCurrent();
  if (!d || M.paused || M.tut || document.hidden) return false;
  if (field ? !dayCallsOn() : !settings.commentary) return false;
  const reply = id === 'reply';
  if (!prompt && !field && !reply && priority < 3 && (d.now - d.lastLine < DAY_TUNE.voiceGap || d.now - d.lastCall < 1.6 ||
      d.now - (d.last[id] ?? -100) < DAY_TUNE.samePhrase)) return false;
  // A useful shout takes precedence over a general remark about play.
  if (d.talking && priority < 3 && (!field || d.speechPriority >= 3)) return false;
  if (d.talking) { dayPack?.stop(); d.talking = ''; }
  d.answer = d.replyOnAir = null;
  if (d.captionUntil) { $('md-caption').hidden = true; d.captionUntil = 0; }
  const n = ++d.token;
  let heard = false;
  // line: the English, the recordings' key; said: the same words in the game's language, for the voice and the caption
  const words = field ? null : prompt ? { line:prompt.text } : reply ? { line:remark.text, said:remark.said } : dayLine(id);
  const pack = dayVoices(), line = words ? words.line : undefined, said = words ? words.said ?? T_(line) : undefined;
  if (prompt) selectedBuffer(prompt.key,id,line);
  else if (!field && recordedMatch()) {
    if (id==='first' || id==='reply' && remark?.key==='cushion') selectedBuffer(id,id,line);
  }
  if (settings.sound) {
    d.talking = id; d.speechPriority = priority; d.tryCall = d.tryAsk && priority === 4 ? n : null;
    heard = pack.play(id, pan, (ok) => {
      if (d.token !== n || d !== dayCurrent()) return;
      d.talking = ''; d.replyOnAir = null;
      if (!ok && !field && settings.sound && settings.commentary && !M.paused) dayCaption(id,d,said);
      // Wait for the real utterance to finish. A failed or cancelled lead
      // never triggers a disembodied reply, and no lines queue on the OS.
      if (ok && remark && !reply && !d.pending && dayReplyRoom(remark))
        d.answer = { ...remark, at:d.now + BOOTH_SPACE };
    }, line, said);
    if (!heard) d.talking = '';
  }
  if (!field) {
    d.lastLine = d.last[id] = d.now;
    if(prompt) d.last['take'+prompt.code] = d.now;
    d.counts[id] = (d.counts[id] || 0) + 1;
    if (id in dayRematch) dayRematch[id]++;
    if (settings.sound && !heard) dayCaption(id,d,said);
  } else d.lastCall = d.now;
  return true;
}
function dayCaption(id,d,said) {   // said: the line already in the game's language
  if (d.intro || M.phase === 'break' || M.cut || M.tut || document.hidden) return;
  const el = $('md-caption');
  el.textContent = id === 'reply' ? T_('Analyst · {0}', said) : said;
  el.hidden = false; d.captionUntil = d.now + 1.4;
}
function matchdayEvent(kind, team = 0) {
  const d = dayCurrent();
  if (!d || M.skip || M.paused || M.tut || document.hidden) return;
  let id = kind, delay = 0, priority = 1;
  const margin = Math.abs(M.score[0] - M.score[1]);
  if (kind === 'try') {
    d.scorer = team;
    const t = team;
    const lead = M.score[t] - M.score[1-t], tries = M.tries[0] + M.tries[1];
    id = M.golden ? 'golden' : !margin ? 'equal' : tries === 1 ? 'first' :
      lead > 0 && lead < M.rules.points.try ? 'ahead' : tries % 2 ? 'try' : 'try2';
    priority = 4; delay = 0.22; d.climax = d.now + 3.2;
  } else if (kind === 'half' || kind === 'full') {
    id = kind === 'full' && !margin ? 'draw' : kind;
    priority = 4; delay = 0.45;
  } else if (kind === 'convert' || kind === 'miss' || kind === 'drop' || kind === 'penalty') {
    d.scorer = team;
    priority = 3; delay = 0.16;
  } else if (kind === 'welcome') {
    priority = 3; // The match-start gesture is also the audio unlock on mobile.
  } else if (kind === 'break' || kind === 'intercept' || kind === 'turnover') {
    // the stands still react (the scarves), but the bed swells for the home side's moment only (2026-12-19): an away break or turnover is not
    // cheered by the home crowd, and one at the home side's line is its groan (crowdStep, src/sound.js)
    const side = kind === 'break' ? (M.ball.carrier ? M.ball.carrier.team : team) : team;
    if (d.now >= d.climax) { d.climax = d.now + 1.8; if (BED && side === crowdHome(M)) bedSwell('cheer'); }
  }
  const ruling=selectedScore(d,id,team), specific=selectedPlayEvent(d,kind,team);
  if (recordedMatch()) {
    if (!settings.sound || !settings.commentary || (d.pending && d.pending.priority>priority)) return;
    const code=specific || ruling?.id || ruling || ({break:'07',intercept:'03',turnover:'09'})[id];
    if (code) {
      const options={half:id==='half',reply:ruling?.reply};
      if (delay) d.pending={id,code,options,priority,phase:M.phase,at:d.now+delay,try:kind==='try'};
      else selectedCue(code,priority,options);
      return;
    }
    // Preserve the earlier recordings where they still fit. Leave the rest
    // to the crowd and the existing score graphics, without switching voices.
    if (id==='first') d.pending={id,priority,at:d.now+delay,phase:M.phase,original:true,try:kind==='try'};
    else if (id==='convert' && M.rules.points.conversion===2) {
      const a=dayAnalysis(d,id,team);
      if (a?.key==='cushion') d.answer={...a,at:d.now+0.55};
    }
    return;
  }
  if (!settings.sound || !settings.commentary || (d.pending && d.pending.priority > priority)) return;
  if (delay) {
    d.pending = { id, priority, at:d.now + delay, phase:M.phase, remark:dayAnalysis(d,id,team), try:kind === 'try' };
    return;
  }
  daySpeak(id, 0, priority);
}
// The call belongs to the *current* tap target. Check the carrier, the receiver and
// the passing lane. Project closing defenders briefly forward to reject fleeting gaps.
function dayReceiver() {
  if (!M || M.phase !== 'play' || M.cut || M.tut || M.contact || M.paused || M.two ||
      M.demo || practice || M.auto || M.careerPro || M.ball.state !== 'held') return null;
  const c = M.ball.carrier;
  if (!c || c.team !== 0 || !isHuman(0) || ctrlOf(0) !== c || c.bind || c.down > 0 ||
      c.hold < 0.12 || sideOf(0).pass || sideOf(0).charging || oppLine(0) - c.x < 5) return null;
  const shown = shownPass(c), q = shown.to;
  if (!q || shown.marked || shown.gold || !passOk(c, q, passTapReach(c.team, 19)) ||
      Math.abs(q.y - c.y) < 4 || q.y < DAY_TUNE.pitchEdge || q.y > 70 - DAY_TUNE.pitchEdge ||
      q.x > c.x || q.x < c.x - 8) return null;
  const dx = q.x - c.x, dy = q.y - c.y, len2 = dx*dx + dy*dy;
  for (const p of M.players) {
    if (p.team === c.team || p.down > 0 || p.bind) continue;
    const px = p.x - c.x, py = p.y - c.y;
    if (hyp(px, py) < DAY_TUNE.carrierGap || hyp(px-dx,py-dy) < DAY_TUNE.minGap) return null;
    const ax = px + (p.vx-c.vx)*0.38, ay = py + (p.vy-c.vy)*0.38;
    const bx = px - dx + (p.vx-q.vx)*0.48, by = py - dy + (p.vy-q.vy)*0.48;
    if (hyp(ax,ay) < 3 || hyp(bx,by) < SUPPORT.mark) return null;
    const f = clamp((px*dx + py*dy)/len2, 0, 1);
    if (hyp(px-dx*f,py-dy*f) < DAY_TUNE.clearLane) return null;
  }
  return q;
}
// One short tap can still reach the player who just called, even if the
// support formation changes. No lock for long passes, changes of direction,
// a marked player or a defender stepping between the two. A phone tap lasts
// until lift, so carry this through the opening fraction of a press as well.
function dayQuickTarget(c, pref, press) {
  const d = dayCurrent();
  if (!d || !dayCallsOn() || c.team !== 0 || c.bind || M.contact || M.paused ||
      M.phase !== 'play' || M.cut || M.tut || M.ball.carrier !== c || M.ball.state !== 'held' ||
      ctrlOf(0) !== c || sideOf(0).charging) return null;
  const cue = press ? press.call : d.cue;
  if (!cue || cue.c !== c || (press && press.t >= LONG.arm) || pref*cue.side < -0.3 ||
      d.now >= cue.until + (press ? LONG.arm : 0)) return null;
  const q = cue.q;
  if (!passOk(c,q,passTapReach(c.team, 19)) || pressure(q) < SUPPORT.mark || (q.y-c.y)*cue.side < 1.5) return null;
  const x = q.x-c.x, y = q.y-c.y, d2 = x*x+y*y;
  for (const p of M.players) {
    if (p.team === c.team || p.down > 0 || p.bind) continue;
    const dx = p.x-c.x, dy = p.y-c.y, t = clamp((dx*x+dy*y)/d2,0,1);
    if (hyp(dx-t*x,dy-t*y) < DAY_TUNE.clearLane) return null;
  }
  return q;
}
function dayCue(c, q) {
  const cue = dayCurrent()?.cue;
  return cue && cue.q === q && cue.c === c && !M.paused && !c.bind && !sideOf(c.team).pass &&
    !sideOf(c.team).charging && dayCallsOn() ? T_(cue.label) : '';   // the label is the English call (K_ in voice-pack.js), shown in the language
}
// OS speech is mono. A brief hand clap from the runner reaches the game's
// stereo bus first, including on devices with no local speech engine. The
// listener is the carrier. In Top and Side, screen right is along the pitch,
// not across it. Pitch distinguishes the two touchlines on a mono speaker.
function dayCallPlace(c,q) {
  const turn = stickTurn(0), dx = q.x-c.x, dy = q.y-c.y;
  const distance = hyp(dx,dy), lateral = turn ? dy*turn : dx;
  const pan = clamp(lateral/(turn ? 14 : 12), -0.9, 0.9);
  const gain = clamp(1.06 - distance*0.024, 0.58, 1);
  const tone = (turn ? lateral : -dy) > 0 ? 1450 : 1090;
  return { pan, gain, tone };
}
function dayStopHands(d) {
  if (d.hands && VOICES.includes(d.hands)) sndKill(d.hands);
  d.hands = null;
}
function dayHands(d,place) {
  if (!settings.sound || !dayCallsOn() || document.hidden || !AC || AC.state !== 'running' ||
      !NOISE || !BUS || VOICES.length >= SOUND.maxVoices || soundLive()+12 > SOUND.maxNodes) return;
  // No pending sounds here. A route waking a moment later would point at a
  // runner the user can no longer select. Nothing may displace the whistle.
  let v;
  try {
    dayStopHands(d);
    // The other effects vary their levels and noise offsets via Math.random.
    // Keep these fixed so toggling support cues cannot change a seeded match.
    const t = AC.currentTime + 0.002, out = AC.createGain();
    v = {a:AC,t,key:'support',out,nodes:[out],srcs:[],end:t,rank:2,born:t};
    out.connect(BUS.input);
    const {pan,gain,tone} = place;
    v.out.gain.value = gain;
    let dest = v.out;
    if (typeof AC.createStereoPanner === 'function') {
      dest = sndAdd(v,AC.createStereoPanner());
      dest.pan.value = pan;
      dest.connect(v.out);
    }
    // One dry clap and the much quieter reflection from the stand. Soft
    // attacks and short tails leave the consonants of the spoken call clear.
    const burst = (f,q,at,dur,peak,offset) => {
      const src=sndAdd(v,AC.createBufferSource()), env=sndAdd(v,AC.createGain());
      src.buffer=NOISE;src.loop=true;
      src.connect(sndFilter(v,'bandpass',f,q,env));env.connect(dest);
      sndEnv(env.gain,t+at,peak,0.002,dur);
      sndRun(v,src,t+at,t+at+dur,offset);
    };
    burst(tone,1.55,0,0.085,0.49,0);
    burst(3180,0.9,0.004,0.053,0.20,0.19);
    burst(tone*0.8,0.84,0.047,0.068,0.10,0.43);
    d.hands = v; VOICES.push(v);
  } catch (_) { if (v) sndKill(v); }
}
function dayScan(d) {
  if (d.now < d.next) return;
  d.next = d.now + DAY_TUNE.scan;
  const c = M.ball.carrier;
  const q = dayCallsOn() && (!d.pending || d.pending.priority < 3) ? dayReceiver() : null;
  const side = q ? Math.sign(q.y - c.y) : 0;
  // The strict distance checks decide when to start. Once a call starts, track
  // the actual pass ring every frame instead of cutting a word in half at 9.5 m.
  if (q !== d.candidate || c !== d.holder || d.side !== side) {
    d.candidate = q; d.holder = c; d.since = d.now; d.side = side;
  }
  if (!q || d.now - d.since < DAY_TUNE.settle || d.now - d.lastCall < DAY_TUNE.callGap ||
      d.lastCarrier === c && d.lastHold <= c.hold && d.now - d.lastCall < c.hold) return;
  if (inputOf(0).world().y*side < -0.3) return;
  // The clap and the label locate the runner. Rotate shouts only on a fresh call.
  const place = dayCallPlace(c,q), id = DAY_CALLS[d.callIndex];
  if (!daySpeak(id, place.pan, 2, true)) return;
  d.callIndex = (d.callIndex + 1) % DAY_CALLS.length;
  d.cue = { q, c, side, until:d.now + DAY_TUNE.callLife, id, label:dayVoices().text(id) };
  dayHands(d,place);
  d.lastCarrier = c; d.lastHold = c.hold;
}
function matchdayBed(v, swell) {
  if (!dayCurrent()) { swell.connect(v.out); return; }
  const g = v.mood = sndAdd(v, v.a.createGain());
  g.gain.value = 1;
  dayGroundBus(v,swell,g); g.connect(v.out);
  // A quiet, filtered patter on the stadium roof. It fades and tears down with the same bed.
  if (matchConditions() === 'rain' && NOISE) {
    const src = sndAdd(v, v.a.createBufferSource()), volume = sndAdd(v, v.a.createGain());
    const hp = sndFilter(v, 'highpass', 1950, 0.4, volume);
    src.buffer = NOISE; src.loop = true; src.connect(hp); volume.gain.value = 0.008;
    volume.connect(g); src.start(v.t); v.srcs.push(src);
  }
}
function dayCrowd(d) {
  if (d.now < d.mixAt) return;
  d.mixAt = d.now + 0.12;
  d.mood = selectedCrowdLevel(d,dayGroundMood(M,d));
  if (!BED?.mood) return;
  BED.mood.gain.setTargetAtTime(d.mood, BED.a.currentTime, d.talking ? 0.06 : 0.22);
  if (BED.sides) BED.sides.pan.setTargetAtTime(d.crowdSide,BED.a.currentTime,0.22);
}
function matchdayFrame(dt) {
  const d = dayCurrent();
  if (!d) return;
  if (M.paused || M.tut || document.hidden || M.phase === 'menu') {
    if (d.talking || d.answer || d.pending || d.cue || d.captionUntil) daySilence();
    return;
  }
  kitWearFrame(d);
  dayRecord(dt);
  halfObserve(d);
  if (d.talking === 'half' && M.phase !== 'break') daySilence();
  d.now += dt;
  if (d.captionUntil && (d.now >= d.captionUntil || M.cut || M.phase === 'break')) { $('md-caption').hidden = true; d.captionUntil = 0; }
  const step = dt;
  if (d.intro > 0) {
    // by the clock on the wall: a frame counts a twentieth of a second at most, and a phone slow to draw the 3D players would sit through a longer opening
    const seen = performance.now(), dt = Math.max(step, Math.min(0.25, (seen - (d.seen ?? seen))/1000)); d.seen = seen;
    if (d.wait < DAY_TUNE.wait && m3Soon()) d.wait += dt;     // the first moment holds, dark and empty, until the 3D players are made: nobody changes his body in the middle of it
    else if (d.intro <= dt) daySkipIntro();
    else {
      d.intro -= dt;
      if (recordedMatch()) selectedIntro(d);
      else if (!d.second && DAY_TUNE.intro - d.intro >= 2) {
        d.second = true;
        if (!d.talking && settings.sound) daySpeak(d.weather === 'day' ? 'dry' : d.weather, 0, 3);
      }
    }
  }
  if (d.pending && d.pending.at <= d.now) {
    const p = d.pending; d.pending = null;
    if (d.now - p.at < 0.3 && (p.phase !== 'break' || M.phase === 'break')) {
      d.tryAsk = !!p.try;                                    // the try's own call: the ground ducks less under it (grounds.js, dayGroundDuck)
      if (p.code) selectedCue(p.code,p.priority,p.options);
      else if (p.original) daySpeak(p.id,0,p.priority,false,p.remark,{key:p.id,code:p.id,text:dayVoices().text(p.id,0)});
      else daySpeak(p.id, 0, p.priority, false, p.remark);
      d.tryAsk = false;
    }
  }
  dayReplyFrame(d);
  if (d.cue) {
    const {c,q,id,until} = d.cue;
    const lost = M.over || M.phase !== 'play' || sideOf(c.team).pass || dayQuickTarget(c,inputOf(c.team).world().y) !== q;
    if (lost || d.now >= until) {
      if (d.talking === id) { dayPack.stop(); d.token++; d.talking = ''; }
      dayStopHands(d); d.cue = null;
    }
  }
  if (!d.intro && M.phase !== 'break' && !M.over) {
    dayScan(d);
    if (recordedMatch()) selectedPlayFrame(d);
    const read = M.wing?.formed;
    if (read != null && read !== d.read && M.phase === 'play' && M.ball.carrier?.team === 0 && Math.abs(wingShift(0)) >= 1.5) {
      d.read = read; matchdayEvent('edge');
    }
    const f = M.ball.f;
    if (!recordedMatch() && f && f.kind === 'kick' && d.lastKick !== f) { d.lastKick = f; matchdayEvent('chase'); }
    if (!d.close && M.half === 2 && M.halfLen - M.clock < 25 && (recordedMatch() ? Math.abs(M.score[0]-M.score[1])===1 && M.phase==='play' : Math.abs(M.score[0]-M.score[1])<=5) && !M.cut) {
      matchdayEvent('close'); d.close = !recordedMatch() || d.last.take33 != null;
    }
  }

  try { dayCrowd(d); } catch (_) { /* audio unavailable during an iOS route change */ }
}

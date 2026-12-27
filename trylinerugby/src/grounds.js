/* The competition and teams determine the crowd and acoustics.
   Each label is a phrase (K_), put into the language with T_ where it is shown (ui-broadcast.js, the only place it is drawn). */
const DAY_GROUNDS = {
  club:{ id:'club', label:K_('Club ground'), base:0.52, edge:0.54, swing:0.28, late:0.19,
    bass:265, treble:7350, space:0, returnGain:0, width:0.23 },
  county:{ id:'county', label:K_('County final'), base:0.78, edge:0.82, swing:0.38, late:0.28,
    bass:160, treble:6050, space:0.052, returnGain:0.12, width:0.16 },
  international:{ id:'international', label:K_('International##ground: an international test stadium'), base:0.95, edge:0.73, swing:0.30, late:0.34,
    bass:90, treble:5100, space:0.114, returnGain:0.21, width:0.10 }
};
/* A club's league match (Head Coach's club mode) is on the ground that club has built (clubGroundSeen, src/club-works.js; the owner, 26 Dec 2026: "You're upgrading
   the stadium, you're not really seeing much change because of it"): its look, its sound and how full it is. Five steps: the rail and the pavilion; a small stand
   either side of it; low stands down both sides, and a few rows at the ends; higher ones, roofed at the ends too; and two tiers all the way round. */
const DAY_CLUB_GROUNDS = [
  DAY_GROUNDS.club,
  { ...DAY_GROUNDS.club, stand:1, base:0.58, edge:0.6 },
  { ...DAY_GROUNDS.county, label:DAY_GROUNDS.club.label, base:0.66, edge:0.72, returnGain:0.09 },
  { ...DAY_GROUNDS.county, label:DAY_GROUNDS.club.label, stand:1 },
  { ...DAY_GROUNDS.international, label:DAY_GROUNDS.club.label, base:0.9 },
];
function dayGroundFor(m, currentCup) {
  if (m?.hc?.ground) return { ...DAY_CLUB_GROUNDS[m.hc.ground.step], fill:m.hc.ground.fill, home:m.hc.ground.home };
  if (m?.cup === 'tour') return DAY_GROUNDS.international;  // including the composite touring side
  if (m?.cup === 'county' && currentCup?.id === 'county' && currentCup.round === 2) return DAY_GROUNDS.county;
  return (m?.nations ?? (m?.nat?.length === 2 && m.nat.every(isNation))) ? DAY_GROUNDS.international : DAY_GROUNDS.club;
}
function dayGroundPick() {
  const county = M?.cup === 'county' ? (M.career ? career?.cup : cup?.id === 'county' ? cup : career?.cup) : null;
  return dayGroundFor(M,county);
}
function dayVenue() {
  // The cup advances before the full-time reel. Store the original venue.
  return dayCurrent()?.ground || DAY_GROUNDS.international;
}
// Filter the stadium bed, never the player's voice or the whistle. One early
// reflection only. Everything belongs to the bed so teardown stays atomic.
function dayGroundBus(v, swell, gain) {
  const a=v.a, g=dayVenue();
  let outlet=gain;
  if (a.createStereoPanner) {
    const pan=v.sides=sndAdd(v,a.createStereoPanner());
    pan.pan.value=0;
    pan.connect(gain); outlet=pan;
  }
  const low=sndFilter(v,'lowpass',Math.min(a.sampleRate*0.46,g.treble),0.62,outlet);
  const high=sndFilter(v,'highpass',g.bass,0.58,low);
  swell.connect(high);
  if (g.space && a.createDelay) {
    const bounce=sndAdd(v,a.createDelay(0.2)), mix=sndAdd(v,a.createGain());
    bounce.delayTime.value=g.space; mix.gain.value=g.returnGain;
    high.connect(bounce); bounce.connect(mix); mix.connect(outlet);
  }
}
// Anticipation starts well outside the 22. A turnover is a single swell,
// not a new burst for every hand that the ball passes through. Louder late
// in a one-score game. The crowd eases away before a strike at goal.
function dayGroundMood(m,d) {
  const g=d.ground, b=m.ball, carry=b.state==='held' ? b.carrier : null;
  const held=!!carry && m.phase==='play' && !m.cut;
  const team=carry?.team, margin=Math.abs(m.score[0]-m.score[1]);
  if (held) {
    const toLine=clamp((oppLine(team)-b.x)*dirOf(team),0,100);
    if (d.owner!=null && team!==d.owner && d.now>(d.turnAt ?? -10)+1.8) d.turnAt=d.now;
    if (toLine<=22 && (d.distance>22 || team!==d.owner)) d.entered=d.now;
    d.owner=team; d.distance=toLine;
    d.territory=clamp((42-toLine)/42,0,1);
    d.possessedAt=d.now;
  } else if (b.state!=='air' || d.now-(d.possessedAt??0)>1.25) {
    d.territory=0;
    if(m.phase==='set')d.owner=null;
  }
  const elapsed=at=>clamp(1-(d.now-(at??-10))/1.45,0,1);
  const swing=Math.max(elapsed(d.turnAt),elapsed(d.entered)*0.55);
  const oneScore=m.golden || (m.half>=2 && m.halfLen-m.clock<=30 && margin<=7);
  const possession = d.owner===0 ? 0.085 : d.owner===1 ? -0.035 : 0;
  const hush=m.cut?.kind==='goal' && !m.cut.g.judged;
  const late=oneScore ? g.late : 0, close=d.now<d.climax ? 0.27 : 0;
  // The attack's pull on the stands is the crowd's excitement (src/sound.js): a home attack builds all of it, an away one a share (2026-12-19).
  // The held excitement (crowdExcitement), not the instant reading (crowdTarget): the reading is 0 once a try is scored, and the held one stays up while
  // the roar plays, so the ground no longer drops as the roar's swell comes in (the owner played build 13, 2026-12-19: "the sounds I'm not really hearing")
  const threat=(typeof crowdExcitement==='function' ? crowdExcitement() : d.territory||0)*g.edge;
  const level=hush ? g.base*0.34 : d.intro ? g.base*1.35 :
    g.base + possession + threat + swing*g.swing + late + close;
  // The two ends lean in on a change of possession. Stay close to centre so
  // a headphone user can still place the louder, much narrower pass call.
  d.crowdSide=(d.owner===0 ? -1 : d.owner===1 ? 1 : 0)*g.width;
  d.crowdEnergy=clamp((level-g.base)*0.9,0,1);
  return clamp(dayCeiling(level)*dayGroundDuck(d),0.12,2.5);
}
// The stands' ceiling (the review of 2026-12-19): past knee the mood rises at ratio of the rate. The roar is a recording at one level and a try is scored at
// full cry, so the crowd at its loudest has to stay clear of it. At an international ground, late in a one-score game, a home attack on the line put the mood
// at 2.1 and the roar only 5.6 dB over the crowd; now 1.44 and 8.9 dB (tools/browser.mjs: every ground 6 or more). Under the knee nothing changes: every
// ground at rest, and a club ground nearly all the way. An international or county ground in open play is up to about 1.2 dB quieter, inside the 10m
// 1.7 to 2.6 dB, and at full cry late in a one-score game 3.3
const DAY_CEILING = { knee:1, ratio:0.4 };
const dayCeiling = x => x <= DAY_CEILING.knee ? x : DAY_CEILING.knee + (x - DAY_CEILING.knee)*DAY_CEILING.ratio;
// The booth's voice over the ground: half, and three quarters for the try's own call (2026-12-19), so the crowd's swell under the roar is still heard.
// The try's call is the one daySpeak started for a try (matchdayEvent), and only while that call is on air: d.tryCall is its token
const DAY_DUCK = { voice:0.5, try:0.75 };
function dayGroundDuck(d) {
  if (!d.talking) return 1;
  return d.tryCall!=null && d.tryCall===d.token ? DAY_DUCK.try : DAY_DUCK.voice;
}

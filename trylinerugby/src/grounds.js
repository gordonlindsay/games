/* Three acoustics. Auto follows the game that is actually being played.
   A chosen atmosphere changes the stands and sound, never the competition.
   Each label is a phrase (K_), put into the language with T_ where it is shown (ui-broadcast.js, the only place it is drawn). */
const DAY_GROUNDS = {
  club:{ id:'club', label:K_('Club ground'), base:0.52, edge:0.54, swing:0.28, late:0.19,
    bass:265, treble:7350, space:0, returnGain:0, width:0.23 },
  county:{ id:'county', label:K_('County final'), base:0.78, edge:0.82, swing:0.38, late:0.28,
    bass:160, treble:6050, space:0.052, returnGain:0.12, width:0.16 },
  international:{ id:'international', label:K_('International##ground: an international test stadium'), base:0.95, edge:0.73, swing:0.30, late:0.34,
    bass:90, treble:5100, space:0.114, returnGain:0.21, width:0.10 }
};
function dayGroundFor(m, currentCup, chosen) {
  if (chosen !== 'auto' && DAY_GROUND_KEYS.includes(chosen)) return DAY_GROUNDS[chosen];
  if (m?.cup === 'tour') return DAY_GROUNDS.international;  // including the composite touring side
  if (m?.cup === 'county' && currentCup?.id === 'county' && currentCup.round === 2) return DAY_GROUNDS.county;
  return (m?.nations ?? (m?.nat?.length === 2 && m.nat.every(isNation))) ? DAY_GROUNDS.international : DAY_GROUNDS.club;
}
function dayGroundPick() {
  const county = M?.cup === 'county' ? (M.career ? career?.cup : cup?.id === 'county' ? cup : career?.cup) : null;
  return dayGroundFor(M,county,settings.venue);
}
function dayVenue() {
  // The cup advances before the full-time reel. Store the original venue.
  return dayCurrent()?.ground || DAY_GROUNDS.international;
}
function dayExhibitionTeams() {
  if (settings.venue === 'club' || settings.venue === 'county') {
    // Preview a local fixture without changing My Team or granting paid access.
    const shortlist=CLUBS.filter(t=>!t.custom && !t.legend && storeTeamFree(t,'men') && t.id !== 'FAR');
    if (shortlist.length >= 2) {
      const home=shortlist[0], away=shortlist.find(t=>colorDist(home.kit,t.kit)>=145);
      return [home,away||shortlist[1]];
    }
  }
  return [NATIONS[0],NATIONS[1]];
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
  const threat=(d.territory||0)*g.edge;
  const level=hush ? g.base*0.34 : d.intro ? g.base*1.35 :
    g.base + possession + threat + swing*g.swing + late + close;
  // The two ends lean in on a change of possession. Stay close to centre so
  // a headphone user can still place the louder, much narrower pass call.
  d.crowdSide=(d.owner===0 ? -1 : d.owner===1 ? 1 : 0)*g.width;
  d.crowdEnergy=clamp((level-g.base)*0.9,0,1);
  return clamp(level*(d.talking ? 0.5 : 1),0.12,2.5);
}

/* Read the replay recorder's samples in place. Keep at most four short moves
   in memory on this match. Copy the points before the recorder reuses a pose.
   A missed pass is only suggested if the normal tap target stayed free across
   several samples, the same player carried on and a defender then bound on. */
function halfEligible() {
  return !M.two && !M.careerPro && !M.kids && !M.auto && isHuman(0);
}

function halfObserve(d) {
  if (M.half !== 1 || !halfEligible()) return;
  const frames = d.rolling?.frames;
  if (!frames?.length || M.phase !== 'play' || M.cut) {
    if (d.coach) d.coach.run = d.coach.flight = null;
    return;
  }
  const w = d.coach ||= {}, i = frames.length-1, frame = frames[i];
  if (w.last === frame) return;
  w.last = frame;
  const b = M.ball, c = b.carrier;
  if (b.state === 'air' && b.f?.team === 0 && frame.pass) {
    if (w.flight?.f !== b.f) w.flight = { f:b.f, path:[] };
    if (w.flight.path.length < 35) w.flight.path.push([frame.x,frame.y]);
  } else w.flight = null;
  if (b.state !== 'held' || c?.team !== 0 || frame.held < 0) {
    w.run = null;
    return;
  }

  if (!w.run || w.run.c !== c || w.run.prev !== frames[i-1] || c.hold < w.run.hold)
    w.run = { c, start:frame.t };
  const run = w.run;
  run.prev = frame;
  run.hold = c.hold;
  if (M.contact || c.bind) {
    const a = run.open, hit = M.contact;
    if (a && hit?.c === c && hit.q && hit.tier !== 'broken' && !hit.offloaded &&
        !sideOf(0).pass && !sideOf(0).charging &&
        frame.t-a.at <= 1.5 && (!w.miss || a.span > w.miss.span)) {
      // Stop at the last clear pass, before the contact. The tackler is
      // identified from the bind, then traced back to the same instant.
      const slice = frames.filter(f=>f.t >= Math.max(run.start,a.at-1.55) && f.t <= a.at);
      const track = player => {
        const j = M.players.indexOf(player)*DAY_FILM.stride;
        return slice.map(f=>[f.poses[j],f.poses[j+1]]);
      };
      if (slice.length >= 3 && slice.every(f=>f.held === frame.held)) {
        w.miss = { kind:'miss', time:a.time, span:a.span, path:track(c), runner:track(a.q),
          tackler:track(hit.q), width:a.width };
      }
    }
    w.run = null;
    return;
  }
  // Calls can be muted. Still use the same possession, passing lane, margin
  // and closing defender checks as the tap ring. Reject a pass being lined up.
  const q = dayReceiver();
  if (q !== run.q) { run.q = q; run.since = frame.t; }
  if (q && frame.t-run.since >= 0.26) {
    run.open = { q, at:frame.t, span:frame.t-run.since, time:fmtClock(), width:Math.round(Math.abs(q.y-c.y)) };
  }
  if (sideOf(0).pass || sideOf(0).charging) run.open = null;

  // Keep one positive run, measured along the pitch, never through a restart.
  let j = i;
  while (j > 0 && frames[j-1].t >= run.start && frame.t-frames[j-1].t <= 3.2) j--;
  const gain = Math.round(frame.x-frames[j].x);
  if (gain > (w.carry?.gain || 1) && frame.t-frames[j].t >= 0.35)
    w.carry = { kind:'carry', time:fmtClock(), gain, path:frames.slice(j).map(f=>[f.x,f.y]) };
}

// Count catches once possession is confirmed. The observed landing point
// replaces any earlier target. Keep the widest completed pass for the board.
function halfCatch(f,p) {
  const d = dayCurrent();
  if (!d || !halfEligible() || ![f.x0,f.y0,p.x,p.y].every(Number.isFinite)) return;
  const w = d.coach ||= {}, width = Math.round(Math.abs(p.y-f.y0));
  const air = w.flight?.f === f ? w.flight.path : [];
  if (p.team !== 0) {
    // Only a catch by the other team, never a deflection or a loose ball.
    const distance = Math.round(hyp(p.x-f.x0,p.y-f.y0));
    if (distance >= 2)
      w.pick = { kind:'pick', time:fmtClock(), distance, path:[[f.x0,f.y0],...air,[p.x,p.y]] };
    return;
  }
  const points = d.passMap ||= [];
  if (points.length >= 12) points.shift();
  points.push([f.x0,f.y0,p.x,p.y]);
  if (width >= 2 && width > (w.pass?.width || 0))
    w.pass = { kind:'pass', time:fmtClock(), width, path:[[f.x0,f.y0],...air,[p.x,p.y]] };
}

// The map is always drawn from the side, with the attack moving right.
// Name the relevant touchline in the player's current camera.
function halfAdvice(points) {
  const { tk, gain, conv } = M.stats;
  const n = points.length, missed = tk.att[0]-tk.made[0];
  if (missed >= 3 && missed*3 >= tk.att[0])
    return ['Close the gap', 'You missed '+missed+' of '+tk.att[0]+' tackles. Stay inside the runner and close the gap before you dive.'];
  if (n >= 4) {
    const lanes = [0,0,0];
    for (const point of points) lanes[point[3] < 70/3 ? 0 : point[3] > 140/3 ? 2 : 1]++;
    const names = stickTurn(0) ? ['left','middle','right'] : ['top','middle','bottom'];
    for (const i of [0,2,1]) if (lanes[i]*3 >= n*2) {
      const where = names[i] + ' third';
      return i === 1
        ? ['Stretch the line', lanes[i]+' of '+n+' catches were in the '+where+'. Draw a defender, then pass wide before contact.']
        : ['Switch the attack', lanes[i]+' of '+n+' catches were in the '+where+'. After the next ruck, look to the '+names[2-i]+' wing.'];
    }
  }
  if (conv.att[0] >= 2 && conv.made[0] < conv.att[0])
    return ['Narrow the angle', 'You kicked '+conv.made[0]+' of '+conv.att[0]+' conversions. If you break clear, run towards the posts before scoring.'];
  if (n < 2)
    return ['Find support', (n ? 'One completed pass.' : 'No completed passes.')+' Run straight, then tap Pass to a free runner just behind you.'];
  const metres = Math.round(gain[0]);
  if (metres <= 0)
    return ['Take ground first', 'You made no net ground carrying the ball. Run forward before passing to the next free player.'];
  return ['Keep them guessing', 'You gained '+metres+' m carrying the ball. Shape to pass, then step inside if the defender moves wide.'];
}

function halfMap(points) {
  const pitchX = x => 10+clamp(x,0,120), pitchY = y => 7+clamp(y,0,70);
  const reveal = !RM && motionOn() && points.length > 1;
  const trails = points.map(([x0,y0,x1,y1],i) => {
    const x = pitchX(x1), y = pitchY(y1), last = i === points.length-1;
    const fade = reveal ? '<animate attributeName="opacity" values="0;0;1" keyTimes="0;'+((i+1)/(i+2)).toFixed(3)+';1" dur="'+((i+2)*.11).toFixed(2)+'s" fill="freeze"/>' : '';
    return '<g stroke="'+(last ? '#ffcf3d' : '#fff9e9')+'" stroke-width="1.25">'+fade+
      '<path d="M'+pitchX(x0)+' '+pitchY(y0)+'L'+x+' '+y+'"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="'+(last ? 2.8 : 2.1)+'" fill="'+(last ? '#ffcf3d' : '#102b22')+'"/></g>';
  }).join('');
  const n = points.length;
  return '<figure><svg viewBox="0 0 140 84" role="img" aria-label="Attack moves right. '+(n ? 'Dots mark catches. Gold marks the latest.' : 'No completed passes.')+'">'+
    '<rect x="10" y="7" width="120" height="70" rx="1" fill="#145439"/>'+
    '<path d="M10 7H130V77H10ZM20 7V77M42 7V77M70 7V77M98 7V77M120 7V77" stroke="#78ae92" stroke-width=".65" fill="none"/>'+
    '<path d="M22 30.33H118M22 53.67H118" stroke="#82b398" stroke-width=".5" stroke-dasharray="2 3"/>'+
    '<path d="M60 3H80M77 .7L80 3L77 5.3" fill="none" stroke="#ffcf3d" stroke-width="1.2"/>'+
    trails+'</svg><figcaption>'+(n ? 'Last '+n+(n===1 ? ' catch' : ' catches') : 'No catches')+'</figcaption></figure>';
}

// A close view with the same scale on both axes. Every runner follows the
// recorded ground positions. Only the dotted pass is a suggestion. Stop
// at the decision, including on browsers without SVG animation support.
function halfDiagram(move, animate) {
  const { path, runner, tackler } = move, all = [...path,...(runner||[]),...(tackler||[])];
  const xs = all.map(p=>p[0]), ys = all.map(p=>p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const scale = Math.min(12,256/Math.max(1,x1-x0),126/Math.max(1,y1-y0));
  const X = x=>Math.round((x-(x0+x1)/2)*scale+150), Y = y=>Math.round((y-(y0+y1)/2)*scale+85);
  const xy = ([x,y])=>X(x)+' '+Y(y), last = points=>xy(points[points.length-1]);
  const gold = '#ffcf3d', white = '#fff9e9', red = '#ff947d';
  const description = runner ? 'Gold carrier, white support and red tackler. Dashes show a possible pass.' :
    move.kind === 'pick' ? 'Gold ball from release to the interception in red.' :
    move.kind === 'pass' ? 'Gold ball from release to catch.' : 'Gold carrier from the start to the end of this run.';
  let svg = '<svg viewBox="0 0 300 170" role="img" aria-label="Attack moves right. '+description+'">'+
    '<rect width="300" height="170" fill="#0b3928"/>'+
    '<rect x="'+X(0)+'" y="'+Y(0)+'" width="'+120*scale+'" height="'+70*scale+'" fill="#145139" stroke="#d5e9d7" stroke-width="2"/>';
  for (let x=10;x<=110;x+=5) {
    if (X(x)<0 || X(x)>300) continue;
    const strong = [10,60,110].includes(x);
    svg += '<path d="M'+X(x)+' '+Y(0)+'V'+Y(70)+'" stroke="'+(strong?'#8fbfa9':'#2b644c')+'" stroke-width="1"/>';
  }
  for (const x of [32,88]) svg += '<path d="M'+X(x)+' '+Y(0)+'V'+Y(70)+'" stroke="#8fbfa9"/>';
  const track = (points,colour,shape,heavy=false) => {
    const route = points.map(xy);
    const motion = animate ? '<animateTransform attributeName="transform" type="translate" values="'+route.join(';')+'" dur="2.2s" fill="freeze"/>' : '';
    return '<polyline points="'+route.join(' ')+'" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="'+colour+'" opacity="'+(heavy?'.85':'.55')+'" stroke-width="'+(heavy?3:2)+'"/>'+
      '<g transform="translate('+last(points)+')">'+motion+'<g stroke="'+colour+'" stroke-width="2">'+shape+'</g></g>';
  };
  const fade = animate ? '<animate attributeName="opacity" values="0;0;1" keyTimes="0;.82;1" dur="2.2s" fill="freeze"/>' : '';
  if (runner) {
    svg += '<path d="M'+last(path)+'L'+last(runner)+'" stroke="'+white+'" stroke-dasharray="5 5" stroke-width="2">'+fade+'</path>';
    svg += track(runner,white,'<circle r="7" fill="#103323"/>');
    svg += track(tackler,red,'<path d="M0 -7L7 0L0 7L-7 0Z" fill="'+red+'"/>');
  }
  svg += '<g transform="translate('+xy(path[0])+')"><circle r="3.5" fill="#15372a" stroke="'+gold+'" stroke-width="1.5"/></g>';
  if (move.kind === 'pass') svg += '<g transform="translate('+last(path)+')"><circle r="10" fill="none" stroke="'+white+'" stroke-width="2"/></g>';
  if (move.kind === 'pick') svg += '<g transform="translate('+last(path)+')"><path d="M0 -14L14 0L0 14L-14 0Z" fill="none" stroke="'+red+'" stroke-width="3"/></g>';
  svg += track(path,gold,'<circle r="6" fill="'+gold+'"/>',true);
  return svg+'<path d="M263 12H289M282 6L289 12L282 18" fill="none" stroke="'+white+'" stroke-width="2"/></svg>';
}

function halfTalk(move) {
  if (move.kind === 'miss') return ['Release before contact',
    'You took contact. A moment earlier, your runner was '+move.width+' m across with a clear lane. Tap Pass before the defender closes.',
    'Gold carrier · White runner · Red tackler. Dashes show a possible pass.'];
  if (move.kind === 'pick') return ['Check the passing lane',
    'They intercepted your pass '+move.distance+' m from the release. If a defender steps into the lane, hold the ball and run at their inside shoulder.',
    'Gold ball · Red diamond at the interception.'];
  if (move.kind === 'pass') return ['Use the width',
    'That completed pass moved the ball '+move.width+' m across the pitch. When the next defender turns in, look for that width again.',
    'Gold ball · White ring at the catch.'];
  return ['Attack the gap',
    'You gained '+move.gain+' m on this run. If the next defender steps across, look for support on the far side.',
    'Gold carrier · Solid line shows the run.'];
}

// Interview text is in-game dialogue. Only use facts this match recorded.
// Never attribute a line to a named real player.
function halfQuestions(d) {
  const [a,b] = M.score, [u,v] = M.tries, { tk, gain, conv } = M.stats;
  const [h,k] = d.halfScore || [0,0], result = Math.sign(a-b), was = Math.sign(h-k);
  const score = a+'–'+b, tries = n=>n+' '+(n===1?'try':'tries');
  const opening = !d.halfScore ? 'We finished '+score+'.' :
    'We were '+(was ? (was>0?'ahead':'behind')+' by '+Math.abs(h-k) : 'level')+' at the break.';
  const context = was < 0 && result > 0 ? 'You came from behind to win '+score+'. What stands out?' :
    was > 0 && result < 0 ? 'From a half-time lead to a '+score+' defeat. Where do you start?' :
    result === 0 ? 'All square at '+score+'. What might have tipped it?' :
    result > 0 ? 'A '+score+' win. What do you take from it?' : 'A '+score+' defeat. What will you look at first?';
  const verdict = u === v ? (u===0 ? 'Neither side scored a try.' : 'We both scored '+tries(u)+'.') :
    'We scored '+tries(u)+' and conceded '+v+'.';
  const answer = u === v && a !== b ? 'The kicks made the difference.' :
    result > 0 && u>v ? 'That edge in tries is worth building on.' :
    v>u ? 'I’d start by looking at the tries we conceded.' :
    'I’d look at how we finish when we get close to the line.';
  const topics = [['Result',context,opening+' '+verdict+' '+answer]];
  const m = tk.made[0], n = tk.att[0], kicks = conv.att[0], extras = conv.made[0];
  if (n) topics.push(['Defence','You made '+m+' of '+n+' tackles. What will you take into training?',
    m===n ? 'We made every tackle we attempted. I’d keep working in pairs so there’s always cover on the inside.' :
    'We missed '+(n-m)+'. I’d work on closing the space first so we don’t have to dive from too far out.']);
  else topics.push(['Defence','No tackle attempts were recorded for your side. What can you judge?',
    'I’d check how we covered the width of the pitch and whether anyone was left isolated.']);
  const chance = d.coach?.miss, pass = d.coach?.pass, pick = d.coach?.pick;
  if (chance) topics.push(['The pass','At '+chance.time+', was there a pass on before contact?',
    'Yes. We had support '+chance.width+' m across before the tackle. An earlier pass might have put that runner in space.']);
  else if (pick) topics.push(['Interception','What would you change about the interception at '+pick.time+'?',
    'They picked it off '+pick.distance+' m from the passer. I’d hold it a fraction longer and make that defender commit.']);
  else if (kicks) topics.push(['Kicking','You kicked '+extras+' of '+kicks+' conversions. How much did those kicks matter?',
    (extras ? 'That gave us '+(extras*2)+' extra points.' : 'We didn’t add any points from conversions.')+
    (extras<kicks ? ' If there’s room after a break, I’d try to get nearer the posts.' : ' We took every chance we had from the tee after a try.')]);
  else if (pass) topics.push(['Width','What did you see in that pass at '+pass.time+'?',
    'We moved it '+pass.width+' m across the pitch in one pass. I’d like us to look for that width when they bunch up.']);
  else {
    const net = Math.round(gain[0]);
    topics.push(['Carrying','How do you see the battle for ground?',
      (net>0?'We gained '+net+' m':net<0?'We lost '+(-net)+' m':'We made no net ground')+
      ' with the ball. I’d look for a straight run before we move it wide.']);
  }
  return topics;
}

function halfReview(kind) {
  const d = dayCurrent(), eligible = !!d && halfEligible();
  const on = eligible && kind === 'half' && settings.hints;
  const el = $('br-analysis'), more = $('br-more');
  $('br-scorecard').hidden = false;
  $('br-sheet').hidden = true;
  $('br-pitch').innerHTML = '';
  if (eligible) {
    d.sheet = null;
    if (kind === 'half') d.halfScore = M.score.slice();
  }
  const w = d?.coach;
  more.hidden = !(eligible && (kind === 'full' || (on && (w?.miss || w?.pick || w?.pass || w?.carry))));
  more.textContent = kind === 'half' ? 'Coach’s board' : 'Interview';
  el.hidden = !on;
  $('m-break').classList.toggle('has-analysis',on);
  if (!on) { el.innerHTML = ''; return; }
  if (w?.miss) {
    const move = w.miss;
    el.innerHTML = '<figure>'+halfDiagram(move,!RM && motionOn())+'<figcaption>'+move.time+' · Option</figcaption></figure>'+
      '<div><h3>Release before contact</h3><p>You took contact. Just before it, a runner was free '+move.width+' m across. Try the dotted pass earlier.</p></div>';
    return;
  }
  if (w?.pick && !d.passMap?.length) {
    el.innerHTML = '<figure>'+halfDiagram(w.pick,!RM && motionOn())+'<figcaption>'+w.pick.time+' · Interception</figcaption></figure>'+
      '<div><h3>Check the passing lane</h3><p>They intercepted your pass '+w.pick.distance+' m from release. Hold the ball if a defender steps into the lane.</p></div>';
    return;
  }
  const pts = d.passMap || [], [headline, detail] = halfAdvice(pts);
  el.innerHTML = halfMap(pts)+'<div><h3>'+headline+'</h3><p>'+detail+'</p></div>';
}

const halfSheetOpen = () => !!(M && M.phase === 'break' && dayCurrent()?.sheet && !$('m-break').hidden);
function halfShowMove(page) {
  const move = page.moves[page.at], [heading,tip,key] = halfTalk(move);
  const animate = !RM && motionOn();
  $('br-moment').textContent = move.time+' · Move '+(page.at+1)+' of '+page.moves.length;
  $('br-pitch').innerHTML = halfDiagram(move,animate);
  $('br-key').textContent = key;
  $('br-insight').textContent = heading;
  $('br-tip').textContent = tip;
  $('br-again').hidden = !animate;
  $('br-next').hidden = page.moves.length < 2;
  $('br-board-tools').hidden = !animate && page.moves.length < 2;
}

function halfAsk(page,index) {
  page.topics.forEach(([label],i) => {
    const q = $('br-q'+i);
    q.textContent = label;
    q.setAttribute('aria-pressed',String(i===index));
    q.setAttribute('aria-label',label+'. '+page.topics[i][1]);
  });
  $('br-question').textContent = page.topics[index][1];
  $('br-reply').textContent = page.topics[index][2];
}

function halfCloseSheet() {
  if (!halfSheetOpen()) return;
  const d = dayCurrent(), { pad, scroll } = d.sheet;
  d.sheet = null;
  $('br-sheet').hidden = true;
  $('br-scorecard').hidden = false;
  $('br-pitch').innerHTML = '';
  $('m-break').scrollTop = scroll;
  if (pad || focusEl) setFocus($('br-more'));
  else $('br-more').focus?.({preventScroll:true});
}

$('br-more').addEventListener('click', () => {
  const d = dayCurrent();
  if (!d || d.sheet || M.phase !== 'break' || $('m-break').hidden || $('br-more').hidden || dayWatching()) return;
  const board = breakKind === 'half', w = d.coach;
  const page = { pad:!!focusEl, scroll:$('m-break').scrollTop };
  if (board) {
    page.moves = [w?.miss,w?.pick,w?.pass,w?.carry].filter(Boolean);
    if (!page.moves.length) return;
    page.at = 0;
    halfShowMove(page);
  } else {
    page.topics = halfQuestions(d);
    halfAsk(page,0);
  }
  d.sheet = page;
  $('br-heading').textContent = board ? 'Coach’s board' : 'Pitchside interview';
  $('br-period').textContent = (board?'Half time':'Full time')+' · '+M.score[0]+'–'+M.score[1];
  $('br-board').hidden = !board;
  $('br-interview').hidden = board;
  $('br-scorecard').hidden = true;
  $('br-sheet').hidden = false;
  $('m-break').scrollTop = 0;
  if (page.pad) setFocus($('br-back'));
  else $('br-back').focus?.({preventScroll:true});
});
$('br-back').addEventListener('click',halfCloseSheet);
for (const id of ['br-next','br-again']) $(id).addEventListener('click',()=>{
  const page = dayCurrent()?.sheet;
  if (!page?.moves) return;
  if (id === 'br-next') page.at = (page.at+1)%page.moves.length;
  halfShowMove(page);
});
for (const i of [0,1,2]) $('br-q'+i).addEventListener('click',()=>{
  const page = dayCurrent()?.sheet;
  if (page?.topics) halfAsk(page,i);
});
$('br-sheet').addEventListener('keydown', e=>{
  if (e.code !== 'Tab' || !halfSheetOpen()) return;
  const buttons = [...$('br-sheet').querySelectorAll('button')].filter(b=>!b.disabled && !b.closest('[hidden]'));
  const first = buttons[0], last = buttons[buttons.length-1];
  if (e.target === (e.shiftKey ? first : last)) {
    e.preventDefault();
    (e.shiftKey ? last : first)?.focus?.();
  }
});

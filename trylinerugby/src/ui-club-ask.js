/* =========================================================
   A club's dilemma on its own screen, s-club-ask (the rules: src/club-ask.js; the owner, 24 Dec 2026), laid out as Career's card (.cr-dilemma,
   src/career-life.js): the question with Back beside it, then two or three big buttons, each its picture, its name and what it does. One about a player
   has their photo beside the question, and their name, character and mood over it (the owner, 26 Dec 2026).
   The pictures are photos (assets/dilemmas/<card>.jpg, a strip of one 640x320 cell an answer, cut by tools/ask-photos.py), the shirts put in the club's
   colours (pressShirt, src/press-local.js). Kids and Minis keep the drawings (src/club-ask-art.js), as Career does.
   The club's hub opens on it while one waits (clubHubOpen, src/ui-club.js), and comes back when it is answered.
   ========================================================= */
let cqAt = -Infinity;
const CQ_COL = { up:'var(--ok,#c4e65a)', down:'#ff8466', plain:'var(--chalk-dim)', money:'var(--flood)' };
/* ---------- the photos ---------- */
const CQ_CELL = [640, 320], cqStrips = new Map(), cqArt = new Map();   // a card's strip as it loads; its cells in a kit's colours
const cqPhoto = (d, i, me) => `<canvas class="dk-art cq-photo" width="${CQ_CELL[0]}" height="${CQ_CELL[1]}" data-photo="${d.id}|${i}|${me.kit}|${me.trim}" aria-hidden="true"></canvas>`;
const cqStripOf = id => `assets/dilemmas/${id}.jpg`;
/* Every photo waiting on the card drawn, now or as its strip arrives. One that never does leaves its place dark: the name and the chips say it all. */
function cqPhotos(root) {
  if (typeof Image === 'undefined' || !root.querySelectorAll) return;
  for (const cv of root.querySelectorAll('canvas[data-photo]')) {
    const key = cv.dataset.photo, [id, i, kit, trim] = key.split('|'), [w, h] = CQ_CELL; let im = cqStrips.get(id);
    if (!im) {
      im = new Image(); cqStrips.set(id, im);
      im.addEventListener('load', () => { im.ok = true; cqPhotos($('s-club-ask')); }, { once:true });
      im.addEventListener('error', () => cqStrips.delete(id), { once:true });
      im.src = cqStripOf(id);
    }
    if (!im.ok) continue;
    let art = cqArt.get(key);
    if (!art) {
      art = document.createElement('canvas'); art.width = w; art.height = h;
      const g = art.getContext('2d', { willReadFrequently:true }); g.drawImage(im, i*w, 0, w, h, 0, 0, w, h);
      if (HEX.test(kit) && HEX.test(trim)) { const px = g.getImageData(0, 0, w, h); pressShirt(px.data, kit, trim); g.putImageData(px, 0, 0); }
      if (cqArt.size >= 6) cqArt.clear();
      cqArt.set(key, art);
    }
    cv.getContext('2d').drawImage(art, 0, 0); cv.removeAttribute('data-photo');
  }
}
/* What a word does to a player's mood, as they will feel it: [colour, text]. name: said where the card is about someone else too. */
function cqFeel(job, m, n, name) {
  if (n == null || !m || !clubMoodOn(job)) return null;
  if (!n || (n > 0 && clubAskFeel(job, m, n) === (m.md | 0))) return ['plain', name ? esc(T_('{0} Takes It Well', name)) : T_('Takes It Well')];
  const step = v => clubMoodStep(Math.max(v, clubMoodFloor(job))), a = step(m.md | 0), b = step(clubAskFeel(job, m, n)), up = n > 0, col = up ? 'up' : 'down';
  if (b === 'out' && a !== 'out') return [col, name ? esc(T_('{0} Wants Out', name)) : T_('Won’t Sign a New Contract')];
  if (b !== a && b !== 'fine') return [col, name ? esc(T_(b === 'happy' ? '{0} Happy' : '{0} Unhappy', name)) : b === 'happy' ? T_('Happy Now') : T_('Unhappy##a player’s mood')];
  if (up && b === 'fine' && a !== 'fine') return [col, name ? esc(T_('{0} Happier', name)) : T_('Unhappy No More')];
  if (!up && a === 'low') return [col, name ? esc(T_('{0} Still Unhappy', name)) : T_('Still Unhappy')];
  if (!up && a === 'out') return [col, name ? esc(T_('{0} Wants Out', name)) : T_('Still Wants Out')];
  return [col, up ? (name ? esc(T_('{0} Happier', name)) : T_('Happier')) : name ? esc(T_('{0} Less Happy', name)) : T_('Feels Let Down')];
}
/* A step of form, as where it leaves them: a step up from Out of Form is not In Form yet. */
const cqForm = (m, n, name) => { const v = clamp((m.form | 0) + n, -1, 1); return n > 0 ? ['up', esc(T_(v > 0 ? '{0} in Form' : '{0} Recovers Form', name))] : ['down', esc(T_(v < 0 ? '{0} Off Form' : '{0} Loses Form', name))]; };
/* What an answer does, as chips: [colour, html]. */
function cqChips(job, q, o) {
  const fx = clubAskFx(job, o, q.who), d = clubAskOf(q.id), m = q.who == null ? null : hcMan(job, q.who), other = d.two && q.young != null ? hcMan(job, q.young) : null, who = m ? hcName(m) : '', young = q.young == null ? '' : hcName(hcMan(job, q.young)), out = [];
  if (o.free) out.push(['plain', T_('Free##costs nothing')]);
  if (fx.sign) out.push(['up', TN_(Math.min(fx.sign, clubExtendYears(m)), 'Add {0} Year', 'Add {0} Years')], ['money', clubCoinIn(v => T_('Wage {0}##a contract', v), clubExtendAsk(job, m))]);
  if (fx.raise) out.push(['money', clubCoinIn(v => T_('Wage {0}##a contract', v), clubAskRaise(m))]);
  if (fx.cost) out.push(['money', clubCoinIn(v => T_('Costs {0}##a dilemma', v), clubAskMoney(job, fx.cost))]);
  if (fx.gain) out.push(['money', clubCoinIn(v => T_('Earns {0}##a dilemma', v), clubAskMoney(job, fx.gain))]);
  if (fx.mood) out.push(fx.mood > 0 ? ['up', T_('Morale Up')] : ['down', T_('Morale Down')]);
  if (fx.mood === 0) out.push(['plain', T_('Morale Holds')]);
  if (fx.stam) out.push(['up', T_('Stamina Up')]);
  if (fx.tix) out.push(['plain', T_('Normal Prices')]);
  if (fx.owe) out.push(['down', fx.owe === 1 ? T_('Owed by Round {0}', clubAskDue(job, q.r, 1) + 1) : T_('Must Start Next Game')]);
  if (fx.last != null) out.push(fx.last ? ['up', T_('Plays One More Year')] : ['down', T_('Retires This Summer')]);
  if (fx.form) out.push(cqForm(m, fx.form, who));
  if (fx.form2) out.push(cqForm(other, fx.form2, young));
  if (fx.fit && fx.fit2) out.push(['down', T_('Both Tired')]); else if (fx.fit) out.push(['down', esc(T_('{0} Tired', who))]);
  if (fx.off) out.push(['down', T_('Misses One Game')], ['up', T_('Back Fresh')]);
  if (fx.bog) out.push(['down', T_('Twice the Knocks')]);
  if (fx.grow) out.push(['up', esc(T_('{0} Grows Faster', young))]);
  if (fx.growWho) out.push(['up', esc(T_('{0} Grows Faster', who))]);
  for (const c of [cqFeel(job, m, fx.feel, other ? who : ''), cqFeel(job, other, fx.feel2, young)]) if (c) out.push(c);
  if (fx.cost === 'bog') out.push(['plain', T_('A Good Pitch')]);
  return out;
}
const cqSay = (job, q, text) => esc(T_(text, ...[q.who, q.young].filter(id => id != null).map(id => hcName(hcMan(job, id)))));
function renderClubAsk() {
  const job = clubJob, q = clubAskNow(job), d = q && clubAskOf(q.id); if (!d) return false;
  const me = clubSide(job), s = $('s-club-ask'), kids = clubAskKind(job), m = !kids && clubMoodOn(job) && q.who != null && !['photo', 'school', 'extra', 'losing', 'host'].includes(d.id) ? hcMan(job, q.who) : null;   // about one player: theirs over it
  s.style.cssText = `--kit:${HEX.test(me.kit) ? me.kit : '#888888'};--trim:${HEX.test(me.trim) ? me.trim : '#f2efe6'}`;
  $('cq-face').innerHTML = m ? squadFace(m, me, m.pos) : ''; $('cq-face').hidden = !m; $('cq-opts').style.setProperty('--n', d.opts.length);
  const mood = m ? clubMoodOf(job, m) : '';
  const run = cbRun && cbRun.tests ? TN_(cbRun.tests, '{0} Game', '{0} Games') + ' ' + [cbRun.w, cbRun.d, cbRun.l].join('-') : '';   // in Automatic, how it has gone since it was pressed
  $('cq-eyebrow').innerHTML = (m ? [esc(hcName(m)), T_(clubCharOf(job, m).name), `<b class="${clubMoodLow(job, m) ? 'low' : ''}">${T_(CLUB_MOODS[mood])}</b>`].join(' · ') : esc(sideName(me) + ' · ' + T_('Before Round {0}', q.r + 1))) + (run ? `<span class="cq-run">${esc(run)}</span>` : '');
  $('cq-q').innerHTML = careerWbr(cqSay(job, q, d.q));
  $('cq-opts').innerHTML = d.opts.map((o, i) => `<button class="btn cr-opt" data-o="${i}">${kids ? dilemmaArt({ id:'club.' + d.id, opts:d.opts }, i) : cqPhoto(d, i, me)}<span class="nm" data-fit>${careerWbr(cqSay(job, q, o.name))}</span><span class="cr-chips">${cqChips(job, q, o).map(([c, t]) => `<span class="cr-chip" style="--k:${CQ_COL[c]}">${t}</span>`).join('')}</span></button>`).join('');
  s.classList.toggle('cq-three', d.opts.length > 2); if (m) squadFaces($('cq-face')); if (!kids) cqPhotos(s);
  for (const b of s.querySelectorAll('[data-o]')) b.addEventListener('click', e => { if (!careerTapEarly(e, cqAt)) cqPick(+b.dataset.o); });
  return true;
}
/* The question up in the hub's place. False when none waits. */
function clubAskOpen() {
  if (!renderClubAsk()) return false;
  save(); careerShow('s-club-ask'); careerFit($('s-club-ask')); cqAt = performance.now();
  return true;
}
function cqPick(i) {
  if (!clubAskPick(i)) return false;
  menuSound('magnet');
  if (cbRun) clubSkipGo('auto'); else clubHubOpen();   // Automatic carries on (src/ui-club.js)
  return true;
}
clubTap('cq-back', () => cqAt, () => { cbRun = null; manageOpen('club'); });
CLUB_SCREENS.push('s-club-ask');
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { if (!$('s-club-ask').hidden) careerFit($('s-club-ask')); });
DEFAULT_FOCUS['s-club-ask'] = () => $('s-club-ask').querySelector('[data-o]');

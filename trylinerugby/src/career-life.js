/* =========================================================
   Career life: Energy, Morale and Team Spirit, and the dilemmas between matches.

   The rules, all of them here (the numbers are in CAREER_LIFE):
   - The career keeps `life: { energy, morale, spirit, done }`: three bars, each a whole number from 0 to 100, and the key of
     the last dilemma answered. A new career, or one saved before the bars, starts at Energy 80, Morale 60, Team Spirit 50.
   - A dilemma comes before three of a season's five rounds, always including the first, never two rounds running without
     one (CAREER_DILEMMA_PLANS). Which rounds, and which dilemmas, follow from the season's id (a hash, never rnd()), so a
     reload shows the same card. Every option gives something: training a skill for Energy, resting Energy, going out with
     the team Team Spirit and Morale. The card takes the Career screen in place of the hub and Play Match until one is picked;
     the rules themselves never stop a match (a match played without an answer just skips that round's dilemma).
   - Each round, at full time: Energy comes back by a fifth of what is missing (at least 5); Morale goes a fifth of the way
     back to 50, then a win adds 8, a draw 2, a loss takes 6, and each of his tries, tackles and goals adds 1 (3 at most);
     Team Spirit fades 4, and 1 more for every 10 it stands above 50 (9 at 100), then adds 1 for every six passes he throws
     or is thrown and 2 for each try he scores (6 at most): the more he is in the game the less it fades, but the higher it
     is the faster it goes, so only going out with the team keeps it high. A cup match (the European Cup, the World Cup, the Home
     Nations Tour: the career has a cup and no season) leaves Team Spirit alone, no fade and no gain: it carries over from the
     league unchanged and goes on in the next league or international season. A cup has no dilemma either, so the bar holds.
     A training session costs 8 Energy.
   - In a career match the bars are read once, at careerArm (M.careerLife), so nothing changes mid-match:
     Energy under 60 takes up to 2.5 points off his Stamina ability for the match (all of it at 0, down to 0), so his
     sprint runs out sooner and he fades more late in a half (careerSprintDrain and careerFade, as ever).
     Morale plays his skills up to 5% higher at 100 or 5% lower at 0 (none at 50), through the career shade.
     Team Spirit, in a career match you play as the whole team (not Pro Mode, M.careerPro): his support running sits up
     to 70% closer to the ball at 100 (70% further out at 0), and the knock-on chance on a pass to or from him is up to
     30% lower (30% higher at 0). At Team Spirit 50 neither moves anything.
   - Energy 60 or more, Morale 50 and Team Spirit 50 change nothing at all: such a career match plays exactly as before
     the bars (tools/career-life.mjs pins it). No other match ever reads them.
   ========================================================= */
const CAREER_LIFE = {
  start:{ energy:80, morale:60, spirit:50 },
  energy:{ tired:60, most:2.5, back:0.2, backMin:5, train:-8 },   // tired: below this he loses Stamina; most: points lost at 0; back: share of the gap regained a round
  morale:{ shade:0.05, drift:0.2, win:8, draw:2, loss:-6, deed:1, deedCap:3 },
  spirit:{ fade:-4, high:10, passes:6, tryPts:2, cap:6, support:0.7, preference:3, lat:3.5, back:1.2, hands:0.3 },   // high: 1 more off for every this many above 50; passes: passes involving him for each point; support: how much closer (or further) he runs; lat / back: never tighter than this to the ball
};
const CAREER_LIFE_KEYS = [['energy', K_('Energy')], ['morale', K_('Morale')], ['spirit', K_('Team Spirit')]];
const CAREER_LIFE_COL = { energy:'#c4e65a', morale:'#ff7eb6', spirit:'#3ad6c0' };   // a colour per bar, on its chips too, never one a skill uses
/* The dilemmas. from: the first year of a career it can come up in (1, 2 or 3, and every year after). Every option's fx is skill points (Pace to
   Stamina) and bar points; each option has something good in it. The question is the card's heading, the names its buttons.
   Two options of two chips each. Since the full-screen card (20 Dec 2026) a name may take two lines of its button, and the picture
   above it gives way; a name on one line still reads best, and tools/career-life.mjs measures each at 568x320. Each choice has its
   picture (src/dilemma-art.js, keyed by the dilemma's id and the choice's place). */
const CAREER_DILEMMAS = [
  { id:'pizza', from:1, q:K_('Training or Pizza Night?'), opts:[{ name:K_('Extra Training'), fx:{ handling:2, energy:-15 } }, { name:K_('Team Pizza Night'), fx:{ spirit:12, morale:6 } }] },
  { id:'captain', from:1, q:K_('Kick With the Captain?'), opts:[{ name:K_('Kicking Practice'), fx:{ kicking:2, energy:-10 } }, { name:K_('Rest'), fx:{ energy:20 } }] },
  { id:'videos', from:1, q:K_('Videos or Video Games?'), opts:[{ name:K_('Match Videos'), fx:{ handling:2, energy:-5 } }, { name:K_('Video Games'), fx:{ morale:8, energy:10 } }] },
  { id:'film', from:1, q:K_('Early Night or Film Night?'), opts:[{ name:K_('Early Night'), fx:{ energy:20 } }, { name:K_('Team Film Night'), fx:{ spirit:12, morale:6 } }] },
  { id:'beach', from:1, q:K_('Beach Day or Tackling?'), opts:[{ name:K_('Team Beach Day'), fx:{ spirit:10, morale:6 } }, { name:K_('Tackle Drills'), fx:{ power:2, energy:-15 } }] },
  { id:'park', from:1, q:K_('Lie In or Touch Rugby?'), opts:[{ name:K_('Lie In'), fx:{ energy:20 } }, { name:K_('Touch Rugby'), fx:{ spirit:10, pace:1 } }] },
  { id:'party', from:1, q:K_('Party or Practice?'), opts:[{ name:K_('Birthday Party'), fx:{ spirit:12, morale:6 } }, { name:K_('Goal Kicking'), fx:{ kicking:2, energy:-10 } }] },
  { id:'gym', from:2, q:K_('Rest or Gym?'), opts:[{ name:K_('Rest Day'), fx:{ energy:20 } }, { name:K_('Gym Session'), fx:{ power:2, energy:-15 } }] },
  { id:'minis', from:2, q:K_('Help Coach the Minis?'), opts:[{ name:K_('Help Coach'), fx:{ spirit:8, morale:8 } }, { name:K_('Rest'), fx:{ energy:20 } }] },
  { id:'physio', from:3, q:K_('Physio or Bike Ride?'), opts:[{ name:K_('Physio Session'), fx:{ energy:20 } }, { name:K_('Bike Ride'), fx:{ stamina:2, energy:-10 } }] },
  { id:'school', from:3, q:K_('Autographs or Sprints?'), opts:[{ name:K_('Sign Autographs'), fx:{ morale:10, spirit:4 } }, { name:K_('Extra Sprints'), fx:{ pace:2, energy:-15 } }] },
  { id:'swim', from:3, q:K_('Swim or Long Run?'), opts:[{ name:K_('Team Swim'), fx:{ spirit:8, energy:10 } }, { name:K_('Long Run'), fx:{ stamina:2, energy:-15 } }] },
];
/* Which of a season's rounds have a dilemma: three of five, the first always, so no two rounds running go without one,
   across a season's end too. */
const CAREER_DILEMMA_PLANS = [[1, 0, 1, 0, 1], [1, 0, 1, 1, 0], [1, 1, 0, 1, 0]];

/* ---------- the bars ---------- */
const careerLifeNew = () => ({ ...CAREER_LIFE.start, done:'' });
function careerLifeClean(l) {                         // the save's life, put right: an old career, or a broken one, gets the start
  const o = l && typeof l === 'object' && !Array.isArray(l) ? l : {}, out = {};
  for (const [k] of CAREER_LIFE_KEYS) out[k] = typeof o[k] === 'number' && Number.isFinite(o[k]) ? clamp(Math.round(o[k]), 0, 100) : CAREER_LIFE.start[k];
  out.done = typeof o.done === 'string' && /^[a-zA-Z0-9-]{1,80}:[0-4]$/.test(o.done) ? o.done : '';
  return out;
}
/* The readers (0 to 1): in a career match the bars as they were at kick-off, otherwise the career's own; 0.5 with no career. */
function careerLifeNow(k) {
  const l = M && M.career && M.careerLife ? M.careerLife : career && career.life;
  return l && Number.isFinite(l[k]) ? clamp(l[k], 0, 100)/100 : 0.5;
}
function careerSpirit() { return careerLifeNow('spirit'); }   // declarations, not consts: a typeof guard elsewhere works wherever its file sits
function careerMorale() { return careerLifeNow('morale'); }
function careerEnergy() { return careerLifeNow('energy'); }
const careerLifeTired = e => { const E = CAREER_LIFE.energy; return e < E.tired ? (E.tired - clamp(e, 0, 100))/E.tired*E.most : 0; };   // Stamina points off for Energy e
function careerLifeAdd(cr, fx) {                     // fx into his skills and bars, clamped: what actually moved, { gains, life }
  if (!cr.life) cr.life = careerLifeNew();            // a career object made without its bars (cleanCareer always gives them)
  const gains = {}, life = {}, keys = careerSkillKeys();
  for (const [k, v] of Object.entries(fx || {})) {
    if (!Number.isFinite(v)) continue;
    if (keys.includes(k)) { const b = cr.skills[k]; cr.skills[k] = clamp(b + v, 1, 99); if (cr.skills[k] !== b) gains[k] = cr.skills[k] - b; }
    else if (CAREER_LIFE_KEYS.some(([q]) => q === k)) { const b = cr.life[k]; cr.life[k] = clamp(Math.round(b + v), 0, 100); if (cr.life[k] !== b) life[k] = cr.life[k] - b; }
  }
  return { gains, life };
}

/* ---------- the dilemmas ---------- */
function careerLifeHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
function careerDilemmaPlan(cr) {                     // the season's five rounds: a dilemma or null each, from the season's id alone
  const c = cr && cr.season; if (!c) return [null, null, null, null, null];
  const plan = CAREER_DILEMMA_PLANS[careerLifeHash(c.id + '|plan') % CAREER_DILEMMA_PLANS.length];
  const pool = CAREER_DILEMMAS.filter(d => (Number.isInteger(cr.year) && cr.year > 0 ? cr.year : 1) >= d.from);   // the year's pool: a career's first year has its own seven
  let x = careerLifeHash(c.id + '|pick') || 1;
  for (let i = pool.length - 1; i > 0; i--) {         // a shuffle by xorshift on the hash: no rnd(), so the season's draw and the matches are untouched
    x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
    const j = x % (i + 1); [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  let n = 0;
  return plan.map(on => (on ? pool[n++] : null));
}
const careerDilemmaKey = cr => cr.season.id + ':' + cr.season.round;
function careerDilemma(cr) {                         // this round's dilemma, while it waits for an answer
  if(cr?.path){
    if(cr.path.choice===cr.totals.matches)return null;
    const story=sevenStory(cr);
    if(story)return story;
  }
  const c = cr && cr.season;
  if (!c || c.round >= 5 || !cr.life || cr.life.done === careerDilemmaKey(cr)) return null;
  return careerDilemmaPlan(cr)[c.round];
}
function careerLifeChoose(i) {                       // an option picked on the hub: its effects, once a round
  const cr = career, d = careerDilemma(cr), o = d && d.opts[i];
  if (practice || !o) return false;
  const moved = careerLifeAdd(cr, o.fx);
  if(cr.season)cr.life.done = careerDilemmaKey(cr);
  if(d.story)sevenChoose(cr,o);
  else if(cr.path){cr.path.choice=cr.totals.matches;sevenNote(cr,o.name+'.');}
  careerLast = { kind:'dilemma', reply:o.reply, gains:moved.gains, life:moved.life };
  save();
  return true;
}

/* ---------- between matches ---------- */
function careerLifeTrain(cr) {                       // a training session finished: it costs a little Energy (careerTrainDone)
  const moved = careerLifeAdd(cr, { energy:CAREER_LIFE.energy.train });
  if (careerLast) careerLast.life = moved.life;
}
function careerLifeRound(cr, deeds) {                // full time in a career match, once the result is in (careerRecordResult)
  if (!cr.life) cr.life = careerLifeNew();
  const l = cr.life, E = CAREER_LIFE.energy, R = CAREER_LIFE.morale, S = CAREER_LIFE.spirit, diff = M.score[0] - M.score[1];
  const dd = deeds || {}, did = ['tries', 'tackles', 'goals'].reduce((a, k) => a + Math.max(0, Math.floor(+dd[k] || 0)), 0);
  const st = M.careerLifeStats || {}, inv = Math.floor((st.passes || 0)/S.passes) + Math.max(0, Math.floor(+dd.tries || 0))*S.tryPts;
  const cup = !cr.season && !!cr.cup;                // a cup match: Team Spirit as the league left it, for the next season to go on from
  const moved = careerLifeAdd(cr, {
    energy:Math.max(E.backMin, Math.round((100 - l.energy)*E.back)),
    morale:-Math.round((l.morale - 50)*R.drift) + (diff > 0 ? R.win : diff < 0 ? R.loss : R.draw) + Math.min(R.deedCap, did*R.deed),
    spirit:cup ? 0 : S.fade + (cr.path?.bond === "mate" && cr.path.trust >= 2 ? 3 : 0) - Math.floor(Math.max(0, l.spirit - 50)/S.high) + Math.min(S.cap, inv),   // the higher it is, the faster it fades: his part in a match never holds it up alone
  });
  if (careerLast) careerLast.life = moved.life;
  return moved.life;
}

/* ---------- a career match ---------- */
function careerLifeArm() {                           // careerArm, once M.careerNat is set: the bars as they are now, for the whole match
  const l = career && career.life;
  M.careerLife = l ? { energy:l.energy, morale:l.morale, spirit:l.spirit } : null;
  M.careerLifeStats = { passes:0 };
  if (!M.careerLife || !M.careerNat) return;
  const m = (M.careerLife.morale - 50)/50;           // Morale: his skills up to 5% up or down, through the same shade as his rating
  if (m) for (const k of careerSkillKeys()) {
    const v = +career.skills[k] || CAREER_BASE;
    M.careerNat[k] = clamp(M.careerNat[k] + CAREER_SHADE*(careerAbil(v*(1 + CAREER_LIFE.morale.shade*m)) - careerAbil(v)), 1, 5);
  }
  const tired = careerLifeTired(M.careerLife.energy);   // Energy: tired legs, through his Stamina (careerFade and careerSprintDrain read it)
  if (tired) M.careerNat.stamina = Math.max(0, M.careerNat.stamina - tired);   // down to 0, below the scale: a tired man is less than a weak one
}
const careerLifeTeam = () => !!(M.career && M.careerLife && !M.careerPro);   // the Team Spirit effects here are the whole-team game's; Pro Mode has its own
function careerLifePass(from, to) {                  // doPass, in a career match: a pass he throws or is thrown counts, and the flight remembers who threw it
  const me = M.careerP; if (!me) return;
  if (M.ball.f) M.ball.f.lifeFrom = from === me;
  if (M.careerLifeStats && (from === me || to === me)) M.careerLifeStats.passes++;
}
function careerLifeHands(p, kind, f) {               // catchBall's knock-on chance, times this: surer on a pass to or from him with the team behind him
  if (kind !== 'pass' || !careerLifeTeam() || !(p === M.careerP || (f && f.lifeFrom))) return 1;
  return 1 - CAREER_LIFE.spirit.hands*(M.careerLife.spirit - 50)/50;
}
/* computeTargets, in a career match: while a teammate has the ball (or his pass is in the air to someone else) and the computer
   runs him, his support line is pulled towards the ball with Team Spirit, or pushed out without it. Still behind the ball,
   never tighter than CAREER_LIFE.spirit.lat across or .back behind, and nothing at all at Team Spirit 50. */
function careerLifeSupport(T) {
  const me = M.careerP; if (!me || !careerLifeTeam() || M.phase !== 'play') return;
  const s = (M.careerLife.spirit - 50)/50, t = T.get(me); if (!s || !t) return;
  const b = M.ball, S = CAREER_LIFE.spirit;
  let fx, fy;
  if (b.state === 'held' && b.carrier && b.carrier.team === me.team && b.carrier !== me) { fx = b.carrier.x; fy = b.carrier.y; }
  else if (b.state === 'air' && b.f && b.f.kind === 'pass' && b.f.team === me.team && b.f.target !== me) { fx = b.f.x1; fy = b.f.y1; }
  else return;
  const d = dirOf(me.team), back = (fx - t.x)*d, lat = t.y - fy, f = 1 - S.support*s;
  if (back < 0.5) return;                            // a man level with the ball or ahead of it is not in the support line
  const near = (v, min) => (v*f >= min || f >= 1 ? v*f : Math.min(v, min));   // closer, but never tighter than min (and never pushed out by it)
  const nb = near(back, S.back), nl = Math.sign(lat)*near(Math.abs(lat), S.lat);
  T.set(me, { ...t, x:clamp(fx - d*nb, 1, 119), y:clamp(fy + nl, 3, 67) });
}

/* ---------- the hub ---------- */
function careerLifeChip(k, v) {                      // "Energy −15", "Pace +2": a coloured chip, the sign always shown
  const name = (CAREER_LIFE_KEYS.find(([q]) => q === k) || careerSkills().find(([q]) => q === k) || [k, k])[1];
  const col = CAREER_LIFE_COL[k] || CAREER_COL[k] || 'var(--chalk)';
  return `<span class="cr-chip" style="--k:${col}">${T_(name)} ${v > 0 ? '+' : '−'}${Math.abs(v)}</span>`;
}
function careerLifeBarsHtml(cr) {                    // under the skill bars: Energy, Morale and Team Spirit, each a thin bar, its label and what last moved it
  const l = cr.life || careerLifeNew(), g = (careerLast && careerLast.life) || {};
  return `<div class="cr-life">${CAREER_LIFE_KEYS.map(([k, label]) => {
    const v = l[k], dv = g[k];
    return `<div class="cr-lf" style="--k:${CAREER_LIFE_COL[k]}"><span class="lbl" data-fit>${T_(label)}</span><span class="bar" aria-hidden="true"><i style="width:${v}%"></i></span><b>${v}</b><em${dv < 0 ? ' class="dn"' : ''}>${dv ? (dv > 0 ? '+' : '−') + Math.abs(dv) : ''}</em></div>`;
  }).join('')}</div>`;
}
/* The dilemma card (20 Dec 2026): the owner, "Dilemma elements should be more obvious and larger with pictures reflecting the scenarios".
   The question, a career story's context, then a big button a choice: its picture (src/dilemma-art.js, you in your own look and your
   club's kit), its name and its chips; Back to Menu last, so the first press and Tab land on a choice, and CSS puts it beside the question. */
/* Japanese on the card (20 Dec 2026): the review found Chromium breaking a choice's name anywhere, mid-word (全員にポテ / トをおごる,
   チームメ / イトに聞く, アウェージャー / ジの柄にならいい). The question and the names are kept whole (word-break:keep-all, styles.css),
   with a place to break after a phrase's particle: after を, after 、 or 。, and after に, で, は, が, と, の, へ or も when a kanji or
   katakana word comes before it. A name with no such place is made smaller to fit (careerFit), as the other Japanese buttons are. */
const careerWbr = s => (langCode === 'ja' ? s.replace(/(を|[、。]|[\u3005\u4e00-\u9fff\u30a0-\u30ff][にではがとのへも])(?=.)/g, '$1<wbr>') : s);
function careerDilemmaHtml(d, cr, side) {                  // a career path's context, and a choice's shown name, come already in the language (src/career-path.js)
  const look = cr ? careerLook(cr.look, careerCat(cr)) : null;
  return `<h3 class="cr-q" data-fit>${careerWbr(esc(T_(d.q)))}</h3>${d.context?'<p class="seven-context">'+esc(d.context)+'</p>':''}<div class="cr-opts" style="--n:${d.opts.length}">${d.opts.map((o, i) =>
    `<button class="btn cr-opt" data-o="${i}">${dilemmaArt(d, i, look, side)}<span class="nm" data-fit>${careerWbr(esc(o.shown || T_(o.name)))}</span><span class="cr-chips">${Object.entries(o.fx).map(([k, v]) => careerLifeChip(k, v)).join('')}</span></button>`).join('')}</div>${cr ? careerAskLifeHtml(cr) : ''}<button class="btn cr-headback" id="cr-ask-back" data-back>${T_('Back to Menu')}</button>`;
}
/* Under the choices (20 Dec 2026): what the last match or session gave (careerLast: the hub's gain line, its skills only), and the three
   bars as they are now with what last moved them. The review: the card had hidden the hub, so a chip said Energy −15 with his Energy
   out of sight, and a match's gains were never seen, the answer's own taking their place on the hub. */
function careerAskLifeHtml(cr) {
  const g = careerLast && careerLast.kind !== 'dilemma' && careerLast.gains ? careerGainText(careerLast.gains) : '';
  return `<div class="cr-ask-life">${g ? `<p class="cr-gain" data-fit>${g}</p>` : ''}${careerLifeBarsHtml(cr)}</div>`;
}
/* renderCareer's last step: the bars on the card, and this round's dilemma, its own full-screen card (#cr-ask) in place of the hub and
   Play Match until it is answered. Back goes to the menu, as the hub's does: no way into a match without an answer. */
function careerLifeRender(cr) {
  $('cr-card').innerHTML += careerLifeBarsHtml(cr);
  const d = careerDilemma(cr), box = $('cr-dilemma'), ask = $('cr-ask'), f = d && careerAhead(cr), t = f && f.teams[f.user];
  box.hidden = !d; $('cr-next').hidden = $('cr-play').hidden = !!d;
  ask.hidden = !d; $('cr-hub').hidden = !!d;
  if (d) $('cr-line').hidden = true;                // the place in the table comes back with Play Match
  ask.style.cssText = t ? `--kit:${HEX.test(t.kit) ? t.kit : '#888888'};--trim:${HEX.test(t.trim) ? t.trim : '#f2efe6'}` : '';   // the pictures in his side's kit, as jersey() draws it
  box.innerHTML = d ? careerDilemmaHtml(d, cr, dilemmaPhotoSide(t)) : '';
  photosDraw(box);
  for (const b of box.querySelectorAll('[data-o]')) b.addEventListener('click', e => { if (!careerTapEarly(e, careerAskAt)) careerLifePick(+b.dataset.o); });
  if (d) $('cr-ask-back').addEventListener('click', e => { if (!careerTapEarly(e, careerAskAt)) goHome($('b-career')); });   // back on Career, as the hub's Back to Menu
}
/* (21 Dec 2026) One tap read twice across a screen change (the build 17 playtest, T1 and T2): the card comes up where Start Career, the
   home's Career box or full time's Continue was, so the second tap of a quick double tap answered it, or took him back to the menu; and
   Head Coach's squad screen where Pick Squad was, which took a man out (T3, hkSquadAt in ui-coach.js). For CAREER_PICK_HOLD after such a
   screen comes up a pointer's tap on it does nothing. A pointer's tap is a click with a count (detail 1 and up), or one whose finger
   went down after the screen came up (careerDownAt, in case a phone's click carries no count). The keyboard's Enter is neither, so it is
   never held; it cannot press through anyway (showScreen blurs the focus, and a held key's repeat presses nothing).
   The review of that fix (21 Dec 2026) found two ways round it, both now held:
   - a press that went down inside the hold and was lifted after it (a finger resting 400ms): held by where it went down, not where it lifted;
   - a controller mashed (navPress, every 100 or 200ms): its first press on a new screen only places the ring, and the next ones answered
     the card or announced the squad. A controller's press inside the hold is held now, as Play Match holds every input after an answer.
   And a mash (a child's thumb, finger or button, again and again) is held for as long as it goes on: a press that comes within the hold of
   a held one is held too, so only a press after a pause counts. The first that counts ends it, so men picked in quick succession on Squad
   Day are each picked.
   The review of the hold (21 Dec 2026): a click inside the hold, then Tab and Enter, had Enter read as that click's press, seconds later,
   so no key press counted on the card, the hub or Squad Day until the next tap. A key going down forgets the last press: Enter's click,
   which has no count, is then the keyboard's, never held.
   The review of that (21 Dec 2026): a controller's B, Android's Back, or a click with neither a pointer nor a key behind it (a screen
   reader's), seconds after such a tap, was still read as the tap's press and held for good. A press is now only ever its own click's:
   the first click after it goes down (careerTapN), within CAREER_TAP_LATE of its lift, never a later one; a press the browser cancels
   (a scroll) has none. And B and Android's Back are a controller's presses (navBack clicks through navClick), held as A is.
   A key forgets a press only once it has been lifted: a key tapped while a finger rested on a choice had let that finger's press count. */
const CAREER_TAP_LATE = 1000;                        // ms from a finger's lift to its click: a phone's click comes at once, never this late
let careerAskAt = -Infinity, careerDownAt = -Infinity, careerHeldAt = -Infinity;   // when the card last came up (careerOpen); when a finger or a button last went down; when a press was last held
let careerUpAt = -Infinity, careerOwn = false, careerClicks = 0, careerTapN = -1;   // when it was lifted (Infinity while down); a press waiting for its click; clicks so far; which of them was a press's own
document.addEventListener('pointerdown', () => { careerDownAt = performance.now(); careerUpAt = Infinity; careerOwn = true; }, true);
document.addEventListener('pointerup', () => { careerUpAt = performance.now(); }, true);
document.addEventListener('pointercancel', () => { careerUpAt = performance.now(); careerOwn = false; }, true);
document.addEventListener('keydown', () => { if (careerUpAt !== Infinity) careerOwn = false; }, true);   // a key while a finger is still down (Shift, say) leaves that finger's press its own click's
window.addEventListener('click', () => { careerClicks++; careerTapN = careerOwn && performance.now() - careerUpAt < CAREER_TAP_LATE ? careerClicks : -1; careerOwn = false; }, true);   // the window's, before any button's own listener
/* (28 Dec 2026) A controller's X pressed again and again on a card that did not answer was held for as long as he went on, and never said so. On the cards
   where nothing can be lost (TAP_ENDS) its mash ends TAP_ENOUGH after the card came up. Everywhere else it is held as it was: let through on every
   screen, X tapped four times a second went from the season's paper into Start Season, and five players left (the review). */
const TAP_ENOUGH = 1200, TAP_ENDS = ['m-lang', 'm-players', 'm-hkey', 'm-practice'], tapEnough = (pad, seen, ends) => !!pad && !!ends && performance.now() - seen > TAP_ENOUGH;
function careerTapEarly(e, at, seen = at, ends) {          // seen: when the hold counts from, for the screens' one hold below (tapMark); its other callers know only when it came up
  const now = performance.now(), pad = typeof navPressing !== 'undefined' && navPressing, down = !pad && careerTapN === careerClicks && careerDownAt > at;
  if (!pad && !(e && e.detail) && !down) return false;        // the keyboard's Enter: never held
  const held = now - seen < CAREER_PICK_HOLD || (down && tapDown.at - seen < CAREER_PICK_HOLD) || (careerHeldAt > at && now - careerHeldAt < CAREER_PICK_HOLD && !tapEnough(pad, seen, ends));
  if (held) careerHeldAt = now;
  return held;
}
/* (21 Dec 2026, the owner: "fix it now") The same tap read twice on every other screen: a quick double tap on Head Coach's Pick Team
   moved the captain's armband on the team sheet that came up under it, Take the Job opened Pick Squad, Squad opened a man's page, and
   the My Career page's buttons and Announce Squad pressed what came up next. One hold now covers every screen change, by the rule above:
   each screen (showScreen, src/ui-match.js), each card (.modal) and each of the home's steps, as it comes up, holds a pointer's or a
   controller's press on itself for CAREER_PICK_HOLD, and a mash for as long as it goes on (careerTapEarly); the keyboard's Enter never.
   A held click goes no further than the document: no button's listener, no tap sound, no box ticked. The card and Squad Day keep their own
   checks, the same rule from the same moment. A screen that comes up with no press behind it (the game's own start, a tool's or the app's
   own call, a key) has no tap to read twice, so it holds nothing: it holds when it comes up within the hold of a finger going down or
   lifting, or inside a controller's press (a thumb held on the match's stick for longer is no tap, so a card that comes up under it holds
   nothing). Each is marked the moment it comes up (its hidden set false), not afterwards, so a screen is never put down to a press that
   came after it; and a card put away marks what it covered, which comes up under the finger. As the Filter has it (FL_TAP, ui-menus.js),
   a finger's new press only counts as the double tap's second near the first (TAP_NEAR px): one aimed somewhere else at once is meant.
   tools/taps.mjs double-taps every button that changes screen.
   (25 Dec 2026) On a slow phone the hold had run out soon after the new screen could be seen: Change Club tapped twice at 568x320 picked a
   team on the team screen too. So, as the Filter's does (FL_TAP), the hold of a screen slow to be drawn counts from its drawing (seen,
   below, TAP_DRAW), a press is judged by when the finger landed (tapDown.at), not by when the phone got round to it, and a tap whose own
   work took longer than the hold still counts as the press behind what it brings up. */
const tapShown = new Map();                          // a screen, a card or a home step that came up with a press behind it: when, and where that press began (none: a controller's)
const TAP_DRAW = 100;                               // ms a screen may take to be drawn with its hold still from when it came up, as on any quick phone (a computer's take 5 to 55); a slower one's runs until 350ms after it is drawn, longer than the 320 a double tap has
const TAP_UNSEEN = 3000;                            // ms: a screen not yet drawn is held, but should its drawing never be told of (no frame comes), not for longer than this and the hold
const TAP_NEAR = 48;                                 // px: as near as a double tap's second lands to its first (FL_TAP.near)
const TAP_LATE = 1000;                               // ms: as long as a slow phone may take to get round to a press
/* When a press landed: the event's own time, but only one within the last TAP_LATE. An event with no time of its own (a tool's), or a phone whose
   taps keep another clock than the page's, is taken as landing now: a clock that ran behind would have every press on a new screen read as one from
   before it, and held for good. The Filter's guard asks this too (flTapEat, src/ui-menus.js). */
function tapLanded(e) { const now = performance.now(), t = e.timeStamp; return t > now - TAP_LATE && t <= now ? t : now; }
let tapDown = null;                                  // where the last finger or mouse press began, and when it landed
document.addEventListener('pointerdown', e => { tapDown = { x:+e.clientX || 0, y:+e.clientY || 0, at:tapLanded(e) }; }, true);
const TAP_LAYERS = '.screen, .modal, #home-main, #home-side, #home-step, #ts-team, [id^="hp-"], #cr-ask, #cr-hub, #md-skip, #md-replay-close, #demo-skip';   // what comes up in a screen's place or over it: Career's card and its hub back after an answer, the match's Skip intro where Kick Off was
function tapMark() {                                // a press behind what has just come up: when, and where it began; none, no press
  const now = performance.now(), pad = typeof navPressing !== 'undefined' && navPressing;
  const finger = now - careerDownAt < CAREER_PICK_HOLD || (careerUpAt !== Infinity && now - careerUpAt < CAREER_PICK_HOLD);
  const ev = window.event, own = !!ev && ev.type === 'click' && careerTapN === careerClicks;   // still inside a tap's own click, however long its work has taken
  if (!pad && !finger && !own) return null;
  const mark = { at:now, seen:now, from:pad || !tapDown ? null : { x:tapDown.x, y:tapDown.y } };
  if (typeof requestAnimationFrame === 'function' && requestAnimationFrame(() => setTimeout(() => { mark.seen = Math.max(now, performance.now() - TAP_DRAW); }, 0))) mark.seen = now + TAP_UNSEEN;   // held until it is drawn (the timer comes after that frame's drawing); no frames at all (a headless tool): from now
  return mark;
}
function tapUp(el) {                                 // and what it is in: a step of the home is the whole home new (its Back and its tabs say new things)
  if (!el) return;
  const mark = tapMark();
  if (!mark) { tapShown.delete(el); return; }
  mark.ends = TAP_ENDS.includes(el.id);
  for (let x = el; x; x = x.parentElement) if (typeof x.matches === 'function' && x.matches(TAP_LAYERS)) tapShown.set(x, mark);
}
/* The review of the hold (21 Dec 2026): a button that stays where it is but says a new thing is a new button under the finger too. Two
   Player's team screen: Pick Farnham, then Pick Wimbledon, then Kick Off, all one button, so three quick taps picked both sides and kicked
   off before the second player chose. Such a button is held as a screen that has just come up is (pickGo, src/ui-menus.js). */
function tapHold(el) { const mark = el && tapMark(); if (mark) tapShown.set(el, mark); }
/* A screen that comes up by itself (a season playing on: a dilemma, the season's end) has no press behind it, but a finger may be on its way to a button of
   the one before, or resting on it. Every press on it is held for TAP_SELF, and one that began before it came up for good. Called once it is up.
   near: it was brought up by a press (the run's Stop Here), and only what lands where that did is held so long: its own Back is there. */
const TAP_SELF = 900;
function tapSelf(el, near) {
  const now = performance.now(), pad = typeof navPressing !== 'undefined' && navPressing;
  if (el) tapShown.set(el, { at:now, seen:now + TAP_SELF - CAREER_PICK_HOLD, from:near && tapDown && !pad ? { x:tapDown.x, y:tapDown.y } : null, self:true });
}
/* Escape is neither a pointer's press nor a controller's, so the rule for clicks (below) lets it by, as it does Enter; but Enter has nothing to press on a screen just up,
   and Escape has its Back. Meant to pause the run, it left what had come up for Manage (the review of 26 Dec 2026). So it waits out the same hold. */
if (window.addEventListener) window.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || ![...tapShown].some(([el, m]) => m.self && !el.hidden && performance.now() - m.at < TAP_SELF)) return;
  e.preventDefault(); e.stopImmediatePropagation();
}, true);
{ const H = typeof HTMLElement === 'function' && Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'hidden');
  if (H && H.set && typeof document !== 'undefined' && document.querySelectorAll)   // each one's hidden, as the browser has it, and tapUp the moment it goes false
    for (const el of document.querySelectorAll(TAP_LAYERS)) Object.defineProperty(el, 'hidden', { configurable:true, get() { return H.get.call(this); }, set(v) {
      const was = H.get.call(this); H.set.call(this, v);
      if (was && !v) tapUp(this);
      else if (!was && v && this.classList.contains('modal')) tapUp(typeof navLayer === 'function' ? navLayer() : null);   // a card put away: what it covered is under the finger now (the Filter's, the Language's, Add Your Team's)
    } });
}
/* The review of the hold (21 Dec 2026): a controller's first A on a screen that came up under its press only puts the ring on (navPress), with no
   click to hold, so it started no mash: A mashed 250 to 350ms apart pressed the screen's own button with its third (Pick Team's Play, Pick
   Squad's Announce Squad, Take the Job's Pick Squad). Such a press is held as a click would be: within the hold, or within a mash's. */
function tapRing(layer) {
  if (!layer) return;
  const now = performance.now(); let m = null;
  for (const [el, k] of tapShown) if ((!m || k.at > m.at) && !el.hidden && (el.contains(layer) || layer.contains(el))) m = k;   // what the ring would go on, or the card or step over it
  if (m && (now - m.seen < CAREER_PICK_HOLD || (careerHeldAt > m.at && now - careerHeldAt < CAREER_PICK_HOLD && !tapEnough(true, m.seen, m.ends)))) careerHeldAt = now;
}
/* A press going down on t now: would its click be held, by the rule below? The team sheet decides a tap on a card as it lifts, not by its
   click (src/ui-coach.js), so it asks as the press goes down and, held, leaves the press to its click, which the rule then holds (the
   review of 22 Dec 2026: a double tap on the Key's Close picked up the player under it). */
function tapHeldOn(t) {
  if (!t || typeof t.closest !== 'function') return false;
  let m = null;
  for (const [el, k] of tapShown) if ((!m || k.at > m.at) && !el.hidden && el.contains(t)) m = k;
  if (!m) return false;
  if (m.from && tapDown && careerDownAt > m.at && Math.hypot(tapDown.x - m.from.x, tapDown.y - m.from.y) > TAP_NEAR) return false;   // begun somewhere else: meant
  const now = performance.now();
  return (tapDown ? tapDown.at : now) - m.seen < CAREER_PICK_HOLD || (careerHeldAt > m.at && now - careerHeldAt < CAREER_PICK_HOLD);
}
document.addEventListener('click', e => {           // after the window's count (careerClicks) and a tap's second click eaten (src/input-touch.js), before any button's own
  const t = e && e.target; if (!t || typeof t.closest !== 'function') return;
  let m = null;
  for (const [el, k] of tapShown) if ((!m || k.at > m.at) && !el.hidden && el.contains(t)) m = k;   // the newest of what it is on: a card over a screen, a step in the home
  if (!m) return;
  const pad = typeof navPressing !== 'undefined' && navPressing;
  if (!pad && m.from && tapDown && careerDownAt > m.at && Math.hypot(tapDown.x - m.from.x, tapDown.y - m.from.y) > TAP_NEAR) return;   // a press begun since, somewhere else: meant
  if (careerTapEarly(e, m.at, m.seen, m.ends) || (m.self && !pad && careerTapN === careerClicks && careerDownAt <= m.at)) { if (e.preventDefault) e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
/* (20 Dec 2026) The review: Play Match comes back where the card was, so a fast second tap on a choice (568x320, the picture's half)
   or Enter held on it (the key's repeat, once the focus has moved) started the match, past the hub and the reply. For a moment after
   an answer Play Match takes no click (careerLifeFresh, ui-career.js), and a repeated key never presses it. */
const CAREER_PICK_HOLD = 450;                        // ms: longer than a double tap, shorter than a child's look at the hub before pressing
let careerPickAt = -Infinity;
const careerLifeFresh = () => performance.now() - careerPickAt < CAREER_PICK_HOLD;   // performance, not Date: a season's id reads Date.now (career-season.mjs counts its calls)
function careerLifePick(i) {                         // a tap on a choice: its effects, then the hub with the fixture and Play Match back
  const had = !!focusEl, a = document.activeElement, kb = !!(a && a.classList && a.classList.contains('cr-opt'));   // a controller's ring, or the keyboard's focus, on the choice
  if (!careerLifeChoose(i)) return false;
  careerPickAt = performance.now();
  renderCareer(); $('s-career').scrollTop = 0; careerFit($('s-career'));
  const play = $('cr-play'); if (play.scrollIntoView) play.scrollIntoView({ block:'center' });   // (20 Dec 2026) in the middle of the screen, as it was beside the old dilemma: a tap focuses nothing in Safari, so neither line below scrolls, and at 568x320 Play Match sat under the screen's edge
  if (had) setFocus($('cr-play'));                  // the choice is gone: the ring goes to Play Match
  else if (kb) $('cr-play').focus();                // and so does the keyboard's focus
  return true;
}
{ const base = DEFAULT_FOCUS['s-career']; DEFAULT_FOCUS['s-career'] = () => (careerDilemma(career) && $('cr-dilemma').querySelectorAll('.btn')[0]) || base(); }   // a dilemma waiting: the first press lands on its first option

/* =========================================================
   Skills Duel (the owner, 2026-12-09, in place of the controllers' 2 Players he took off the home on 2026-11-09 as it "doesn't work for
   mobile"): two players on one phone, turn about, in the Skill Games. Free on every tier: no storeGate, no lock.
   - Way in: Skills Duel at the top right of the home's Skill Games step (b-duel). Its screen (s-duel) has three views: the setup (two
     names, Player 1 and Player 2 unless typed, and Best of 3 | Best of 5), the pass screen before every turn (Pass to Alex, Tap to
     Start), and the result card (each game's two scores and its winner, Rematch, Back to Skill Games).
   - The games are drawn at random from the ones Skill Games shows this player (practiceBarred: no Contact Games for the youngest, no
     Driving for a Junior), with no repeat in a duel. Pass Around the Circle's role is drawn with it, so both play the same one.
   - Each game is played by both players on the same seed (duelDeal): the pitch, the sides and every draw the drill makes at the start
     of each throw, rep, kick, scrum or round (training.js) come from it, so the throws, the runners, the lanes and the wind are the
     same for both, whatever the other did. What a player does still moves the rest, as in any game (a tackle that lands, a hop off the
     ball). Both play at the Difficulty the game is set to. Who goes first swaps each game, so neither always knows the score to beat.
   - A game is won on its own result: stars first, then the game's own measure (duelResult: the time, the rounds, the points), and a true
     tie is half a point each. Best of 3 or 5 ends once one player cannot be caught; level after all of them, one more random game decides.
     A decider that is a true tie too leaves the duel shared.
   - Kept apart: a duel's turn is a caller's drill (practiceStart's opts.duel), so it writes no stars, no Locker, no drillSeen, no career and
     nothing of My Team. The one thing saved is settings.duel, the last two names and the length, as Start Duel is pressed.
   ========================================================= */
const SDUEL = { lens:[3, 5], nameMax:12, names:['Player 1', 'Player 2'] };
let sduel = null;                                           // the duel under way: { names, len, games:[{ id, role, seed, first, res:[a, b], win }], g, turn, view }
let sduelLen = 3;                                           // the setup's Best of
/* A name as typed: letters, digits, an apostrophe, a hyphen and single spaces, twelve characters at most. Empty means the default. */
function sduelName(v) { return Array.from(String(v == null ? '' : v).normalize('NFC').replace(/[^\p{L}\p{N}' -]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, SDUEL.nameMax).join('').trim(); }
/* ---------- the seed ---------- */
function sduelStream(seed) {                                // mulberry32: one stream a seed, as the tools' SEED runs draw
  let s = seed >>> 0;
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
}
function sduelHash(seed, key) {                             // a game's seed and a moment's name ('setup', 'throw3', 'rep2') to that moment's own seed
  let h = (seed ^ 0x811C9DC5) >>> 0;
  for (const ch of String(key)) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return h;
}
/* A moment of a drill starts: in a duel's turn every draw from here comes from that moment's seed, so it plays out the same for both
   players however the moments before it went. Outside a duel it does nothing, and the game draws exactly as before. */
let sduelTap = null;                                       // the tools' window on a turn's draws (tools/duel.mjs): { moment:[draws] }, or null
function sduelDeal(key) {
  if (!practice || !practice.sduel) return;
  const s = sduelStream(sduelHash(practice.sduel.seed, practice.id + ':' + key)), tap = sduelTap;
  rnd = tap ? () => { const v = s(); (tap[key] = tap[key] || []).push(v); return v; } : s;
}
function sduelUndeal() { rnd = RND_BASE; }
/* ---------- the draw and the score ---------- */
const sduelPool = () => PRACTICE_DRILLS.filter(d => !practiceBarred(d.id)).map(d => d.id);   // the games Skill Games shows this player
function sduelDraw(used, r = RND_BASE) {                    // a game not yet played in this duel, at random, with its role and its seed; null with none left
  const left = sduelPool().filter(id => !used.includes(id));
  if (!left.length) return null;
  const id = left[Math.floor(r()*left.length)], d = PRACTICE_DRILLS.find(x => x.id === id);
  return { id, role:d.roles ? (r() < 0.5 ? 'runner' : 'passer') : null, seed:Math.floor(r()*4294967296) >>> 0, res:[null, null], win:null };
}
/* The measure a game is won on after its stars, as a number where more is better, read off the run as it finished. */
function sduelMeasure(p) {
  const id = p.id;
  if (id === 'egg') return p.egg.score;                    // points: a catch on the run scores double
  if (id === 'circle') return p.circle.survived || 0;      // rounds
  if (id === 'cones') return p.stars > 0 ? -Math.round(conesTime(p.cones)*10) : -1e9;   // the time to the tenth shown, quicker better; out of time, the least
  if (id === 'pass') return p.gap.R.won;
  if (id === 'defend') return p.defend.R.won;
  if (id === 'kick') return p.kick.made;
  if (id === 'tackle') return p.tackle.made;
  if (id === 'scrum') return p.drive.won;
  if (id === 'tag') return p.tag.won;
  if (id === 'back') return p.back.made;
  return 0;
}
function sduelResult(line, stars) {                         // a finished turn as the duel keeps it (practiceFinish)
  const p = practice;
  return { stars, line:p.id === 'egg' ? line + ', ' + p.egg.score + ' Points' : line, v:sduelMeasure(p) };
}
function sduelBeat(a, b) {                                  // 0: the first wins, 1: the second, -1: a true tie
  if (a.stars !== b.stars) return a.stars > b.stars ? 0 : 1;
  if (a.v !== b.v) return a.v > b.v ? 0 : 1;
  return -1;
}
function sduelPoints(D) {                                   // a game won is a point, a tie half each
  const pts = [0, 0];
  for (const g of D.games) if (g.win != null) { if (g.win < 0) { pts[0] += 0.5; pts[1] += 0.5; } else pts[g.win]++; }
  return pts;
}
/* After a game: 'next' for another of the Best of, 'decider' for one more because it is level, or 'over'. */
function sduelState(D) {
  const played = D.games.filter(g => g.win != null).length, pts = sduelPoints(D), lead = Math.abs(pts[0] - pts[1]);
  if (played < D.len) return lead > D.len - played ? 'over' : 'next';   // Best of: over once the one behind cannot catch up
  if (lead || played > D.len) return 'over';              // a decider that is a true tie too: the duel is shared
  return 'decider';                                        // level after all of them: one more
}
const sduelWinner = D => { const p = sduelPoints(D); return p[0] > p[1] ? 0 : p[1] > p[0] ? 1 : -1; };
const sduelHalf = n => (n % 1 ? (n > 1 ? Math.floor(n) : '') + '½' : String(n));   // 1.5 as 1½
const sduelScoreLine = D => { const p = sduelPoints(D); return D.names[0] + ' ' + sduelHalf(p[0]) + ' – ' + sduelHalf(p[1]) + ' ' + D.names[1]; };
const sduelGameName = g => { const d = PRACTICE_DRILLS.find(x => x.id === g.id); return d.name + (g.role ? (g.role === 'passer' ? ', Passer' : ', Runner') : ''); };
const sduelGameLabel = (D, i) => (i < D.len ? 'Game ' + (i + 1) + ' of ' + D.len : 'Decider');
const sduelWho = (D, g, turn) => (g.first + turn) % 2;      // the player taking this turn of game g: the first of the game, then the other
/* ---------- the flow ---------- */
function sduelOpen() {                                      // Skills Duel on Skill Games: the setup, with the last duel's names and length
  ac();
  const last = settings.sduel;
  sduel = null; sduelLen = last ? last.len : 3;
  for (const i of [0, 1]) $('du-n' + i).value = last && last.names[i] !== SDUEL.names[i] ? last.names[i] : '';
  sduelView('set');
}
function sduelBegin() {                                     // Start Duel: the names and length kept, and the first game drawn
  const names = [0, 1].map(i => sduelName($('du-n' + i).value) || SDUEL.names[i]);
  if (names[0] === names[1]) names[1] = names[1] + ' 2';   // two of a name: the second told apart
  settings.sduel = { names, len:sduelLen }; save();          // the one thing a duel saves
  sduelFresh(names, sduelLen);
}
function sduelFresh(names, len) {                           // a new duel: the first game drawn, its first turn waiting on the pass screen
  sduel = { names, len, games:[], g:0, turn:0, view:'pass' };
  sduelAdd(sduel);
  sduelView('pass');
}
function sduelAdd(D) {                                      // the next game drawn; who goes first swaps each game
  const g = sduelDraw(D.games.map(x => x.id));
  if (!g) return false;
  g.first = D.games.length % 2; D.games.push(g); D.g = D.games.length - 1; D.turn = 0;
  return true;
}
function sduelTurn() {                                      // Tap to Start: this turn's game, on its ready card
  const D = sduel; if (!D) return;
  const g = D.games[D.g], who = sduelWho(D, g, D.turn);
  practiceStart(g.id, { onDone:sduelTurnDone, leaveLabel:'Leave Duel', sduel:{ seed:g.seed, role:g.role, eyebrow:D.names[who] + ' · ' + sduelGameLabel(D, D.g) } });
}
function sduelTurnDone(res) {                               // a turn over: on to the other player, the next game, or the result
  const D = sduel; if (!D) return;
  if (res.quit || !res.sduel) { sduelLeave(); return; }      // Leave Duel, mid-turn
  const g = D.games[D.g], who = sduelWho(D, g, D.turn);
  g.res[who] = res.sduel;
  if (D.turn === 0) { D.turn = 1; sduelView('pass'); return; }
  g.win = sduelBeat(g.res[0], g.res[1]);
  const st = sduelState(D);
  if (st !== 'over' && sduelAdd(D)) { sduelView('pass'); return; }
  D.view = 'end'; sduelView('end');
}
function sduelLeave() {                                     // Leave Duel or Back to Skill Games: the duel gone, Skill Games with Skills Duel in focus
  sduel = null;
  homeShow('drills', $('b-duel'));
}
function sduelRematch() { if (sduel) sduelFresh(sduel.names, sduel.len); }   // the same names and length, a new draw
/* ---------- the screen ---------- */
function sduelView(v) {
  if (sduel) sduel.view = v;
  const D = sduel, set = v === 'set', pass = v === 'pass', end = v === 'end';
  $('du-set').hidden = !set; $('du-pass').hidden = !pass; $('du-end').hidden = !end;
  $('du-back').hidden = end; $('du-back').textContent = set ? 'Back to Skill Games' : 'Leave Duel'; sduelArmed = 0;
  if (set) {
    $('du-eyebrow').textContent = 'Skill Games'; $('du-title').textContent = 'Skills Duel';
    for (const n of SDUEL.lens) $('du-l' + n).setAttribute('aria-pressed', String(n === sduelLen));
    $('du-note').textContent = 'One phone, passed between you. The games are drawn at random, and you both play the same version of each, at ' + ['Kids', 'Easy', 'Normal', 'Hard'][kidsSegIndex()] + '.';
  }
  if (pass) {
    const g = D.games[D.g], who = sduelWho(D, g, D.turn), prev = D.g > 0 ? D.games[D.g - 1] : null;
    $('du-eyebrow').textContent = sduelGameLabel(D, D.g); $('du-title').textContent = 'Skills Duel';
    $('du-score').textContent = sduelScoreLine(D);
    $('du-last').textContent = D.turn === 1 ? D.names[sduelWho(D, g, 0)] + ' Scored ' + sduelStars(g.res[sduelWho(D, g, 0)]) : prev ? sduelGameName(prev) + ': ' + sduelOutcome(D, prev) : '';
    $('du-last').hidden = !$('du-last').textContent;
    $('du-icon').innerHTML = drillIconSvg(g.id); $('du-game').textContent = sduelGameName(g);
    $('du-who').textContent = 'Pass the Phone to ' + D.names[who];
    $('du-start').textContent = D.names[who] + ': Tap to Start';
  }
  if (end) {
    const w = sduelWinner(D);
    $('du-eyebrow').textContent = 'Skills Duel · ' + sduelScoreLine(D);
    $('du-title').textContent = w < 0 ? 'Shared Duel' : D.names[w] + ' Wins';
    $('du-table').innerHTML = sduelTable(D);
  }
  showScreen('s-duel');
  const f = DEFAULT_FOCUS['s-duel']();                    // never a name field: no phone keyboard comes up until a field is tapped
  if (f && f.focus) f.focus({ preventScroll:true });
}
const sduelStars = r => r.stars + (r.stars === 1 ? ' Star, ' : ' Stars, ') + r.line;
function sduelOutcome(D, g) { return g.win < 0 ? 'Shared' : D.names[g.win] + ' Won'; }
function sduelTable(D) {                                    // the result card: a row a game, each player's stars and line, the winner's cell lit
  const cell = (g, i) => { const r = g.res[i], cls = 'du-c' + (g.win === i ? ' win' : g.win < 0 ? ' tie' : '');
    return `<span class="${cls}"><span class="du-st" role="img" aria-label="${r.stars + (r.stars === 1 ? ' Star' : ' Stars')}">${drillStarsHtml(r.stars)}</span><span class="du-ln">${esc(r.line)}</span></span>`; };
  let h = `<span class="du-h">Game</span><span class="du-h">${esc(D.names[0])}</span><span class="du-h">${esc(D.names[1])}</span><span class="du-h">Winner</span>`;
  D.games.forEach((g, i) => { if (g.win == null) return; h += `<span class="du-g">${i < D.len ? '' : '<b>Decider</b> '}${esc(sduelGameName(g))}</span>${cell(g, 0)}${cell(g, 1)}<span class="du-w">${esc(g.win < 0 ? 'Shared' : D.names[g.win])}</span>`; });
  return h;
}
/* Leave Duel on the pass screen: the first press asks again, as the drill card's does (practiceLeaveArmed). */
let sduelArmed = 0;
function sduelBack() {
  if (!sduel) { sduelLeave(); return; }
  if (sduelArmed && !confirmSoon()) { sduelLeave(); return; }
  if (!sduelArmed) { sduelArmed = 1; confirmArm(); $('du-back').textContent = (isDesk() ? 'Press Again to ' : 'Tap Again to ') + 'Leave'; }
}
DEFAULT_FOCUS['s-duel'] = () => (sduel && sduel.view === 'pass' ? $('du-start') : sduel && sduel.view === 'end' ? $('du-again') : $('du-go'));
$('b-duel').addEventListener('click', sduelOpen);
$('du-back').addEventListener('click', sduelBack);
$('du-go').addEventListener('click', sduelBegin);
$('du-start').addEventListener('click', sduelTurn);
$('du-again').addEventListener('click', sduelRematch);
$('du-done').addEventListener('click', sduelLeave);
for (const n of SDUEL.lens) $('du-l' + n).addEventListener('click', () => { sduelLen = n; for (const k of SDUEL.lens) $('du-l' + k).setAttribute('aria-pressed', String(k === n)); });
for (const i of [0, 1]) $('du-n' + i).addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.blur) e.target.blur(); });
/* Escape is Back, as on the Skill Games step it came from: the one Back in view (Back to Skill Games on the setup and the result card,
   Leave Duel on the pass screen, asking once more). In a name field it leaves the field first. */
const sduelCovered = () => ['m-gate', 'm-minis', 'm-pause'].some(id => $(id).hidden === false) || [...document.querySelectorAll('.modal')].some(m => m.hidden === false);   // a card over it (the grown-up check, the store's) keeps its own Escape
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || $('s-duel').hidden !== false || sduelCovered()) return;
  if (e.preventDefault) e.preventDefault();
  const a = document.activeElement;
  if (a && /^du-n[01]$/.test(a.id || '')) { if (a.blur) a.blur(); return; }
  ($('du-end').hidden ? $('du-back') : $('du-done')).click();
});

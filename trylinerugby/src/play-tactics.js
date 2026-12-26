/* =========================================================
   The coach's tactics in a match you play (the owner, 26 Dec 2026: "Formation should allow basic tactics ie attack, neutral, defence. Push via a
   certain area - left right central flanks. Pass v kick v run"; Watch and Instant first, then this). Your own men line up and run as the team
   page's Formation shows them. The ball, the stick and every choice are still yours.
   - Who: your side of a nation's or a club's match you play (M.tac, from the job as it kicks off: hcArm, src/coach.js), whichever of them you are not
     steering. Never on Kids, never the other side. On the default there is no M.tac and nothing here is read, so every other match plays
     as it did, draw for draw; none of this draws a random number, and nobody runs faster for it.
   - Shape: Attack has your runners up close behind the ball, and without it your last man further back, for the counter: more tries for you.
     Defence has your runners deeper, and without the ball nobody kept back and the line a stride off: fewer tries for both.
   - Push, with the ball: which side your runners fill first (supportSlots). Left and Right put two out that way for each one the other; Flanks
     opens the gaps between them, so there is a man wide on both sides; Centre is the usual, one each side in turn.
     The other team's weak side is this fixture's own, as in Watch (hcmWeak): pushing that way, a tackle down that side of the pitch holds you a
     little less often, and down their strong side a little more.
   - Style: Run has your runners a little closer in, and half as many of your passes knocked on for it. Kick sends a third man after your kicks.
     Pass is the usual.
   What each is worth is measured in tools/play-tactics.mjs.
   ========================================================= */
const PTAC = { gap:{ flanks:7, run:6.2 }, hands:{ run:0.5 }, deep:{ attack:0.72, defence:1.35 }, back:{ attack:1.35, defence:0 }, off:{ defence:1.3 }, chasers:3, hold:0.2, side:25 };
const SLOT_ORDER = [1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8,-8,9,-9];   // supportSlots' own: one each side of the ball in turn, nearest first
const SLOT_PUSH = [1,2,-1,3,4,-2,5,6,-3,7,8,-4,9,-5,-6,-7,-8,-9];    // toward +y, your right as you attack (you always attack +x); the other way for the left
const tacIn = t => (t === 0 && M && M.tac && !M.kids && !practice ? M.tac : null);
/* How your runners stand behind the ball, or null for as they always have. */
function tacRunners(t) {
  const c = tacIn(t); if (!c) return null;
  return { order:c.push === 'right' ? SLOT_PUSH : c.push === 'left' ? SLOT_PUSH.map(k => -k) : SLOT_ORDER, gap:PTAC.gap[c.style] || PTAC.gap[c.push] || 6.5, deep:PTAC.deep[c.shape] || 1 };
}
/* How far back your last man stands without it, a share of the usual; 0 for nobody kept back. Null for as he always has. */
function tacLast(t) { const c = tacIn(t); return c && c.shape !== 'neutral' ? PTAC.back[c.shape] : null; }
/* How far off the men it marks your line stands, a share of the usual. */
function tacOff(t) { const c = tacIn(t); return (c && PTAC.off[c.shape]) || 1; }
/* What a knock-on's chance is worth of what it was, as your man takes a pass (catchBall, src/match.js). */
const tacHands = (t, kind) => { const c = kind === 'pass' ? tacIn(t) : null; return (c && PTAC.hands[c.style]) || 1; };
const tacChasers = t => { const c = tacIn(t); return c && c.style === 'kick' ? PTAC.chasers : 2; };   // after your own kick
/* What a tackle on c is worth of what it was (commitTackle, src/contact.js): less down the side you push where the other team is weak there, more where it is strong. */
function tacHold(c) {
  const t = tacIn(c.team), w = t && M.tacWeak; if (!w || (t.push !== 'left' && t.push !== 'right') || (t.push === 'left' ? c.y > PTAC.side : c.y < 70 - PTAC.side)) return 1;
  return w === (t.push === 'left' ? 'right' : 'left') ? 1 - PTAC.hold : 1 + PTAC.hold;
}

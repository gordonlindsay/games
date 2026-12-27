/* =========================================================
   The calls in a match being watched, as the page reads them (the owner, 26 Dec 2026: "Like the decisions element, would be good if that was more
   frequent, like pass out of scrum left or right with gains % increased by that sides wingers ability, freshness etc"; the plan with look B approved the
   same day: "I like it. Push."). The questions, their numbers and what comes of them are the match model's (m.asks; HCM_CALLS, src/coach-model.js), the
   log and the call itself src/coach-watch.js's. Here: which are put to you, what the card says, and what your calls brought. Nothing here draws a number,
   reads an event to come or changes the match.
   - Which are put (hcCallUp), by Decisions (settings.calls): Full Auto none; Every Moment every one, about 6 a match; Key Moments, the default, all but
     those less than HC_CALL.apart events after the last one put, or past HC_CALL.most in a match: about 5. Two are put whatever the count: the scrum you
     chose at a penalty, and a man through straight from a scrum you called. It follows from the match as logged, the events shown and the slider as it is
     now, so a match opened again puts the same ones. Kids: none.
   - The card (hcWatchAsk): each answer with its man, its number (a whole per cent, the odds the match plays it at) and the two reasons that move that number
     most, each with what it adds: the number less what it would be without it. Their weak or strong side is a reason only where the scout's report on this
     match has it (src/coach-scout.js); it counts either way.
   - What they brought (hcWatchCredit): each call in the log is followed to the end of its attack, which is over when the other side has the ball, at a kick
     away, a score of yours (its conversion in it) or a whistle. A score belongs to the last call made in its attack, so none is counted twice. The best is the
     one whose score moved the chance of winning the most: a try to go ahead late over one at 30 up. What the match does anyway is not in the log (the assistant's
     penalty, a man who backs himself), so it is nobody's call here, but a score after it is still the call's before it in that attack.
   ========================================================= */
/* The question hanging on the at-th event of a match (hcWatchMatch's), if it is put to you: the model's own record of it, or null. */
function hcCallUp(m, at) {
  if (!m || !m.asks || !at || !settings.calls || hcKidsOn()) return null;
  let last = -Infinity, n = 0;
  for (const a of m.asks) {
    if (a.at > at) return null;
    const up = settings.calls === 2 || a.led || (a.at - last >= HC_CALL.apart && n < HC_CALL.most);
    if (a.at === at) return up ? a : null;
    if (up) { last = a.at; n++; }
  }
  return null;
}
/* The two reasons that move a number most, the weak side only where it is known. */
const hcCallTags = (why, known) => why.filter(t => t.v && (t.id !== 'weak' || known)).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).slice(0, 2).map(t => ({ ...t }));
/* The question at the at-th event shown, or null: { q, at, x, d, opts }, q 'pen', 'scrum' or 'through', x the metres to their line, d your lead (below 0, behind).
   - pen: call, the event's own (hcWatchMatch), and opts [{ id:'posts' (in range), 'corner', 'tap', 'scrum', own }], own on the assistant's.
   - scrum: short, 'left' or 'right', the side nearer the touchline; opts left, hold, right as they lie on the pitch: { id, n, p, side:'short' or 'open', risky, tags },
     hold { id, p, tags:[{ id:'safe' }] }. risky: lost clearly more often than the other side (HCM_CALLS.risky).
   - through: n, the man through, and from, the metres from your own line he went through at (his event's own metres and place say how it ends: not before the answer);
     opts go and pass, { id, n, p, tags }.
   tags: { id, v, t }, v whole points: quick (his pace against his man's, below 0 slower), hands (the same for Handling, against his man's Power and Handling),
   fresh (his legs, below 0 tired), weak (the side he runs at, below 0 strong), star (t, his skill's id), seen (called that way already), near and far (how far there is to go). */
function hcWatchAsk(m, at) {
  const a = hcCallUp(m, at); if (!a) return null;
  const out = { q:a.q, at, x:Math.round(a.x), d:a.d };
  if (a.q === 'pen') return { ...out, call:a.call, opts:HC_CALL.of.pen.filter(id => id !== 'posts' || a.call.g).map(id => (id === a.call.a ? { id, own:true } : { id })) };
  const r = a.q === 'scrum' ? hcScout() : null, known = !!(r && r.weak);
  const opts = a.opts.map(o => (o.id === 'hold' ? { id:o.id, p:o.p, tags:[{ id:'safe' }] } : { id:o.id, n:o.n, p:o.p, ...(a.q === 'scrum' ? { side:o.side, risky:o.risky } : null), tags:hcCallTags(o.why, known) }));
  return a.q === 'scrum' ? { ...out, short:a.short, opts } : { ...out, n:a.n, from:a.from, opts };
}
/* The scores of yours in the attack a call at the at-th event began, up to the to-th: their events' numbers. */
function hcCallScores(ev, at, to) {
  const out = [];
  for (let i = at; i < to; i++) {
    const e = ev[i];
    if (e.s !== 0 || ['ko', 'kick', 'out', 'error', 'wide', 'miss', 'half', 'full', 'golden'].includes(e.k)) break;
    if (e.p) out.push(i + 1);
    if (e.k === 'conv' || e.k === 'goal') break;
  }
  return out;
}
/* How often a lead wins with this share of the match left, near enough to say which score mattered most: a match's margin runs about 14 points either way. */
const hcCallWins = (d, left) => HCM_SIG(1.7*d/(14*Math.sqrt(Math.max(0, left) + 0.02)));
/* What the calls in a log (W: hc.live.w, kept by the page once the match is over) have brought in the first at events: { calls, pts, best }. calls: each
   { at, q, c, n (the man it went to, null for one that named none), side ('short' or 'open', a scrum's), mins (the clock), d (your lead then), pts, tries, by (who scored its try, a shirt) };
   pts: the points of yours that came in their attacks; best: the one that mattered most, or null where none brought a point. */
function hcWatchCredit(m, W, at = m ? m.events.length : 0) {
  const cl = ((W && W.cl) || []).filter(x => x.e <= at), calls = []; let best = null, most = 0;
  cl.forEach((x, i) => {
    const a = m.asks && m.asks.find(z => z.at === x.e && z.q === (x.q || 'pen')); if (!a) return;
    const o = (a.opts || []).find(z => z.id === x.c), ev = m.events, on = hcCallScores(ev, x.e, i + 1 < cl.length ? cl[i + 1].e : at), tr = on.map(n => ev[n - 1]).filter(e => e.k === 'try');
    const c = { at:x.e, q:a.q, c:x.c, n:(o && o.n) || null, side:(o && o.side) || null, mins:hcWatchClock(ev[x.e - 1]).mins, d:a.d, pts:on.reduce((s, n) => s + ev[n - 1].p, 0), tries:tr.length, by:tr.length ? tr[0].n : null };
    calls.push(c);
    if (!c.pts) return;
    const left = 1 - ev[on[0] - 1].t, moved = hcCallWins(c.d + c.pts, left) - hcCallWins(c.d, left);
    if (moved >= most) { most = moved; best = c; }
  });
  return { calls, pts:calls.reduce((s, c) => s + c.pts, 0), best };
}
/* The call whose attack the at-th event, a score of yours, came in (a try, its conversion or a goal), as hcWatchCredit has it by then, or null. */
function hcWatchCredited(m, at, W) {
  const e = m && at ? m.events[at - 1] : null; if (!e || e.s !== 0 || !e.p) return null;
  const c = hcWatchCredit(m, W, at).calls.pop();
  return c && hcCallScores(m.events, c.at, at).includes(at) ? c : null;
}

/* =========================================================
   STAND-IN for the rules of the match decisions (26 Dec 2026), so that the page (src/ui-coach-watch.js) could be built beside them: the names
   and the shapes are the ones the two halves agreed, every number in it is made up. The rules' own src/coach-calls.js takes this file's place
   when the two are joined, and nothing here is kept.
   - Switched off (HC_CALL.standIn), as it is until a check turns it on, the game is the one before the new questions: your penalties, asked
     about as src/coach-watch.js asks them.
   - Switched on, your scrums, your line breaks and your penalties are asked about, from the match's own events; the odds and the reasons come
     from a hash of the fixture's seed and the event, so every kind of reason turns up. At Key Moments none within HC_STAND.gap events of the
     last, HC_STAND.most a match, but the scrum called at a penalty and a man through straight after a scrum call.
   - A call plays on: the score is never moved. The run after it only has the shirt of the player called, and Scrum at a penalty is packed in
     place of the kick to touch and its lineout, so the question after it can be seen.
   - What a call brought is counted to the end of its attack.
   ========================================================= */
HC_CALL.standIn = false;
const HC_STAND = { gap:8, most:7, clear:12,
  why:[['quick', 6], ['fresh', -3], ['weak', 5], ['seen', -3], ['star', 6, 'burst'], ['quick', -4], ['fresh', 5], ['weak', -5], ['hands', 3], ['star', 4, 'handoff'], ['hands', -2]],
  run:[['quick', 8], ['fresh', -6], ['near', 7], ['far', -8], ['star', 6, 'burst'], ['fresh', 4], ['quick', -5], ['hands', -3]] };
const hcStandDraw = (m, at, k) => hcRng(((m.seed >>> 0) ^ Math.imul(at + 1, 0x9E3779B1) ^ Math.imul(k + 1, 0x85EBCA6B)) >>> 0)();
const hcStandFrom = e => (e.tk ? e.x - e.m : e.x);       // where a man went through: a break stopped short is filed where it ended
/* What there is to ask at the at-th event: 'pen', 'scrum', 'through' or nothing. */
function hcStandKind(m, at) {
  const e = m.events[at - 1], next = m.events[at]; if (!e || e.s !== 0 && e.k !== 'penalty') return null;
  if (e.k === 'penalty') return e.call ? 'pen' : null;
  if (e.k === 'scrum') return next && !['turnover', 'half', 'full', 'out'].includes(next.k) ? 'scrum' : null;
  return e.k === 'break' && 100 - hcStandFrom(e) >= HC_STAND.clear ? 'through' : null;
}
/* Two reasons from a list, the bigger first, never two of one kind. */
function hcStandWhy(m, at, k, list) {
  const a = Math.floor(hcStandDraw(m, at, k)*list.length), b = list.slice(a).concat(list.slice(0, a)), one = b[0], two = b.find(t => t[0] !== one[0]);
  return [one, two].sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).map(([id, v, t]) => ({ id, v, ...(t ? { t } : null) }));
}
function hcStandAsk(m, at, q) {
  const e = m.events[at - 1], v = hcWatchView(m.events, at).score, base = { q, at, x:100 - (q === 'through' ? hcStandFrom(e) : e.x), d:v[0] - v[1] }, u = k => hcStandDraw(m, at, k);
  if (q === 'pen') return { ...base, call:e.call, opts:[...(e.call.g ? ['posts'] : []), 'corner', 'tap', ...(HC_CALL.standIn ? ['scrum'] : [])].map(id => ({ id, ...(id === e.call.a ? { own:true } : null) })) };
  if (q === 'scrum') {
    const short = u(1) < 0.5 ? 'left' : 'right';
    const way = (id, n, k) => { const side = id === short ? 'short' : 'open'; return { id, n, p:Math.round(side === 'short' ? 12 + 20*u(k) : 20 + 26*u(k)), side, risky:side === 'open', tags:hcStandWhy(m, at, k + 1, HC_STAND.why) }; };
    return { ...base, short, opts:[way('left', 6, 2), { id:'hold', p:Math.round(4 + 5*u(4)), tags:[{ id:'safe' }] }, way('right', 7, 5)] };
  }
  const to = e.n === 7 ? 6 : e.n === 6 ? 7 : u(1) < 0.5 ? 6 : 7;
  return { ...base, n:e.n, from:hcStandFrom(e), opts:[{ id:'go', n:e.n, p:Math.round(28 + 45*u(2)), tags:hcStandWhy(m, at, 3, HC_STAND.run) }, { id:'pass', n:to, p:Math.round(28 + 45*u(4)), tags:hcStandWhy(m, at, 5, HC_STAND.run) }] };
}
/* null, or the question at the at-th event shown. */
function hcWatchAsk(m, at) {
  if (!at || !m.events[at - 1] || hcKidsOn() || !settings.calls) return null;
  if (!HC_CALL.standIn) return hcWatchAsks(m, at) ? hcStandAsk(m, at, 'pen') : null;
  if (!hcStandKind(m, at)) return null;
  let last = -Infinity, was = null, n = 0;
  for (let i = 1; i <= at; i++) {
    const q = hcStandKind(m, i); if (!q) continue;
    const free = i === last + 1 && ((q === 'through' && was === 'scrum') || (q === 'scrum' && was === 'pen'));
    if (settings.calls === 1 && !free && (i - last < HC_STAND.gap || n >= HC_STAND.most)) continue;
    last = i; was = q; n++;
  }
  return last === at ? hcStandAsk(m, at, was) : null;
}
const hcStandOwn = q => (q.q === 'through' ? 'go' : (q.opts.find(o => o.own) || {}).id || null);   // what the side does anyway: never logged
/* The call made at the at-th event shown. In place of src/coach-watch.js's, which knows the penalty calls alone (the same here, switched off). */
function hcWatchCall(c, at) {
  const hc = hcJob(), L = hcWatchLive(hc), m = L && hcWatchMatch(hc), W = L && L.w, q = m && at && !hcKidsOn() ? (HC_CALL.standIn ? hcStandKind(m, at) : m.events[at - 1] && m.events[at - 1].call ? 'pen' : null) : null;
  if (!q || at < W.at || (W.cl || []).some(x => x.e >= at)) return false;
  const Q = hcStandAsk(m, at, q), own = hcStandOwn(Q); if (c !== own && !Q.opts.some(o => o.id === c)) return false;
  if (c !== own) W.cl = [...(W.cl || []), { e:at, ...(q === 'pen' ? null : { q }), c }];
  W.at = Math.max(W.at, at);
  save();
  return true;
}
/* The match from its log, as src/coach-watch.js has it, then (switched on) the calls drawn on it: see the top. */
function hcWatchMatch(hc = hcJob()) {
  const L = hcWatchLive(hc), f = hc && hcAhead(hc);
  if (!L || !f || f.kind !== L.kind || f.round !== L.round) return null;
  const s = L.s && hcSheetOk(hc, L.s) ? L.s : hcSheet(hc), seed = hcSeedFor(hc, f.kind, f.round);
  const m = modelMatch(hcModelUs(hc, f, s, L.w.m0), hcModelThem(f), { seed, weak:hcmWeak(seed), knockout:hcKO(f), levers:hcWatchLevers(hc, f, s, L.w), ask:e => { const x = (L.w.cl || []).find(q => q.e === e); return x ? x.c : null; } });
  if (!HC_CALL.standIn) return m;
  for (const x of L.w.cl || []) {
    const e = m.events, i = x.e, run = e[i];
    if (x.c === 'scrum') { if (run && run.k === 'touch' && e[i + 1] && e[i + 1].k === 'lineout') e.splice(i, 2, { ...run, k:'scrum', n:2, x:e[i - 1].x }); continue; }
    if (!x.q || !run || run.s !== 0 || !['tackle', 'break', 'error', 'try'].includes(run.k)) continue;
    e[i] = { ...run, n:x.c === 'left' ? 6 : x.c === 'right' ? 7 : x.c === 'hold' ? 1 + run.n % 4 : hcStandAsk(m, i, 'through').opts.find(o => o.id === x.c).n };
    if (run.k === 'break' && e[i + 1] && e[i + 1].k === 'try') e[i + 1] = { ...e[i + 1], n:e[i].n };
  }
  return m;
}
/* The calls made so far, each with what its attack brought: it ends when the ball is theirs, or dead, or another call is made in it. */
function hcWatchCredit(m, W, at = m.events.length) {
  const calls = [], ev = m.events;
  for (const { e:i, q:kind, c } of (W.cl || []).filter(x => x.e <= at)) {
    const q = hcStandKind(m, i) === (kind || 'pen') ? hcStandAsk(m, i, kind || 'pen') : null, o = q && q.opts.find(y => y.id === c); if (!o) continue;
    if (calls.length) calls[calls.length - 1].end = Math.min(calls[calls.length - 1].end, i);
    let end = i; while (end < ev.length && !['ko', 'half', 'full', 'golden'].includes(ev[end].k) && !(ev[end].s === 1 && ['turnover', 'scrum', 'lineout', 'penalty', 'tackle', 'break', 'kick'].includes(ev[end].k))) end++;
    calls.push({ at:i, q:q.q, c, n:o.n || 0, side:o.side || null, mins:hcWatchClock(ev[i - 1]).mins, d:q.d, pts:0, tries:0, end });
  }
  let pts = 0;
  for (const c of calls) for (let i = c.at; i < Math.min(c.end, at); i++) if (ev[i].s === 0 && ev[i].p) { c.pts += ev[i].p; pts += ev[i].p; if (ev[i].k === 'try') c.tries++; }
  const best = calls.filter(c => c.pts > 0).sort((a, b) => b.pts - a.pts || b.at - a.at)[0] || null;
  return { calls, pts, best };
}
/* The call whose attack the at-th event came in, or null. */
const hcWatchCredited = (m, at, W) => hcWatchCredit(m, W, at).calls.find(c => at > c.at && at <= c.end) || null;

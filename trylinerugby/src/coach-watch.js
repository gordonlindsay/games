/* =========================================================
   Head Coach v2 Stage 5: Watch (the owner's decisions of 21 Dec 2026; docs/head-coach/Club mode plan.md, "PR 3: Stage 5, Watch", and
   Head Coach v2 design.md, 1.3). The rules here, the screen in src/ui-coach-watch.js; nothing here draws a random number except the match
   model's own stream (hcRng) and the talks' own draws (hcTalkDraw), as Play's.
   - A Test's three ways in: Play, Watch and Instant. Watch is the fixture's own seeded match model (src/coach-model.js) shown as numbered
     dots: with no input it is the Instant match, event for event and result for result (G1, tools/coach-watch.mjs).
   - Stepping in: the tactics (the owner, 26 Dec 2026: a shape, a push and a style, HC_TAC in src/coach-model.js), any part changed at any time from
     the next phase, as often as you like (hcWatchTac), and the half-time talk (Play's own, the same draw), whose mood is the second half's
     row. No substitutions, ever. A match kicks off with the job's own tactics, and a change made in it is the job's too, so the next one starts
     with it. Until that day it was the model's four plans (Balanced, Keep It Tight, Play Wide, Kick for Territory), at most HCM.levers (2) changes a half:
     hcWatchPlan still makes one, and a log that holds them still plays exactly as it did.
   - The calls (the owner, 24 Dec 2026, penalties; 26 Dec 2026: "would be good if that was more frequent, like pass out of scrum left or right with
     gains % increased by that sides wingers ability, freshness etc"): the match waits at a penalty of yours (Posts in range, Corner, Tap or Scrum; the
     assistant's is marked), at your own scrum won (Left, Keep Hold or Right) and at a man through whose run is in the balance (Back Himself or Pass). The
     questions and their numbers are the match model's (HCM_CALLS, src/coach-model.js); which are put to you, what the card says and what your
     calls brought are src/coach-calls.js. Decisions, a slider of three stops, says how much plays itself: Full Auto (never asked), Key Moments (the
     default) and Every Moment. The assistant's penalty and Back Himself are what the match does anyway, and so is a question left alone: called every
     time, or never asked, it is Instant exactly. A call is no tactics change. Kids: never asked, no slider.
   - The lever log: hc.live.w holds the kick-off mood (m0) and tactics (tac, none for the default), each change ({ e, h, tac }, the whole of them, or { e, h, plan }:
     from the e-th event shown, in half h) and the half-time talk ({ e, id, out, fit, twice, m1 }) and each call that is not what the match does anyway (cl, none where there
     is none: { e, c } a penalty's, { e, q, c } a scrum's or a man through's, q the question, e the event it hangs on). The whole match is the model's from the log, so leaving, closing the app or Finish
     Now from any moment is exactly watching on from there (hcWatchResolve, through hcResolveLive and hcLiveLoad).
   - Growth: a start under Watch is counted (sw, x1.05, hcGrowth), never on Kids. Kids: Watch with the talks, no tactics.
   - A club's league game (Club 2) is watched the same way: the job is hcJob()'s, the club's while its screens are up. With both jobs held
     (Club 3) either is watched only in its turn, as Play and Instant are.
   - What the screen reads (hcWatchView): from the events shown, the score and clock, the battles (Up Front, Halves, Out Wide), tackles
     made of attempted, possession, territory, a momentum that decays (display only) and its line for the half-time and full-time chart.
   ========================================================= */
const HC_WATCH_UNITS = [{ id:'front', name:K_('Up Front'), n:[1, 2, 3] }, { id:'halves', name:K_('Halves##the scrum-half and fly-half'), n:[4, 5] }, { id:'wide', name:K_('Out Wide'), n:[6, 7] }];
/* The calls: a penalty's by name, the Decisions slider's stops, Key Moments' spacing (events between one question and the next, and the most a match;
   src/coach-calls.js), and what a log may hold, by question (a man who backs himself is what the match does anyway, so it is never there). */
const HC_CALL = { names:{ posts:K_('Posts##a penalty call'), corner:K_('Corner##a penalty call'), tap:K_('Tap##a penalty call'), scrum:K_('Scrum##a penalty call') }, modes:[K_('Full Auto'), K_('Key Moments'), K_('Every Moment')], apart:8, most:7,
  of:{ pen:['posts', 'corner', 'tap', 'scrum'], scrum:['left', 'hold', 'right'], through:['pass'] } };
const HC_WATCH_STATES = { up:K_('Winning##a battle on the pitch'), even:K_('Even##a battle on the pitch'), down:K_('Losing##a battle on the pitch') };
/* The live Watch: its lever log as saved, or null. */
const hcWatchLive = (hc = hcJob()) => (hc && hc.live && hc.live.w ? hc.live : null);
/* Watch on the team sheet: the Test under way from kick-off (hc.live, its lever log empty), Watch remembered. Refused as Instant is. The
   match (the model's), or null. */
function hcWatchStart() {
  const hc = hcJob(), f = hcAhead(hc);
  if (practice || !hc || !f || hc.stage !== 'tests' || !hcOpen(hc) || !hcTurn(hc)) return null;
  hcKids(hc);
  const s = hcSheet(hc);
  if (hc.live) return null;                            // a Test already under way is finished without you, never kicked off again
  hcLayerTo(hc, 'watch');
  hc.live = { kind:f.kind, round:f.round, us:0, them:0, ut:0, tt:0, t:0, s:{ xi:s.xi.slice(), c:s.c, k:s.k }, w:{ m0:hcMoodNow(hc, s), ...(hcTacOn(hcTac(hc)) ? { tac:hcTac(hc) } : null), lv:[], ht:null, at:0 } };
  if (settings.last !== 'coach') settings.last = 'coach';
  save();
  return hcWatchMatch(hc);
}
/* The levers as the model takes them, all for your side (0): the tactics it kicked off with, each change from its event, the half-time talk's mood as
   the second half's row. */
function hcWatchLevers(hc, f, s, W) {
  const out = [...(W.tac ? [{ e:0, h:1, side:0, tac:W.tac }] : []), ...(W.lv || []).map(x => ({ e:x.e, h:x.h, side:0, ...(x.tac ? { tac:x.tac } : { plan:x.plan }) }))];
  if (W.ht && Number.isFinite(W.ht.m1) && W.ht.m1 !== W.m0) out.push({ e:W.ht.e, side:0, row:hcSideFor(hc, f, s, W.ht.m1) });
  return out;
}
/* The match being watched, whole, from its lever log: the fixture's seed and sides as Instant plays them (hcSim), the mood it kicked off
   with. Recomputed after every change: the events already shown never move (the model's levers are due from the next phase). */
function hcWatchMatch(hc = hcJob()) {
  const L = hcWatchLive(hc), f = hc && hcAhead(hc);
  if (!L || !f || f.kind !== L.kind || f.round !== L.round) return null;
  const s = L.s && hcSheetOk(hc, L.s) ? L.s : hcSheet(hc);
  const seed = hcSeedFor(hc, f.kind, f.round);
  return modelMatch(hcModelUs(hc, f, s, L.w.m0), hcModelThem(f), { seed, weak:hcmWeak(seed), knockout:hcKO(f), levers:hcWatchLevers(hc, f, s, L.w), ask:(e, call, now, q) => { const x = (L.w.cl || []).find(y => y.e === e && (y.q || 'pen') === q); return x ? x.c : null; } });
}
/* The tactics in force once at events have been shown (Infinity: the latest), from those the match kicked off with (W: hc.live.w). A plan in the log
   is the tactics that play as it did (HC_PLAN_TAC). */
const HC_PLAN_TAC = { standard:{}, direct:{ style:'run' }, wide:{ push:'flanks' }, territory:{ style:'kick' } };
const hcWatchTacNow = (W, at = Infinity) => { let t = W && W.tac; for (const x of (W && W.lv) || []) if (x.e <= at) t = x.tac || HC_PLAN_TAC[x.plan]; return hcTacClean(t); };
/* The tactics now (tac), the event the push in them came in at (from, 0 for the one it kicked off with) and what has been in force since, each
   from its event (spells: { e, tac }). */
function hcWatchTacs(W) {
  let spells = [{ e:0, tac:hcWatchTacNow(W, -1) }];
  for (const x of (W && W.lv) || []) { const tac = hcTacClean(x.tac || HC_PLAN_TAC[x.plan]), on = tac.push === spells[0].tac.push; spells = on ? [...spells, { e:x.e, tac }] : [{ e:x.e, tac }]; }
  return { tac:spells[spells.length - 1].tac, from:spells[0].e, spells };
}
/* The plan your side plays now, or for tactics the plan nearest them, and the changes of plan left in a half. */
const hcWatchPlanNow = (W, at = Infinity) => { const x = ((W && W.lv) || []).filter(q => q.e <= at).pop(), t = hcWatchTacNow(W, at); return x && x.plan ? x.plan : t.style === 'kick' ? 'territory' : t.style === 'run' ? 'direct' : t.push === 'flanks' ? 'wide' : 'standard'; };
const hcWatchHalfOf = (events, at) => { const e = at > 0 ? events[at - 1] : null; return !e ? 1 : e.k === 'half' ? 2 : Math.min(e.h, 2); };   // a change at half time is the second half's
const hcWatchLeft = (W, h) => Math.max(0, HCM.levers - ((W && W.lv) || []).filter(x => x.plan && x.h === h).length);
/* The tactics changed in a match being watched (the owner, 26 Dec 2026: at any time, no limit): one part (key: shape, push or style) from the next phase after
   the at-th event shown, by default the one on the screen (hcWatchShown), so all that was shown stands, and the job's own with it, for the next
   match. Any number of times: two at one moment are one change, the last. { ok, key, value, tac (all three now), at } once made; { same } with the same for
   a part already so; null where Watch has none (Kids, after the whistle) or for a part or a choice there is not. */
const hcWatchShown = W => (typeof hwShown === 'function' && hwShown() ? hkW.at : W.at);
function hcWatchTac(key, value, at) {
  const hc = hcJob(), L = hcWatchLive(hc);
  if (!L || hcKidsOn() || !hcTacIs(key, value)) return null;
  const W = L.w, m = hcWatchMatch(hc); if (!m) return null;
  const last = W.lv[W.lv.length - 1], n = m.events.length, was = hcWatchTacNow(W), tac = { ...was, [key]:value };
  at = clamp(Number.isInteger(at) ? at : hcWatchShown(W), Math.max(last ? last.e : 0, W.at), n);
  if (at >= n) return null;                            // the final whistle has gone
  if (was[key] === value) return { same:true, key, value, tac, at };
  if (last && last.tac && last.e === at) W.lv.pop();
  if (hcTacDiffer(hcWatchTacNow(W), tac)) W.lv.push({ e:at, h:hcWatchHalfOf(m.events, at), tac });
  W.at = Math.max(W.at, at);
  hc.tac = { ...tac };
  save();
  return { ok:true, key, value, tac, at };
}
/* A change of plan, as Watch made them until 26 Dec 2026, at the at-th event shown: the plan from the next phase. { ok, plan, left } once made; { same } for the plan already
   played (nothing counted); { refused, left:0 } past the half's limit (HCM.levers); null where Watch has none (Kids, after the whistle). */
function hcWatchPlan(plan, at) {
  const hc = hcJob(), L = hcWatchLive(hc);
  if (!L || !HCM_PLANS[plan] || hcKidsOn()) return null;
  const W = L.w, m = hcWatchMatch(hc); if (!m) return null;
  const last = W.lv.length ? W.lv[W.lv.length - 1].e : 0, n = m.events.length;
  at = Number.isInteger(at) ? clamp(at, Math.max(last, W.at), n) : Math.max(last, W.at);
  if (at >= n) return null;                            // the final whistle has gone
  const h = hcWatchHalfOf(m.events, at);
  if (plan === hcWatchPlanNow(W)) return { same:true, plan, left:hcWatchLeft(W, h) };
  if (!hcWatchLeft(W, h)) return { refused:true, plan, left:0 };
  W.lv.push({ e:at, h, plan });
  W.at = Math.max(W.at, at);
  save();
  return { ok:true, plan, left:hcWatchLeft(W, h) };
}
/* Is the coach asked about the at-th event shown, a penalty of yours (hcWatchAsk, src/coach-calls.js, has every question). */
const hcWatchAsks = (m, at) => (hcWatchAsk(m, at) || {}).q === 'pen';
/* The call made at the at-th event shown, one of that question's own (a penalty's 'posts', 'corner', 'tap' or 'scrum'; a scrum's 'left', 'hold' or 'right'; a man
   through's 'go' or 'pass'): logged with its question where it is not what the match does anyway. True when made. */
function hcWatchCall(c, at) {
  const hc = hcJob(), L = hcWatchLive(hc), m = L && hcWatchMatch(hc), a = m && at ? m.asks.find(z => z.at === at) : null, W = L && L.w;
  if (!a || hcKidsOn() || at < W.at || (W.cl || []).some(z => z.e >= at)) return false;
  const own = a.q === 'pen' ? a.call.a : a.q === 'through' ? 'go' : null;
  if (c !== own) {
    if (!HC_CALL.of[a.q].includes(c) || (c === 'posts' && !a.call.g)) return false;
    W.cl = [...(W.cl || []), { e:at, ...(a.q === 'pen' ? null : { q:a.q }), c }];
  }
  W.at = Math.max(W.at, at);
  save();
  return true;
}
function hcCallsSet(n) { if (![0, 1, 2].includes(n)) return false; settings.calls = n; save(); return true; }
/* The half-time talk in Watch (id: HC_HALF's), at the half-time whistle shown and not yet given: Play's own, judged on the score at half
   time and drawn from the fixture's seed the same way; its mood is the second half's row. { id, out, fit, twice, d }, or null. */
function hcWatchTalkOn(at) {
  const L = hcWatchLive(); if (!L || L.w.ht) return false;
  const m = hcWatchMatch(); if (!m) return false;
  const i = m.events.findIndex(e => e.k === 'half');
  return i >= 0 && at === i + 1;
}
function hcWatchTalk(id, at) {
  const hc = hcJob(), L = hcWatchLive(hc);
  if (!L || !HC_HALF[id] || !hcWatchTalkOn(at)) return null;
  const W = L.w, m = hcWatchMatch(hc), v = hcWatchView(m.events, at);
  hc.talk = hcTalkClean(hc.talk);
  const fit = hcTalkFit(id, v.score[0] - v.score[1]), twice = id === 'keep' && hc.talk.last === 'praise';
  const out = hcTalkDraw(hcSeedFor(hc, L.kind, L.round), HC_TALK.salt[id], fit);
  const m0 = Number.isFinite(W.m0) ? W.m0 : 0, m1 = clamp(m0 + out*HC_TALK.step*(twice ? 0.5 : 1), -1, 1);
  W.ht = { e:at, id, out, fit, twice, m1 };
  W.at = Math.max(W.at, at);
  save();
  return { id, out, fit, twice, d:Math.round((m1 - m0)*1000)/1000 };
}
/* The checkpoint brought up to what has been shown (the score, the share of the match): the hub and a Test left read it. Saved. */
function hcWatchMark(at) {
  const hc = hcJob(), L = hcWatchLive(hc); if (!L) return false;
  const m = hcWatchMatch(hc); if (!m) return false;
  at = clamp(at | 0, 0, m.events.length);
  const v = hcWatchView(m.events, at);
  Object.assign(L, { us:v.score[0], them:v.score[1], ut:v.tries[0], tt:v.tries[1], t:Math.min(1, at ? m.events[at - 1].t : 0) });
  L.w.at = Math.max(L.w.at, at);
  save();
  return true;
}
/* The Test recorded from its lever log: the model's whole match, recorded as Instant records it (all of it drawn from the fixture's seed,
   hcSeeded), credited to Watch. At the final whistle shown, Finish Now, or a Test left (left: the card says Finished Without You). The
   card, or null with nothing to finish (a checkpoint not the next Test's is dropped). */
function hcWatchResolve(hc = hcJob(), left = false) {
  const L = hcWatchLive(hc), f = hc && hcAhead(hc);
  if (!L) return null;
  if (practice || !f || hc.stage !== 'tests' || f.kind !== L.kind || f.round !== L.round) { hc.live = null; return null; }
  const s = L.s && hcSheetOk(hc, L.s) ? L.s : hcSheet(hc), seed = hcSeedFor(hc, f.kind, f.round);
  const card = hcSeeded(seed, () => {
    const m = hcWatchMatch(hc);
    hc.live = null;
    return hcRecord(hc, f, { us:m.score[0], them:m.score[1], ut:m.tries[0], tt:m.tries[1] }, { s, stats:null, model:m, layer:'watch' });
  });
  if (left) card.left = true;
  hcWeekAfter(hc);                                     // both jobs: this Test week's club game plays itself (Club 3)
  if (left || card.talk) hcLeftKeep(hc, card, !left);  // its card kept until it has been seen, or its Full-Time Talk given (src/coach.js)
  save();
  return card;
}
const hcWatchFinish = () => hcWatchResolve(hcJob(), false);
/* A saved lever log, or null: the kick-off mood and tactics, the changes in order (plans at most HCM.levers a half, tactics at most one an event), the
   half-time talk, what was shown. */
function hcWatchClean(w) {
  if (!w || typeof w !== 'object' || Array.isArray(w)) return null;
  const lv = [];
  for (const x of Array.isArray(w.lv) ? w.lv.slice(0, 400) : []) {
    const tac = x && hcTacKept(x.tac);
    if (!x || !Number.isInteger(x.e) || x.e < 0 || x.e > 5000 || ![1, 2].includes(x.h) || !(tac || HCM_PLANS[x.plan])) continue;
    if (lv.length && x.e < lv[lv.length - 1].e) continue;
    if (!tac && lv.filter(y => y.plan && y.h === x.h).length >= HCM.levers) continue;
    lv.push({ e:x.e, h:x.h, ...(tac || { plan:x.plan }) });
  }
  const H = w.ht && typeof w.ht === 'object' ? w.ht : null;
  const ht = H && Number.isInteger(H.e) && H.e > 0 && H.e <= 5000 && HC_HALF[H.id] && [-1, 0, 1].includes(H.out) && Number.isFinite(H.m1)
    ? { e:H.e, id:H.id, out:H.out, fit:['right', 'even', 'wrong'].includes(H.fit) ? H.fit : 'even', twice:H.twice === true, m1:clamp(H.m1, -1, 1) } : null;
  const cl = [];
  for (const x of Array.isArray(w.cl) ? w.cl.slice(0, 60) : []) {
    const q = x && (x.q === undefined ? 'pen' : ['scrum', 'through'].includes(x.q) ? x.q : null);   // a penalty's has no question named, as before 26 Dec 2026
    if (q && Number.isInteger(x.e) && x.e > (cl.length ? cl[cl.length - 1].e : 0) && x.e <= 5000 && HC_CALL.of[q].includes(x.c)) cl.push({ e:x.e, ...(q === 'pen' ? null : { q }), c:x.c });
  }
  return { ...(cl.length ? { cl } : null), m0:Number.isFinite(w.m0) ? clamp(w.m0, -1, 1) : null, ...hcTacKept(w.tac), lv, ht, at:Number.isInteger(w.at) ? clamp(w.at, 0, 5000) : 0 };
}

/* ---------- what the screen shows, from the events shown ---------- */
/* The clock as the game shows a Test's (fmtClock): 0 to 40 a half, golden point 80 to 90. */
function hcWatchClock(e) {
  if (!e) return { h:1, mins:0 };
  const last = 1 + HCM.last, gold = GOLD_SHARE();
  if (e.h >= 3) return { h:3, mins:80 + 10*clamp((e.t - 1)/gold*last, 0, 1) };
  const c = clamp((e.t - (e.h - 1)*0.5)/0.5*last, 0, 1);
  return { h:e.h, mins:(e.h - 1)*40 + 40*c };
}
const hcWatchClockText = mins => { const mm = Math.floor(mins), ss = Math.floor((mins - mm)*60); return String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0'); };
const HC_WATCH_KEY = { try:1, break:1, turnover:1 };   // what slows Highlights to Normal: a try, a long line break, a turnover in a 22 (hcWatchKey)
/* A moment worth slowing for: every try, a line break of 25 metres or more (or one that scored), a turnover won inside a 22. */
function hcWatchKey(e, next) {
  if (!e || !HC_WATCH_KEY[e.k]) return false;
  if (e.k === 'try') return true;
  if (e.k === 'break') return (e.m || 0) >= 25 || !!(next && next.k === 'try');
  return e.x <= 22 || e.x >= 78;
}
/* Everything the screen reads off the first at events: the score and tries, the clock, possession and territory (shares, your side first),
   tackles made of attempted by each side, the three battles (each side's count and its word), the momentum now (-1 to 1, your side up)
   and its line ([t, value] after each event), each man's deeds (modelTally's) for a match rating. Draws nothing. */
function hcWatchView(events, at) {
  at = clamp(at | 0, 0, events.length);
  const v = { score:[0, 0], tries:[0, 0], carries:[0, 0], ahead:[0, 0], spots:0, tackles:[{ made:0, att:0 }, { made:0, att:0 }], unit:HC_WATCH_UNITS.map(() => [0, 0]), mom:0, line:[], last:at ? events[at - 1] : null, half:1 };
  let m = 0;
  const unitOf = n => HC_WATCH_UNITS.findIndex(u => u.n.includes(n)), add = (s, n, x) => { const u = unitOf(n); if (u >= 0) v.unit[u][s] += x; };
  for (let i = 0; i < at; i++) {
    const e = events[i], s = e.s, o = 1 - s, sg = s === 0 ? 1 : -1;
    let c = 0;
    if (e.k === 'try') { v.score[s] += 5; v.tries[s]++; add(s, e.n, 2); c = 1.5*sg; }
    else if (e.k === 'conv') { v.score[s] += 2; add(s, e.n, 0.5); c = 0.3*sg; }
    else if (e.k === 'goal') { v.score[s] += 3; add(s, e.n, 0.5); c = 0.6*sg; }
    else if (e.k === 'tackle') { v.carries[s]++; v.tackles[o].att++; v.tackles[o].made++; add(s, e.n, clamp(e.m || 0, -2, 12)/6); if (e.d) add(o, e.d, 0.3); c = sg*(e.m || 0)/20; }
    else if (e.k === 'break') { v.carries[s]++; v.tackles[o].att++; if (e.tk) { v.tackles[o].made++; if (e.d) add(o, e.d, 0.3); } add(s, e.n, 2); c = sg; }
    else if (e.k === 'error') { v.carries[s]++; add(s, e.n, -1.5); c = -0.6*sg; }
    else if (e.k === 'turnover') { add(s, e.n, 2); c = 0.8*sg; }
    else if (e.k === 'penalty') c = 0.4*sg;
    else if (e.k === 'kick') { add(s, e.n, 0.8); c = 0.1*sg; }
    if (e.h > v.half && e.k !== 'half' && e.k !== 'full') v.half = e.h;
    if (['tackle', 'break', 'error', 'kick', 'scrum', 'lineout', 'penalty', 'turnover'].includes(e.k)) { v.spots++; if (e.x > 50) v.ahead[0]++; else if (e.x < 50) v.ahead[1]++; }
    m = m*0.92 + c;
    v.line.push([e.t, Math.tanh(m/3)]);
  }
  v.mom = Math.tanh(m/3);
  const cs = v.carries[0] + v.carries[1], ts = v.ahead[0] + v.ahead[1];
  v.possession = cs ? [Math.round(100*v.carries[0]/cs), 100 - Math.round(100*v.carries[0]/cs)] : [50, 50];
  v.territory = ts ? [Math.round(100*v.ahead[0]/ts), 100 - Math.round(100*v.ahead[0]/ts)] : [50, 50];
  v.battles = v.unit.map(([a, b]) => { const r = Math.round((a - b)/Math.max(4, a + b)*1e6)/1e6;   // to a millionth: sums a hair over the line gave a word its bar did not show
    return { us:a, them:b, share:clamp(0.5 + r/2, 0, 1), state:r > 0.12 ? 'up' : r < -0.12 ? 'down' : 'even' }; });
  v.deeds = modelTally(events.slice(0, at), [[[-1, 99]], [[-1, 99]]]).deeds;
  return v;
}
/* A man's match rating so far, 4.0 to 9.5 in tenths: 6 for an average day, up for what he did (the press's count, a line break or a
   turnover won worth 2, metres a little) and down for a knock-on. */
function hcWatchRating(d) {
  if (!d) return 6;
  const pts = 5*d.tries + 2*d.goals + d.tackles + 2*d.breaks + 2*d.turnovers + d.metres/15 - 2*d.errors;
  return Math.round(10*clamp(5.5 + pts/6, 4, 9.5))/10;
}

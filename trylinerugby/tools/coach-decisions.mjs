// The calls in a match being watched past the penalty's: your own scrum (Left, Keep Hold, Right), a man through (Back Himself or Pass) and Scrum on the
// penalty card (the owner, 26 Dec 2026: "Like the decisions element, would be good if that was more frequent, like pass out of scrum left or right with gains %
// increased by that sides wingers ability, freshness etc"; HCM_CALLS in src/coach-model.js, src/coach-watch.js, src/coach-calls.js; docs/head-coach/Club mode
// plan.md, "Penalty calls"). Headless, seeded, on real clubs' and nations' fixtures:
//   1. nobody asked, asked and left alone, or the match's own answer every time: the same match to the byte; a log of penalty calls from the version before plays
//      as it did (a fingerprint pinned from it); the questions are beside the match, never in it
//   2. every number shown comes true: within 1 in 100, for every button; and so does how often each is lost
//   3. each answer does what it says: who has the ball, how far, how long; every event a known kind, on the pitch and in order, the deeds the events' own
//   4. who is asked when: Full Auto nobody, Every Moment each one, Key Moments spaced and capped, two let through whatever the count; Kids never; the same ones again
//      when the match is opened again, whatever has been answered since; which side is short, and that it draws nothing
//   5. the card: each question's shape, its man, its two biggest reasons and what they are worth, Riskier, the weak side only as the scout has it, tactics changed
//      while it is up
//   6. what was shown stands, the calls are kept, each with its question, and a match opened again after any of them, or finished there, is the match played on; odd logs refused
//   7. what your calls brought: each followed to the end of its attack, a score counted once, the one that mattered most
//   8. a man through: the bigger number is the better answer at least 8 times in 10, and each at least 3 in 10 (priced, and the prices checked against what came)
//   9. what they are worth, the direction only (the size takes DEEP): read well they win more than the penalties called well do, and the bigger number every time much less
// DEEP=1 prints the whole table instead, N (50,000) matches a line and a way, and takes about twenty minutes: LINES=clubs,15 does some of it (clubs, nations, and the clubs' sides moved
// to so many better or worse on the cards: -15, -7, 0, 7, 15), PART=1 what is asked, shown and best, PART=2 what each way of answering wins, PART=3 the same under each of the tactics.
// node tools/coach-decisions.mjs      (SEED 7; VERBOSE=1 lists every check)
import { createHash } from 'node:crypto';
process.env.SEED ??= '7';
const { T, rndCalls } = await import('./harness.mjs');
const H = T.coach, C = T.club, X = T.teams, D = T.debug, K = H.KEYS, M = H.HCM, Q = H.CALLS;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {}; globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
{ let now = Date.UTC(2026, 11, 26); Date.now = () => (now += 997); }
const json = JSON.stringify, st = D.settings(); st.played = 99; st.kids = false; st.diff = 1; st.calls = 2; T.profile.get().age = 'adult'; if (C.Q) C.Q.n = C.Q.kids = 0;
let z0 = 20261226; const rnd = () => ((z0 = (Math.imul(z0, 1103515245) + 12345) & 0x7fffffff)/0x80000000), any = l => l[Math.floor(rnd()*l.length)];
const DEEP = !!process.env.DEEP, won = m => (m.score[0] > m.score[1] ? 1 : m.score[0] === m.score[1] ? 0.5 : 0), pc = (x, d = 1) => (100*x).toFixed(d), sum = l => l.reduce((a, v) => a + v, 0), mean = l => sum(l)/l.length;

/* ---------- the sides: real fixtures as the game sets them up, clubs' and nations' ---------- */
const card = t => 40 + (sum(K.map(k => t[k])) - 5)*59/20, move = (S, d) => ({ ...S, row:{ ...S.row, ...Object.fromEntries(K.map(k => [k, S.row[k] + d])) } });
const club = (union, seed, games = 0) => { C.job = null; H.set(null); const at = { union, county:union === 'ENG' ? 'SUR' : null }, l = C.offersAt(C.floorFor(at), seed), j = C.start({ ...at, seed, id:l[seed % l.length] }); C.mode = true; for (let g = 0; g < games && j.stage === 'tests'; g++) { H.sim(); if (C.askNow(j)) C.askPick(1); } return j; };
const nation = (nat, cat, seed, games = 0) => { C.job = null; C.mode = false; H.set(null); H.start({ nat, cat, seed }); H.announce(); for (let g = 0; g < games && H.get().stage === 'tests'; g++) H.sim(); return H.get(); };
const CLUBS = [], NATIONS = [];
for (const u of DEEP ? ['ENG', 'FRA', 'IRE', 'WAL', 'SCO', 'NZL', 'RSA', 'AUS', 'ARG', 'ITA', 'JPN', 'ESP'] : ['ENG', 'FRA', 'WAL', 'NZL', 'RSA', 'ITA']) for (let s = 1; s <= (DEEP ? 4 : 2); s++) { const j = club(u, s*37 + 4); for (let g = 0; g < 12 && j.stage === 'tests'; g++) { const f = H.ahead(j), seed = H.seedFor(j, f.kind, f.round); CLUBS.push({ a:H.modelUs(j, f, H.sheet(j)), b:H.modelThem(f), seed }); H.sim(); if (C.askNow(j)) C.askPick(1); } }
for (const [i, n] of ['ENG', 'FRA', 'IRE', 'SCO', 'WAL', 'ITA', 'NZL', 'RSA', 'AUS', 'ARG', 'FIJ', 'JPN'].entries()) for (const cat of DEEP ? ['men', 'women'] : ['men']) { nation(n, cat, i*17 + 3); for (let g = 0; g < 5 && H.get().stage === 'tests'; g++) { const h = H.get(), f = H.ahead(h); NATIONS.push({ a:H.modelUs(h, f, H.sheet(h)), b:H.modelThem(f), seed:H.seedFor(h, f.kind, f.round) }); H.sim(); } }
C.job = null; C.mode = false; H.set(null);
const gapOf = f => card(f.a.row) - card(f.b.row), gapped = g => CLUBS.map(f => { const d = (g - gapOf(f))*4/59/2; return { ...f, a:move(f.a, d), b:move(f.b, -d) }; });   // both sides moved alike to a gap on the cards, who is in them as he is
const LINE = { clubs:() => CLUBS, nations:() => NATIONS, ...Object.fromEntries([-15, -7, 0, 7, 15].map(g => [g, () => gapped(g)])) }, lines = {}, sides = l => (lines[l] ||= LINE[l]());
/* The i-th match of a line, and played: a seed of its own, from the fixture's (which jobs of one seed share) and i, its weak side as the game has it. from: another lot of them. */
const at = (l, i, from = 0) => { const F = sides(l), f = F[(i*7) % F.length], seed = H.seedFor({ seed:f.seed, year:i }, '', from); return { f, o:{ seed, weak:H.weakOf(seed) }, g:gapOf(f) }; };
const play = (x, ask, more) => H.model(x.f.a, x.f.b, { ...x.o, ...more, ...(ask ? { ask } : null) });

/* ---------- what an answer is worth ---------- */
/* Priced by where it leaves the match: the worth of the ball by place (points to come for the side on it: 60,000 matches with penalties called well, 26 Dec 2026, the same for sides
   15 better and worse once the gap's own drift is out), of a penalty there, and the chance of winning from a lead with so much left, a normal curve that fits it at every lead
   and every stage (a match's margin varies by 195; 2.8 points a match to come from penalties called well, and 0.93 for each point better on the cards). Wins, not points, for the best answer: it is what a coach plays for, and points cannot see the clock, which is half
   of what Keep Hold is for. */
const BALL = [-1.7, -1.35, -0.95, -0.65, -0.2, 0.15, 0.55, 1, 1.35, 1.65, 1.95, 2.25, 2.5, 2.9, 3.15, 3.5, 3.9, 4.45, 5, 5.55], OURS = [-0.2, -0.2, 0.3, 0.65, 0.8, 1.2, 1.5, 1.6, 1.85, 2.25, 2.6, 2.95, 3.1, 3.6, 4.1, 4.6, 4.5, 4.15, 4.5, 5], THEIRS = [-0.3, -0.1, 0.35, 0.5, 0.85, 1.1, 1.3, 1.6, 1.8, 2.1, 2.2, 2.1, 2.55, 2.6, 2.7, 2.35, 2.05, 2.05, 1.9, 2];
const by = (L, x) => { const u = Math.min(Math.max(x, 0), 99.9)/5 - 0.5, i = Math.min(Math.max(Math.floor(u), 0), 18); return L[i] + (L[i + 1] - L[i])*(u - i); }, ball = x => by(BALL, x), sig = v => 1/(1 + Math.exp(-v));
const normal = z => { const t = 1/(1 + 0.2316419*Math.abs(z)), p = 0.3989423*Math.exp(-z*z/2)*t*(0.3193815 + t*(-0.3565638 + t*(1.781478 + t*(-1.821256 + t*1.330274)))); return z > 0 ? 1 - p : p; };
/* The chance of winning from now ({ x, d, t, g }): dt more of the half gone, dd more points, then v points to come from the ball. */
const wins = (n, dt, dd, v) => { const left = Math.max(0, 1 - n.t - dt*0.5/(1 + M.last)); return normal((n.d + dd + v + (2.8 + 0.93*(n.g || 0))*left)/Math.sqrt(195*left + 4)); };
const tries = (n, dt) => 0.565*wins(n, dt + M.dt.score, 7, -0.3) + 0.435*wins(n, dt + M.dt.score, 5, -0.3), lost = (n, x, dt) => (1 - M.scrum)*wins(n, dt + M.dt.set, 0, ball(x)) + M.scrum*wins(n, dt + M.dt.set, 0, -ball(100 - x));
/* A scrum's answer, in the chance of winning. z: what else comes of it (the option's odds), or the usual where a coach has only the card. */
const scrumWorth = (o, n, z) => {
  const Y = o.play, k = Y.carries || 1, dt = Y.dt*k, p = o.p/100; let run = 0;
  for (let i = 0; i < 10; i++) { const m = Math.max(8, Y.gain + (i + 0.5)/10*Y.spread + z.run); run += (n.x + m >= 100 ? tries(n, dt) : wins(n, dt, 0, ball(n.x + m)))/10; }
  const x = Math.min(99, Math.max(1, n.x + z.held)), held = z.to*wins(n, dt, 0, -ball(100 - x)) + z.won*wins(n, dt, 0, by(OURS, x)) + z.lost*wins(n, dt, 0, -by(THEIRS, 100 - x)) + (1 - z.to - z.won - z.lost)*wins(n, dt, 0, ball(x));
  return p*run + (1 - p)*(z.e*lost(n, n.x, dt) + (1 - z.e)*held);
};
const usual = Y => ({ e:sig(M.err.base + Y.err), to:sig(M.to.base + (Y.to || 0)), won:sig(M.pen.base), lost:sig(M.pen.base + (Y.to || 0)), held:(Y.carries || 1)*(M.gain.base + M.gain.spread/2 + Y.stop), run:0 });
/* A man through: BACK HIMSELF, and PASS. G: a run's metres (runOf: any break's, or the called scrum's he came from). */
const runOf = (m, a) => { const s = a.led && m.asks.find(z => z.at === a.at - 1 && z.said); return s ? s.opts.find(o => o.id === s.said).play : M.lb; };
const throughWorth = (c, n, G = M.lb) => { const [g, p] = c.opts, left = 100 - n.x, stop = k => { let s = 0; for (let i = 0; i < 8; i++) s += wins(n, 0, 0, ball(100 - Math.max(0.5, (left - G.gain)*k*(i + 0.5)/8)))/8; return s; }, d = sig(Q.pass.drop), tr = tries(n, 0);
  return [g.p/100*tr + (1 - g.p/100)*stop(1), p.p/100*tr + d*lost(n, n.x + Q.pass.on, 0) + (1 - p.p/100 - d)*stop(Q.pass.short)]; };

/* ---------- ways of answering ---------- */
/* The penalties, called as well as is known with Posts, Corner and Tap (tools/coach-calls.mjs), which the new questions are measured on top of; and with Scrum as well: close to the line, and late on with a lead to sit on. */
const pen = (c, n) => (c.z ? (n.d > 0 ? 'corner' : n.d >= -3 && c.g >= 55 ? 'posts' : 'tap') : n.x >= 85 ? 'tap' : 'corner'), penAll = (c, n) => (c.z ? (n.d > 0 ? 'corner' : n.d >= -3 && c.g >= 55 ? 'posts' : 'scrum') : n.x >= 85 || (n.d > 0 && n.d < 15 && n.t > 0.75) ? 'scrum' : 'corner');
/* Read well: from what a coach can see and nothing else, the card, where it is, the score, the clock and the two sides on the cards; a man through by the bigger number. */
const read = (q, c, n) => (q === 'pen' ? penAll(c, n) : q === 'through' ? (c.opts[1].p > c.opts[0].p ? 'pass' : 'go') : c.opts.map(o => [scrumWorth(o, n, usual(o.play)), o.id]).sort((a, b) => b[0] - a[0])[0][1]);
/* Read by eye, as a person might: hold with a lead late on, the short side near their line, else the open side where its number is 18 past the short side's. */
const eye = (q, c, n) => { if (q !== 'scrum') return read(q, c, n); const s = c.opts.find(o => o.side === 'short'), o = c.opts.find(z => z.side === 'open'); return n.d > 0 && n.t > 0.4 ? 'hold' : n.x > 75 || o.p - 18 <= s.p ? s.id : o.id; };
const rule = f => (q, c, n) => (q === 'pen' ? pen(c, n) : f(q, c, n)), side = s => rule((q, c) => (q === 'scrum' ? c.opts.find(o => o.side === s).id : null)), man = o => sum(o.why.filter(t => ['quick', 'hands', 'star'].includes(t.id)).map(t => t.v));
const WAYS = { 'penalties alone':rule(() => null), 'read well':read, 'read by eye':eye, 'the bigger number':rule((q, c) => c.opts.slice().sort((a, b) => b.p - a.p)[0].id), 'the open side':side('open'), 'the short side':side('short'), 'keep hold':rule(q => (q === 'scrum' ? 'hold' : null)),
  'the better wing':rule((q, c) => (q === 'scrum' ? c.opts.filter(o => o.side).sort((a, b) => man(b) - man(a))[0].id : null)), 'always pass':rule(q => (q === 'through' ? 'pass' : null)), 'scrum every penalty':(q, c, n) => (q === 'pen' && !c.z ? 'scrum' : read(q, c, n)) };
/* As Key Moments puts them (hcCallUp, src/coach-calls.js): none within HC_CALL.apart events of the last, HC_CALL.most a match, but a scrum chosen at a penalty and a man through straight from a scrum called. */
const spaced = f => { let last = -99, n = 0, led = -1; return (e, c, now, q) => { if (e !== led && (e - last < H.CALL.apart || n >= H.CALL.most)) return null; last = e; n++; const a = f(q, c, now); led = (q === 'pen' && a === 'scrum') || (q === 'scrum' && a) ? e + 1 : -1; return a; }; };
const ask = (f, g) => (e, c, n, q) => f(q, c, { ...n, g });
/* One way against another on the same matches: wins in 100 over the first, and the standard error. */
const against = (l, names, N, tac = null, from = 0, key = false) => { const W = names.map(() => [0, 0, 0]), lv = tac ? { levers:[{ e:0, h:1, side:0, tac }] } : null; for (let i = 0; i < N; i++) { const x = at(l, i, from); let b = null; names.forEach((k, j) => { const f = ask(WAYS[k], x.g), w = won(play(x, key ? spaced((q, c, n) => WAYS[k](q, c, { ...n, g:x.g })) : f, lv)); if (b == null) b = w; W[j][0] += w; W[j][1] += w - b; W[j][2] += (w - b)**2; }); } return Object.fromEntries(names.map((k, j) => [k, { w:100*W[j][0]/N, d:100*W[j][1]/N, se:100*Math.sqrt(Math.max(0, W[j][2]/N - (W[j][1]/N)**2)/N) }])); };
const plus = r => (r.d >= 0 ? '+' : '') + r.d.toFixed(2);

/* ---------- the long form ---------- */
if (DEEP) {
  const N = +process.env.N || 50000, want = (process.env.LINES || 'clubs,nations,-15,-7,0,7,15').split(','), part = p => !process.env.PART || process.env.PART.includes(p), t0 = performance.now(), secs = () => Math.round((performance.now() - t0)/1000) + 's';
  console.log(`${CLUBS.length} club fixtures and ${NATIONS.length} of nations; ${N} matches a line and a way; best = the better chance of winning, as Keep Hold's clock does not show in points`);
  if (part('1')) for (const l of want) {
    const B = {}, add = (k, said, came) => { const y = (B[k] ||= [0, 0, 0]); y[0]++; y[1] += said; y[2] += came; }, S = { short:0, open:0, hold:0 }, n = { m:0, scrum:0, through:0, pen:0, key:[], every:[] }, T2 = { n:0, right:0, pass:0 }, P = {};
    for (let i = 0; i < N; i++) {
      const x = at(l, i, 900), first = {}, m = play(x, (e, c, now, q) => { if (q === 'pen') return pen(c, now); if (first[q]) return null; first[q] = { a:null, w:null }; const a = any([null, ...c.opts.map(o => o.id)]); first[q].a = a; return a; }), w = won(m); n.m++;
      st.calls = 1; n.key.push(m.asks.filter(a => H.watchAsk(m, a.at)).length); st.calls = 2; n.every.push(m.asks.length);
      for (const a of m.asks) { n[a.q]++; const E = m.events, e = E[a.at] || {}, now = { x:100 - a.x, d:a.d, t:a.t, g:x.g }; if (a.h > 2) continue;
        if (a.q === 'scrum') { const W = Object.fromEntries(a.opts.map(o => [o.side || 'hold', scrumWorth(o, now, o.odds)])); S[Object.keys(W).sort((p, q) => W[q] - W[p])[0]]++;
          if (a.said) { const o = a.opts.find(z => z.id === a.said), k = o.side || 'hold'; add(`${k}: a line break`, o.p/100, e.k === 'break'); let j = a.at; while (k === 'hold' && E[j + 1] && E[j].k === 'tackle' && E[j + 1].k === 'tackle' && E[j + 1].s === 0 && j < a.at + 2) j++; const g = E[j] || {}, g2 = E[j + 1] || {}; add(`${k}: lost`, o.lost/100, g.k === 'error' || (g.k === 'tackle' && (g2.k === 'turnover' || (g2.k === 'penalty' && g2.s === 1)))); }
          if (first.scrum && a === m.asks.find(z => z.q === 'scrum')) { const id = first.scrum.a, o = id && a.opts.find(z => z.id === id), k = o ? o.side || 'hold' : 'left alone', y = (P['scrum, ' + k] ||= [0, 0, 0]); y[0]++; y[1] += o ? W[k] : wins(now, 0, 0, ball(now.x)); y[2] += w; } }
        if (a.q === 'through') { const [g, p] = throughWorth(a, now, runOf(m, a)), b = p > g; T2.n++; T2.pass += b; T2.right += (a.opts[1].p > a.opts[0].p) === b; const o = a.opts[a.said ? 1 : 0]; add(`${a.said ? 'pass' : 'back himself'}: a try`, o.p/100, e.k === 'try' && e.s === 0); if (a.said) add('pass: dropped', a.opts[1].drop, e.k === 'error');
          if (a === m.asks.find(z => z.q === 'through')) { const y = (P[a.said ? 'through, pass' : 'through, back himself'] ||= [0, 0, 0]); y[0]++; y[1] += a.said ? p : g; y[2] += w; } } } }
    const q = (L, p) => L.slice().sort((a, b) => a - b)[Math.floor(p*(L.length - 1))], s = sum(Object.values(S));
    console.log(`\n${l}: asked a match: scrums ${(n.scrum/n.m).toFixed(2)}, a man through ${(n.through/n.m).toFixed(2)}, penalties ${(n.pen/n.m).toFixed(2)}; Every Moment ${mean(n.every).toFixed(1)} (${q(n.every, 0.1)} to ${q(n.every, 0.9)}), Key Moments ${mean(n.key).toFixed(1)} (${q(n.key, 0.1)} to ${q(n.key, 0.9)})   ${secs()}`);
    for (const [k, y] of Object.entries(B).sort()) console.log(`  ${k.padEnd(26)} shown ${pc(y[1]/y[0]).padStart(5)}  came ${pc(y[2]/y[0]).padStart(5)}  of ${y[0]} (give or take ${(200*Math.sqrt(0.25/y[0])).toFixed(1)} at the most)`);
    console.log(`  the best answer at a scrum: the short side ${pc(S.short/s, 0)}, the open side ${pc(S.open/s, 0)}, Keep Hold ${pc(S.hold/s, 0)} in 100. A man through: the bigger number the better answer ${pc(T2.right/T2.n, 0)}, Pass better ${pc(T2.pass/T2.n, 0)}, Back Himself ${pc(1 - T2.pass/T2.n, 0)}`);
    console.log('  the prices, wins in 100 said and come: ' + Object.entries(P).sort().map(([k, y]) => `${k} ${pc(y[1]/y[0])}, ${pc(y[2]/y[0])} (${(100*0.45/Math.sqrt(y[0])).toFixed(1)})`).join('; '));
  }
  if (part('2')) for (const l of want) {
    const names = Object.keys(WAYS).filter(k => !process.env.ONLY || ['penalties alone', 'read well', ...process.env.ONLY.split(',')].includes(k)), r = against(l, names, N, null, 5000), half = r['read well'].d/2; console.log(`\n${l}: with the penalties called well with Posts, Corner and Tap ${r['penalties alone'].w.toFixed(1)} wins in 100; over that   ${secs()}`);
    for (const k of names.slice(1)) console.log(`  ${k.padEnd(22)} ${plus(r[k]).padStart(6)} (give or take ${(2*r[k].se).toFixed(2)})${['read well', 'read by eye', 'scrum every penalty'].includes(k) ? '' : `  ${Math.round(50*r[k].d/half)} in 100 of read well`}`);
    if (process.env.ONLY) continue;
    const y = against(l, ['penalties alone', 'read well'], N, null, 5000, true)['read well']; console.log(`  as Key Moments asks     ${plus(y).padStart(6)} (give or take ${(2*y.se).toFixed(2)}), over the penalties it asks about called well`);
  }
  if (part('3')) for (const l of process.env.LINES ? want : ['clubs']) for (const tac of [{ shape:'attack' }, { shape:'defence' }, { push:'flanks' }, { push:'left' }, { push:'right' }, { style:'run' }, { style:'kick' }]) {
    const names = ['penalties alone', 'read well', 'the bigger number', 'the open side', 'the better wing', 'keep hold'], r = against(l, names, N, tac, 9000); console.log(`${l}, ${Object.values(tac)[0]} all match: ${r[names[0]].w.toFixed(1)}; ${names.slice(1).map(k => `${k} ${plus(r[k])}`).join(', ')} (give or take ${(2*r['read well'].se).toFixed(1)})   ${secs()}`);
  }
  process.exit(0);
}

const ALL = [...CLUBS.map((f, i) => ['clubs', i]), ...NATIONS.map((f, i) => ['nations', i])], TACS = [null, { shape:'attack' }, { shape:'defence', push:'left' }, { push:'flanks', style:'run' }, { push:'right', style:'kick' }], kinds = new Set(H.KINDS), idOf = a => (a.q === 'pen' ? any(['posts', 'corner', 'tap', 'scrum'].filter(c => c !== 'posts' || a.call.g)) : any(a.opts).id);

// 1. nobody asked
{
  let n = 0, same = 0, hidden = 0, own = 0, put = 0; const draws = rndCalls();
  for (let i = 0; i < 900; i++) {
    const [l, k] = ALL[(i*5) % ALL.length], x = at(l, k, i), tac = TACS[i % TACS.length], more = { knockout:i % 4 === 0, ...(i % 7 === 0 ? { from:0.3 + 0.6*rnd(), score:[7, 5], tries:[1, 1] } : null), levers:tac ? [{ e:0, h:1, side:0, tac }, { e:40, h:1, side:0, tac:{} }] : [] };
    const a = json(play(x, null, more)), b = play(x, () => null, more), c = play(x, (e, q) => q.a, more); n++; same += a === json(b); own += a === json(c); put += b.asks.length; hidden += !('asks' in JSON.parse(json(b))) && !Object.keys(b).includes('asks');
  }
  ok(same === n && own === n, `nobody asked, asked and left alone (${same}), and the match's own answer every time (${own}): the same match to the byte, of ${n}, clubs and nations, tactics, knockouts and matches finished from any moment`);
  ok(hidden === n && put > 4*n && rndCalls() === draws && !('asks' in play(at('clubs', 1), null)), `the questions are kept beside a match and are no part of it (${put} of them), none where nobody asks, and the game's own random number is never drawn`);
  // the penalties' calls as they were: the fingerprint is the build's before these (2ad0283), over sides made up here so nothing but the model moves it
  const h = createHash('sha256'); let z = 9; const R = () => { z = (Math.imul(z, 1103515245) + 12345) & 0x7fffffff; return z/0x80000000; }, one = l => l[Math.floor(R()*l.length)];
  const made = () => ({ row:Object.fromEntries(K.map(k => [k, 1 + Math.round(R()*8)/2])), home:R() < 0.3, ...(R() < 0.6 ? { men:[1, 2, 3, 4, 5, 6, 7].map(pos => ({ id:pos, pos, alt:0, sk:K.map(() => 20 + Math.floor(R()*80)), form:one([-1, 0, 1]), fit:one([0, 0, 1, 2]), rs:Math.floor(R()*8) })) } : null) });
  for (let i = 0; i < 1200; i++) { const a = made(), b = made(), said = [0, 1, 2, 3, 4, 5, 6].map(() => one([null, 'posts', 'corner', 'tap'])); let k = 0; h.update(json(H.model(a, b, { seed:i*7919 + 3, weak:one([null, 'left', 'right']), knockout:R() < 0.3, ask:(e, c, n, q) => (q && q !== 'pen' ? null : said[k++ % 7]) }))); }
  const PRINT = '5dce96a2ab396764cd8b6d0b', now = h.digest('hex').slice(0, 24); ok(now === PRINT, `a match with penalty calls in its log plays as it did in the version before: 1,200 of them to the byte (${now})`);
}

// 2 and 3. every number comes true, and each answer does what it says: one long run, every question answered at random
const THROUGH = [];
{
  const N = 36000, B = {}, add = (k, said, came) => { const y = (B[k] ||= [0, 0, 0]); y[0]++; y[1] += said; y[2] += came; }, bad = {}, no = k => { bad[k] = (bad[k] || 0) + 1; }, far = { short:[], open:[], hold:[] }, held = { short:[], open:[], hold:[] }, took = { wide:[], hold:[] }, fed = [0, 0]; let whole = 0, passes = 0;   // THROUGH: how a man through turned out, for 8
  for (let i = 0; i < N; i++) {
    const [l, k] = ALL[(i*5) % ALL.length], x = at(l, k, 50 + i), m = play(x, (e, c, now, q) => (q === 'pen' ? (rnd() < 0.6 ? null : idOf({ q, call:c })) : any(c.opts).id)), E = m.events;
    for (const a of m.asks) {
      const e = E[a.at] || {}, on = E[a.at - 1], n1 = E[a.at + 1] || {};
      if (a.q === 'pen') { if (on.k !== 'penalty' || on.s !== 0 || on.call !== a.call) no('a penalty hangs on its event'); if (a.said === 'scrum') { if (e.k !== 'scrum' || e.s !== 0 || Math.abs(e.x - Math.min(95, Math.max(5, on.x))) > 1) no('Scrum is packed at the mark'); fed[0]++; fed[1] += !(n1.k === 'turnover' && n1.s === 1 && n1.t === e.t); } continue; }
      if (a.q === 'scrum') {
        if (on.k !== 'scrum' || on.s !== 0 || on.h !== a.h) no('a scrum hangs on its event');
        const o = a.opts.find(z => z.id === a.said), k2 = o.side || 'hold'; if (e.s !== 0 || !['break', 'error', 'tackle'].includes(e.k)) no('a scrum called is run, never kicked'); if (o.n ? e.n !== o.n : e.n > 4) no('to the man called, or to shirts 1 to 4');
        add(`${k2}, a line break`, o.p/100, e.k === 'break'); let j = a.at, g = 0; if (e.k === 'tackle') { g = e.m; while (k2 === 'hold' && j < a.at + 2 && E[j + 1].k === 'tackle' && E[j + 1].s === 0) { j++; g += E[j].m; if (E[j].n > 4) no('to the man called, or to shirts 1 to 4'); } if (k2 === 'hold' && j < a.at + 2 && E[j + 1].k !== 'try') no('Keep Hold is three carries'); held[k2].push(g); }
        const f = E[j], f2 = E[j + 1] || {}; add(`${k2}, lost`, o.lost/100, f.k === 'error' || (f.k === 'tackle' && (f2.k === 'turnover' || (f2.k === 'penalty' && f2.s === 1))));
        if (e.k === 'break') far[k2].push(e.x + e.m >= 99 ? 100 - e.x : e.m); if (f.k === 'tackle') took[o.n ? 'wide' : 'hold'].push(f.t - on.t);
      } else {
        const [g, p] = a.opts; if (on.k !== 'break' || on.s !== 0 || on.n !== a.n) no('a man through hangs on his break'); if (p.n === a.n || ![6, 7].includes(p.n) || ![6, 7].every(n => n === a.n || n === p.n || a.n < 6)) no('the pass is to another man out wide');
        add(a.said ? 'Pass, a try' : 'Back Himself, a try', (a.said ? p.p : g.p)/100, e.k === 'try' && e.s === 0); if (a.said) { passes++; if (!['try', 'error', 'tackle'].includes(e.k) || e.n !== p.n || e.s !== 0) no('the pass goes to the man named'); add('Pass, dropped', p.drop, e.k === 'error'); }
        THROUGH.push([p.p - g.p, a.said ? 1 : 0, e.k === 'try' && e.s === 0 ? 5.9 : a.said ? (e.k === 'error' ? -ball(100 - on.x) : ball(e.x)) : ball(on.x)]);
      }
    }
    if (i % 9 === 0) { whole++; if (E.some(e => !kinds.has(e.k))) no('a kind of event nobody knows'); if (E.some(e => !(e.x >= 0 && e.x <= 100)) || E.some((e, q) => q && e.t < E[q - 1].t)) no('off the pitch, or out of order'); if (json(H.modelTally(E, [[[-1, 99]], [[-1, 99]]]).deeds) !== json(m.deeds) || sum(E.map(e => (e.p && e.s === 0 ? e.p : 0))) !== m.score[0]) no('the deeds and the score are the events\' own'); }
  }
  const off = Object.entries(B).map(([k, y]) => [k, y[1]/y[0], y[2]/y[0], y[0]]), out = off.filter(([k, a, b, n]) => Math.abs(a - b) > 0.01 + (k.includes('lost') ? 0.005 : 0)), told = off.sort().map(([k, a, b]) => `${k} ${pc(a)} came ${pc(b)}`).join(', ');
  ok(!out.length && off.length === 9 && off.every(o => o[3] > 9000), `every number comes true within 1 in 100, over ${N} matches: ${told}`);
  ok(!Object.keys(bad).length, `each answer does what it says, to the man it names, every event a known kind, on the pitch and in order, the deeds the events' own (${whole} matches whole, ${passes} passes)${Object.keys(bad).length ? ': ' + json(bad) : ''}`);
  ok(mean(far.open) > mean(far.short) + 6 && mean(held.short) > mean(held.open) + 6 && mean(held.hold) > 0 && mean(held.hold) < 6 && mean(took.hold) > 5*mean(took.wide), `a break goes ${mean(far.open).toFixed(0)} m down the open side and ${mean(far.short).toFixed(0)} down the short; stopped, ${mean(held.open).toFixed(1)} and ${mean(held.short).toFixed(1)}; Keep Hold makes ${mean(held.hold).toFixed(1)} and takes ${(mean(took.hold)*80).toFixed(1)} minutes against ${(mean(took.wide)*80).toFixed(1)}`);
  ok(Math.abs(fed[1]/fed[0] - Q.feed) < 0.015, `a scrum chosen at a penalty is kept ${pc(fed[1]/fed[0])}% of ${fed[0]}`);
}

// 4. who is asked when
{
  const run = i => { const [l, k] = ALL[(i*5) % ALL.length]; return play(at(l, k, 300 + i), (e, c, now, q) => (q === 'pen' ? (rnd() < 0.7 ? null : idOf({ q, call:c })) : rnd() < 0.2 ? null : any(c.opts).id)); }, up = m => m.asks.filter(a => H.watchAsk(m, a.at)), n = { key:[], every:[] }, bad = {}, no = k => { bad[k] = (bad[k] || 0) + 1; }; let led = 0;
  for (let i = 0; i < 1500; i++) {
    const m = run(i); st.calls = 0; if (up(m).length) no('Full Auto'); st.calls = 2; const every = up(m); if (every.length !== m.asks.length) no('Every Moment, each one'); n.every.push(every.length); for (let e = 1; e <= m.events.length; e += 7) if (!!H.watchAsk(m, e) !== m.asks.some(a => a.at === e)) no('only where there is a question');
    st.calls = 1; const key = up(m); n.key.push(key.length); let last = -99, k = 0;
    for (const a of m.asks) { const on = key.includes(a), free = a.at - last >= 8 && k < 7; if (a.led) led++; if (on !== (a.led || free)) no('Key Moments: 8 events apart, 7 at the most, but for the two let through'); if (on) { last = a.at; k++; } }
    for (const a of m.asks) if (a.led !== (m.asks.some(b => b.at === a.at - 1 && (a.q === 'scrum' ? b.q === 'pen' && b.said === 'scrum' : a.q === 'through' && b.q === 'scrum' && b.said)))) { if (a.q !== 'pen') no('let through: the scrum chosen at a penalty, a man through straight from a scrum called'); }
  }
  const q = (L, p) => L.slice().sort((a, b) => a - b)[Math.floor(p*(L.length - 1))]; ok(!Object.keys(bad).length && led > 300, `Full Auto nobody, Every Moment each one, Key Moments spaced and capped, ${led} let through${Object.keys(bad).length ? ': ' + json(bad) : ''}`);
  // how many a match, as a coach plays it: read well
  const c = { key:[], every:[], none:0 }; for (let i = 0; i < 1500; i++) { const x = at('clubs', i, 700); st.calls = 1; c.key.push(up(play(x, spaced(read))).length); st.calls = 2; c.every.push(up(play(x, ask(read, x.g))).length); } ok(mean(c.key) > 4.3 && mean(c.key) < 5.8 && q(c.key, 0.1) >= 3 && q(c.key, 0.9) <= 8 && mean(c.every) > 5.5 && mean(c.every) < 7.5, `how many a match: Key Moments ${mean(c.key).toFixed(1)} (${q(c.key, 0.1)} to ${q(c.key, 0.9)}), Every Moment ${mean(c.every).toFixed(1)} (${q(c.every, 0.1)} to ${q(c.every, 0.9)})`);
  // the same questions again, whatever has been answered since
  let same = 0, t = 0; for (let i = 0; i < 250; i++) { const x = at('clubs', i, 90), m = play(x, (e, c2, now, q2) => (q2 === 'pen' ? null : any(c2.opts).id)), log = m.asks.map(a => [a.at, a.said]), k = Math.floor(rnd()*m.asks.length), b = play(x, e => (log.slice(0, k).find(z => z[0] === e) || [])[1] || null), show = l => json(l.map(a => [a.q, a.at, a.d, Math.round(a.x), a.led, (a.opts || []).map(o => [o.id, o.p])])); t++; same += show(m.asks.slice(0, k + 1)) === show(b.asks.slice(0, k + 1)); } ok(same === t, `what is asked follows from the log and what was shown: ${same} of ${t} the same questions and numbers with only the first few answers known`);
  st.kids = true; st.diff = 0; st.calls = 2; const m = run(3); ok(m.asks.length > 0 && !up(m).length, 'Kids: never asked'); st.kids = false; st.diff = 1;
  const s = { left:0, right:0 }, was = rndCalls(); let turned = 0; for (let i = 0; i < 8000; i++) { const a = H.shortSide(i*2654435761 >>> 0, 20 + (i % 90)); s[a]++; turned += a !== H.shortSide(i*2654435761 >>> 0, 21 + (i % 90)); } ok(Math.abs(s.left - 4000) < 180 && Math.abs(turned - 4000) < 180 && rndCalls() === was, `the short side is the left as often as the right (${pc(s.left/8000)}%), one scrum's no guide to the next, and draws nothing`);
}

// 5. the card, on a real job with its scout's report
{
  const bad = {}, no = k => { bad[k] = (bad[k] || 0) + 1; }, TAGS = ['quick', 'hands', 'fresh', 'weak', 'star', 'seen'], keys = (o, l) => Object.keys(o).sort().join() === l.split(' ').sort().join(), seen = { pen:0, scrum:0, through:0, weak:0, risky:0 }; st.calls = 2;
  const tagged = (o, why, ids, known) => { const best = why.filter(t => t.v && (t.id !== 'weak' || known)).map(t => Math.abs(t.v)).sort((a, b) => b - a).slice(0, 2); if (o.tags.length !== best.length || o.tags.some((t, i) => Math.abs(t.v) !== best[i] || !Number.isInteger(t.v) || !ids.includes(t.id) || (t.id === 'star') !== ('t' in t) || (t.t && !['burst', 'handoff'].includes(t.t)))) no('the two biggest reasons'); if (!Number.isInteger(o.p) || o.p < 1 || o.p > 95) no('a whole per cent'); };
  for (const seed of [4, 41, 52, 63, 74, 85]) {
    const j = seed % 2 ? club('ENG', seed, 2) : nation('ENG', 'men', seed, 1), tip = H.tacTip(j); let m = H.watchStart();
    for (let e = 1; e <= m.events.length; e++) {
      const a = H.watchAsk(m, e); if (!a) continue; const on = m.events[e - 1], v = H.watchView(m.events, e).score, own = m.asks.find(z => z.at === e); seen[a.q]++;
      if (json(JSON.parse(json(a))) !== json(a) || a.at !== e || a.d !== v[0] - v[1] || !Number.isInteger(a.x)) no('its event, your lead, whole metres');
      if (a.q === 'pen') { if (!keys(a, 'q at x d call opts') || a.call !== on.call || Math.abs(a.x - (100 - on.x)) > 5 || a.opts.map(o => o.id).join() !== (on.call.g ? 'posts,corner,tap,scrum' : 'corner,tap,scrum') || a.opts.filter(o => o.own).map(o => o.id).join() !== on.call.a) no('a penalty\'s'); }
      else if (a.q === 'scrum') { const [L, h, R] = a.opts; if (!keys(a, 'q at x d short opts') || a.x !== 100 - on.x || !keys(h, 'id p tags') || h.id !== 'hold' || json(h.tags) !== '[{"id":"safe"}]' || ![L, R].every(o => keys(o, 'id n p side risky tags')) || L.id !== 'left' || L.n !== 6 || R.id !== 'right' || R.n !== 7 || L.side === R.side || (a.short === 'left' ? L : R).side !== 'short') no('a scrum\'s'); if (a.short !== H.shortSide(H.seedFor(j, j.live.kind, j.live.round), e)) no('the short side by the scrum\'s place');
        [L, R].forEach((o, i) => { const z = own.opts[2*i]; tagged(o, z.why, TAGS, !!tip); if (o.risky !== (z.lost - own.opts[2 - 2*i].lost >= 6) || (o.risky && o.side !== 'open')) no('Riskier where it is lost clearly more often'); seen.risky += o.risky; seen.weak += o.tags.some(t => t.id === 'weak'); }); }
      else { const [g, p] = a.opts; if (!keys(a, 'q at x d n from opts') || a.n !== on.n || g.id !== 'go' || g.n !== a.n || p.id !== 'pass' || p.n === a.n || !a.opts.every(o => keys(o, 'id n p tags')) || Math.abs(a.from + a.x - 100) > 1 || (on.tk ? Math.abs(a.from + on.m - on.x) > 1 : a.from !== on.x)) no('a man through\'s'); a.opts.forEach((o, i) => tagged(o, own.opts[i].why, ['near', 'far', ...TAGS], true)); if (g.p < 15 || g.p > 85) no('a real question'); }
      H.watchCall(idOf(a), e); m = H.watchMatch();
    }
    H.watchFinish();
  }
  ok(!Object.keys(bad).length && seen.scrum > 5 && seen.through > 5 && seen.weak > 0 && seen.risky > 5, `every card's shape, man, number and reasons (${json(seen)})${Object.keys(bad).length ? ': ' + json(bad) : ''}`);
  C.job = null; C.mode = false; H.set(null); let named = 0, there = 0; for (let i = 0; i < 80; i++) { const m = play(at('clubs', i, 5), () => null); for (const a of m.asks) if (a.q === 'scrum') { there += a.opts.some(o => o.why.some(t => t.id === 'weak')); named += H.watchAsk(m, a.at).opts.some(o => o.tags.some(t => t.id === 'weak')); } } ok(there > 40 && !named, `their weak side is in the number (${there} scrums) and never named where no scout's report has it`);
  // each reason is worth what it says
  const first = (x, more) => play(x, () => null, more).asks.find(a => a.q === 'scrum'), of = (a, id) => a.opts.find(o => o.id === id), tag = (o, id) => (o.why.find(t => t.id === id) || { v:0 }).v; let n = 0, out = 0; const lift = { quick:[], tired:[], other:[] };
  for (let i = 0; i < 260; i++) { const x = at('clubs', i, 11), a = first(x, { weak:'right' }), b = first(x, { weak:null }), c = first(x, { weak:'left' }); if (!a) continue; n++;
    if (Math.abs(of(a, 'left').p - of(b, 'left').p - tag(of(a, 'left'), 'weak')) > 1 || Math.abs(of(c, 'left').p - of(b, 'left').p - tag(of(c, 'left'), 'weak')) > 1 || !(of(a, 'left').p > of(c, 'left').p) || !(of(a, 'right').p < of(c, 'right').p)) out++;
    const men = f => ({ ...x, f:{ ...x.f, a:{ ...x.f.a, men:x.f.a.men.map((q, k) => (k === 6 ? f(q) : q)) } } }), fast = first(men(q => ({ ...q, sk:q.sk.map((v, k) => (k === 0 ? Math.min(99, v + 12) : v)) }))), slow = first(men(q => ({ ...q, fit:2, rs:9 }))), was = first(x); if (fast && fast.at === was.at) { lift.quick.push(of(fast, 'right').p - of(was, 'right').p); lift.other.push(of(fast, 'left').p - of(was, 'left').p); } if (slow && slow.at === was.at && was.t > 0.25) lift.tired.push(of(slow, 'right').p - of(was, 'right').p); }
  ok(n > 150 && !out, `their weak side adds what it says, their strong side takes it (${n} scrums)`); ok(mean(lift.quick) > 3 && Math.abs(mean(lift.other)) < 1.5 && mean(lift.tired) < -2, `a quicker No. 7 lifts Right by ${mean(lift.quick).toFixed(1)} and Left by ${mean(lift.other).toFixed(1)}; the same man Spent and nine starts in a row, Right ${mean(lift.tired).toFixed(1)}`);
  { let once = 0, bit = 0, clean = 0; for (let i = 0; i < 400; i++) { const m = play(at('clubs', i, 21), (e, c, now, q) => (q === 'scrum' ? 'left' : null)), L = m.asks.filter(a => a.q === 'scrum'); L.forEach((a, k) => { if (!k) return; once++; bit += tag(of(a, 'left'), 'seen') < 0; clean += tag(of(a, 'right'), 'seen') === 0; }); } ok(once > 150 && bit === once && clean === once, `called that way before, they expect it, and only that way (${once})`); }
  { const g = [-15, 15].map(l => { const w = [], h = [], b = []; for (let i = 0; i < 2200; i++) for (const a of play(at(l, i, 31), () => null).asks) { if (a.q === 'scrum') { w.push(a.opts[0].p, a.opts[2].p); h.push(a.opts[1].p); } else if (a.q === 'through') b.push(a.opts[1].p); } return [mean(w), mean(h), mean(b)]; }); ok(Math.abs(g[0][0] - g[1][0]) < 1 && Math.abs(g[0][2] - g[1][2]) < 2 && g[1][1] > g[0][1] + 1, `the gap between the squads is in no wing's number: ${g[0][0].toFixed(1)} for a side 15 worse on the cards, ${g[1][0].toFixed(1)} for one 15 better (Pass ${g[0][2].toFixed(0)} and ${g[1][2].toFixed(0)}; Keep Hold, any carry's odds, ${g[0][1].toFixed(1)} and ${g[1][1].toFixed(1)})`); }
  // tactics changed while it is up: the numbers drawn again, from the match as it then is
  { let k = 0, up = 0, down = 0, stay = 0, t = 0; for (let s = 1; s <= 40 && k < 12; s++) { club('ENG', s*13, 1); let m = H.watchStart(); for (let e = 1; e <= m.events.length; e++) { const a = H.watchAsk(m, e); if (!a || a.q === 'pen') continue; const ps = () => H.watchAsk(H.watchMatch(), e).opts.map(o => o.p), was = a.opts.map(o => o.p); H.watchTac('shape', 'attack', e); const att = ps(); H.watchTac('shape', 'defence', e); const def = ps(); if (a.q === 'scrum') { k++; up += att.every((p, i) => p > was[i]); down += def.every((p, i) => p < was[i]); } else { t++; stay += json(att) === json(was) && json(def) === json(was); } H.watchTac('shape', 'neutral', e); break; } H.get(); (C.job || H.get()).live = null; } ok(k >= 8 && up === k && down === k && stay === t, `a shape changed while a scrum's card is up: all three numbers up for Attack and down for Defence (${up}, ${down} of ${k}); a man through's as they were (${stay} of ${t})`); }
}

// 6. what was shown stands, the calls are kept, and a match opened again or finished there is the match played on
{
  const bad = {}, no = k => { bad[k] = (bad[k] || 0) + 1; }, job = () => C.job || H.get(), strip = m => json(m.events), list = m => { const out = []; for (let e = 1; e <= m.events.length; e++) { const a = H.watchAsk(m, e); if (a) out.push(a); } return json(out); }; let calls = 0, opened = 0, games = 0; const kindsOf = new Set();
  for (const [start, mode] of [[() => club('ENG', 41, 4), 2], [() => club('FRA', 6, 1), 1], [() => club('NZL', 23, 7), 2], [() => nation('ENG', 'men', 5), 2], [() => nation('FRA', 'women', 12, 2), 1], [() => nation('JPN', 'men', 9, 1), 2], [() => club('WAL', 30, 2), 1]]) {
    start(); st.calls = mode; let m = H.watchStart(); const saves = [], log = []; games++;
    for (let e = 1; e <= m.events.length; e++) {
      const a = H.watchAsk(m, e); if (!a) continue; const was = m, id = idOf(a), own = a.q === 'pen' ? a.call.a : a.q === 'through' ? 'go' : null, lv = json(job().live.w.lv);
      if (H.watchCall('left', e - 1) || H.watchCall('nonsense', e) || H.watchCall(a.q === 'pen' ? 'hold' : 'tap', e) || (a.q !== 'through' && H.watchCall('pass', e))) no('only an answer to the question up');
      if (!H.watchCall(id, e)) no('the call made'); calls++; m = H.watchMatch(); if (id !== own) { log.push(a.q === 'pen' ? { e, c:id } : { e, q:a.q, c:id }); kindsOf.add(a.q + ' ' + id); if (H.watchCall(id, e)) no('never twice'); } if (json(job().live.w.cl || []) !== json(log)) no('each with its own question, and only what is not the match\'s own'); if (json(job().live.w.lv) !== lv) no('no tactics change');
      const k = a.q === 'through' ? e - 1 : e; if (json(was.events.slice(0, k)) !== json(m.events.slice(0, k))) no('what was shown stands'); if (a.q === 'through') { const [p, q] = [was.events[k], m.events[k]].map(({ t, h, k:kind, s, n, d }) => json([t, h, kind, s, n, d])); if (p !== q) no('the man who went through, and when'); } if (id === own && strip(was) !== strip(m)) no('the match\'s own answer changes nothing');
      H.watchMark(e); X.save(); saves.push([memory['tryline.v1'], strip(m), json(m.score), list(m)]);
    }
    const f = H.watchFinish(); if (json([f.us, f.them]) !== json(m.score)) no('Finish Now is the match as called');
    for (const [saved, ev, score, asked] of saves) { opened++; C.job = null; C.mode = false; H.set(null); H.setLast(null); X.restore(JSON.parse(saved)); if (C.job) C.mode = true; const b = H.watchMatch(); if (!b || strip(b) !== ev || list(b) !== asked) { no('opened again, the same match and the same questions'); continue; } H.liveLoad(); C.liveLoad(); const c = H.last(); if (!c || json([c.us, c.them]) !== score || job().live) no('left there, it is finished as it would have been played on'); }
    C.job = null; C.mode = false; H.set(null);
  }
  ok(!Object.keys(bad).length && calls > 25 && kindsOf.size >= 7, `${games} matches, ${calls} calls (${[...kindsOf].sort().join(', ')}): what was shown stands, each kept with its question, ${opened} opened again after a call the same match, the same questions, the same result${Object.keys(bad).length ? ': ' + json(bad) : ''}`);
  // a log that is not one
  const W = { m0:0, lv:[], ht:null, at:90 }, clean = cl => (H.watchClean({ ...W, cl }) || {}).cl, good = [{ e:4, c:'scrum' }, { e:5, q:'scrum', c:'hold' }, { e:6, q:'through', c:'pass' }, { e:20, q:'scrum', c:'left' }, { e:31, c:'tap' }];
  ok(json(clean(good)) === json(good) && json(clean([{ e:4, q:'scrum', c:'right', x:1 }])) === '[{"e":4,"q":"scrum","c":"right"}]' && !('cl' in H.watchClean(W)), 'the log reads back, nothing else in it');
  const odd = [['scrum', 'posts'], ['scrum', 'pass'], ['scrum', 'scrum'], ['through', 'go'], ['through', 'left'], ['pen', 'tap'], ['x', 'left'], [null, 'tap'], [7, 'left'], ['toString', 'left'], ['__proto__', 'pass'], [['scrum'], 'left']].map(([q, c]) => ({ e:4, q, c })).concat([{ e:4, c:'left' }, { e:4, c:'hold' }, { e:0, q:'scrum', c:'left' }, { e:2.5, q:'scrum', c:'left' }, { e:5001, q:'scrum', c:'left' }, { e:'4', q:'scrum', c:'left' }, { e:-3, q:'through', c:'pass' }, { q:'scrum', c:'left' }, { e:4, q:'scrum' }, null, 'left', 4]);
  ok(odd.every(x => !clean([x])) && json(clean([good[1], { e:5, q:'through', c:'pass' }, { e:3, c:'tap' }, good[2]])) === json([good[1], good[2]]) && !clean('left') && !clean({ e:4 }), `${odd.length} odd ones refused, and any out of order or twice at one event`);
  // a call where there is no such question is no call: the match is Instant's
  { club('ENG', 41, 4); st.calls = 2; const m = H.watchStart(), a = m.asks.find(z => z.q === 'scrum') || m.asks[0], w = job().live.w; w.cl = [{ e:a.at, ...(a.q === 'scrum' ? { q:'through', c:'pass' } : { q:'scrum', c:'left' }) }, { e:a.at + 1, q:'scrum', c:'left' }]; const b = H.watchMatch(); ok(m.asks.some(z => z.at === a.at + 1) || strip(b) === strip(m), 'a call in the log with no such question at its event is passed over'); job().live = null; C.job = null; C.mode = false; H.set(null); }
}

// 7. what your calls brought
{
  const END = ['ko', 'kick', 'out', 'error', 'wide', 'miss', 'half', 'full', 'golden', 'conv', 'goal'], bad = {}, no = k => { bad[k] = (bad[k] || 0) + 1; }; let n = 0, scored = 0, all = 0, told = 0;
  for (let i = 0; i < 500; i++) {
    const x = at('clubs', i, 61), m = play(x, (e, c, now, q) => (q === 'pen' ? (rnd() < 0.5 ? null : idOf({ q, call:c })) : rnd() < 0.15 ? null : any(c.opts).id)), W = { cl:m.asks.filter(a => a.said && !(a.q === 'pen' && a.said === a.call.a)).map(a => ({ e:a.at, ...(a.q === 'pen' ? null : { q:a.q }), c:a.said })) }, r = H.watchCredit(m, W); n++;
    // counted another way: the call whose attack it is, carried along event by event
    let cur = null; const pts = new Map(W.cl.map(z => [z.e, 0])), from = new Map(); m.events.forEach((e, k) => { if (e.p && e.s === 0) { if (cur != null) { pts.set(cur, pts.get(cur) + e.p); scored += e.k !== 'conv'; } from.set(k + 1, cur); all += e.k !== 'conv'; } if (e.s !== 0 || END.includes(e.k)) cur = null; const c = W.cl.find(z => z.e === k + 1); if (c) cur = c.e; });
    if (r.calls.length !== W.cl.length || r.calls.some(c => c.pts !== pts.get(c.at)) || r.pts !== sum([...pts.values()]) || r.pts > m.score[0]) no('a score is the last call\'s in its attack, counted once');
    if (r.best ? !r.calls.includes(r.best) || !r.best.pts : r.calls.some(c => c.pts)) no('the one that mattered most brought points'); for (const [k, c] of from) { const g = H.watchCredited(m, k, W); if ((g ? g.at : null) !== c) no('a score names its call'); told += !!g; } if (H.watchCredited(m, 1, W) || H.watchCredited(m, 0, W)) no('nothing else does');
    for (const c of r.calls) { const a = m.asks.find(z => z.at === c.at), o = (a.opts || []).find(z => z.id === c.c); if (json(Object.keys(c)) !== '["at","q","c","n","side","mins","d","pts","tries","by"]' || c.n !== ((o && o.n) || null) || c.side !== ((o && o.side) || null) || c.d !== a.d || c.q !== a.q || !(c.mins >= 0 && c.mins <= 90) || (c.tries > 0) !== (c.by != null)) no('what it says of a call'); }
    const half = Math.floor(m.events.length/2), h = H.watchCredit(m, W, half), late = r.calls.filter(c => c.at <= half); if (h.calls.length !== late.length || h.pts > r.pts || json(h.calls.map(c => c.at)) !== json(late.map(c => c.at))) no('as shown so far');
  }
  ok(!Object.keys(bad).length && scored > 300, `${n} matches: ${scored} of your ${all} scores came in a call's attack, ${told} told as they came, each once${Object.keys(bad).length ? ': ' + json(bad) : ''}`);
  // which mattered most: a try to go ahead late, not one more at 30 up nor one at 30 down
  const E = (t, k, s, p) => ({ t, h:t < 0.5 ? 1 : 2, k, s, n:7, x:60, ...(p ? { p } : null) }), made = (d1, d2, d3) => { const ev = [E(0.2, 'scrum', 0), E(0.21, 'break', 0), E(0.21, 'try', 0, 5), E(0.6, 'scrum', 0), E(0.61, 'try', 0, 5), E(0.95, 'scrum', 0), E(0.96, 'try', 0, 5)]; return H.watchCredit({ events:ev, asks:[[1, d1], [4, d2], [6, d3]].map(([z, d]) => ({ q:'scrum', at:z, d, opts:[{ id:'right', n:7, side:'open' }] })) }, { cl:[1, 4, 6].map(e => ({ e, q:'scrum', c:'right' })) }).best.at; };
  ok(made(0, 3, -4) === 6 && made(-2, 20, 30) === 1 && made(0, -3, -30) === 4, 'the one that mattered most is the one that moved the match most: late and close, never one at 30 up or down'); ok(H.watchCredit(play(at('clubs', 3), () => null), { cl:[] }).best === null && H.watchCredit(play(at('clubs', 3), () => null), null).pts === 0, 'none made, none said');
}

// 8. a man through
{
  let n = 0, right = 0, pass = 0; for (let i = 0; i < 6000; i++) { const x = at('clubs', i, 77); for (const a of play(x, (e, c, now, q) => (q === 'pen' ? pen(c, now) : null)).asks) if (a.q === 'through') { const [g, p] = throughWorth(a, { x:100 - a.x, d:a.d, t:a.t, g:x.g }); n++; pass += p > g; right += (p > g) === (a.opts[1].p > a.opts[0].p); } }
  ok(right/n >= 0.8 && pass/n >= 0.3 && pass/n <= 0.7, `a man through, ${n} of them: the bigger number is the better answer ${pc(right/n, 0)} times in 100, Pass ${pc(pass/n, 0)} and Back Himself ${pc(1 - pass/n, 0)}`);
  const cut = f => { const g = [0, 1].map(w => THROUGH.filter(z => f(z[0]) && z[1] === w).map(z => z[2])), se = Math.sqrt(sum(g.map(l => sum(l.map(v => (v - mean(l))**2))/l.length/l.length))); return [mean(g[1]) - mean(g[0]), se, g[0].length + g[1].length]; }, up = cut(d => d >= 8), dn = cut(d => d <= -8); ok(up[0] > 2*up[1] && dn[0] < -2*dn[1], `and so it came: with Pass 8 or more the bigger, passing was worth ${up[0].toFixed(2)} points more by the end of the play (${up[2]}); with Back Himself, ${(-dn[0]).toFixed(2)} fewer (${dn[2]})`);
}

// 9. what they are worth, over the penalties called well: the direction on this many (DEEP=1 has the size, on every line)
{
  const N = 16000, names = ['penalties alone', 'read well', 'read by eye', 'the bigger number', 'the open side', 'keep hold'], r = against('clubs', names, N, null, 3000), w = r['read well'], told = names.slice(1).map(k => `${k} ${plus(r[k])}`).join(', ');
  ok(w.d > 3*w.se && w.d < 5 && r['read by eye'].d > 1 && names.slice(3).every(k => r[k].d < w.d - 0.8), `on real clubs' fixtures, wins in 100 over the penalties called well (${N} matches, ${(2*w.se).toFixed(1)} either way): ${told}`);
}
console.log(`Coach decisions: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

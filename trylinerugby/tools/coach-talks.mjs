// Head Coach v2, Stage 3 (the owner's decisions of 21 Dec 2026; the plan's PR 1, docs/head-coach/Club mode plan.md): the half-time team
// talk, the full-time words and the coaching's part in growth. Headless through the game's own calls (tools/harness.mjs), then in Chromium
// where Playwright is installed:
//   1. every choice can backfire: Keep Going, Lift It and Not Good Enough at half time, Praise, Demand More and A Quiet Word at full time,
//      each drawn over many fixtures whether it suits the moment or not; the wrong one backfires more often than the right one
//   2. praise straight after praise counts for half, and so does a second quiet word in a row with the same player, also in played Tests
//      one after another, the half-time talk between them never resetting it
//   3. the mood cap: a talk, the carry from the last full-time words and the squad's own mood together never move an ability more than
//      HC.mood (0.04) from the side with no mood at all, in a played Test, in a Test finished without you and at the extremes
//   4. growth is speed, not ceiling: a young player started under Play grows faster, never past his potential or the cap, and in the end
//      no higher than one who was not; Instant adds nothing, Watch half what Play does
//   5. the four-year gate: Play >= Watch >= Instant in the coaching's part of the squad's growth (dc), the first seven's mean Overall
//      never behind Instant by more than the runs' spread and Play less Instant at most 3 points, over 32 seeds
//   6. Kids: the talks and the words work, no start counts for growth, the rate is today's
//   7. old saves: a job and players from before Stage 3 load with the defaults, the rest as it was; the save holds the new keys
//   8. the words: no money word (coach.mjs section 9's own list, "bonus" in it), nothing gendered (sides.mjs section 15's list), no em dash,
//      every new phrase in French, Spanish, Italian and Japanese
//   9. the screens (headless): the break card's talk held for a moment as it comes up (careerTapEarly), then given; the result's Full-Time
//      Talk after a played Test and never after Instant; the close season's Progress list and a player's year on his sheet
//  10. in Chromium: a controller reaches the half-time talk and the full-time words, A Quiet Word's list of the seven, Escape and B close
//      it; a tap on a talk button as the card comes up is held; the new panels fit at 844x390, 667x375 and 568x320 with no page errors
// node tools/coach-talks.mjs        (SEED=11 unless set; VERBOSE=1 lists every check; NO_BROWSER=1 skips part 10). Exits 1 on any failure.
process.env.SEED ??= '11';
import fs from 'node:fs';
const { T, reseed, bot } = await import('./harness.mjs');
const U = T.coach, X = T.teams, D = T.debug, $ = id => document.getElementById(id), M = () => T.M;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
{ let now = Date.UTC(2026, 11, 21); Date.now = () => (now += 997); }
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const pct = (a, n) => Math.round(100*a/n) + '%';
const st = D.settings(); st.played = 99; st.kids = false; st.diff = 1;
const HC = U.HC, KEYS = U.KEYS;

/* A Test played by the harness's bot to its half-time break (src/movement.js endHalf), the checkpoint written. */
function toHalf(nat = 'ENG', seed = 5, quick = false) {
  U.end(); U.start({ nat, cat:'men', seed }); U.announce();
  return nextHalf(quick);
}
/* The job's next Test kicked off and played to half time, the job as it stands. */
function nextHalf(quick = false) {
  if (!U.playGo()) return false;
  if (quick) { M().score = [10, 5]; M().tries = [2, 1]; T.arcade.endHalf(); return M().phase === 'break' && M().half === 1; }   // Kids: the whistle at once (the harness's bot does not play Kids' kicks)
  for (let n = 0; n < 400000 && M().half === 1 && M().phase !== 'break'; n++) {
    if (M().phase === 'menu' && !$('m-pen').hidden) { ($('p-goal').disabled ? $('p-tap') : $('p-goal')).click(); continue; }   // the penalty card answered
    bot(0); T.update(T.STEP);
  }
  return M().phase === 'break' && M().half === 1;
}
/* On to full time, the bot playing; the penalty card answered as it comes. */
function toEnd(quick = false) {
  $('br-go').click();
  if (quick) { M().half = 2; M().score = [17, 12]; M().tries = [3, 2]; T.arcade.endHalf(); return M().over; }
  for (let k = 0; k < 400000 && !M().over; k++) {
    if (M().phase === 'menu' && !$('m-pen').hidden) { ($('p-goal').disabled ? $('p-tap') : $('p-goal')).click(); continue; }
    bot(0); T.update(T.STEP);
  }
  return M().over;
}
const sideOf = (men, c, mood) => U.blendOf(men, c, mood);
const maxGap = (a, b) => Math.max(...KEYS.map(k => Math.abs(a[k] - b[k])));

// 1 and 2 and 3 at half time, in a played Test: the real hcHalfTalk over many fixtures (the job's seed moves the fixture's own draw)
{
  ok(toHalf(), `a Test played by the bot to half time (${M().score.join('-')})`);
  const H = M().hc, hc = U.get(), men = H.ids.map(id => U.man(hc, id)), c = U.man(hc, H.c);
  const kick0 = { ...M().nat[0] }, mood0 = H.mood, live0 = JSON.stringify(hc.live), seed0 = hc.seed, talk0 = JSON.stringify(hc.talk), kickNat0 = H.kickNat ? { ...H.kickNat } : null;
  ok(U.halfTalkOn() && !$('br-talk').hidden, 'half time in a Head Coach Test you play: the talk is open and on the break card');
  ok(maxGap(M().nat[0], sideOf(men, c, mood0)) < 1e-9, `the side at kick-off is the seven blended with the mood it kicked off with (${mood0})`);
  const reset = () => { M().nat[0] = { ...kick0 }; H.mood = mood0; H.talk = null; hc.live = JSON.parse(live0); hc.talk = JSON.parse(talk0); hc.seed = seed0; if (kickNat0) H.kickNat = { ...kickNat0 }; };
  const MARGIN = { keep:{ right:3, even:-4, wrong:-12 }, lift:{ right:-3, even:-20, wrong:17 }, demand:{ right:-9, even:-2, wrong:6 } };
  const tally = {};
  let worst = 0, kickerKept = true, liveKept = true, n = 0;
  for (const id of Object.keys(U.HALF)) for (const [fit, margin] of Object.entries(MARGIN[id])) {
    const t = tally[id + ' ' + fit] = { up:0, down:0, none:0, n:0 };
    for (let i = 0; i < 300; i++) {
      reset(); hc.seed = 5000 + i; M().score = margin >= 0 ? [margin + 7, 7] : [7, 7 - margin];
      const r = U.halfTalk(id); if (!r) { ok(false, `${id} ${fit}: the talk given`); break; }
      n++; t.n++; t[r.out > 0 ? 'up' : r.out < 0 ? 'down' : 'none']++;
      if (r.fit !== fit) ok(false, `${id} at ${margin}: ${r.fit}, wanted ${fit}`);
      worst = Math.max(worst, maxGap(M().nat[0], sideOf(men, c, 0)));
      if (Math.abs(maxGap(M().nat[0], sideOf(men, c, H.mood))) > 1e-9) ok(false, `${id} ${fit} ${i}: the side after the talk is the seven blended with its new mood`);
      if (H.kickNat && Math.abs(H.kickNat.kicking - kickNat0.kicking) > 1e-12) kickerKept = false;
      if (Math.abs(hc.live.hm - H.mood) > 1e-12 || maxGap(U.sideFor(hc, U.ahead(hc), hc.live.s, hc.live.hm), M().nat[0]) > 1e-9) liveKept = false;
    }
  }
  for (const [k, t] of Object.entries(tally)) ok(t.down > 0 && t.up > 0, `half time, ${k}: it can backfire (${t.up} up, ${t.down} down, ${t.none} nothing in ${t.n})`);
  for (const id of Object.keys(U.HALF)) ok(tally[id + ' wrong'].down > tally[id + ' right'].down*2 && tally[id + ' right'].up > tally[id + ' wrong'].up*2, `half time, ${id}: the wrong moment backfires far more often (${pct(tally[id + ' wrong'].down, 300)} against ${pct(tally[id + ' right'].down, 300)}) and lands far less (${pct(tally[id + ' wrong'].up, 300)} against ${pct(tally[id + ' right'].up, 300)})`);
  ok(worst <= HC.mood + 1e-9, `the mood cap: ${n} half-time talks, no ability ever more than ${HC.mood} from the side with no mood (worst ${Math.round(worst*10000)/10000})`);
  ok(kickerKept, 'the goal kicker keeps his own Kicking through the talk');
  ok(liveKept, 'the checkpoint keeps the mood the second half is played with (hc.live.hm), so a Test left after the talk is finished with the same side');
  // the same words in the same Test land the same way
  reset(); hc.seed = 777; M().score = [7, 14]; const a = U.halfTalk('lift'); reset(); hc.seed = 777; M().score = [7, 14]; reseed(99); const b = U.halfTalk('lift');
  ok(a && b && a.out === b.out && a.d === b.d, `the same talk in the same Test lands the same way whatever was drawn before (${a && a.out})`);
  // only once, only at half time
  ok(U.halfTalk('keep') === null, 'one talk a half: a second is refused');
  // 2. Keep Going straight after praise counts for half
  let half = 0, full = 0, twiceSeen = 0;
  for (let i = 0; i < 200; i++) {
    reset(); hc.seed = 9000 + i; M().score = [14, 7]; const r1 = U.halfTalk('keep'); if (r1.out) full = Math.max(full, Math.abs(r1.d));
    reset(); hc.seed = 9000 + i; M().score = [14, 7]; hc.talk.last = 'praise'; const r2 = U.halfTalk('keep'); if (r2.twice) twiceSeen++; if (r2.out) half = Math.max(half, Math.abs(r2.d));
  }
  ok(twiceSeen === 200 && full > 0 && half > 0 && Math.abs(half - full/2) < 1e-9, `Keep Going straight after praise counts for half (${half} against ${full}) and says so`);
  // the mood cap at the extremes: every player in form, the carry and the talk all at their most
  const bare = () => U.blendOf(U.sheet(hc).xi.map(id => U.man(hc, id)), U.man(hc, U.sheet(hc).c), 0);   // the same players, the same form, no mood at all
  reset(); for (const m of men) m.form = 1; hc.talk.v = 1; const top = U.blend(hc, U.sheet(hc), 9), none = bare(), topK = U.blend(hc, U.sheet(hc));
  reset(); for (const m of men) m.form = -1; hc.talk.v = -1; const low = U.blend(hc, U.sheet(hc), -9), none2 = bare(), lowK = U.blend(hc, U.sheet(hc));
  ok(maxGap(top, none) <= HC.mood + 1e-9 && maxGap(low, none2) <= HC.mood + 1e-9 && maxGap(topK, none) <= HC.mood + 1e-9 && maxGap(lowK, none2) <= HC.mood + 1e-9 && Math.abs(U.moodNow(hc, U.sheet(hc))) <= 1, `stacked to the extreme either way (every player in form or out of it, the carry and the talk at their most), the mood still moves no ability more than ${HC.mood} (${Math.round(maxGap(top, none)*1e4)/1e4}, ${Math.round(maxGap(low, none2)*1e4)/1e4})`);
  for (const m of men) m.form = 0;
  // a Test left after its talk: finished without you with it, held to the cap too
  reset(); hc.live.hm = 7; const cl = U.clean(JSON.parse(JSON.stringify(hc))).live;
  ok(cl.hm === 1 && U.clean({ ...JSON.parse(JSON.stringify(hc)), live:{ ...hc.live, hm:'x' } }).live.hm === undefined, 'the checkpoint\'s half-time mood is cleaned as it loads (held to 1, a broken one dropped)');
  const f = U.ahead(hc), s = U.sheet(hc), side = U.sideFor(hc, f, s, 7);
  ok(maxGap(side, U.blendOf(s.xi.map(id => U.man(hc, id)), U.man(hc, s.c), 0)) <= HC.mood + 1e-9, 'a Test finished without you after its talk: its side within the cap as well');
  // a backfire with the kick-off mood already held at the top: a Test left at once is finished with the backfire, never without it (the
  // review of Stage 3, 21 Dec 2026: the change was added again to the unheld sum, +0.02 on every ability for quitting)
  let tried = 0, same = 0, gain = 0;
  for (let i = 0; i < 300; i++) {
    reset(); for (const m of hc.pool) m.form = 1; hc.talk.v = 0.5; H.mood = U.moodNow(hc, U.sheet(hc)); hc.seed = 20000 + i; M().score = [21, 0];
    const kick = U.blendOf(men, c, H.mood); for (const k of KEYS) M().nat[0][k] = kick[k];
    const r = U.halfTalk('demand'); if (!r || r.out >= 0) continue;
    tried++;
    const quit = U.sideFor(hc, U.ahead(hc), hc.live.s, hc.live.hm), d = Math.max(...KEYS.map(k => quit[k] - M().nat[0][k]));
    gain = Math.max(gain, d); if (Math.abs(d) < 1e-9) same++;
  }
  ok(tried > 20 && same === tried, `a backfire at half time with the mood held at its top (squad in form, words carried): a Test left at once plays on with the same side as one played on (${same} of ${tried}, the most a quit gains ${Math.round(gain*1e4)/1e4})`);
  for (const m of hc.pool) m.form = 0; hc.talk.v = 0;
  reset();
}

// 1 and 2 and 3 at full time: the real hcComment over many fixtures, after a Test played right through
{
  toHalf('FRA', 7); toEnd(); $('br-go').click();
  const L = U.last(), hc = U.get();
  ok(L && L.talk && !L.talk.said && !L.sim && U.commentOn(), `a Test played right through (${L && L.us}-${L && L.them}): the full-time words are open`);
  ok(!$('hr-talk').hidden && /data-say="praise"/.test($('hr-talk').innerHTML) && /data-say="push"/.test($('hr-talk').innerHTML) && /data-say="word"/.test($('hr-talk').innerHTML), 'its result card shows the Full-Time Talk: Praise, Demand More and A Quiet Word (Next says nothing)');
  const men7 = () => U.sheet(hc).xi.map(x => U.man(hc, x));
  const C = L.talk, base = JSON.stringify(C), talk0 = JSON.stringify(hc.talk), forms = Object.fromEntries(C.xi.map(id => [id, U.man(hc, id).form]));
  const reset = () => { Object.assign(C, JSON.parse(base)); hc.talk = JSON.parse(talk0); for (const id of C.xi) U.man(hc, id).form = forms[id]; };
  const RES = { praise:{ right:[10, 1], even:[-5, -1], wrong:[-20, -1] }, push:{ right:[-6, -1], even:[4, 1], wrong:[15, 1] } };
  const tally = {};
  for (const kind of ['praise', 'push']) for (const [fit, [margin, res]] of Object.entries(RES[kind])) {
    const t = tally[kind + ' ' + fit] = { up:0, down:0, none:0, n:0 };
    for (let i = 0; i < 300; i++) {
      reset(); C.seed = 3000 + i; C.margin = margin; C.res = res;
      const r = U.comment(kind); if (!r) { ok(false, `${kind} ${fit}: said`); break; }
      t.n++; t[r.out > 0 ? 'up' : r.out < 0 ? 'down' : 'none']++;
      if (r.fit !== fit) ok(false, `${kind} at ${margin}: ${r.fit}, wanted ${fit}`);
      if (Math.abs(hc.talk.v) > U.TALK.step + 1e-9 || (r.out === 0) !== (hc.talk.v === 0)) ok(false, `${kind} ${i}: the next Test's mood set by how it landed (${hc.talk.v})`);
    }
  }
  const id = C.xi[3], m = U.man(hc, id);
  for (const [fit, perf, form] of [['right', -4, 0], ['even', 0, 0], ['wrong', 5, 0]]) {
    const t = tally['word ' + fit] = { up:0, down:0, none:0, n:0 };
    for (let i = 0; i < 300; i++) {
      reset(); C.seed = 7000 + i; C.perf = { ...C.perf, [id]:perf }; m.form = form;
      const r = U.comment('word', id); if (!r) { ok(false, `a quiet word ${fit}: said`); break; }
      t.n++; t[r.out > 0 ? 'up' : r.out < 0 ? 'down' : 'none']++;
      if (r.fit !== fit || m.form !== Math.max(-1, Math.min(1, form + r.out))) ok(false, `a quiet word ${fit} ${i}: his form moved by how it landed (${m.form})`);
      if (hc.talk.v !== JSON.parse(talk0).v) ok(false, 'a quiet word leaves the squad\'s mood alone');
    }
  }
  // a quiet word with a player already as far out of form as he goes: a backfire cannot lower it, so the squad feels it (the review of
  // Stage 3, 21 Dec 2026: before, 110 backfires in 1,000 and his form never fell)
  {
    const t = { up:0, down:0, none:0, cost:0, free:0 }, v0 = JSON.parse(talk0).v;
    for (let i = 0; i < 1000; i++) {
      reset(); C.seed = 20000 + i; C.perf = { ...C.perf, [id]:-1 }; m.form = -1;
      const r = U.comment('word', id); t[r.out > 0 ? 'up' : r.out < 0 ? 'down' : 'none']++;
      if (r.out < 0) { if (m.form === -1 && r.spill && Math.abs(hc.talk.v - (v0 - U.TALK.spill)) < 1e-9 && U.talkLines(r).length === 2) t.cost++; else t.free++; }
      else if (hc.talk.v !== v0 || r.spill || m.form !== -1 + Math.max(0, r.out)) t.free++;
    }
    ok(t.down > 50 && t.cost === t.down && !t.free, `a quiet word with a player at the bottom of his form: every backfire costs the next Test's mood ${U.TALK.spill} and says so (${t.cost} of ${t.down} backfires; ${t.up} landed, ${t.none} nothing in 1000)`);
    ok(U.talkLines({ kind:'word', id, out:-1, spill:true }).map(l => l.k).join(' | ') === 'It unsettles {0}. | That went down badly with the squad.', 'and the reaction says so: "It unsettles {0}." then "That went down badly with the squad."');
    const one = U.blendOf(men7(), U.man(hc, U.sheet(hc).c), 0), spilt = U.blendOf(men7(), U.man(hc, U.sheet(hc).c), -U.TALK.spill);
    ok(Math.abs(maxGap(one, spilt) - U.TALK.spill*HC.mood) < 1e-9, `its cost: ${U.TALK.spill*HC.mood} on every ability for one Test, about one player's form step (${HC.form[2]}) shared over the seven`);
  }
  for (const [k, t] of Object.entries(tally)) ok(t.down > 0 && t.up > 0, `full time, ${k}: it can backfire (${t.up} up, ${t.down} down, ${t.none} nothing in ${t.n})`);
  for (const kind of ['praise', 'push', 'word']) ok(tally[kind + ' wrong'].down > tally[kind + ' right'].down*2, `full time, ${kind}: the wrong moment backfires far more often (${pct(tally[kind + ' wrong'].down, 300)} against ${pct(tally[kind + ' right'].down, 300)})`);
  // 2. praise after praise, and a quiet word twice with the same player
  let pv = 0, pv2 = 0, tw = 0;
  for (let i = 0; i < 200; i++) {
    reset(); C.seed = 100 + i; C.margin = 12; C.res = 1; const r1 = U.comment('praise'); if (r1.out) pv = Math.max(pv, Math.abs(hc.talk.v));
    reset(); hc.talk.last = 'praise'; C.seed = 100 + i; C.margin = 12; C.res = 1; const r2 = U.comment('praise'); if (r2.twice) tw++; if (r2.out) pv2 = Math.max(pv2, Math.abs(hc.talk.v));
  }
  ok(tw === 200 && pv > 0 && Math.abs(pv2 - pv/2) < 1e-9, `Praise straight after praise counts for half (${pv2} against ${pv}), and the reaction says so: "${U.talkLines({ kind:'praise', out:1, twice:true }).map(l => l.k).join(' ')}"`);
  let up1 = 0, up2 = 0;
  for (let i = 0; i < 400; i++) {
    reset(); m.form = 0; C.seed = 400 + i; C.perf = { ...C.perf, [id]:-4 }; if (U.comment('word', id).out > 0) up1++;
    reset(); m.form = 0; hc.talk.last = 'word'; hc.talk.id = id; C.seed = 400 + i; C.perf = { ...C.perf, [id]:-4 }; if (U.comment('word', id).out > 0) up2++;
  }
  ok(up2 > 0 && up2 < up1*0.65, `a second quiet word in a row with the same player lands about half as often (${up2} against ${up1} in 400)`);
  reset(); const other = C.xi[4]; hc.talk.last = 'word'; hc.talk.id = id; C.perf = { ...C.perf, [other]:-4 }; C.seed = 5; const ro = U.comment('word', other);
  ok(ro && !ro.twice, 'a quiet word with someone else is not a repeat');
  reset(); U.comment('push'); ok(U.comment('praise') === null && U.comment('word', id) === null, 'one set of words a Test: once said, the rest are refused');
  reset(); ok(U.comment('word', 99999) === null, 'a quiet word with someone outside the seven is refused');
  // the carry: the next Test kicks off with it, then it is spent
  reset(); C.margin = 12; C.res = 1; let carried = null;
  for (let i = 0; i < 50 && !carried; i++) { reset(); C.seed = 60 + i; C.margin = 12; C.res = 1; const r = U.comment('praise'); if (r.out > 0) carried = hc.talk.v; }
  const sNext = U.sheet(hc), moodNext = U.moodNow(hc, sNext);
  ok(carried > 0 && Math.abs(moodNext - Math.max(-1, Math.min(1, U.mood(hc, sNext) + carried))) < 1e-9, `the words' mood carried into the next Test's kick-off (${carried}, kick-off mood ${Math.round(moodNext*1000)/1000})`);
  U.sim(); ok(U.get().talk.v === 0, 'and spent on it: the Test after starts from the squad\'s own mood');
  ok(!U.last().talk && !U.commentOn(), 'Instant: no full-time words');
}

// 2, in the real order, Test to Test: every played Test has its half-time talk between two sets of full-time words, and it never resets
// the repeat (the review of Stage 3, 21 Dec 2026: a Lift It at half time let praise after praise, and a second quiet word with the same
// player, count in full)
{
  U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce();
  const hc = U.get(), seen = [];
  const test = (ht, ft, who) => {
    if (!nextHalf()) return null;
    const h = ht ? U.halfTalk(ht) : null;
    if (!toEnd()) return null;
    $('br-go').click();
    const C = U.last().talk, id = who === 'same' ? seen[0] : who === 'first' ? C.xi[2] : null;
    if (who && !C.xi.includes(id)) return { skip:true };
    const r = U.comment(ft, id); if (ft === 'word' && !seen.length) seen.push(id);
    return { h, r };
  };
  const t1 = test(null, 'word', 'first'), t2 = test('lift', 'word', 'same');
  ok(t1 && t1.r && !t1.r.twice && t2 && !t2.skip && t2.h && t2.r && t2.r.twice, `played Tests: a quiet word, then Lift It at half time and a quiet word with the same player: still a repeat (${t2 && (t2.skip ? 'not in the seven' : t2.r && t2.r.twice)})`);
  const t3 = test('demand', 'praise'), t4 = test('lift', 'praise');
  ok(t3 && t3.r && !t3.r.twice && t4 && t4.h && t4.r && t4.r.twice, `Praise, then Lift It at half time of the next and Praise again: counts for half (${t4 && t4.r && t4.r.twice})`);
  const t5 = test('keep', 'push');
  ok(t5 && t5.h && t5.h.twice && t5.r && !t5.r.twice, `Keep Going at half time straight after Praise counts for half (${t5 && t5.h && t5.h.twice}), and Demand More after it is not a repeat`);
  ok(hc.talk.last === 'push' && hc.talk.id === null, `the job keeps the last full-time words only (${hc.talk.last})`);
}

// 9. the screens, headless: the break card held, the result after Instant, the half-time card in two-player or a Quick Match
{
  ok(toHalf('WAL', 9), 'a Test to half time again');
  const hold = T.careerLife.hold;
  $('br-talk-said').textContent = ''; U.halfTalkShow('half');
  $('br-tk-keep').fire('click', { detail:1 });
  ok(!M().hc.talk && $('br-talk-said').hidden, `just up, a tap on a talk does nothing for ${hold}ms (careerTapEarly)`);
  await new Promise(r => setTimeout(r, hold + 30));
  $('br-tk-lift').fire('click', { detail:1 });
  ok(M().hc.talk && M().hc.talk.id === 'lift' && !$('br-talk-said').hidden && $('br-talk-said').textContent.length > 5 && $('br-talk-opts').hidden, `then it counts: Lift It given, the buttons gone and how it landed in a line: "${$('br-talk-said').textContent}"`);
  $('br-tk-keep').fire('click', { detail:1 }); ok(M().hc.talk.id === 'lift', 'and a second talk is refused');
  U.halfTalkShow('full'); ok($('br-talk').hidden, 'no talk on the full-time card');
  // both lines of how it landed in the player's language: Keep Going straight after Praise in French (before, the second line came out in
  // English: map(pressSay) handed pressSay its index as en)
  if (T.lang) {
    const was = T.lang.get(); T.lang.set('fr');
    M().hc.talk = { id:'keep', out:0, fit:'right', twice:true, d:0 }; U.halfTalkShow('half');
    const said = $('br-talk-said').textContent;
    ok(said.includes('Ça ne semble pas faire grand effet.') && said.includes('Féliciter deux fois de suite compte pour moitié.') && !/Praise/.test(said), `the half-time talk's two lines both in French: "${said}"`);
    T.lang.set(was); M().hc.talk = null;
  }
  D.exitMatch(); U.hub();
  U.sheetOpen(); U.simGo(); ok($('hr-talk').hidden && !U.commentOn(), 'Instant\'s result: no Full-Time Talk');
}

// 4. growth is speed, not ceiling
{
  ok(U.growth({ st:0, sp:0, sw:0 }) === 1 && U.growth({ st:6, sp:0, sw:0 }) === 1 && Math.abs(U.growth({ st:6, sp:6, sw:0 }) - 1.1) < 1e-12 && Math.abs(U.growth({ st:6, sp:0, sw:6 }) - 1.05) < 1e-12 && Math.abs(U.growth({ st:6, sp:3, sw:3 }) - 1.075) < 1e-12 && Math.abs(U.growth({ st:4, sp:9, sw:9 }) - 1.1) < 1e-12,
    'the rate: x1 for Instant, x1.10 for every start under Play, x1.05 under Watch, a mix in proportion, never past x1.10');
  U.end(); U.start({ nat:'ENG', cat:'men', seed:5 });
  const hc = U.get(), row = U.row(U.nation(hc));
  let faster = 0, plainEnd = 0, coachEnd = 0, over = 0, past = 0, tried = 0, sumDc = 0, dcBad = 0;
  for (const m0 of hc.pool) {
    const young = { ...JSON.parse(JSON.stringify(m0)), age:19, caps:2, pot:60 };
    young.sk = young.sk.map(v => Math.max(1, v - 18));
    const a = JSON.parse(JSON.stringify(young)), b = JSON.parse(JSON.stringify(young)), pot0 = young.pot, sum0 = young.sk.reduce((x, y) => x + y, 0);
    tried++;
    for (let y = 0; y < 10; y++) {
      a.st = 2; a.sp = 0; a.sw = 0; b.st = 2; b.sp = 2; b.sw = 0; a.caps = b.caps = Math.max(a.caps, 1);
      const ga = a.sk.reduce((x, v) => x + v, 0), gb = b.sk.reduce((x, v) => x + v, 0);
      U.develop(a, row); U.develop(b, row);
      if (y === 0 && b.sk.reduce((x, v) => x + v, 0) - gb > a.sk.reduce((x, v) => x + v, 0) - ga) faster++;
      if (y === 0) { sumDc += b.dc.reduce((x, v) => x + v, 0); if (b.dc.some((v, i) => v > Math.max(0, b.dl[i])) || a.dc.some(Boolean)) dcBad++; }
      if (b.sk.some((v, i) => v > U.cap(row, b.pos, i)) || a.sk.some((v, i) => v > U.cap(row, a.pos, i))) over++;
      if (b.sk.reduce((x, v) => x + v, 0) - sum0 > pot0 || b.pot < 0) past++;
    }
    plainEnd += a.sk.reduce((x, v) => x + v, 0) + a.age*0; coachEnd += b.sk.reduce((x, v) => x + v, 0);
  }
  ok(faster >= tried*0.8, `a young player started under Play grows faster in his first year: ${faster} of ${tried} (the rest at their potential or the cap already)`);
  ok(sumDc > 0 && !dcBad, `the coaching's part is kept (dc, ${sumDc} points in year one over ${tried} players), never more than he grew, and none without Play`);
  ok(!over && !past, `never past the cap (${over} over) or his potential (${past} past) in ten years`);
  ok(coachEnd === plainEnd, `the same ceiling: after ten years both reach the same skills in all (${coachEnd} and ${plainEnd} over ${tried} players)`);
  const old = { ...JSON.parse(JSON.stringify(hc.pool[0])), age:31, st:6, sp:6 }, oldB = JSON.parse(JSON.stringify(old)); oldB.sp = 0;
  U.develop(old, row); U.develop(oldB, row); ok(canon(old.sk) === canon(oldB.sk) && !old.dc.some(Boolean) && old.dl.every(v => v <= 0), 'from 30 he declines the same, coached or not');
}

// 5. the four-year gate: Play >= Watch >= Instant, Play less Instant at most 3 points on the first seven
{
  const runs = { play:[], watch:[], instant:[] }, side = { play:[], watch:[], instant:[] }, coached = { play:0, watch:0, instant:0 }, t0 = performance.now();
  // (22 Dec 2026, the review of Stage 4) the order was read off the first seven's mean Overall, where the coaching's lead after four years
  // is a few hundredths of a point (the first seven are near their cap) and the three runs part ways from the first Test a seven plays a
  // skill point differently: seeds 33 to 64 gave Watch over Play, before Stage 4 as after it, so the order was the draw's. The gradient is
  // now read where it is made: the coaching's own part of each year's growth (dc, "From Your Coaching", hcDevelop), summed over every man
  // and every year; the mean Overall keeps its bound (Play less Instant at most 3) and may not fall behind Instant by more than the runs'
  // own spread (0.05)
  const SEEDS = Array.from({ length:32 }, (_, i) => i + 1);
  const mean7 = hc => { const xi = U.firstSeven(hc.pool); return xi.reduce((a, m) => a + U.overall(m), 0)/xi.length; };
  for (const seed of SEEDS) for (const layer of ['play', 'watch', 'instant']) {
    reseed(seed*101);
    U.end(); U.start({ nat:['ENG', 'FRA', 'NZL', 'ITA'][seed % 4], cat:'men', seed });
    for (let g = 0; g < 400; g++) {
      const j = U.get();
      if (j.stage === 'close') { coached[layer] += j.pool.reduce((a, m) => a + m.dc.reduce((x, v) => x + v, 0), 0); if (j.year >= 4) break; U.newYear(); }   // each close season once: Start Year moves it on
      else if (j.stage === 'squad') U.announce(); else if (j.stage === 'tests') U.sim(layer); else U.advance();
    }
    const j = U.get();
    if (j.year !== 4 || j.stage !== 'close') { ok(false, `${layer} ${seed}: four years to the close season (${j.year} ${j.stage})`); continue; }
    const sd = U.sevenSide(j); runs[layer].push(mean7(j)); side[layer].push(KEYS.reduce((a, k) => a + sd[k], 0)/KEYS.length);
  }
  const avg = a => a.reduce((x, y) => x + y, 0)/a.length, r = v => Math.round(v*100)/100;
  const p = avg(runs.play), w = avg(runs.watch), i = avg(runs.instant), per = v => r(v/SEEDS.length);
  ok(runs.play.length === SEEDS.length && runs.watch.length === SEEDS.length && runs.instant.length === SEEDS.length, `four years over ${SEEDS.length} seeds each way (${Math.round(performance.now() - t0)} ms)`);
  ok(coached.play > coached.watch && coached.watch > 0 && coached.instant === 0, `four years, the coaching's part of the squad's growth: Play ${per(coached.play)} > Watch ${per(coached.watch)} > Instant ${per(coached.instant)} skill points a squad`);
  ok(p >= i - 0.05 && w >= i - 0.05, `four years, the first seven's mean Overall: Play ${r(p)}, Watch ${r(w)}, Instant ${r(i)} (neither behind Instant by more than 0.05)`);
  ok(p - i <= 3, `Play less Instant at most 3 points: ${r(p - i)} (seed by seed ${runs.play.map((v, k) => r(v - runs.instant[k])).join(', ')})`);
  const sp = avg(side.play), si = avg(side.instant);
  ok(sp >= si - 1e-9, `the side's mean ability after four years: Play ${Math.round(sp*1000)/1000}, Instant ${Math.round(si*1000)/1000}`);
}

// 6. Kids: the talks and the words work; no start counts for growth
{
  st.kids = true; st.diff = 0;
  ok(toHalf('SCO', 4, true) && U.halfTalkOn() && !$('br-talk').hidden, 'Kids: the half-time talk is open');
  ok(!!U.halfTalk('keep'), 'Kids: a talk given');
  ok(toEnd(true) && ($('br-go').click(), U.commentOn()) && !!U.comment('praise'), 'Kids: the full-time words too');
  const hc = U.get(); U.sim('play'); U.sim('watch');
  ok(hc.pool.every(m => m.sp === 0 && m.sw === 0) && hc.pool.every(m => U.growth(m) === 1), `Kids: no start counted under Play or Watch, the rate x1 for all ${hc.pool.length} (starts ${hc.pool.reduce((a, m) => a + m.st, 0)})`);
  const html = $('hr-news').innerHTML + $('hr-talk').innerHTML; ok(!/coaching/i.test(html), 'Kids: nothing about growth on the result');
  st.kids = false; st.diff = 1;
}

// 7. old saves load; the save holds the new keys; the reload round trip
{
  U.end(); U.start({ nat:'IRE', cat:'men', seed:8 }); U.announce(); U.sim('play'); U.sim(); X.save();
  const saved = JSON.parse(memory['tryline.v1']).coach, keys = Object.keys(saved), manKeys = Object.keys(saved.pool[0]);
  ok(keys.includes('talk') && ['sp', 'sw', 'dl', 'dc', 't'].every(k => manKeys.includes(k)), 'the save holds the job\'s talk and each player\'s sp, sw, dl, dc and t, as whole keys');
  ok(saved.pool.some(m => m.sp > 0) && saved.pool.some(m => m.t.some(Boolean)), 'starts under Play and tallies written');
  const was = canon(U.get()); U.set(null); X.restore(JSON.parse(memory['tryline.v1'])); ok(canon(U.get()) === was, 'the job reloads exactly');
  const pre = JSON.parse(JSON.stringify(saved)); delete pre.talk; for (const m of pre.pool) for (const k of ['sp', 'sw', 'dl', 'dc', 't']) delete m[k];
  const back = U.clean(pre), now = U.clean(JSON.parse(JSON.stringify(saved)));
  const strip = j => ({ ...j, talk:undefined, pool:j.pool.map(m => ({ ...m, sp:undefined, sw:undefined, dl:undefined, dc:undefined, t:undefined })) });
  ok(back && canon(back.talk) === canon({ v:0, last:null, id:null }) && back.pool.every(m => m.sp === 0 && m.sw === 0 && canon(m.dl) === '[0,0,0,0,0]' && canon(m.dc) === '[0,0,0,0,0]' && canon(m.t) === '[0,0,0,0]'), 'a job saved before Stage 3 loads: no words carried, every player with no starts counted, no change kept and no tallies');
  ok(canon(strip(back)) === canon(strip(now)), 'and the rest exactly as it was');
  const pre2 = JSON.parse(JSON.stringify(saved)); pre2.live = { kind:'champ', round:U.ahead(U.get()).round, us:3, them:0, ut:0, tt:0, t:0.4 };
  ok(U.clean(pre2).live && U.clean(pre2).live.hm === undefined, 'a checkpoint from before Stage 3 (no talk in it) loads as it was');
  for (const bad of [1, 'x', [], { v:'x' }, { v:9, last:'shout', id:'x' }]) { const j = JSON.parse(JSON.stringify(saved)); j.talk = bad; const c = U.clean(j).talk; if (!(Number.isFinite(c.v) && Math.abs(c.v) <= 1 && (c.last === null || ['praise', 'push', 'word', 'lift', 'demand'].includes(c.last)))) ok(false, 'a broken talk cleaned: ' + JSON.stringify(bad)); }
  ok(true, 'broken talks cleaned to the defaults');
  const j3 = JSON.parse(JSON.stringify(saved)); j3.pool[0].sp = 50; j3.pool[0].sw = 50; j3.pool[0].dl = [1, 2]; j3.pool[0].t = [1, 2, 3, -4];
  const c3 = U.clean(j3).pool[0];
  ok(c3.sp <= c3.st && c3.sp + c3.sw <= c3.st && canon(c3.dl) === '[0,0,0,0,0]' && c3.t[3] === 0, `a player's broken fields cleaned (starts held to his starts: ${c3.sp}+${c3.sw} of ${c3.st})`);
  const L = U.last(); ok(L && !L.talk, 'the last card is never saved, nor its words');
}

// 8. the words
{
  const MONEY = /\b(money|cash|fees?|wages?|salar(y|ies)|budgets?|transfers?|contracts?|sponsors?|sponsorship|pay|paid|prices?|buy|sell|sold|bought|coins?|funds?|bonus(es)?|deals?)\b|[£$€¥]\s*\d/i;
  const GENDER = /\b(?:he|his|him|himself|she|her|hers|herself|man|men|guy|guys|lad|lads|chap)\b/i;
  const NEW = [...Object.values(U.HALF), ...Object.values(U.SAY), ...Object.values(U.TALK_LINES), 'Team Talk', 'Full-Time Talk', 'Up {0}', 'Down {0}', 'From Your Coaching: {0}', 'Last Year##a player’s change over the last close season', 'No Change', 'Progress##each player’s change over the year'];
  const plain = NEW.map(p => p.replace(/##.*/, ''));
  ok(NEW.length === 27, `Stage 3's ${NEW.length} new phrases`);
  ok(!plain.some(p => MONEY.test(p)), `no money word in them, "bonus" included${plain.filter(p => MONEY.test(p)).map(p => ': ' + p).join('')}`);
  ok(!plain.some(p => GENDER.test(p)), `nothing gendered${plain.filter(p => GENDER.test(p)).map(p => ': ' + p).join('')}`);
  ok(!plain.some(p => /\u2014/.test(p)), 'no em dash');
  ok(plain.includes('From Your Coaching: {0}') && !plain.some(p => /coaching bonus/i.test(p)), 'the line is "From Your Coaching", never a bonus');
  for (const code of ['fr', 'es', 'it', 'ja']) {
    const src = read(`src/lang-${code}.js`), miss = NEW.filter(p => !src.includes(JSON.stringify(p) + ':'));
    ok(!miss.length, `${code}: every new phrase translated${miss.length ? ' (missing ' + miss.join(', ') + ')' : ''}`);
  }
  const html = read('index.html'), brk = (html.match(/<section id="br-talk"[\s\S]*?<\/section>/) || [''])[0];
  ok(/br-tk-keep/.test(brk) && !MONEY.test(brk.replace(/<[^>]*>/g, ' ')) && !GENDER.test(brk.replace(/<[^>]*>/g, ' ')), 'the break card\'s talk markup is clean');
  // the close season and a player's sheet, headless: arrows, the change and the coaching's line
  U.end(); U.start({ nat:'ENG', cat:'men', seed:5 });
  for (let g = 0; g < 200 && U.get().stage !== 'close'; g++) { const j = U.get(); if (j.stage === 'squad') U.announce(); else if (j.stage === 'tests') U.sim('play'); else U.advance(); }
  U.hub();
  const body = $('hy-prog').innerHTML;
  ok(/hy-moves/.test(body) && /hk-dl (up|dn)/.test(body) && /role="img" aria-label="(Up|Down) \d+"/.test(body) && /<svg/.test(body) && !/[\u2190-\u21FF\u2B00-\u2BFF]/.test(body), 'the close season lists every player\'s change: an svg arrow and the number, its words for a screen reader, no arrow glyph');
  const coached = U.get().pool.filter(m => m.dc.some(Boolean)).sort((a, b) => b.dc.reduce((x, y) => x + y) - a.dc.reduce((x, y) => x + y))[0];
  ok(coached && body.includes(U.coaching(coached)), `and what the coaching gave: "${coached && U.coaching(coached)}"`);
  const academy = U.get().report.academy; ok(academy.every(id => !new RegExp(`hy-moves[\\s\\S]*data-player="${id}"`).test(body.slice(body.indexOf('hy-moves')))), 'the new academy players are not on the Progress list');
  if (coached) {
    U.manOpen(coached.id, { to:'view' }); const card = $('hn-card').innerHTML;
    ok(/From Your Coaching: \+\d/.test(card) && /hn-parts grew/.test(card) && /hk-dl up/.test(card), `his sheet: each skill's change with its arrow, and "${U.coaching(coached)}"`);
  }
  ok(!U.coaching({ dc:[0, 0, 0, 0, 0] }) && U.yearChange({ sk:[50, 50, 50, 50, 50], dl:[0, 0, 0, 0, 0], pos:1 }) === 0, 'no line and no change where none is kept (an older save)');
}

// 10. in Chromium
await (async () => {
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default;
  const { fileURLToPath } = await import('node:url'), { resultsServe } = await import('./results-serve.mjs');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { /* not here */ }
  if (process.env.NO_BROWSER || !chrome) { console.log('skip the browser checks' + (chrome ? ' (NO_BROWSER set)' : ': Playwright is not installed')); return; }
  let browser; try { browser = await chrome.launch(); } catch (e) { console.log('skip the browser checks: Chromium would not start (' + e.message.split('\n')[0] + ')'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json', '.webmanifest':'application/manifest+json' };
  const server = http.createServer((req, res) => {
    if (resultsServe(req.url, res)) return;
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const SAVE = { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:5, drillSeen:['tag', 'egg', 'circle', 'cones', 'pass', 'kick', 'defend', 'tackle', 'scrum', 'back'] } };
  const open = async (w, h, touch) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:touch, hasTouch:touch, serviceWorkers:'block' });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
    return { ctx, page, errors };
  };
  /* Kick off a Test and whistle for half time at 5-12. */
  const half = page => page.evaluate(() => {
    const T = window.__tryline, C = T.coach; C.end(); C.start({ nat:'ENG', cat:'men', seed:5 }); C.announce(); C.sheetOpen(); C.playGo();
    T.M.score = [5, 12]; T.M.tries = [1, 2]; T.arcade.endHalf();
    return !document.getElementById('m-break').hidden && !document.getElementById('br-talk').hidden;
  });
  const state = page => page.evaluate(() => { const T = window.__tryline, f = document.querySelector('.padfocus'); return { talk:T.M && T.M.hc && T.M.hc.talk ? T.M.hc.talk.id : null, focus:f ? f.id || f.dataset.say || f.dataset.word || f.className : null, word:T.coach.talkWordOpen(), said:T.coach.last() && T.coach.last().talk ? T.coach.last().talk.said : null }; });
  const fits = page => page.evaluate(() => {
    const vis = e => e && !e.hidden && e.getBoundingClientRect().width > 0, out = [];
    for (const sel of ['#br-talk button', '#hr-talk .btn', '#hr-talk .lbl', '#hr-talk .hr-said']) for (const e of document.querySelectorAll(sel)) {
      if (!vis(e)) continue; const r = e.getBoundingClientRect(), t = e.querySelector('[data-fit]') || e;
      if (t.scrollWidth > t.clientWidth + 1 || r.right > innerWidth + 1 || r.left < -1) out.push((e.id || e.dataset.say || e.dataset.word || sel) + ' cut');
      if (e.matches('button') && r.height < 43.5) out.push((e.id || e.dataset.say || e.dataset.word) + ' ' + Math.round(r.height) + 'px tall');
    }
    return out;
  });
  try {
    for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      const { ctx, page, errors } = await open(w, h, true), kind = `${w}x${h}`;
      ok(await half(page), `${kind}: half time in a played Test, the team talk on the break card`);
      ok(!(await fits(page)).length, `${kind}: the half-time talk fits (${(await fits(page)).join(', ')})`);
      // the card whole with Second Half in view and no scroll, as before the talk (the review of Stage 3, 21 Dec 2026: at 568x320 the
      // talk pushed Second Half 4px below the fold; at 844x390, 7px)
      const card = () => page.evaluate(() => { const g = document.getElementById('br-go').getBoundingClientRect(), m = document.getElementById('m-break'); return { go:Math.round(g.bottom), h:innerHeight, scroll:m.scrollHeight - m.clientHeight }; });
      const c0 = await card();
      ok(c0.go <= c0.h && c0.scroll <= 0, `${kind}: with the talk on it the break card fits, Second Half in view (bottom ${c0.go} of ${c0.h}, scroll ${c0.scroll})`);
      const p = await page.evaluate(() => { const r = document.getElementById('br-tk-keep').getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; });
      await page.touchscreen.tap(p.x, p.y); await wait(60);
      ok((await state(page)).talk === null, `${kind}: a tap on Keep Going as the card comes up is held`);
      await wait(500);
      // a controller: from the card's first focus (Second Half) up to the talk, then A
      await page.evaluate(() => { const T = window.__tryline; T.home.ring(document.getElementById('br-go')); });
      let reached = null;
      for (let i = 0; i < 12 && !reached; i++) { await page.evaluate(() => window.__tryline.navMove(0, 0, -1)); const f = (await state(page)).focus; if (/^br-tk-/.test(f || '')) reached = f; }
      ok(!!reached, `${kind}: a controller reaches the talk from Second Half (${reached})`);
      await page.evaluate(() => window.__tryline.navPress(0)); await wait(80);
      const s1 = await state(page);
      const c1 = await card();
      ok(c1.go <= c1.h && c1.scroll <= 0, `${kind}: and with how it landed (bottom ${c1.go} of ${c1.h}, scroll ${c1.scroll})`);
      ok(s1.talk === reached.replace('br-tk-', '') && s1.focus === 'br-go' && await page.evaluate(() => !document.getElementById('br-talk-said').hidden && document.getElementById('br-talk-opts').hidden), `${kind}: A gives it, how it landed shows and the ring moves on to Second Half (${s1.talk}, ${s1.focus})`);
      // full time: the result's Full-Time Talk
      await page.evaluate(() => { const T = window.__tryline; document.getElementById('br-go').click(); T.M.half = 2; T.M.score = [19, 17]; T.M.tries = [3, 3]; T.arcade.endHalf(); });
      await wait(50); await page.evaluate(() => document.getElementById('br-go').click()); await wait(120);
      ok(await page.evaluate(() => !document.getElementById('s-coach-result').hidden && !document.getElementById('hr-talk').hidden), `${kind}: the result, with the Full-Time Talk`);
      const scroll = await page.evaluate(() => { const s = document.getElementById('s-coach-result'); return s.scrollHeight - s.clientHeight; });
      ok(!(await fits(page)).length && scroll <= 1, `${kind}: it fits, nothing cut, no scroll (${scroll}; ${(await fits(page)).join(', ')})`);
      await wait(500);
      await page.evaluate(() => { const T = window.__tryline; T.home.ring(document.getElementById('hr-go')); });
      let word = null;
      for (let i = 0; i < 16 && !word; i++) { const f = (await state(page)).focus; if (f === 'word') { word = f; break; } await page.evaluate(i => window.__tryline.navMove(0, i < 2 ? 1 : 0, i < 2 ? 0 : 1), i); }
      ok(word === 'word', `${kind}: a controller reaches A Quiet Word`);
      await page.evaluate(() => window.__tryline.navPress(0)); await wait(80);
      const s2 = await state(page);
      ok(s2.word && /^\d+$/.test(s2.focus || ''), `${kind}: A opens the seven's names, the ring on the first (${s2.focus})`);
      ok(!(await fits(page)).length && await page.evaluate(() => { const s = document.getElementById('s-coach-result'); return s.scrollHeight - s.clientHeight <= 1; }), `${kind}: the seven's names fit (${(await fits(page)).join(', ')})`);
      await page.evaluate(() => window.__tryline.navBack(0)); await wait(80);
      ok((await state(page)).word, `${kind}: B just as the list comes up is held, as A is`);
      await wait(500); await page.evaluate(() => window.__tryline.navBack(0)); await wait(80);
      const s3 = await state(page);
      ok(!s3.word && !s3.said && s3.focus === 'word', `${kind}: then B closes the list, nothing said, the ring back on A Quiet Word (${s3.focus})`);
      await page.evaluate(() => window.__tryline.coach.talkTap('word')); await wait(60);
      await page.keyboard.press('Escape'); await wait(80);
      ok(!(await state(page)).word && !(await state(page)).said, `${kind}: and the keyboard's Escape closes it too, never held`);
      await page.evaluate(() => window.__tryline.coach.talkTap('word')); await wait(600);
      const b = await page.evaluate(() => { const e = document.querySelector('#hr-talk [data-word]'); const r = e.getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2, id:+e.dataset.word }; });
      await page.touchscreen.tap(b.x, b.y); await wait(100);
      const s4 = await state(page);
      ok(s4.said && s4.said.kind === 'word' && s4.said.id === b.id && await page.evaluate(() => /hr-said/.test(document.getElementById('hr-talk').innerHTML)), `${kind}: a tap on a name says the quiet word, and how it landed shows: "${await page.evaluate(() => document.querySelector('#hr-talk .hr-said')?.textContent)}"`);
      // the close season after a year under Play: the Progress list sits under the buttons, so Start Year is where it was without it and
      // the controller's first press puts the ring on it in view; down from it reaches the list, each row scrolled into view (the review
      // of Stage 3, 21 Dec 2026: above the buttons it pushed Start Year 296px below the fold at 844x390)
      const close = await page.evaluate(() => {
        const T = window.__tryline, HC = T.coach; document.getElementById('hr-go').click(); HC.end(); HC.start({ nat:'ENG', cat:'men', seed:5 });
        for (let g = 0; g < 400 && HC.get().stage !== 'close'; g++) { const j = HC.get(); if (j.stage === 'squad') HC.announce(); else if (j.stage === 'tests') HC.sim('play'); else HC.advance(); }
        HC.hub();
        const go = document.getElementById('hy-go'), prog = document.getElementById('hy-prog'), at = () => Math.round(go.getBoundingClientRect().bottom);
        const shown = at(), rows = prog.querySelectorAll('.hy-player').length, below = prog.getBoundingClientRect().top >= go.getBoundingClientRect().bottom;
        prog.hidden = true; const without = at(); prog.hidden = false;
        return { shown, without, rows, below, open:!document.getElementById('s-coach-close').hidden };
      });
      ok(close.open && close.rows > 10 && close.below && close.shown === close.without, `${kind}: the close season's Progress list (${close.rows} players) sits under the buttons and leaves Start Year where it was (bottom ${close.shown}, ${close.without} without it)`);
      await wait(500);
      const ring = () => page.evaluate(() => { const f = document.querySelector('.padfocus'); if (!f) return null; const r = f.getBoundingClientRect(); return { id:f.id || (f.closest('#hy-prog') ? 'row' : f.className), seen:r.top >= -1 && r.bottom <= innerHeight + 1 }; });
      await page.evaluate(() => window.__tryline.navMove(0, 0, 1)); await wait(60);
      const r0 = await ring();
      const r1 = []; for (let i = 0; i < 4; i++) { await page.evaluate(() => window.__tryline.navMove(0, 0, 1)); await wait(60); r1.push(await ring()); }
      ok(r0 && r0.id === 'hy-go' && r0.seen && r1.every(r => r && r.id === 'row' && r.seen), `${kind}: a controller's first press rings Start Year in view, then down walks the Progress list, each row in view (${r1.map(r => r && r.id + (r.seen ? '' : ' unseen')).join(', ')})`);
      // a player's sheet with last year's change: From Your Coaching on the screen with no scroll, in English, French, Spanish and Japanese,
      // for the player the year's coaching gave most and for the rare worst case, four skills coached and a second shirt (the review of
      // Stage 3, 21 Dec 2026: at 568x320 it was 15px below in French, 31px in Spanish)
      const sheets = await page.evaluate(() => {
        const T = window.__tryline, HC = T.coach, was = T.lang.get(), pool = HC.get().pool, out = [];
        const top = pool.filter(m => m.dc.some(Boolean)).sort((a, b) => b.dc.filter(Boolean).length - a.dc.filter(Boolean).length)[0];
        const syn = pool.find(m => m.age > 21 && m.age < 27 && m !== top && !m.alt) || pool[1];
        syn.dl = [3, 2, 4, 1, 2]; syn.dc = [1, 1, 1, 1, 0]; syn.alt = syn.pos === 7 ? 6 : 7;
        for (const lang of ['en', 'fr', 'es', 'ja']) {
          T.lang.set(lang); T.lang.page && T.lang.page();
          for (const m of [top, syn]) {
            HC.manOpen(m.id, { to:'close' });
            const c = document.querySelector('#hn-card .hn-coach'), s = document.getElementById('s-coach-player'), b = c ? Math.round(c.getBoundingClientRect().bottom) : 9999;
            out.push({ lang, n:m.dc.filter(Boolean).length, b, h:innerHeight, scroll:s.scrollHeight - s.clientHeight });
          }
        }
        T.lang.set(was); T.lang.page && T.lang.page(); HC.manBack && HC.manBack();
        return out;
      });
      const late = sheets.filter(x => x.b > x.h || x.scroll > 0);
      ok(sheets.length === 8 && !late.length, `${kind}: a player's sheet shows From Your Coaching with no scroll, in en, fr, es and ja (lowest ${Math.max(...sheets.map(x => x.b))} of ${sheets[0].h}${late.map(x => `; ${x.lang} with ${x.n} coached at ${x.b}, scroll ${x.scroll}`).join('')})`);
      ok(!errors.length, `${kind}: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // the result's words held as it comes up: a double tap through Second Half onto the panel says nothing
    {
      const { ctx, page, errors } = await open(844, 390, true);
      await half(page); await page.evaluate(() => { const T = window.__tryline; document.getElementById('br-go').click(); T.M.half = 2; T.M.score = [19, 17]; T.M.tries = [3, 3]; T.arcade.endHalf(); document.getElementById('br-go').click(); });
      const p = await page.evaluate(() => { const r = document.querySelector('#hr-talk [data-say="praise"]').getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; });
      await page.touchscreen.tap(p.x, p.y); await wait(60);
      ok(!(await state(page)).said, 'the result just up: a tap on Praise is held');
      await wait(500); await page.touchscreen.tap(p.x, p.y); await wait(80);
      ok((await state(page)).said && (await state(page)).said.kind === 'praise', 'then it counts');
      ok(!errors.length, `the hold: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
})();

console.log(`Head Coach talks: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

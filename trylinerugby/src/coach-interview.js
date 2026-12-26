/* =========================================================
   Interviews after a match (the owner, 26 Dec 2026: "post match interview can help with team performance / reputation - every so often with questions to the media... the
   current interview button shows Q&A but with no real point to it"). The rules; the pop-up is src/ui-coach-interview.js.
   A STAND-IN for now: three questions going round, asked after every match, so that the pop-up can be built beside the rules.
   ========================================================= */
const HC_IV = { faces:{ tv:['tv1', 'tv2'], paper:['paper1', 'paper2'], blog:['blog1', 'blog2'], pod:['pod1', 'pod2'] } };
let hcIvUp = null;
const HC_IV_SAMPLES = [
  { id:'up', out:'tv', face:'tv1', who:'TV Reporter', note:'Live from the Ground', q:'Three wins running. Are you going up?', opts:[{ say:'“It is all down to these players.”', chips:[['up', 'Morale Up']] }, { say:'“One game at a time.”', chips:[['up', 'Reputation Up']] }, { say:'“We are going up. Get your tickets.”', chips:[['up', 'Bigger Next Crowd'], ['down', 'Lose Next: Morale Down']] }],
    over:'Tonight’s Headline', done:[['“It is down to these players”', 'The squad liked that.'], ['“One game at a time”', 'Calm, and people noticed.'], ['“We are going up”', 'The phones are ringing for tickets. Lose the next one, and they will remind you.']] },
  { id:'fans', out:'paper', face:'paper1', who:'Local Paper', note:'Has Seen Every Game Since 1974', q:'Three defeats in a row. What do you tell the fans?', opts:[{ say:'“Blame me, not the players.”', chips:[['up', 'Morale Up'], ['down', 'Reputation Down']] }, { say:'“That was not good enough.”', chips:[['up', 'Reputation Up'], ['down', 'Morale Down']] }, { say:'“Come next week. We will put it right.”', chips:[['up', 'Bigger Next Crowd'], ['down', 'Lose Next: Reputation Down']] }],
    over:'Tomorrow’s Back Page', done:[['“Blame me”', 'The players will remember it.'], ['“Not good enough”', 'The fans agree. The dressing room is quieter.'], ['“We will put it right”', 'They will be back to see if you do.']] },
  { id:'left', out:'blog', face:'blog2', who:'Fan Blogger', note:'4,000 Followers and Counting', q:'Moengangongo was left out again. Why?', opts:[{ say:'“Moengangongo starts next week.”', chips:[['up', 'Moengangongo Happier'], ['down', 'Must Start Next Game']] }, { say:'“Nobody walks into this team.”', chips:[['up', 'Morale Up'], ['down', 'Moengangongo Less Happy']] }, { say:'“That stays in the dressing room.”', chips:[['up', 'Reputation Up']] }],
    over:'Posted Just Now', done:[['“Moengangongo starts next week”', 'That is a promise now.'], ['“Nobody walks into this team”', 'Shared 200 times by breakfast.'], ['“That stays in the dressing room”', 'No story there, and the players respect it.']] },
];
/* The interview waiting on the last result, or null: { id, out, face, who, note, q, opts:[{ say, chips:[[up|down|plain, text], ...] }, x3] }. Words in the game's language, not escaped. */
function hcIvNow(hc = hcJob()) {
  if (!hc || !hcLast || hcLast.talk || hcLast.iv === 0 || hcKidsOn()) return null;
  if (!hcIvUp || hcIvUp.of !== hcLast) hcIvUp = { of:hcLast, q:HC_IV_SAMPLES[(hc.totals.tests | 0) % HC_IV_SAMPLES.length] };
  return hcIvUp.q;
}
/* An answer given: what it did, done and saved. { over, head, line, chips } or null. */
function hcIvPick(i) { const q = hcIvNow(); if (!q || !q.opts[i]) return null; hcLast.iv = 0; save(); return { over:q.over, head:q.done[i][0], line:q.done[i][1], chips:q.opts[i].chips }; }
/* No Comment. */
function hcIvPass() { if (!hcIvNow()) return false; hcLast.iv = 0; save(); return true; }
/* For the tools: this question on the last result, whatever is due. */
function hcIvAsk(id) { const q = HC_IV_SAMPLES.find(x => x.id === id) || HC_IV_SAMPLES[0]; if (!hcLast) return false; delete hcLast.iv; delete hcLast.talk; hcIvUp = { of:hcLast, q }; return true; }

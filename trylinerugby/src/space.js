/* ---------- space: a moment on the ball after a pick-up, on Adults ----------
   The owner, 2026-12-16, playing Adults on his iPhone: "the opposition's almost suffocating ... tackled almost immediately and then
   having to pick up ... there's no flow to the game".
   So when your man picks the ball up from a ruck, or takes it from a scrum or a lineout, the CPU's men run on as they were running
   for `react` seconds before they turn to him. After a pass they come at once, as before, so passing is no easier than it was.
   Who has it: a side a person plays against the CPU on Adults (levelOf 1), in a match he plays (M.arcade, as src/edge.js). Never
   Juniors, Minis, Professional, International, Two Player, AI v AI, the demo or a drill. It draws no random number, so with SPACE.on
   false (SPACE='{"on":false}' in the harness) the game plays exactly as 32a8e74, draw for draw. Measured in README.md, Adults.
   Tried and left out: the CPU's line standing further back at the ruck, and fewer men coming at the carrier. Neither gave him longer. */
const SPACE = {
  on:true,
  adultMatch:0.48,
  react:[0, 0.3, 0],          // seconds, by level (Juniors, Adults, Professional)
};
// SPACE_TUNE
const spaceOn = t => !!(SPACE.on && M && M.arcade && !M.two && !M.kids && !practice && isHuman(t) && !isHuman(1 - t));   // side t: a person against the CPU, in a match he plays
const spaceHeld = c => c.quick && spaceOn(c.team) && c.hold < (adultsMatch() ? SPACE.adultMatch : SPACE.react[levelOf(c.team)]);   // c has just picked it up, and the CPU has not turned to him yet (quick: from a ruck, scrum or lineout, releaseTo)

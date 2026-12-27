/* =========================================================
   Interviews after a match (the owner, 26 Dec 2026: "post match interview can help with team performance / reputation - every so often with questions to the media...
   the current interview button shows Q&A but with no real point to it"). The rules and the words; the pop-up over the result is src/ui-coach-interview.js.

   The rules, all of them here (the numbers are in HC_IV):
   - A club's coach has them and a nation's, Juniors too; never Kids or Minis. Only after a result you took yourself, played, watched or Instant: never one Skip Ahead or
     a Test week played for you, nor one finished without you, nor one with a full-time talk to give (src/coach-talk.js), or whose card brings back what you said before.
   - About one match in four. The next is due HC_IV.gap results after the last, from the job's seed, the year and a count, never rnd(), so a reload says the same; where
     that result can have none it waits for the next that can. So never the first game of a job, a club taken after the sack too, and never two running: with both jobs the
     other job's next result is left alone as well.
   - Four outlets, two faces each, who take turns, so the same person comes back: television (going up, a title, the drop, the national job), the paper (the club, its money,
     its crowds and its board), a blogger (players, selection, style) and a podcaster (people).
   - What they ask follows from what has just happened and how things stand (when, who), and never what the save does not know, nor what is settled: a title won, a drop that is
     certain, a target met (hcIvUnsettled, hcIvAim). No question twice in a season, last season's after the rest, and in other words than the last time. Only where its three
     answers are a choice as things stand (hcIvReal): none does all that another does, or more.
   - What an answer does (fx) is what its chips say, all of it:
     mood    the squad's morale for the next game, as much as a dilemma moves it (CLUBQ.mood), inside the limit every mood shares (hcMoodNow, src/coach.js);
     rep     a club's Reputation, HC_IV.rep points of clubRep's either way, never more than HC_IV.most in all, and Union Watch by the same, never past what the league holds
             (clubUwMost). Half of both is left each summer. The Call goes by the seasons alone: nothing said here brings it, or keeps it away;
     crowd   more people at the next home game, once, by the way a match-day idea brings them (clubIdeaCrowd, clubIdeaGame): the full money game only. With no room for them
             it is Reputation instead, and says so; on Juniors' money, where nobody counts a crowd, it is Reputation too;
     feel    how one player feels, by the dilemmas' own rule and that player's character (clubAskFeel; by: a character's own answer to it). With a nation, a step of form;
     owe     a start in the next game, by the dilemmas' own promises, kept or broken with all that follows (clubAskGame);
     win, miss   what the next game of the job brings, whoever plays it and however: won, or not won.
   - No Comment is always there, and does nothing.
   - What you said comes back with that result, in one line on its card (hcLast.said; on the summary after Skip Ahead's Next Game): a claim made good or not, a promise
     kept or broken. One at a time: nothing bold is asked while one is still to come, nor another crowd. Kids switched on for a while: it waits for the next game off it.

   The save, iv on the job: { n how many there have been, due the job's games by which the next can come, log:[[id, wording, face, year]] each question's last time, the
   latest last, now:{ id, who, two } the one being asked, bet:{ id, o which answer, who, s the name in it } what is still to come back, mood 1 or -1 for the next game, crowd 1
   for the next home game, rep and uw the points put into Reputation and Union Watch }. None until the first question. While one is up its result's card is in the save
   beside it (hcLeftKeep, src/coach.js), so a page loaded again asks the same one.
   ========================================================= */
const HC_IV = {
  gap:[3, 3, 3, 3, 3, 4, 4, 5, 6],                     // how many results from one interview to the next, each of these as likely as another: with those that have to wait, about one match in four
  rep:1, most:4,                                       // a step of Reputation, in clubRep's points (CLUBW.rep), and the most of it interviews can have put in, either way: about one step of the ground (3.5), half a league title. Of Union Watch the same. It was 2 and 8 until a reputation took so much off the wages players ask (Club 6's CLUBW.ask, 26 Dec 2026)
  crowd:1.1, room:1.05,                                // the next home crowd; and how much bigger it has to come out, or the ground counts as full
  soon:[1, 3, 12], turn:[0.25, 0.5],                   // how much sooner a question comes up: one for any day, one about how things stand, one whose moment will not come again; how far back in the queue (its length is 1) whoever asked the time before last goes, and last time
  run:3, near:3, win:5, race:2,                        // wins or defeats running; places under the ones that go up, and still in with a chance; the most points a match can bring; a Championship worth talking about: rounds played
  close:5, ref:14, tries:4,                            // a defeat by so few points; one by so few that the referee may have had a part in it; so many tries
  part:3,                                              // a table worth talking about: a third of the season played
  over:3, under:2,                                     // so many places better than the board asked, and worse
  early:8, late:4,                                     // a new coach, in the club's first games; the season's last ones
  quiet:[0.95, 0.8],                                   // a poor crowd: of the level's usual, and of what the ground holds
  call:30,                                             // Union Watch from which the national job is talked about
  out:2,                                               // games left out running
  kid:21, old:32, young:22,                            // a youngster at a club, an old hand (the first age a player can retire after: HC.retire), and a youngster with a nation
  faces:{ tv:['tv1', 'tv2'], paper:['paper1', 'paper2'], blog:['blog1', 'blog2'], pod:['pod1', 'pod2'] },   // the photos, assets/media
};
/* Who asks (nat: with a nation), what stands over the headline after an answer, and a line about each of the eight. */
const HC_IV_OUTS = {
  tv:{ who:K_('TV Reporter'), over:K_('Tonight’s Headline') },
  paper:{ who:K_('Local Paper##a newspaper, asking a question'), nat:K_('Sunday Paper##a national newspaper, asking a question'), over:K_('Tomorrow’s Back Page##of a newspaper') },
  blog:{ who:K_('Fan Blogger'), over:K_('Posted Just Now##by a blogger') },
  pod:{ who:K_('Podcaster'), over:K_('This Week’s Episode##of a podcast') },
};
const HC_IV_NOTES = { tv1:K_('Live from the Ground##a television reporter'), tv2:K_('Two Questions, Then the Weather##a television reporter'), paper1:K_('Has Been Coming Since 1974##a newspaper reporter'), paper2:K_('Reads the Small Print##a newspaper reporter'),
  blog1:K_('Films Even the Warm-Up##a blogger'), blog2:K_('4,000 Followers and Counting##a blogger'), pod1:K_('Records It in a Garden Shed##a podcaster'), pod2:K_('Episode 212, and Still Going##a podcaster') };

/* ---------- the questions ---------- */
/* Each: its outlet (out), when it fits (when) and who it is about (who, a player; two: a pair), its wordings (q) and three answers: what you say, what it does (fx, and by, by
   character), the headline (head), a line on how it went down (line), and for one that comes back how it is remembered (back). {0} is the player; {1} the other of a pair, or
   the player's age or caps (num). soon: 0 for any day, 2 for a moment that will not come again, 1 for the rest. nat: a nation's; the rest are a club's. F: hcIvFacts. */
const HC_IV_ASKS = [
  // ----- television
  { id:'up', soon:2, out:'tv', when:F => F.up && F.run >= HC_IV.run, q:[K_('You cannot stop winning. Are you going up?'), K_('Another win. Is this club going up?')], opts:[
    { say:K_('“It is all down to these players.”'), fx:{ mood:1 }, head:K_('“Down to these players”'), line:K_('It is already up on the changing room wall.') },
    { say:K_('“One game at a time.”'), fx:{ rep:1 }, head:K_('“One game at a time”'), line:K_('Not much of a headline. People trust you for it.') },
    { say:K_('“We are going up. Get your tickets.”'), fx:{ crowd:1, miss:{ mood:-1 } }, head:K_('“We are going up”'), line:K_('The phone is ringing for tickets. Win the next one, or they will remind you.'), back:K_('You said you were going up.') }] },
  { id:'title', soon:2, out:'tv', when:F => F.old && F.place === 1 && F.open(1), q:[K_('Top of the table. Can anybody catch you?'), K_('You are top. Is the title yours to lose?')], opts:[
    { say:K_('“We have won nothing. Nothing at all.”'), fx:{ rep:1, mood:-1 }, head:K_('“We have won nothing”'), line:K_('Quite right. The squad had been planning a party.') },
    { say:K_('“It is ours. Show this again at the end.”'), fx:{ mood:1, miss:{ rep:-1 } }, head:K_('“It is ours”##the title'), line:K_('The players are walking taller. Everybody below you has taken note.'), back:K_('You said the title was yours.') },
    { say:K_('“Come and see. The view is good up here.”'), fx:{ crowd:1 }, head:K_('“The view is good up here”'), line:K_('A few more will come up for a look.') }] },
  { id:'drop', soon:2, out:'tv', when:F => F.old && F.drop && F.open(F.safe), q:[K_('You are in the bottom two. Can you stay up?'), K_('The table says you are going down. Are you?')], opts:[
    { say:K_('“We are staying up. Write it down.”'), fx:{ mood:1, miss:{ rep:-1 } }, head:K_('“We are staying up”'), line:K_('The players heard you say it. Now they have to do it.'), back:K_('You said you were staying up.') },
    { say:K_('“The table is right. We must be better.”'), fx:{ rep:1, mood:-1 }, head:K_('“The table is right”'), line:K_('Honest, and it stung. Nobody in the room could argue.') },
    { say:K_('“Get down here and shout for us.”'), fx:{ crowd:1 }, head:K_('“Get down here and shout”'), line:K_('Somebody has found a drum. Sorry in advance.') }] },
  { id:'call', out:'tv', when:F => !headCoach && (F.hc.uw | 0) >= HC_IV.call, q:[K_('Would you like to coach your country one day?'), K_('The national job. Would you take it?')], opts:[
    { say:K_('“I have a club to run.”'), fx:{ mood:1 }, head:K_('“I have a club to run”'), line:K_('The squad played it back twice, to be sure.') },
    { say:K_('“Who would say no to that?”'), fx:{ rep:1, mood:-1 }, head:K_('“Who would say no?”'), line:K_('A fair answer. Half the squad now thinks you are leaving.') },
    { say:K_('“Ask me when we have won a few more.”'), fx:{ win:{ rep:1 }, miss:{ mood:-1 } }, head:K_('“A few more wins first”'), line:K_('Fair enough. The next game is a good place to start.'), back:K_('You said to ask when you had won a few more.') }] },
  { id:'both', out:'tv', when:() => clubLinked(), q:[K_('Club and country. Who gets the best of you?'), K_('Two jobs, one coach. Who comes first?')], opts:[
    { say:K_('“Whoever plays next.”'), fx:{ rep:1 }, head:K_('“Whoever plays next”'), line:K_('Neat. Neither side can complain, and both of them did.') },
    { say:K_('“The club. Do not tell the union.”'), fx:{ mood:1, rep:-1 }, head:K_('“The club comes first”'), line:K_('The squad cheered. The union has a television too.') },
    { say:K_('“I sleep in the car. It is working so far.”'), fx:{ win:{ mood:1 }, miss:{ rep:-1 } }, head:K_('“It is working so far”'), line:K_('So far. The next result will say how far that is.'), back:K_('You said the two jobs were working.') }] },
  { id:'rout', soon:2, out:'tv', when:F => F.by >= HC_WHY.club.big, q:[K_('You ran away with that. How good is this side?'), K_('That was some win. What else can they do?')], opts:[
    { say:K_('“Better than that. They are not finished.”'), fx:{ mood:1 }, head:K_('“They are not finished”'), line:K_('They were singing before the boots were off.') },
    { say:K_('“Credit to the others. They kept going.”'), fx:{ rep:1 }, head:K_('“They kept going”'), line:K_('The other side wrote to say thank you. In pen.') },
    { say:K_('“I would not want to play us next.”'), fx:{ crowd:1, miss:{ mood:-1 } }, head:K_('“Who wants us next?”'), line:K_('Good for tickets. The next side has seen it as well.'), back:K_('You said nobody would want to play you.') }] },
  { id:'ref', out:'tv', when:F => F.res < 0 && F.by >= -HC_IV.ref, q:[K_('What did you make of the referee?'), K_('Did the referee get it right today?')], opts:[
    { say:K_('“It is a hard job. No complaints.”'), fx:{ rep:1 }, head:K_('“No complaints”'), line:K_('The referee has never been so surprised.') },
    { say:K_('“I counted three penalties we never got.”'), fx:{ mood:1, rep:-1 }, head:K_('“I counted three”'), line:K_('The squad feels backed. The league has asked for your list.') },
    { say:K_('“Ask me about the next one instead.”'), fx:{ win:{ mood:1 }, miss:{ rep:-1 } }, head:K_('“Ask me about the next one”'), line:K_('Everybody will. Win it, and that is an easy chat.'), back:K_('You said to ask about the next one.') }] },
  { id:'season', out:'tv', soon:0, when:F => F.left >= HC_IV.late, q:[K_('What would make this a good season?'), K_('What do you want from the rest of the season?')], opts:[
    { say:K_('“The same faces, still smiling at the end.”'), fx:{ mood:1 }, head:K_('“Still smiling at the end”'), line:K_('Soft, for you. The squad has been very polite all day.') },
    { say:K_('“What the board asked for, and a bit over.”'), fx:{ rep:1 }, head:K_('“And a bit over”'), line:K_('The board has underlined the last part.') },
    { say:K_('“Something shiny for that shelf.”'), fx:{ crowd:1, miss:{ mood:-1 } }, head:K_('“Something shiny”##a trophy'), line:K_('People like a coach who says it. They like one who does it more.'), back:K_('You said you wanted something shiny.##a trophy') }] },
  // ----- the paper
  { id:'fans', soon:2, out:'paper', when:F => F.run <= -HC_IV.run, q:[K_('Another defeat. What do you tell the fans?'), K_('The fans went home quiet again. What now?')], opts:[
    { say:K_('“Blame me, not the players.”'), fx:{ mood:1, rep:-1 }, head:K_('“Blame me”'), line:K_('The players will remember it. So will everybody else.') },
    { say:K_('“That was not good enough.”'), fx:{ rep:1, mood:-1 }, head:K_('“Not good enough”'), line:K_('The fans agree. The dressing room is quieter.') },
    { say:K_('“Come back and see. We will put it right.”'), fx:{ crowd:1, miss:{ rep:-1 } }, head:K_('“We will put it right”'), line:K_('They will be back, to see if you do.'), back:K_('You said you would put it right.') }] },
  { id:'full', soon:2, out:'paper', when:F => !!F.day && F.day.turned > 0 && !['busy', 'end'].includes(clubBuildWhy(F.hc, 'cap')), q:[K_('People could not get in today. Is it too small?##a rugby ground'), K_('Not a space left today. Will you build?')], opts:[
    { say:K_('“A full house is worth a score to us.”'), fx:{ mood:1 }, head:K_('“Worth a score to us”'), line:K_('They will sing that one back to you.') },
    { say:K_('“One brick at a time. No promises.”'), fx:{ rep:1, mood:-1 }, head:K_('“One brick at a time”'), line:K_('The treasurer has framed it. The players read it as no pay rise.') },
    { say:K_('“Keep winning and we will need two.”##two grounds'), fx:{ win:{ rep:1 }, miss:{ mood:-1 } }, head:K_('“We will need two”##two grounds'), line:K_('Two grounds is a lot of grass. Win the next one first.'), back:K_('You said keep winning and you would need two.##two grounds') }] },
  { id:'empty', out:'paper', when:F => !!F.day && F.day.crowd < Math.min(HC_IV.quiet[0]*clubPeople(F.hc, clubUsualCrowd(clubLevel(F.hc))), HC_IV.quiet[1]*F.day.holds), q:[K_('Plenty of room in the stand today. A worry?'), K_('It was quiet out there. Where is everybody?')], opts:[
    { say:K_('“Those who came made plenty of noise.”'), fx:{ rep:1 }, head:K_('“Plenty of noise”'), line:K_('They did. All of them have told somebody.') },
    { say:K_('“We play the same for ten or ten thousand.”'), fx:{ mood:1 }, head:K_('“Ten or ten thousand”'), line:K_('The squad likes that. Ten is a bit close to the truth.') },
    { say:K_('“Come next time. We will make it worth it.”'), fx:{ crowd:1, miss:{ rep:-1 } }, head:K_('“We will make it worth it”'), line:K_('A few have said they will. They are bringing a cushion.'), back:K_('You said you would make it worth it.') }] },
  { id:'price', out:'paper', when:F => F.full && F.home && clubTix(F.hc) === 2, q:[K_('People say the tickets cost too much. Do they?'), K_('Is it fair to charge that for a ticket?')], opts:[
    { say:K_('“It keeps the lights on and the squad here.”'), fx:{ mood:1, rep:-1 }, head:K_('“It keeps the lights on”'), line:K_('The squad is glad to be staying. The letters page is not.') },
    { say:K_('“I pay for mine as well.”'), fx:{ rep:1 }, head:K_('“I pay for mine”'), line:K_('People liked that. Nobody has ever seen you do it.') },
    { say:K_('“Come once. If it is bad, tell me.”'), fx:{ crowd:1, miss:{ rep:-1 } }, head:K_('“If it is bad, tell me”'), line:K_('You will be told. People round here are good at it.'), back:K_('You said to tell you if it was bad.') }] },
  { id:'red', soon:2, out:'paper', when:F => F.full && F.hc.funds < 0, q:[K_('The club is in the red. How bad is it?'), K_('There is no money left. What happens now?')], opts:[
    { say:K_('“I coach. The board does the sums.”'), fx:{ mood:1, rep:-1 }, head:K_('“The board does the sums”'), line:K_('The squad can relax. The board would like to see you.') },
    { say:K_('“We all have to be careful now.”'), fx:{ rep:1, mood:-1 }, head:K_('“We have to be careful”'), line:K_('Sensible. The biscuits went the same day.') },
    { say:K_('“Fill the ground and we are half way.”'), fx:{ crowd:1 }, head:K_('“Fill the ground”'), line:K_('Some of them will. One has offered a raffle.') }] },
  { id:'window', out:'paper', when:F => clubWindow(F.hc) === 'mid' && !clubMarketWhy(F.hc), q:[K_('The transfer window is open. Who is coming?'), K_('You can sign players again. Any news?')], opts:[
    { say:K_('“Nobody. I like the ones we have.”'), fx:{ mood:1 }, head:K_('“I like the ones we have”'), line:K_('A few players have stopped checking their phones.') },
    { say:K_('“Anybody who makes us better.”'), fx:{ rep:1, mood:-1 }, head:K_('“If they make us better”'), line:K_('Good sense. Everybody is wondering whose shirt you mean.') },
    { say:K_('“You will like it when you see it.”'), fx:{ crowd:1, miss:{ rep:-1 } }, head:K_('“You will like it”'), line:K_('Now they think you have signed somebody famous.'), back:K_('You said they would like what they saw.') }] },
  { id:'bid', soon:2, out:'paper', who:F => F.bids.find(F.room), q:[K_('You turned down an offer for {0}. Why?'), K_('A club wanted {0} and you said no. Why?')], opts:[
    { say:K_('“{0} is not for sale. Simple.”'), fx:{ feel:1 }, head:K_('“Not for sale”'), line:K_('{0} has sent it to the whole family.') },
    { say:K_('“I pick who leaves. Nobody else does.”'), fx:{ mood:1, feel:-1 }, by:{ amb:-2 }, head:K_('“I pick who leaves”'), line:K_('The squad nodded. {0} did not.') },
    { say:K_('“They can ask again with more.”'), fx:{ rep:1, feel:-1 }, head:K_('“Ask again with more”'), line:K_('Good business. {0} had hoped for a nicer reason.') }] },
  { id:'behind', out:'paper', when:F => F.res <= 0 && F.old && !F.drop && F.over <= -HC_IV.under, q:[K_('The board wanted better than this. A worry?'), K_('You are behind what the board asked for. Why?')], opts:[
    { say:K_('“We are better than the table says.”'), fx:{ mood:1, rep:-1 }, head:K_('“Better than the table”'), line:K_('The squad agrees. The table has not changed its mind.') },
    { say:K_('“The board is right to ask.”'), fx:{ rep:1, mood:-1 }, head:K_('“The board is right”'), line:K_('That went down well upstairs. Less well in the showers.') },
    { say:K_('“The next one is where it turns.”'), fx:{ win:{ rep:1 }, miss:{ mood:-1 } }, head:K_('“This is where it turns”'), line:K_('You picked a game. Everybody has written it down.'), back:K_('You said the next one was where it turned.') }] },
  { id:'ahead', out:'paper', when:F => F.res > 0 && F.old && F.over >= HC_IV.over, q:[K_('Nobody expected you to be this high. Did you?'), K_('You are well above what was asked. How?')], opts:[
    { say:K_('“Hard work, and nobody told them not to.”'), fx:{ mood:1 }, head:K_('“Nobody told them not to”'), line:K_('It is on the wall already, spelt wrong.') },
    { say:K_('“Nobody gives out cups for this.”'), fx:{ rep:1 }, head:K_('“No cups for this”'), line:K_('A calm head. People like that in a coach.') },
    { say:K_('“The board should have asked for more.”'), fx:{ crowd:1, miss:{ rep:-1 } }, head:K_('“Ask for more”'), line:K_('They will. They have circled your next game.'), back:K_('You said the board should have asked for more.') }] },
  { id:'home', out:'paper', soon:0, when:F => F.full, q:[K_('Why should people come to your next home game?'), K_('Give me one reason to come and watch you.')], opts:[
    { say:K_('“Because we are going to win.”'), fx:{ crowd:1, miss:{ rep:-1 } }, head:K_('“We are going to win”'), line:K_('That will do it. Now there is only the winning to sort out.'), back:K_('You said you were going to win.') },
    { say:K_('“The pies. I am not joking.”##food sold at the ground'), fx:{ rep:1 }, head:K_('“The pies”##food sold at the ground'), line:K_('You have a friend in the kitchen, and a few outside it.') },
    { say:K_('“These players deserve a crowd.”'), fx:{ mood:1 }, head:K_('“They deserve a crowd”'), line:K_('The players heard you, and stood up a bit straighter.') }] },
  { id:'newjob', soon:2, out:'paper', when:F => (F.hc.from || 1) === F.hc.year && F.g <= HC_IV.early && !clubOwn(F.hc), q:[K_('You are new here. What should people expect?'), K_('A new coach. What will be different now?')], opts:[
    { say:K_('“Hard work, and one joke a week.”'), fx:{ mood:1 }, head:K_('“One joke a week”'), line:K_('The squad has had this week’s. They were kind about it.') },
    { say:K_('“I will listen first and shout later.”'), fx:{ rep:1 }, head:K_('“I will listen first”'), line:K_('Nobody here has ever been promised that before.') },
    { say:K_('“A win, and soon. Tell your neighbours.”'), fx:{ crowd:1, miss:{ rep:-1 } }, head:K_('“Tell your neighbours”'), line:K_('The neighbours have been told.'), back:K_('You said there would be a win soon.') }] },
  // ----- a blogger
  { id:'left', out:'blog', who:F => F.bench.filter(m => !F.next.has(m.id) && (m.lo | 0) >= HC_IV.out && F.room(m) && clubMoodClaim(F.hc, m, F.at(m.pos))).sort((a, b) => (a.md | 0) - (b.md | 0) || (b.lo | 0) - (a.lo | 0) || a.id - b.id)[0],
    q:[K_('{0} was left out again. Why?'), K_('Everybody asks me about {0}. Why no start?')], opts:[
    { say:K_('“{0} starts the next one.”'), fx:{ feel:2, owe:1 }, head:K_('“{0} starts next”'), line:K_('That is a promise now. Everybody has read it.') },
    { say:K_('“Nobody walks into this team.”'), fx:{ mood:1, feel:-1 }, by:{ amb:-2, loy:0, pro:0 }, head:K_('“Nobody walks in”'), line:K_('Shared 200 times by breakfast. Once by {0}.') },
    { say:K_('“That stays in the dressing room.”'), fx:{ rep:1 }, head:K_('“It stays in the room”'), line:K_('No story there, and people respect it.') }] },
  { id:'low', out:'blog', who:F => F.free.filter(m => clubMoodLow(F.hc, m)).sort((a, b) => (a.md | 0) - (b.md | 0) || a.id - b.id)[0], q:[K_('{0} looks unhappy to me. Is that right?'), K_('Is {0} unhappy here?')], opts:[
    { say:K_('“We talked. {0} is fine.”'), fx:{ feel:1, rep:-1 }, head:K_('“{0} is fine”'), line:K_('{0} feels a bit better. Nobody else believes a word.') },
    { say:K_('“Everybody here wants to play. Good.”'), fx:{ mood:1, feel:-1 }, head:K_('“Everybody wants to play”'), line:K_('The squad liked it. {0} wanted a better answer.') },
    { say:K_('“No more than I am in the rain.”'), fx:{ rep:1 }, head:K_('“No more than I am”'), line:K_('You got away with that one.') }] },
  { id:'off', out:'blog', who:F => F.one(F.on.filter(m => m.form < 0 && F.here(m)), 'off'), q:[K_('{0} is having a bad run. Time for a change?'), K_('Is it time to leave {0} out?')], opts:[
    { say:K_('“Nobody gets dropped for one bad day.”'), fx:{ mood:1 }, head:K_('“One bad day”'), line:K_('Seven players breathed out. One of them twice.') },
    { say:K_('“Nobody owns a shirt here.”'), fx:{ rep:1, feel:-1 }, by:{ pro:0 }, head:K_('“Nobody owns a shirt”'), line:K_('Firm but fair. {0} has hidden the shirt.') },
    { say:K_('“{0} will show you. Come and see.”'), fx:{ crowd:1, miss:{ rep:-1 } }, head:K_('“Come and see”'), line:K_('Some of them will. {0} has been told, gently.'), back:K_('You said {0} would show them.') }] },
  { id:'style', out:'blog', when:F => F.res > 0 && F.tries >= HC_IV.tries, q:[K_('Tries everywhere. Is that you from now on?'), K_('That was fun. Is this how you play now?')], opts:[
    { say:K_('“As long as I am here, yes.”'), fx:{ crowd:1, miss:{ mood:-1 } }, head:K_('“As long as I am here”'), line:K_('Somebody has printed it on a shirt already.'), back:K_('You said you would always play like that.') },
    { say:K_('“I would swap two tries for one tackle.”'), fx:{ rep:1, mood:-1 }, head:K_('“I would swap two tries”'), line:K_('The front row agrees. The wing is not speaking to you.') },
    { say:K_('“They see space and they run. I clap.”'), fx:{ mood:1 }, head:K_('“They run. I clap”'), line:K_('The squad would like you to clap more.') }] },
  { id:'close', out:'blog', when:F => F.res < 0 && F.by >= -HC_IV.close, q:[K_('So close. What went wrong at the end?'), K_('A few points in it. What would you change?')], opts:[
    { say:K_('“One late call of mine. I want it back.”'), fx:{ mood:1, rep:-1 }, head:K_('“I want it back”'), line:K_('Nobody in the room blames you. A few outside it do.') },
    { say:K_('“The last two minutes. We went quiet.”'), fx:{ rep:1, mood:-1 }, head:K_('“We went quiet”'), line:K_('They are not quiet now. It is mostly about you.') },
    { say:K_('“The score. We win that one next time.”'), fx:{ win:{ mood:1 }, miss:{ rep:-1 } }, head:K_('“We win that next time”'), line:K_('Next time is the next game. No pressure.'), back:K_('You said you would win it next time.') }] },
  { id:'captain', out:'blog', soon:0, who:F => (F.cap && F.on.includes(F.cap) ? F.cap : null), q:[K_('Is {0} the right captain?'), K_('Why is {0} the captain?')], opts:[
    { say:K_('“I do not pick captains on the internet.”'), fx:{ rep:1 }, head:K_('“Not on the internet”'), line:K_('The internet took it badly. Everybody else liked it.') },
    { say:K_('“The job goes to whoever earns it.”'), fx:{ mood:1, feel:-1 }, head:K_('“Whoever earns it”'), line:K_('Seven players stood up straighter. One of them has it already.') },
    { say:K_('“{0} will lead us to the next win.”'), fx:{ win:{ mood:1 }, miss:{ rep:-1 } }, head:K_('“{0} will lead us”'), line:K_('No weight on those shoulders at all, then.'), back:K_('You said {0} would lead you to a win.') }] },
  { id:'credit', out:'blog', soon:0, who:F => F.one(F.on.filter(m => F.here(m) && F.room(m) && m !== F.cap), 'credit'), q:[K_('Who does not get enough credit in this team?'), K_('Who is the best player nobody talks about?')], opts:[
    { say:K_('“{0}. Watch the tackles.”'), fx:{ feel:2 }, head:K_('“Watch {0}”'), line:K_('{0} has watched it eleven times.') },
    { say:K_('“All of them. That is how it works.”'), fx:{ mood:1 }, head:K_('“All of them”'), line:K_('Safe, and the squad liked it anyway.') },
    { say:K_('“The coach. Obviously.”'), fx:{ rep:1 }, head:K_('“The coach”'), line:K_('Your best joke so far. Low bar, but well done.') }] },
  { id:'owed', out:'blog', who:F => F.owed[0], q:[K_('You promised {0} a start. When is it?'), K_('{0} is still waiting for that start. How long?')], opts:[
    { say:K_('“The next one. You can quote me.”'), fx:{ feel:1, owe:1 }, head:K_('“The next one”'), line:K_('You have been quoted. {0} has a copy.') },
    { say:K_('“When the time is right.”'), fx:{ rep:1, feel:-1 }, head:K_('“When the time is right”'), line:K_('Careful. {0} has heard careful before.') },
    { say:K_('“{0} knows the plan. You do not.”'), fx:{ mood:1, rep:-1 }, head:K_('“You do not know the plan”'), line:K_('The squad enjoyed that. The comments did not.') }] },
  // ----- a podcaster
  { id:'kid', out:'pod', num:'age', who:F => F.on.filter(m => m.age <= HC_IV.kid && F.room(m) && F.here(m)).sort((a, b) => a.age - b.age || a.id - b.id)[0], q:[K_('{0} is only {1}. How good can they be?'), K_('Is {0} really only {1}?')], opts:[
    { say:K_('“Good enough is old enough.”'), fx:{ feel:2 }, head:K_('“Old enough”'), line:K_('{0} has played it to everybody at home.') },
    { say:K_('“Ask me in three years.”'), fx:{ rep:1, feel:-1 }, by:{ amb:-2, loy:0, pro:0 }, head:K_('“Ask me in three years”'), line:K_('Sensible. {0} has worked out the date.') },
    { say:K_('“{0} still carries the kit bag.”'), fx:{ mood:1, feel:-1 }, by:{ pro:0 }, head:K_('“Still carries the kit”'), line:K_('The older ones loved that. {0} carried the bag.') }] },
  { id:'debut', soon:2, out:'pod', who:F => F.on.find(m => m.caps === 1 && F.here(m)), q:[K_('First game for {0}. What did you say?'), K_('That was a first game for {0}. Any nerves?')], opts:[
    { say:K_('“I said enjoy it. It goes very fast.”'), fx:{ feel:2 }, head:K_('“Enjoy it”'), line:K_('{0} has asked for a copy.') },
    { say:K_('“I said the tackling starts now.”'), fx:{ mood:1 }, head:K_('“The tackling starts now”'), line:K_('The old hands had heard it before. They still liked it.') },
    { say:K_('“Not much. I was more nervous.”'), fx:{ rep:1 }, head:K_('“I was more nervous”'), line:K_('Honest. People like that in a coach.') }] },
  { id:'pom', out:'pod', who:F => (F.pom && F.here(F.pom) ? F.pom : null), q:[K_('{0} was the best player out there. Agree?'), K_('{0} stood out today. Did you expect that?')], opts:[
    { say:K_('“I have been saying so for weeks.”'), fx:{ rep:1 }, head:K_('“I have been saying so”'), line:K_('Nobody remembers you saying so. They like it anyway.') },
    { say:K_('“It takes seven. {0} knows.”'), fx:{ mood:1, feel:-1 }, by:{ loy:0, pro:0 }, head:K_('“It takes seven”'), line:K_('Six players agreed. {0} is thinking about it.') },
    { say:K_('“Come and see {0} next time.”'), fx:{ crowd:1 }, head:K_('“Come and see for yourself”'), line:K_('Some of them will. {0} has been told to look busy.') }] },
  { id:'old', out:'pod', num:'age', who:F => F.one(F.on.filter(m => m.age >= HC_IV.old && F.here(m)), 'old'), q:[K_('{0} is {1}. How much longer?'), K_('How long can {0} go on at {1}?##a player, by age')], opts:[
    { say:K_('“Until the knees write to me.”'), fx:{ mood:1 }, head:K_('“Until the knees write”'), line:K_('The squad has started writing the letter.') },
    { say:K_('“Nobody plays for ever.”'), fx:{ rep:1, feel:-1 }, by:{ loy:0, pro:0 }, head:K_('“Nobody plays for ever”'), line:K_('Fair, and a bit cold. {0} heard it on the way home.') },
    { say:K_('“Come and see while you still can.”'), fx:{ crowd:1, feel:-1 }, by:{ pro:0 }, head:K_('“While you still can”'), line:K_('Good for the gate. {0} would like a word with you.') }] },
  { id:'hurt', out:'pod', who:F => F.on.find(m => m.knock), q:[K_('{0} took a knock today. How bad is it?'), K_('Is {0} all right after that knock?')], opts:[
    { say:K_('“Ask {0}, not me. It is private.”'), fx:{ rep:1 }, head:K_('“It is private”'), line:K_('Quite right. People thought better of you for it.') },
    { say:K_('“A chance for somebody else, then.”'), fx:{ mood:1, feel:-1 }, head:K_('“A chance for somebody”'), line:K_('The bench sat up. {0} was lying down, and heard it.') },
    { say:K_('“We will win the next one for {0}.”'), fx:{ win:{ mood:1 }, miss:{ rep:-1 } }, head:K_('“For {0}”##a win, for a player who is hurt'), line:K_('The squad means it too. It only has to happen now.'), back:K_('You said you would win it for {0}.') }] },
  { id:'spirit', out:'pod', soon:0, q:[K_('What is it like in your dressing room?'), K_('How is the mood in the squad?')], opts:[
    { say:K_('“Loud. The music is terrible.”'), fx:{ mood:1 }, head:K_('“The music is terrible”'), line:K_('They have turned it up.') },
    { say:K_('“Quiet. You can hear people thinking.”'), fx:{ rep:1 }, head:K_('“You can hear them think”'), line:K_('It sounded clever, so nobody asked again.') },
    { say:K_('“Come and hear it for yourself.”'), fx:{ crowd:1 }, head:K_('“Come and hear it”'), line:K_('They will be outside the door with a flask.') }] },
  { id:'last', out:'pod', when:F => F.left <= HC_IV.late, q:[K_('Not many games left. How are they holding up?'), K_('Nearly the end. Are they still running for you?')], opts:[
    { say:K_('“Nobody has a shirt for next year yet.”'), fx:{ rep:1, mood:-1 }, head:K_('“Nobody has a shirt yet”'), line:K_('True. Several players have started running again.') },
    { say:K_('“They are tired. So am I. We are fine.”'), fx:{ mood:1 }, head:K_('“We are fine”'), line:K_('The squad sent you a photo of them all asleep.') },
    { say:K_('“Still running. Come and see for yourself.”'), fx:{ crowd:1, miss:{ rep:-1 } }, head:K_('“Still running”'), line:K_('They will hold you to that.'), back:K_('You said they were still running.') }] },
  { id:'away', out:'pod', soon:0, when:F => !F.home, q:[K_('A long way home tonight. What happens on the bus?'), K_('Is it a quiet bus home?')], opts:[
    { say:K_('“Cards, crisps, and somebody sings.”'), fx:{ mood:1 }, head:K_('“Somebody sings”'), line:K_('The squad wants it known that it was you.') },
    { say:K_('“I pick the music. Nobody argues.”'), fx:{ rep:1, mood:-1 }, head:K_('“I pick the music”'), line:K_('Firm. There was a vote afterwards. You lost.') },
    { say:K_('“Win the next one and they pick the music.”'), fx:{ win:{ rep:1 }, miss:{ mood:-1 } }, head:K_('“Win and you choose”##the music on the bus'), line:K_('There are seven volunteers. Now win it.'), back:K_('You said a win would pick the music.') }] },

  // ----- with a nation: no money, no crowd and no Reputation, so what moves is the squad's morale and a player's form
  { id:'ncup', soon:2, nat:1, out:'tv', two:1, when:F => F.kind === 'world' && F.res >= 0, who:F => { const a = F.star(m => m.form < 1 && m !== F.cap, 'cup'); return [a, F.cap && F.cap.form < 1 && F.here(F.cap) ? F.cap : F.star(m => m.form < 1 && m !== a, 'cup2')]; }, q:[K_('Can this team win the World Cup?'), K_('Is this your year for the World Cup?')], opts:[
    { say:K_('“With {0} on the field, yes.”'), fx:{ feel:1 }, head:K_('“Yes, with {0}”'), line:K_('{0} has been stopped in the street twice since.') },
    { say:K_('“{1} thinks so. I never argue.”'), fx:{ feel2:1 }, head:K_('“{1} thinks so”'), line:K_('{1} has said it again, louder.') },
    { say:K_('“Yes. Somebody has to.”'), fx:{ mood:1 }, head:K_('“Somebody has to”'), line:K_('The squad has cleared a shelf. The union would like it back.') }] },
  { id:'nchamp', nat:1, out:'tv', when:F => F.race, who:F => F.star(m => m.form === 0, 'champ'), q:[K_('Can you win the Championship from here?'), K_('The title is there to win. Can you finish it?')], opts:[
    { say:K_('“Yes. We have {0}.”'), fx:{ feel:1 }, head:K_('“Yes, we have {0}”'), line:K_('{0} is trying not to smile.') },
    { say:K_('“It takes all twelve, not one star.”'), fx:{ mood:1, feel:-1 }, head:K_('“It takes all twelve”'), line:K_('The bench loved that. {0} had hoped to hear a name.') },
    { say:K_('“Yes. And I want the next one first.”'), fx:{ mood:1, miss:{ mood:-1 } }, head:K_('“Yes, we can win it”'), line:K_('Said out loud, on television. Now win the next one.'), back:K_('You said you could win it.') }] },
  { id:'ncountry', nat:1, out:'tv', soon:0, who:F => F.star(m => m.form < 1, 'country'), q:[K_('What is it like to coach your country?'), K_('Is this the hardest job there is?')], opts:[
    { say:K_('“It is the best seat in the house.”'), fx:{ mood:1 }, head:K_('“The best seat in the house”'), line:K_('The squad liked that. You have not sat in it once.') },
    { say:K_('“Hard. {0} helps.”'), fx:{ feel:1, mood:-1 }, head:K_('“{0} helps”'), line:K_('{0} will be hard to live with. The others said so first.') },
    { say:K_('“{0} makes the next one easy.”'), fx:{ feel:1, miss:{ feel:-1 } }, head:K_('“{0} makes it easy”'), line:K_('No weight on anybody at all, then.'), back:K_('You said {0} would make it easy.') }] },
  { id:'nlost', nat:1, out:'paper', when:F => F.res < 0 && !F.champs, who:F => F.star(m => m.form < 1, 'lost'), q:[K_('The whole country saw you lose. What now?'), K_('That hurt to watch. What went wrong?')], opts:[
    { say:K_('“I picked the plan. Blame me.”'), fx:{ mood:1 }, head:K_('“Blame me”'), line:K_('The players will remember that.') },
    { say:K_('“{0} never stopped. Start there.”'), fx:{ feel:1, mood:-1 }, head:K_('“{0} never stopped”'), line:K_('{0} is lifted. The other six have questions.') },
    { say:K_('“{0} will put it right next time.”'), fx:{ feel:1, miss:{ feel:-1 } }, head:K_('“{0} will fix it”'), line:K_('A lot to hang on one player.'), back:K_('You said {0} would put it right.') }] },
  { id:'nsummer', soon:2, nat:1, out:'paper', when:F => F.kind === 'summer', who:F => F.on.filter(m => m.form < 1 && F.here(m)).sort((a, b) => a.caps - b.caps || a.id - b.id)[0], q:[K_('Summer Tests. Do they really matter?'), K_('Is the summer only for trying people out?')], opts:[
    { say:K_('“Ask anybody who got a shirt today.”'), fx:{ mood:1 }, head:K_('“Ask anybody with a shirt”'), line:K_('The squad cut it out and put it on the door.') },
    { say:K_('“It matters to {0}.”'), fx:{ feel:1, mood:-1 }, head:K_('“It matters to {0}”'), line:K_('{0} will run all night. The others felt left out of it.') },
    { say:K_('“Watch {0} next time, then ask me.”'), fx:{ feel:1, miss:{ feel:-1 } }, head:K_('“Watch {0}”'), line:K_('Everybody will be watching. {0} knows it too.'), back:K_('You said to watch {0}.') }] },
  { id:'ntarget', nat:1, out:'paper', soon:0, when:F => F.aim, who:F => F.star(m => m.form === 0, 'target'), q:[K_('The union wants results. Can you get them?'), K_('Can you do what the union has asked?')], opts:[
    { say:K_('“{0} asks for more than that.”'), fx:{ feel:1 }, head:K_('“{0} asks for more”'), line:K_('The union has written to {0} instead.') },
    { say:K_('“Yes, once {0} catches the ball.”'), fx:{ mood:1, feel:-1 }, head:K_('“Yes, with better hands”##catching and passing'), line:K_('The squad laughed. {0} has taken a ball home.') },
    { say:K_('“The next one will show you.”'), fx:{ mood:1, miss:{ mood:-1 } }, head:K_('“The next one will show you”'), line:K_('It will. One way or the other.'), back:K_('You said the next one would show them.') }] },
  { id:'nout', nat:1, out:'blog', who:F => F.fit.filter(m => !F.on.includes(m) && !F.hurt.has(m.id) && m.form === 0).sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id)[0], q:[K_('{0} did not start. What does that say?'), K_('Why was {0} on the bench?')], opts:[
    { say:K_('“{0} is still in my best twelve.”'), fx:{ feel:1 }, head:K_('“Still in my best twelve”'), line:K_('{0} has read it out to the rest of the bench.') },
    { say:K_('“I pick the team. That is the job.”'), fx:{ mood:1, feel:-1 }, head:K_('“I pick the team”'), line:K_('The seven who played liked it. {0} has gone for a run.') },
    { say:K_('“Win the next one and nobody asks.”'), fx:{ mood:1, miss:{ mood:-1 } }, head:K_('“Win and nobody asks”'), line:K_('True. If you do not, everybody does.'), back:K_('You said nobody asks when you win.') }] },
  { id:'nstyle', nat:1, out:'blog', when:F => F.res > 0 && F.tries >= HC_IV.tries, who:F => F.star(m => m.form === 0, 'style'), q:[K_('That was good to watch. Is it here to stay?'), K_('Tries all over the place. Is that the plan?')], opts:[
    { say:K_('“The plan is to give it to {0}.”##the ball'), fx:{ feel:1 }, head:K_('“Give it to {0}”##the ball'), line:K_('It is {0}’s favourite plan as well.') },
    { say:K_('“It was all seven, not only {0}.”'), fx:{ mood:1, feel:-1 }, head:K_('“All seven”##players'), line:K_('Six of them are very happy with that.') },
    { say:K_('“Come back next time and see.”'), fx:{ mood:1, miss:{ mood:-1 } }, head:K_('“Come back and see”'), line:K_('They will. Wear the same socks.'), back:K_('You said to come back and see.') }] },
  { id:'ncaptain', nat:1, out:'blog', who:F => (F.cap && F.on.includes(F.cap) && F.cap.form === 0 ? F.cap : null), q:[K_('Is {0} the right captain for this team?'), K_('Why is {0} your captain?')], opts:[
    { say:K_('“{0} would run through that wall.”'), fx:{ feel:1 }, head:K_('“Through that wall”'), line:K_('{0} has been asked not to.') },
    { say:K_('“The other six run this team too.”'), fx:{ mood:1, feel:-1 }, head:K_('“The other six”'), line:K_('Six players liked that. Guess who did not.') },
    { say:K_('“Ask me again after the next one.”'), fx:{ mood:1, miss:{ mood:-1 } }, head:K_('“Ask me after the next one”'), line:K_('The page is written. It only needs a score.'), back:K_('You said to ask again after the next one.') }] },
  { id:'nbest', nat:1, out:'blog', soon:0, two:1, who:F => F.on.filter(m => m.form === 0 && F.here(m)).sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id).slice(0, 2), q:[K_('Who is better, {0} or {1}?'), K_('You keep one. {0} or {1}?')], opts:[
    { say:K_('“{0}. Keep that quiet.”'), fx:{ feel:1, feel2:-1 }, head:K_('“{0}, just”##the better player, by a little'), line:K_('Somebody told {1}.') },
    { say:K_('“{1}. Ask {0} why.”'), fx:{ feel:-1, feel2:1 }, head:K_('“{1}, just”##the better player, by a little'), line:K_('{0} did ask. Twice.') },
    { say:K_('“I am not falling for that one.”'), fx:{ mood:1 }, head:K_('“Not falling for that”'), line:K_('The squad liked it. So did both of them.') }] },
  { id:'ncap', soon:2, nat:1, out:'pod', who:F => F.on.find(m => m.caps === 1 && m.form === 0 && F.here(m)), q:[K_('A first cap for {0}. What did you say?'), K_('First cap for {0} today. How was it?')], opts:[
    { say:K_('“{0} earned it. That is all I said.”'), fx:{ feel:1 }, head:K_('“{0} earned it”'), line:K_('{0} has not taken the shirt off yet.') },
    { say:K_('“{0} sings on the bus tonight.”'), fx:{ mood:1, feel:-1 }, head:K_('“{0} sings tonight”'), line:K_('The squad has picked the song. {0} knows half of it.') },
    { say:K_('“There are more like that coming.”'), fx:{ mood:1, miss:{ mood:-1 } }, head:K_('“More like that coming”'), line:K_('Everybody will look at the next team sheet now.'), back:K_('You said there were more coming.') }] },
  { id:'ncaps', soon:2, nat:1, out:'pod', num:'caps', who:F => F.on.find(m => HC.caps.includes(m.caps) && m.form === 0 && F.here(m)), q:[K_('{1} caps for {0}. What is the secret?'), K_('{0} has {1} caps now. How many more?')], opts:[
    { say:K_('“{0} trains like a new cap.”'), fx:{ feel:1 }, head:K_('“Trains like a new cap”'), line:K_('{0} was the last one off the grass again.') },
    { say:K_('“{1} caps, and still late for the bus.”'), fx:{ mood:1, feel:-1 }, head:K_('“Still late for the bus”'), line:K_('The squad enjoyed that. {0} was late to hear it.') },
    { say:K_('“One more. Then we will see.”'), fx:{ mood:1, miss:{ mood:-1 } }, head:K_('“One more”##match for a player with many caps'), line:K_('And one more after that. Win it for {0}.'), back:K_('You said one more, and then you would see.') }] },
  { id:'nretire', soon:2, nat:1, out:'pod', who:F => F.on.find(m => m.rt && m.form === 0 && F.here(m)), q:[K_('{0} may retire. What do you say?'), K_('How long will {0} keep going?')], opts:[
    { say:K_('“{0} stops when I stop asking.”'), fx:{ feel:1 }, head:K_('“When I stop asking”'), line:K_('{0} has put the boots by the door again.') },
    { say:K_('“Somebody young wants that shirt.”'), fx:{ mood:1, feel:-1 }, head:K_('“Somebody wants that shirt”'), line:K_('The young ones ran harder today. {0} noticed.') },
    { say:K_('“Let us win the next one for {0}.”'), fx:{ mood:1, miss:{ mood:-1 } }, head:K_('“One more for {0}”'), line:K_('The squad wants it badly now.'), back:K_('You said you would win it for {0}.') }] },
  { id:'nkid', soon:2, nat:1, out:'pod', num:'age', who:F => F.on.filter(m => m.age <= HC_IV.young && m.form === 0 && F.here(m)).sort((a, b) => a.age - b.age || a.id - b.id)[0], q:[K_('{0} is only {1}. Is it too soon?'), K_('{0} is {1}. Too young for a Test?')], opts:[
    { say:K_('“Nobody told {0} that.”'), fx:{ feel:1 }, head:K_('“Nobody told {0}”'), line:K_('Please do not start now.') },
    { say:K_('“{0} still carries the tackle bags.”'), fx:{ mood:1, feel:-1 }, head:K_('“Carries the tackle bags”'), line:K_('The old hands laughed. {0} carried the bags.') },
    { say:K_('“Watch the next one and tell me.”'), fx:{ mood:1, miss:{ mood:-1 } }, head:K_('“Watch the next one”'), line:K_('It is on your head now, not {0}’s.'), back:K_('You said to watch the next one.') }] },
  { id:'ntunnel', soon:0, nat:1, out:'pod', two:1, who:F => { const a = F.star(m => m.form < 1, 'tunnel'); return [a, F.star(m => m.form < 1 && m !== a, 'tunnel2')]; }, q:[K_('Who talks most before a Test?'), K_('What is it like in the tunnel before a Test?')], opts:[
    { say:K_('“{0} never stops talking. It helps.”'), fx:{ feel:1 }, head:K_('“{0} never stops”##talking'), line:K_('{0} is talking about it now.') },
    { say:K_('“{1} sings. It does not help.”'), fx:{ feel2:1 }, head:K_('“{1} sings”'), line:K_('{1} is taking requests.') },
    { say:K_('“It is quiet. You can hear the studs.”'), fx:{ mood:1 }, head:K_('“You can hear the studs”'), line:K_('The squad got goose bumps. So did the studio.') }] },
  { id:'npom', nat:1, out:'pod', two:1, who:F => (F.pom && F.pom.form > -1 && F.here(F.pom) ? [F.pom, F.star(m => m.form < 1 && m !== F.pom, 'pom')] : null), q:[K_('{0} was the best out there. Who else?'), K_('How good was {0} today?')], opts:[
    { say:K_('“{1} did the hard work. Look again.”'), fx:{ feel2:1 }, head:K_('“Look again”'), line:K_('They did. {1} is all over it.') },
    { say:K_('“It takes seven. One gets the photo.”'), fx:{ mood:1, feel:-1 }, head:K_('“One gets the photo”'), line:K_('Six players agreed at once.') },
    { say:K_('“You will see more of that next time.”'), fx:{ mood:1, miss:{ mood:-1 } }, head:K_('“More of it next time”'), line:K_('They will be watching. So will the other side.'), back:K_('You said there was more to come.') }] },
];
const hcIvAskOf = id => HC_IV_ASKS.find(d => d.id === id) || null;

/* ---------- when ---------- */
let hcIvOf = null;                                     // the last result you took yourself, the only one a question can be about (hcRecord): { card, xi who started, hurt who could not }. Never saved
const hcIvOn = hc => !practice && !!hc && clubMoneyBase() !== 'none' && (!hcIsClub(hc) || clubMoneyBand(hc) !== 'none');   // Kids and Minis have none
const hcIvRoll = (hc, salt) => hcRng(clubIdHash(`${hc.seed}/${hc.year}/iv/${salt}`))();   // 0 to 1, always the same for the same salt
const hcIvGap = (hc, n) => HC_IV.gap[Math.floor(hcIvRoll(hc, 'gap' + n)*HC_IV.gap.length)];
const hcIvDue = hc => (hc.iv && hc.iv.due) || hcIvGap(hc, 0);   // the job's games by which the next can come
/* The save's own object, whole: in one order, with nothing in it that is nothing, and gone when that is all there is. */
function hcIvSet(hc, iv) {
  const out = {}; for (const k of ['n', 'due', 'log', 'now', 'bet', 'mood', 'crowd', 'rep', 'uw']) if (iv[k] && (k !== 'log' || iv.log.length)) out[k] = iv[k];
  if (Object.keys(out).length) hc.iv = out; else delete hc.iv;
}
/* How many games are sure to follow this one in the season (a nation's: in the year), so that what an answer says of the next one, or of the one after, can come true. */
function hcIvLeft(hc) {
  if (hcIsClub(hc)) return hc.stage === 'tests' ? clubYourGames(hc).length - clubGames(hc) : 0;
  const more = typeof storeHas !== 'function' || storeHas('coach') ? 2 : 0;   // after the Championship three Summer Tests, or a World Cup's two pool matches
  return hc.season ? 5 - hc.season.round + more : hc.tests ? hc.tests.fixtures.length - hc.tests.round : hcAhead(hc) ? 1 : 0;   // a World Cup's second pool match may be the last, and so may every one after it
}
/* What a question can go by, from the job as the result left it. */
function hcIvFacts(hc) {
  const L = hcLast, s = hcSheet(hc), squad = new Set(hc.squad || []), S = hcIvOf && hcIvOf.card === L ? hcIvOf : { xi:hc.pool.filter(m => (m.rs | 0) > 0).map(m => m.id), hurt:[] };
  const F = { hc, kind:L.kind, res:L.res, by:L.us - L.them, tries:L.ut, home:!!L.home, run:hc.talk ? hc.talk.run | 0 : 0, left:hcIvLeft(hc), pom:hcMan(hc, L.pomId), cap:s && hcMan(hc, s.c),
    on:hc.pool.filter(m => S.xi.includes(m.id)), hurt:new Set(S.hurt), next:new Set(s ? s.xi : []), here:m => squad.has(m.id) && !m.knock };   // on: who started; hurt: who could not have; next: who is down to start the next one; here: there for it
  F.fit = hc.pool.filter(F.here);
  F.one = (list, salt) => (list.length ? list[Math.floor(hcIvRoll(hc, `${hc.totals.tests}/${salt}`)*list.length)] : null);
  F.star = (is, salt) => F.one(F.on.filter(m => is(m) && F.here(m) && F.next.has(m.id)).sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id).slice(0, 3), salt);   // one of the best three who played and are down for the next one, which an answer may be about
  return Object.assign(F, hcIsClub(hc) ? hcIvClubFacts(hc, F, s) : { race:hcIvRace(hc.season), aim:hcIvAim(hc), champs:!!hc.season && !hcAhead(hc) && careerPlace(hc.season) === 1 });   // champs: its last match lost, and champions all the same
}
/* Is a place among the first n still to be settled: nobody asks about one that is sure, or out of reach. rows: a table, the best first; me: which is yours; games: how many each side plays in all. */
function hcIvUnsettled(rows, me, n, games) {
  const you = rows[me], most = r => r.Pts + (games - r.P)*HC_IV.win, them = rows.filter(r => r !== you);
  return !!you && you.P < games && them.filter(r => r.Pts > most(you)).length < n && them.filter(r => most(r) >= you.Pts).length >= n;
}
/* A nation in the first two of its Championship, some of it played and the title still to be won: by it, or from it. */
function hcIvRace(c) { const t = c && c.round >= HC_IV.race ? standings(c) : [], i = t.findIndex(r => r.i === c.user); return i >= 0 && i < 2 && hcIvUnsettled(t, i, 1, c.fixtures.length); }
/* What the union asked of a Championship or the Summer Tests (hcTargetFor) still to be settled: not done yet, and not out of reach. */
function hcIvAim(hc) {
  const T = hc.target, c = hc.season, t = hc.tests; if (!T) return false;
  if (c) { const rows = standings(c); return hcIvUnsettled(rows, rows.findIndex(r => r.i === c.user), HC_PLACE[T.id] || HC_PLACE.spoon, c.fixtures.length); }
  const won = t ? t.results.filter(m => (m.h === 0 ? m.hs > m.as : m.as > m.hs)).length : 0, n = T.n || 1; return !!t && won < n && won + t.fixtures.length - t.round >= n;
}
/* A club's own: the table, the ground and the money, and how its players stand. */
function hcIvClubFacts(hc, F, s) {
  const i = clubYour(hc), rows = clubTable(hc, i, clubLastRound(hc)), n = rows.length, g = clubGames(hc), games = clubYourGames(hc).length, me = rows.findIndex(r => r.id === hc.id), place = me + 1, t = hc.board && hc.board.target, had = hc.ask && hc.ask.y === hc.year ? hc.ask.had || [] : [], owed = m => !!clubAskOwes(hc, m.id), free = F.fit.filter(m => !owed(m));
  const open = k => hcIvUnsettled(rows, me, k, games), back = rows[CLUB.up - 1].Pts - rows[me].Pts;   // open: a place among the first k still to be settled; back: points behind the last place that goes up
  return { club:true, g, run:clamp(F.run, -g, g), place, open, old:g*HC_IV.part >= games, over:t ? t.place - place : 0,   // run: this season's alone; old: a table that says something; over: places better than asked
    up:i < hc.chain.length - 1 && place <= CLUB.up + HC_IV.near && back*2 <= (games - g)*HC_IV.win && open(CLUB.up), drop:i > 0 && place > n - CLUB.down, safe:n - CLUB.down,   // up: near enough to talk of it, half of what is left to play for enough to get there; drop: in the last two, who go down; safe: the last place that does not
    day:hcLast.day || null, full:clubMoneyBand(hc) === 'full', nextHome:clubNextHome(hc) >= 0, room:m => (m.md | 0) < CLUBF.happy,   // room: a kind word does something
    owed:F.fit.filter(owed), free, bench:free.filter(m => !F.on.includes(m)), at:p => (s ? hcMan(hc, s.xi[p - 1]) : null),
    bids:had.filter(k => k.startsWith('bid:')).map(k => hcMan(hc, +k.slice(4))).filter(m => m && F.here(m)) };
}
/* Whether a question fits, and who it is about: { d, who, two }, or null. */
function hcIvFit(hc, d, F) {
  const has = k => d.opts.some(o => o.fx[k]), bold = has('win') || has('miss');
  if ((bold && F.left < 2) || ((bold || has('owe')) && hc.iv && hc.iv.bet) || (has('crowd') && F.full && (!F.nextHome || (hc.iv && hc.iv.crowd))) || (d.when && !d.when(F))) return null;
  const [who, two] = d.who ? [].concat(d.who(F) || []) : [];
  if (d.who && (!who || (d.two && !two))) return null;
  return hcIvReal(hc, d, who, two) ? { d, who, two } : null;
}
/* The question for this result: of those that fit, one about what has just happened before one for any day, and nobody who asked last time while others wait. */
function hcIvChoose(hc) {
  const F = hcIvFacts(hc), iv = hc.iv || {}, log = iv.log || [], late = log.slice(-2).map(x => hcIvAskOf(x[0]).out), when = d => (log.find(x => x[0] === d.id) || [])[3];
  const back = d => { const i = late.lastIndexOf(d.out); return i < 0 ? 0 : HC_IV.turn[i + 2 - late.length]; };
  return HC_IV_ASKS.filter(d => !d.nat === !!F.club && when(d) !== hc.year)
    .map(d => [(hcIvRoll(hc, `${iv.n | 0}/${d.id}`) + back(d))/HC_IV.soon[d.soon ?? 1] + (when(d) === hc.year - 1 ? 1 : 0), d]).sort((a, b) => a[0] - b[0])
    .reduce((got, [, d]) => got || hcIvFit(hc, d, F), null);
}
/* A question put: noted, the next one's day set, and its result's card kept with it in the save. */
function hcIvPut(hc, { d, who, two }) {
  const iv = hc.iv || {}, log = iv.log || [], was = log.find(x => x[0] === d.id), same = log.filter(x => hcIvAskOf(x[0]).out === d.out).pop(), n = (iv.n | 0) + 1;
  const w = was ? (was[1] + 1) % d.q.length : Math.floor(hcIvRoll(hc, d.id)*d.q.length), f = same ? 1 - same[2] : Math.floor(hcIvRoll(hc, d.out)*2);   // other words than last time, and the other of the outlet's two
  hcIvSet(hc, { ...iv, n, due:hc.totals.tests + hcIvGap(hc, n), log:[...log.filter(x => x !== was), [d.id, w, f, hc.year]], now:{ id:d.id, ...(who ? { who:who.id } : null), ...(two ? { two:two.id } : null) } });
  const other = clubLinked() ? (hcIsClub(hc) ? headCoach : clubJob) : null; if (other) hcIvSet(other, { ...other.iv, due:Math.max(hcIvDue(other), other.totals.tests + 2) });
  hcLeftKeep(hc, hcLast, true); hcSave();
}
/* A club taken after the sack: nothing of what was said at the last one, and its first games left alone. */
function hcIvNew(job) { delete job.iv; hcIvSet(job, { due:job.totals.tests + hcIvGap(job, 0) }); }

/* ---------- what an answer does ---------- */
/* An answer as things stand (fx): its player's character counted, and a crowd there is no room for turned into Reputation (full: said so). */
function hcIvFx(hc, o, m) {
  const by = m && o.by && hcIsClub(hc) ? o.by[clubCharOf(hc, m).id] : null, fx = by == null ? o.fx : { ...o.fx, feel:by };
  if (!fx.crowd || hcIvRoom(hc)) return fx;
  const { crowd, ...rest } = fx; return { ...rest, rep:1, full:clubMoneyBand(hc) === 'full' ? 1 : 0 };
}
/* Room for a bigger crowd at the next home game, at the price and with the idea picked for it, a derby's own crowd counted. */
function hcIvRoom(job) {
  if (clubMoneyBand(job) !== 'full' || clubNextHome(job) < 0) return false;
  const by = clubByNow(job)*clubIdeaCrowd(job)*clubDerbyCrowd(job); return clubTixCrowd(job, by*HC_IV.crowd) >= clubTixCrowd(job, by)*HC_IV.room;
}
/* A player's mood after a word at a club, or their form with a nation. */
const hcIvAfter = (hc, m, n) => (!m || !n ? 0 : hcIsClub(hc) ? clubAskFeel(hc, m, n) - (m.md | 0) : clamp((m.form | 0) + Math.sign(n), -1, 1) - (m.form | 0));
/* Is it a choice: no answer as good as another at everything it does, whether the next game is won or not. Reputation counts though it has had its fill, which its chip says. */
function hcIvReal(hc, d, who, two) {
  const worth = o => {
    const fx = hcIvFx(hc, o, who), W = fx.win || {}, M = fx.miss || {}, a = hcIvAfter(hc, who, fx.feel);
    return [fx.mood | 0, fx.rep | 0].flatMap((v, i) => [v + (W[i ? 'rep' : 'mood'] | 0), v + (M[i ? 'rep' : 'mood'] | 0)]).concat(fx.crowd | 0, a, M.feel ? -1 - (who.form | 0) : a, hcIvAfter(hc, two, fx.feel2), -(fx.owe | 0));
  }, V = d.opts.map(worth);
  return !V.some((a, x) => V.some((b, y) => x !== y && a.every((v, i) => v >= b[i])));
}
/* Reputation a step up or down, and Union Watch with it (iv.uw: what is in the bar from here). False with nowhere left to go. */
function hcIvRep(job, d) {
  const iv = job.iv || {}, step = v => clamp((v | 0) + d*HC_IV.rep, -HC_IV.most, HC_IV.most), rep = step(iv.rep), base = (job.uw | 0) - (iv.uw | 0); if (rep === (iv.rep | 0)) return false;
  job.uw = clamp(base + step(iv.uw), 0, Math.max(base, clubUwMost(clubYour(job), job.chain.length)));
  hcIvSet(job, { ...iv, rep, uw:job.uw - base });
  return true;
}
/* All an answer does at once. */
function hcIvDo(hc, fx, who, two) {
  if (fx.mood || fx.crowd) hcIvSet(hc, { ...hc.iv, ...(fx.mood ? { mood:fx.mood } : null), ...(fx.crowd ? { crowd:1 } : null) });
  if (fx.rep) hcIvRep(hc, fx.rep);
  for (const [m, n] of [[who, fx.feel], [two, fx.feel2]]) if (m && n) { if (hcIsClub(hc)) clubAskTold(hc, m, n); else m.form += hcIvAfter(hc, m, n); }
  if (fx.owe && who) { const A = clubAskPage(hc), was = clubAskOwes(hc, who.id); A.owe = [...(A.owe || []).filter(x => x.id !== who.id), { id:who.id, by:clubAhead(hc).round, n:was ? was.n : 1 }]; }
}
/* As chips, the good first: [up, down or plain, the words]. */
const HC_IV_CHIPS = { well:K_('{0} Takes It Well'), up:K_('{0} Happier'), happy:K_('{0} Happy'), down:K_('{0} Less Happy'), low:K_('{0} Unhappy'), still:K_('{0} Still Unhappy'), out:K_('{0} Wants Out'),
  in:K_('{0} in Form'), mends:K_('{0} Recovers Form'), slips:K_('{0} Loses Form'), off:K_('{0} Off Form') };   // the dilemmas' own words (cqFeel, cqForm: src/ui-club-ask.js), the player always named
function hcIvFeelChip(hc, m, n) {
  const club = hcIsClub(hc), d = hcIvAfter(hc, m, n), was = club ? m.md | 0 : m.form | 0, C = HC_IV_CHIPS, say = k => [k === 'well' ? 'plain' : n > 0 ? 'up' : 'down', T_(C[k], hcName(m))];
  if (!d && (n >= 0 || !club)) return say('well');
  if (!club) return say(d > 0 ? (was + d > 0 ? 'in' : 'mends') : was + d < 0 ? 'off' : 'slips');
  const step = v => clubMoodStep(Math.max(v, clubMoodFloor(hc))), a = step(was), b = step(was + d);
  return say(n > 0 ? (b === 'happy' && a !== b ? 'happy' : 'up') : b === 'out' ? 'out' : b !== 'low' ? 'down' : a === 'low' ? 'still' : 'low');
}
function hcIvChips(hc, o, who, two) {
  const fx = hcIvFx(hc, o, who), W = fx.win || {}, M = fx.miss || {}, R = HC_IV, rep = (hc.iv || {}).rep | 0, then = clamp(rep + R.rep*(fx.rep | 0), -R.most, R.most), out = [];
  if (fx.mood) out.push(fx.mood > 0 ? ['up', T_('Morale Up')] : ['down', T_('Morale Down')]);
  if (fx.rep) out.push(then === rep ? ['plain', fx.full ? T_('Ground Full: Reputation Holds') : T_('Reputation Holds')] : fx.rep < 0 ? ['down', T_('Reputation Down')] : ['up', fx.full ? T_('Ground Full: Reputation Up') : T_('Reputation Up')]);
  if (fx.crowd) out.push(['up', T_('Bigger Home Crowd')]);
  if (who && fx.feel != null) out.push(hcIvFeelChip(hc, who, fx.feel));
  if (two && fx.feel2 != null) out.push(hcIvFeelChip(hc, two, fx.feel2));
  if (fx.owe) out.push(['down', T_('Must Start Next Game')]);
  if (W.mood) out.push(['up', T_('Win Next: Morale Up')]);
  if (W.rep) out.push(then < R.most ? ['up', T_('Win Next: Reputation Up')] : ['plain', T_('Win Next: Reputation Holds')]);
  if (M.mood) out.push(['down', T_('No Win Next: Morale Down')]);
  if (M.rep) out.push(then > -R.most ? ['down', T_('No Win Next: Reputation Down')] : ['plain', T_('No Win Next: Reputation Holds')]);
  if (M.feel) out.push(['down', T_('No Win Next: {0} Off Form', hcName(who))]);
  const at = c => ['up', 'plain', 'down'].indexOf(c[0]); return out.sort((a, b) => at(a) - at(b));
}

/* ---------- asked, and answered ---------- */
/* The interview waiting on the last result, or null: { id, out, face, who, note, q, opts:[{ say, chips:[[up|down|plain, text], ...] }, x3] }. Words in the game's language, not
   escaped. Drawn the first time it is looked at, and kept in the save from then on. */
function hcIvNow(hc = hcJob()) {
  if (!hcIvOn(hc) || !hcLast || (hcLast.kind === 'club') !== hcIsClub(hc) || hcLast.talk || hcLast.left || hcIvLeft(hc) < 1) return null;
  if (!(hc.iv && hc.iv.now)) {
    if (!hcIvOf || hcIvOf.card !== hcLast || hcLast.said || hc.totals.tests < hcIvDue(hc) || !hcOpen(hc)) return null;
    const q = hcIvChoose(hc); if (!q) return null;
    hcIvPut(hc, q);
  }
  const { d, face, who, two, say } = hcIvUp(hc), O = HC_IV_OUTS[d.out];
  return { id:d.id, out:d.out, face, who:T_(d.nat && O.nat ? O.nat : O.who), note:T_(HC_IV_NOTES[face]), q:say(d.q[hc.iv.log[hc.iv.log.length - 1][1]]), opts:d.opts.map(o => ({ say:say(o.say), chips:hcIvChips(hc, o, who, two) })) };
}
/* The one being asked: its card, its face, its players, and its words with their names in. */
function hcIvUp(hc) {
  const q = hc.iv.now, d = hcIvAskOf(q.id), who = hcMan(hc, q.who), two = hcMan(hc, q.two);
  return { d, who, two, face:HC_IV.faces[d.out][hc.iv.log[hc.iv.log.length - 1][2]], say:text => T_(text, hcName(who), d.two ? hcName(two) : d.num && who ? who[d.num] : '') };
}
/* The question off its card, answered or passed. */
function hcIvDone(hc) { hcIvSet(hc, { ...hc.iv, now:null }); if (hc.leftCard && hc.leftCard.full) delete hc.leftCard; }
/* An answer given: what it did, done and saved. { over, head, line, chips } or null. */
function hcIvPick(i) {
  const hc = hcJob(), v = hcIvNow(hc), { d, who, two, say } = v ? hcIvUp(hc) : {}, o = d && Number.isInteger(i) ? d.opts[i] : null; if (!o) return null;
  const fx = hcIvFx(hc, o, who);
  hcIvDone(hc); hcIvDo(hc, fx, who, two);
  if (fx.win || fx.miss || fx.owe) hcIvSet(hc, { ...hc.iv, bet:{ id:d.id, o:d.opts.indexOf(o), ...(who ? { who:who.id, s:hcName(who) } : null) } });
  save();
  return { over:T_(HC_IV_OUTS[d.out].over), head:say(o.head), line:say(o.line), chips:v.opts[i].chips };
}
/* No Comment. */
function hcIvPass() { const hc = hcJob(); if (!hcIvNow(hc)) return false; hcIvDone(hc); save(); return true; }
/* For the tools: this question on the last result, whatever is due; with none named, the job's first. About somebody who played, where nobody fits it. */
function hcIvAsk(id) {
  const hc = hcJob(), club = hcIsClub(hc), d = HC_IV_ASKS.find(x => !x.nat === club && (id == null || x.id === id)); if (!hcIvOn(hc) || !hcLast || (hcLast.kind === 'club') !== club || !d || hcIvLeft(hc) < 1) return false;
  delete hcLast.talk; delete hcLast.left;
  const F = hcIvFacts(hc), [a, b] = d.who ? [].concat(d.who(F) || []) : [], any = F.on.filter(m => m !== a); hcIvPut(hc, { d, who:d.who ? a || any.shift() || hc.pool[0] : null, two:d.two ? b || any.pop() || hc.pool[1] : null });
  return true;
}

/* ---------- what comes of it ---------- */
/* Into the mood a side kicks off with (hcMoodNow, src/coach.js), a club's and a nation's. */
const hcIvMood = hc => CLUBQ.mood*((hc && hc.iv && hc.iv.mood) | 0);
/* The next home crowd's part from it (clubIdeaCrowd, src/club-events.js), and that game booked: used, whoever played it. */
const hcIvCrowd = job => (job.iv && job.iv.crowd && clubMoneyBand(job) === 'full' ? HC_IV.crowd : 1);
function hcIvCrowdGame(job) { const by = hcIvCrowd(job); if (job.iv && job.iv.crowd) hcIvSet(job, { ...job.iv, crowd:0 }); return by; }
const HC_IV_BACK = {
  won:{ mood:K_('You won: Morale Up.'), rep:K_('You won: Reputation Up.'), hold:K_('You won: Reputation Holds.'), none:K_('You won. Well said.') },
  lost:{ mood:K_('You lost: Morale Down.'), rep:K_('You lost: Reputation Down.'), hold:K_('You lost: Reputation Holds.'), feel:K_('You lost: {0} Off Form.') },
  drew:{ mood:K_('You drew: Morale Down.'), rep:K_('You drew: Reputation Down.'), hold:K_('You drew: Reputation Holds.'), feel:K_('You drew: {0} Off Form.') },
  kept:K_('You promised {0} a start, and kept it.'), broke:K_('You promised {0} a start. It never came.'),
};
/* A game of the job's in the book (hcRecord), whoever played it and however: the morale it was for is used, a question nobody answered goes, and what you said comes back.
   xi: who started, by id; broke: the promises broken in it (clubAskGame). For its card, { good, text, line } (line: the same with no language in it, for a card kept), or null. */
function hcIvGame(hc, res, xi, broke) {
  if (!hc.iv) return null;
  hcIvSet(hc, { ...hc.iv, now:null, mood:0 });
  const B = (hc.iv || {}).bet, o = B && hcIvAskOf(B.id).opts[B.o]; if (!o || !hcIvOn(hc)) return null;
  const said = (good, line) => ({ good, text:pressSay(line), line }), who = B.who == null ? null : hcMan(hc, B.who), L = HC_IV_BACK, tell = t => (B.s ? pressLine(t, B.s) : pressLine(t));
  if (o.fx.owe && clubAskOwes(hc, B.who)) return null;   // not due yet, or put off by a knock
  hcIvSet(hc, { ...hc.iv, bet:null });
  if (o.fx.owe) return xi.includes(B.who) ? said(true, tell(L.kept)) : broke.includes(B.who) ? said(false, tell(L.broke)) : null;   // neither: gone from the club, or hurt with no game left to do it in
  const fx = (res > 0 ? o.fx.win : o.fx.miss) || {}, held = fx.rep ? !hcIvRep(hc, fx.rep) : false;
  if (fx.mood) hcIvSet(hc, { ...hc.iv, mood:fx.mood });
  if (fx.feel && who) who.form = -1;
  return said(res > 0, pressAnd(tell(o.back), tell(L[res > 0 ? 'won' : res < 0 ? 'lost' : 'drew'][held ? 'hold' : fx.rep ? 'rep' : fx.mood ? 'mood' : fx.feel ? 'feel' : 'none'])));
}
/* Union Watch as the seasons alone have made it: what interviews put in the bar taken out, and how much it was. */
function hcIvUwOut(job) { const uw = (job.iv && job.iv.uw) | 0; if (uw) { job.uw = (job.uw | 0) - uw; hcIvSet(job, { ...job.iv, uw:0 }); } return uw; }
/* The season over (clubAdvance), or a nation's year (hcYearEnd): nothing said is carried into the next, and half of what it did for the club's name is left. uw: what
   hcIvUwOut took out before the season's points went in; half goes back, but the bar is full or not by the seasons alone. */
function hcIvOver(hc, uw = 0) {
  if (hc.iv) hcIvSet(hc, { ...hc.iv, now:null, bet:null, mood:0, crowd:0, rep:Math.trunc((hc.iv.rep | 0)/2) });
  const half = Math.trunc(uw/2), base = hc.uw | 0; if (!half || base >= CLUB_UW.max) return;
  hc.uw = clamp(base + half, 0, Math.max(base, clubUwMost(clubYour(hc), hc.chain.length))); hcIvSet(hc, { ...hc.iv, uw:hc.uw - base });
}
/* The save's, put right: anything broken is dropped, so at worst the next interview comes a little sooner or an answer is forgotten. c: the job as saved. */
function hcIvClean(hc, c) {
  const v = c && c.iv, club = hcIsClub(hc), int = hcIntOf, obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : null); if (!obj(v)) return;
  const ask = id => { const d = typeof id === 'string' ? hcIvAskOf(id) : null; return d && !d.nat === club ? d : null; }, man = id => (Number.isInteger(id) && hcMan(hc, id) ? id : null), sign = x => (x === 1 || x === -1 ? x : 0), t = hc.totals.tests, log = [], out = { n:int(v.n, 1, 1e6), log };
  for (const x of Array.isArray(v.log) ? v.log.slice(-HC_IV_ASKS.length) : []) { const d = Array.isArray(x) && x.length === 4 ? ask(x[0]) : null; if (d && !log.some(q => q[0] === d.id) && int(x[1], 0, d.q.length - 1) != null && int(x[2], 0, 1) != null && int(x[3], 1, hc.year) != null) log.push(x.slice()); }
  const due = int(v.due, 1, 1e7); if (due) out.due = Math.min(due, t + Math.max(...HC_IV.gap));
  const q = obj(v.now), d = q && ask(q.id); if (d && log.length && log[log.length - 1][0] === d.id && (!d.who || man(q.who)) && (!d.two || man(q.two))) out.now = { id:d.id, ...(d.who ? { who:q.who } : null), ...(d.two ? { two:q.two } : null) };
  const b = obj(v.bet), B = b && ask(b.id), o = B && [0, 1, 2].includes(b.o) ? B.opts[b.o] : null, s = b ? nameText(b.s, SQUAD_SURNAME) : ''; if (o && (o.fx.win || o.fx.miss || o.fx.owe) && (!B.who || (s && int(b.who, 1, 1e6)))) out.bet = { id:B.id, o:b.o, ...(B.who ? { who:b.who, s } : null) };
  out.mood = sign(v.mood);
  if (club) {
    if (v.crowd === 1 && hc.stage === 'tests') out.crowd = 1;
    out.rep = int(v.rep, -HC_IV.most, HC_IV.most); const uw = int(v.uw, -HC_IV.most, HC_IV.most); if (uw && int((hc.uw | 0) - uw, 0, CLUB_UW.max) != null) out.uw = uw;
  }
  hcIvSet(hc, out);
}
/* A question with no card beside it to ask it on: dropped (cleanCoach, cleanClub, once the card has been read). */
const hcIvHold = hc => { if (hc.iv && hc.iv.now && !(hc.leftCard && hc.leftCard.full)) hcIvSet(hc, { ...hc.iv, now:null }); };

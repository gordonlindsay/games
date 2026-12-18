/* Shirt number is the single source of truth, including for pre-pathway saves.
   Each profile totals 176. Switching shirts never grants the starting skills again. */
const SEVEN = [null,
  [K_('Loosehead prop'),[32,46,33,24,41],K_('Make a tackle or carry 6 m'),'power',s=>s.t||s.m>=6],
  [K_('Hooker'),[33,38,44,23,38],K_('Make a tackle or complete 2 passes'),'handling',s=>s.t||s.p>=2],
  [K_('Tighthead prop'),[28,50,35,23,40],K_('Make 2 tackles or tackle and carry 3 m'),'power',s=>s.t>=2||s.t&&s.m>=3],
  [K_('Scrum-half'),[39,24,48,31,34],K_('Complete 3 passes'),'handling',s=>s.p>=3],
  [K_('Fly-half'),[34,23,41,46,32],K_('Kick a goal or complete 2 passes'),'kicking',s=>s.g||s.p>=2],
  [K_('Centre'),[40,37,37,27,35],K_('Tackle and pass, or carry 10 m'),'stamina',s=>s.t&&s.p||s.m>=10],
  [K_('Winger'),[50,23,36,30,37],K_('Score a try or carry 15 m'),'pace',s=>s.r||s.m>=15]
];
function sevenPath(raw={},num){
  const a=raw||{}, count=v=>careerInt(v,0,100000)||0, shirt=v=>careerInt(v,1,7)||0;
  const list=(v,n)=>Array.isArray(v)?v.slice(-n):[];
  const trial=shirt(a.trial)===num?0:shirt(a.trial);
  const places=v=>['eng','ja','fr','it'].filter(k=>Array.isArray(v)&&v.includes(k));
  const calls={};
  for(const lang of ['fr','ja','it']){
    const entry=a.calls?.[lang];
    if(['lessons','drill','buddy'].includes(entry?.code))calls[lang]={code:entry.code,due:count(entry.due)};
  }
  return {calls,meals:places(a.meals),interviews:places(a.interviews),trial,review:!!trial&&a.review===true,second:shirt(a.second)===num?0:shirt(a.second),
    passed:count(a.passed),games:Array.from({length:7},(_,i)=>count(a.games?.[i])),caps:count(a.caps),trust:Math.min(6,count(a.trust)),
    captain:a.captain===true,route:['club','camp'].includes(a.route)?a.route:'',
    bond:['mate','mentor'].includes(a.bond)?a.bond:'',choice:careerInt(a.choice,0,100000)??-1,
    form:list(a.form,5).filter(v=>v===0||v===1),
    press:cleanCuttings(a.press).slice(0,8),book:cleanCuttings(a.book),
    log:list(a.log,24).filter(v=>typeof v==='string').map(v=>v.slice(0,170)),
    last:typeof a.last==='string'?a.last.slice(0,140):'',suggest:shirt(a.suggest),pending:count(a.pending)};
}
function sevenMigrate(cr){
  if(cr.path)return;
  cr.path=sevenPath({},cr.num);
  if(cr.season&&cr.life.done===careerDilemmaKey(cr))cr.path.choice=cr.totals.matches;
}
function sevenNote(cr,msg){
  const a=cr.path;
  a.log.push(('Y'+cr.year+' · '+cr.totals.matches+' played · '+msg).slice(0,170));
  a.log=a.log.slice(-24);
}
/* The journal (path.log) and the last match line (path.last) are kept in English in the save, as every save is (src/lang.js). They are put
   into the language only as they are shown: a line the game wrote is read back by its shape, and anything else is shown as it was kept. */
const SEVEN_NOTES=[K_('One-match trial at {0}.'),K_('Switched to {0}.'),K_('Stayed at {0}.'),K_('Returned to {0}.'),
  K_('The coach offers a trial at {0} after that performance.'),K_('Joined {0}. A new squad to get to know.')];
const SEVEN_SAID=[K_('National trial passed. Selection follows the club fixtures.'),K_('Trial missed. Meet your position target in the league finale.'),
  K_('Trial target met. Reach 68 overall to qualify.'),K_('Trial target met. More consistent form needed next season.'),
  K_('The teammate you helped stays behind to practise with you. Handling improves.'),K_('Your captain reviews your footage with you. Morale improves.'),
  K_('Your teammates back you. Team spirit now fades more slowly.')];   // as sevenRecord and sevenChoose write them
const SEVEN_NAMED=[K_('Back to {0}##return to a position'),K_('Try {0}##a position, for one match')];   // dilemma choices that name a position
const sevenRe=key=>new RegExp('^'+langBare(key).replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{0\}/,'(.+)')+'$');
const sevenRole=v=>SEVEN.some(r=>r&&r[0]===v)?T_(v):v;   // a position in the language; a club's name as it is
function sevenLastText(s){
  const m=/^(Target met|Target missed) · (\d+) m · (\d+) passes · (\d+) tackles · (\d+) tries · (\d+) goals$/.exec(s||'');
  if(!m)return s||'';
  return m[1]==='Target met'?T_('Target met · {0} m · {1} passes · {2} tackles · {3} tries · {4} goals',m[2],m[3],m[4],m[5],m[6]):
    T_('Target missed · {0} m · {1} passes · {2} tackles · {3} tries · {4} goals',m[2],m[3],m[4],m[5],m[6]);
}
function sevenWord(name){                            // a dilemma's choice, as kept in the journal
  for(const key of SEVEN_NAMED){const m=sevenRe(key).exec(name);if(m)return T_(key,sevenRole(m[1]));}
  return T_(name);
}
function sevenLogText(v){
  const line=/^Y(\d+) · (\d+) played · ([\s\S]*)$/.exec(v||'');
  if(!line)return v||'';
  const msg=line[3];
  let said=null;
  const game=/^(.+?) v (.+) (\d+–\d+) · (Target (?:met|missed) · .+)$/.exec(msg);
  if(game&&SEVEN.some(r=>r&&r[0]===game[1])){
    const nation=['men','women'].map(c=>careerNations(c).find(t=>t.name===game[2])).find(Boolean);   // a nation by its name in the language, a club as it is
    said=T_('{0} v {1} {2} · {3}##position v opponent score · the match line',T_(game[1]),nation?sideName(nation):game[2],game[3],sevenLastText(game[4]));
  }
  for(const key of SEVEN_NOTES){if(said)break;const m=sevenRe(key).exec(msg);if(m)said=T_(key,sevenRole(m[1]));}
  if(!said&&SEVEN_SAID.includes(msg))said=T_(msg);
  if(!said&&msg.includes(' · ')){const i=msg.indexOf(' · ');said=sevenWord(msg.slice(0,i))+' · '+T_(msg.slice(i+3));}
  if(!said&&msg.endsWith('.'))said=T_('{0}.##a choice made, as a sentence',sevenWord(msg.slice(0,-1)));
  return T_('Y{0} · {1} played · {2}##Year, matches played, what happened',line[1],line[2],said||msg);
}
function sevenChange(cr,n,trial=false){
  if(!cr||!careerAhead(cr)||!Number.isInteger(n)||!SEVEN[n]||cr.num===n||practice||playing())return false;
  const a=cr.path,from=cr.num;
  if(a.trial)return false;
  a.trial=trial?from:0;
  if(!trial&&a.games[from-1])a.second=from;
  if(a.second===n)a.second=0;
  a.suggest=0;cr.num=n;cr.pos=n<=3?'F':'B';
  sevenNote(cr,(trial?'One-match trial at ':'Switched to ')+SEVEN[n][0]+'.');
  save();return true;
}
function sevenDecide(cr,keep){
  const a=cr.path;
  if(!a.trial)return false;
  const old=a.trial;
  if(a.review)a.second=keep?old:cr.num;
  if(!keep){cr.num=old;cr.pos=old<=3?'F':'B';}
  if(a.second===cr.num)a.second=0;
  sevenNote(cr,(keep?'Stayed at ':'Returned to ')+SEVEN[cr.num][0]+'.');
  a.trial=0;a.review=false;save();return true;
}
const sevenHits=a=>a.form.reduce((n,v)=>n+v,0);
function sevenAssessment(cr){
  return cr.path&&cr.phase==='league'&&cr.season?.round===4&&cr.totals.matches>=9&&careerOverall(cr.skills)<CAREER_CALL.bar;
}
function sevenReady(cr){
  const a=cr.path;
  return !!a&&a.passed===cr.year&&cr.totals.matches>=10&&careerOverall(cr.skills)>=68;
}
function sevenStatus(cr){                            // in the language: it is only ever shown
  const a=cr.path;
  if(cr.phase==='intl')return TN_(a.caps,'National squad · {0} cap','National squad · {0} caps');
  if(cr.phase==='tour')return T_('Tour squad');
  if(careerOverall(cr.skills)>=CAREER_CALL.bar||sevenReady(cr))return T_('Selection standard met');
  if(sevenAssessment(cr))return T_('National trial today');
  if(a.route==='camp')return T_('Regional squad');
  if(sevenHits(a)>=2)return T_('Regional watchlist');
  return T_('Club squad');
}
// Only completed fixtures count. A cap requires a national appearance, never a tour or a call-up.
function sevenRecord(cr,f,deeds,gains,assessment){
  const a=cr.path,n=cr.num,role=SEVEN[n],st=M.careerLifeStats||{};
  const s={t:deeds.tackles||0,r:deeds.tries||0,g:deeds.goals||0,p:st.complete||0,m:Math.max(0,Math.floor(st.metres||0))};
  const hit=!!role[4](s),opp=f.teams[f.home===f.user?f.away:f.home];
  careerPress(cr,f);
  a.games[n-1]++;if(cr.phase==='intl')a.caps++;
  a.form=[...a.form,Number(hit)].slice(-5);
  if(hit){
    const k=role[3],bonus=Math.min(2,99-cr.skills[k]);
    if(bonus){cr.skills[k]+=bonus;gains[k]=(gains[k]||0)+bonus;}
  }
  a.last=(hit?'Target met':'Target missed')+' · '+s.m+' m · '+s.p+' passes · '+s.t+' tackles · '+s.r+' tries · '+s.g+' goals';
  sevenNote(cr,role[0]+' v '+opp.name+' '+M.score.join('–')+' · '+a.last);
  if(assessment){
    const qualified=hit&&sevenHits(a)>=(a.route==='camp'?3:4)&&careerOverall(cr.skills)>=68;
    if(qualified)a.passed=cr.year;
    sevenNote(cr,qualified?'National trial passed. Selection follows the club fixtures.':
      !hit?'Trial missed. Meet your position target in the league finale.':
      careerOverall(cr.skills)<68?'Trial target met. Reach 68 overall to qualify.':'Trial target met. More consistent form needed next season.');
  }
  if(a.trial)a.review=true;
  if(a.pending&&cr.totals.matches>=a.pending){
    const helped=a.bond==='mate',fx=helped?{handling:1}:{morale:5};
    careerLifeAdd(cr,fx);a.pending=0;
    sevenNote(cr,helped?'The teammate you helped stays behind to practise with you. Handling improves.':'Your captain reviews your footage with you. Morale improves.');
  }
  if(!a.trial&&!a.suggest&&cr.totals.matches%3===0){
    a.suggest=[4,7,1,5,6,2,3].find(i=>i!==n&&i!==a.second&&SEVEN[i][4](s))||0;
    if(a.suggest)sevenNote(cr,'The coach offers a trial at '+SEVEN[a.suggest][0]+' after that performance.');
  }
}
/* A dilemma's question (q) and its choices' names and replies are kept in English, marked K_, and put into the language where they are
   shown (careerDilemmaHtml, renderCareer), as the journal keeps them in English. Its context is only ever shown, so it is written in the
   language here, and so is a choice that names a position (shown). */
function localStory(cr,ask){
  if(cr.phase!=='league'||!careerBuiltIn(cr.club))return null;
  const a=cr.path, lang=pressLanguage(cr.club,false);
  const where=lang==='en'&&(cr.league==='eng'||cr.league==='en2'||poolTier(cr.league)===2)?'eng':lang;
  const pick=(name,fx,reply)=>({name,fx,reply,code:'meal',place:where});
  const language={fr:'French',ja:'Japanese',it:'Italian'}[lang];
  if(language&&!a.calls[lang]){
    const choice=(name,fx,code,reply)=>({name,fx,code,place:lang,reply});
    return ask(K_('Lost in translation'),T_('{0} call a short lineout. You’re at the back. How will you learn the calls?',cr.club.name),
      choice(lang==='fr'?K_('French lessons'):lang==='ja'?K_('Japanese lessons'):K_('Italian lessons'),{spirit:8},'lessons',K_('You can now call the lineout. And order lunch.')),
      choice(K_('Extra training'),{handling:2},'drill',K_('Great hands. Still at the wrong end.')),
      choice(K_('Ask a teammate'),{morale:6,spirit:3},'buddy',K_('You agree on a wink. Nobody mentions the scrum cap.')));
  }
  if(a.calls[lang]&&!a.interviews.includes(lang)&&cr.totals.matches>=a.calls[lang].due){
    const learned=a.calls[lang].code;
    const intro={lessons:T_('Those lessons paid off. You understand the first question.'),drill:T_('You practised passing. The reporter speaks very quickly.'),buddy:T_('Your teammate is standing by to translate.')}[learned];
    const answer=(name,fx,reply)=>({name,fx,reply,code:'mic',place:lang});
    return ask(K_('The local paper calls'),lang==='fr'?T_('{0} They want a few words in French.',intro):lang==='ja'?T_('{0} They want a few words in Japanese.',intro):
        lang==='it'?T_('{0} They want a few words in Italian.',intro):intro+' They want a few words in '+language+'.',
      answer(K_('Give it a go'),{morale:learned==='lessons'?10:5},learned==='lessons'?K_('Your first interview without a translator.'):K_('You thank the referee twice. It makes the headline.')),
      answer(K_('Bring a teammate'),{spirit:learned==='buddy'?10:6},K_('One question. Two answers. Three minutes of laughter.')));
  }
  if(a.meals.includes(where))return null;
  if(where==='eng')return ask(K_('Do you like fish and chips?'),T_('The team bus stops at the chippy. The captain hands you a list of orders.'),
    pick(K_('Yes. Salt and vinegar'),{morale:6},K_('You get back on the bus. Someone’s eaten your chips.')),
    pick(K_('Get a round of chips'),{spirit:7},K_('You’re voted player of the bus.')),
    pick(K_('Just a battered sausage'),{energy:5},K_('Your new nickname is Bangers.')));
  if(where==='ja')return ask(K_('A knife and fork for sushi?'),T_('At the team dinner your prop slides you some cutlery. The rest of the table goes quiet.'),
    pick(K_('Use chopsticks'),{morale:6},K_('The first piece lands in the captain’s soy sauce.')),
    pick(K_('Pick up the nigiri'),{energy:5},K_('Safe hands. The coach nods approvingly.')),
    pick(K_('Cut it into seven'),{spirit:7},K_('One piece each. The squad applauds your distribution.')));
  if(where==='fr')return ask(K_('Do you like snails?'),T_('Your first team dinner at {0}. The captain passes you a plate of escargots.',cr.club.name),
    pick(K_('Love them'),{morale:6},K_('The captain cheerfully hands you another dozen.')),
    pick(K_('Just the garlic butter'),{energy:5},K_('You finish the bread before the starters arrive.')),
    pick(K_('Only if I can catch them'),{spirit:7},K_('The coach signs you up for sprint training.')));
  if(where==='it')return ask(K_('Pineapple on pizza?'),T_('The squad are ordering. Your captain spots you studying the toppings.'),
    pick(K_('Margherita, please'),{energy:5},K_('A safe pair of hands, says the captain.')),
    pick(K_('Only on the away kit'),{spirit:7},K_('The kit manager takes notes.')));
  return null;
}
function sevenStory(cr){
  const a=cr.path,k=cr.totals.matches;
  if(!a||!careerAhead(cr)||a.choice===k)return null;
  const option=(name,fx,code,shown)=>({name,fx,code,...(shown?{shown}:null)});
  const ask=(q,context,...opts)=>({q,context,opts,story:true});
  if(a.review)return ask(K_('Keep the new shirt?'),T_('{0} at {1}.##the last match line, at a position',sevenLastText(a.last),T_(SEVEN[cr.num][0])),
    option(K_('Keep this role'),{},'keep'),option('Back to '+SEVEN[a.trial][0],{},'return',T_('Back to {0}##return to a position',T_(SEVEN[a.trial][0]))));
  if(!cr.season)return null;
  if(careerWhere(cr)==='intl'){
    if(cr.phase==='intl'&&cr.season?.round===0)return ask(a.caps?K_('Back in camp'):K_('Your first cap'),T_('A new squad member is struggling with the calls before kick-off.'),
      option(K_('Walk them through it'),{spirit:8,energy:-5},'help'),option(K_('Rehearse your own role'),{handling:2},'focus'));
    return null;
  }
  if(!a.bond)return ask(K_('Who gets your time?'),T_('A new teammate wants help after training. The captain has offered you a one-to-one session.'),
    option(K_('Help the newcomer'),{spirit:8},'mate'),option(K_('Train with captain'),{stamina:2},'mentor'));
  if(k===2)return ask(K_('The club interview'),a.bond==='mate'?T_('Your new teammate did the unseen work. Who gets the credit?'):T_('The captain taught you that move. The club asks how you learnt it.'),
    option(K_('Share the credit'),{spirit:8},'help'),option(K_('Discuss your game'),{morale:8},'focus'));
  if(k>=4&&!a.route)return ask(K_('A clash on Sunday'),T_('Regional training clashes with the club’s junior session. Both routes can lead to a cap.'),
    option(K_('Regional camp'),{stamina:2,energy:-8},'camp'),option(K_('Coach the juniors'),{spirit:10},'club'));
  if(k>=8&&!a.captain&&a.trust>=2&&k%4===0)return ask(K_('Lead the side?'),T_('The club remembers the time you gave others. The captain offers you the armband.'),
    option(K_('Take the armband'),{morale:8},'lead'),option(K_('Back a teammate'),{spirit:10},'defer'));
  if(!sevenAssessment(cr)){
    const local=localStory(cr,ask);
    if(local)return local;
  }
  if(a.suggest&&!a.trial&&!sevenAssessment(cr))return ask(K_('Try a new position?'),T_('The coach spotted your {0} potential. Try one game, then decide.##the gap is a position, in lower case',T_(SEVEN[a.suggest][0]).toLowerCase()),
    option('Try '+SEVEN[a.suggest][0],{},'trial',T_('Try {0}##a position, for one match',T_(SEVEN[a.suggest][0]))),option(K_('Keep my place'),{},'stay'));
  if(sevenAssessment(cr)&&!cr.country)return ask(K_('Selectors are watching'),a.route==='camp'?T_('Your regional coach wants a final session. The club needs help preparing.'):T_('A regional coach has offered you another way into camp.'),
    option(K_('Train with the squad'),{energy:-8,handling:2},'camp'),option(K_('Stay with the club'),{spirit:8},'club'));
  if(a.captain&&k%5===1)return ask(K_('Captain’s call'),T_('The squad is tired. Do you run a lighter session or rehearse the defensive line?'),
    option(K_('Shorten training'),{energy:14},'rest'),option(K_('Lead the drill'),{power:2,spirit:4},'help'));
  return null;
}
function sevenChoose(cr,o){
  const a=cr.path,c=o.code;
  a.choice=cr.totals.matches;
  if(c==='keep'||c==='return')sevenDecide(cr,c==='keep');
  if(c==='trial')sevenChange(cr,a.suggest,true);
  if(c==='stay')a.suggest=0;
  if(c==='mate'||c==='mentor'){a.bond=c;a.pending=a.choice+2;}
  if(c==='club'||c==='camp')a.route=c;
  if(['mate','club','help'].includes(c))a.trust=Math.min(6,a.trust+1);
  if(c==='lead'){a.captain=true;pressEvent(cr,'lead',cr.club.name);}
  if(a.bond==='mate'&&a.trust===2&&['help','club'].includes(c))sevenNote(cr,'Your teammates back you. Team spirit now fades more slowly.');
  if(c==='defer')a.trust=0;
  if(c==='meal')a.meals.push(o.place);
  if(c==='mic')a.interviews.push(o.place);
  if(['lessons','drill','buddy'].includes(c))a.calls[o.place]={code:c,due:a.choice+3};
  sevenNote(cr,o.reply?o.name+' · '+o.reply:o.name+'.');
}

// Credit both sides at the same scoring and tackle hooks as the career totals.
function pressCredit(kind,p){
  if(!p || ![0,1].includes(p.team) || !Number.isInteger(p.n))return;
  const stats=M.pressStats ||= {};
  const row=stats[p.team+'-'+p.n] ||= {team:p.team,n:p.n,tries:0,tackles:0,goals:0};
  row[kind]++;
}
function careerPress(cr,f){
  const names=[f.teams[f.user].name,f.teams[f.home===f.user?f.away:f.home].name];
  const [us,them]=M.score;
  const type=mediaLevel(cr);
  const score=pressCat(pressSide(names[0]),' '+us+'–'+them+' ',pressSide(names[1]));
  const pts=p=>5*p.tries+2*p.goals+p.tackles;
  const rows=Object.values(M.pressStats||{}).sort((a,b)=>pts(b)-pts(a));
  const top=rows[0],clear=top && pts(top)>=(rows[1]?pts(rows[1])+1:1);
  const mine=clear && !top.team && top.n===cr.num;
  const who=clear?(mine&&cr.name?cr.name:pressLine(K_('{0} No. {1}##a side’s player, by shirt number'),pressSide(names[top.team]),top.n)):'';
  const stats=clear?pressList([top.tries&&pressCount(top.tries,K_('{0} try'),K_('{0} tries')),top.goals&&pressCount(top.goals,K_('{0} goal'),K_('{0} goals')),
    top.tackles&&pressCount(top.tackles,K_('{0} tackle'),K_('{0} tackles'))].filter(Boolean)):'';
  const margin=Math.abs(us-them),winner=pressSide(names[us>them?0:1]);
  const result=!margin?pressLine(K_('Honours even')):margin<=2?pressLine(K_('{0} edge it by {1}'),winner,margin):pressLine(K_('{0} win by {1}'),winner,margin);
  const title=!clear?result:type==='paper'?pressLine(K_('{0} named player of the match'),who):type==='social'?pressLine(K_('Player of the match · {0}'),who):pressLine(K_('The panel’s pick · {0}'),who);
  const detail=clear?top.tries>=3?pressLine(K_('“A hat-trick tells its own story.”')):top.tackles>top.tries*5?pressLine(K_('“It was the work in defence that stood out.”')):
    top.tries?pressLine(K_('“It was the finishing that caught my eye.”')):pressLine(K_('“It was the kicking that caught my eye.”')):'';
  const actions=clear?[top.tries&&pressCount(top.tries,K_('scored {0} try'),K_('scored {0} tries')),top.goals&&pressCount(top.goals,K_('kicked {0} goal'),K_('kicked {0} goals')),
    top.tackles&&pressCount(top.tackles,K_('made {0} tackle'),K_('made {0} tackles'))].filter(Boolean):[];
  const did=actions.length===3?pressLine(K_('{0}, {1} and {2}##three things a player did in a match'),...actions):actions.length===2?pressLine(K_('{0} and {1}##two things a player did in a match'),...actions):actions[0];
  /* With nobody clear, and for his own award on the social feed, matchStory writes the copy (as it always has: build 11's lines for those
     were never shown, so they are not kept as phrases) */
  const copy=!clear?'':type==='tv'?detail:type==='social'?pressLine(K_('{0} · That’s our pick.'),stats):
    pressAnd(pressLine(K_('{0} {1}.##a player, then what they did in the match'),who,did),margin===0?pressLine(K_('Neither side could find a winner.')):
      margin===1?pressLine(K_('Just one point separated the sides at the final whistle.')):margin===2?pressLine(K_('Just two points separated the sides at the final whistle.')):
      pressLine(K_('{0} finished {1} points clear.'),winner,margin));
  const said=clear?result:pressLine(K_('Full time'));
  const report={type,byline:'Year '+cr.year+' · Match '+cr.totals.matches+' · '+pressSay(said,true),say:{title,copy,stats:type==='tv'||type==='county'||type==='social'?stats:'',score,result:said}};
  matchStory(cr,report,mine,clear?top:null,margin,us,them,f.teams[f.user],names[1]);
  M.pressNotice=mine?K_('Player of the match'):type==='tv'?K_('Studio verdict'):type==='paper'?K_('Match report'):K_('Match reaction');   // shown with T_ (src/ui-locker.js)
}
function pressHTML(a){                               // the recent cuttings, in the language (pressText)
  return (a.press||[]).map(r=>{
    const w=pressText(r);
    return '<article class="press '+r.type+'"><header>'+esc(pressOutlet(r.type))+'</header><small>'+esc(pressByline(r))+'</small><strong>'+esc(w.title)+'</strong><b>'+esc(w.score)+'</b><div>'+esc(w.copy)+'</div><small>'+esc(w.stats)+'</small></article>';
  }).join('');
}

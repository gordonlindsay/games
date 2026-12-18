/* Shirt number is the single source of truth, including for pre-pathway saves.
   Each profile totals 176. Switching shirts never grants the starting skills again. */
const SEVEN = [null,
  ['Loosehead prop',[32,46,33,24,41],'Make a tackle or carry 6 m','power',s=>s.t||s.m>=6],
  ['Hooker',[33,38,44,23,38],'Make a tackle or complete 2 passes','handling',s=>s.t||s.p>=2],
  ['Tighthead prop',[28,50,35,23,40],'Make 2 tackles or tackle and carry 3 m','power',s=>s.t>=2||s.t&&s.m>=3],
  ['Scrum-half',[39,24,48,31,34],'Complete 3 passes','handling',s=>s.p>=3],
  ['Fly-half',[34,23,41,46,32],'Kick a goal or complete 2 passes','kicking',s=>s.g||s.p>=2],
  ['Centre',[40,37,37,27,35],'Tackle and pass, or carry 10 m','stamina',s=>s.t&&s.p||s.m>=10],
  ['Winger',[50,23,36,30,37],'Score a try or carry 15 m','pace',s=>s.r||s.m>=15]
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
function sevenStatus(cr){
  const a=cr.path;
  if(cr.phase==='intl')return 'National squad · '+a.caps+(a.caps===1?' cap':' caps');
  if(cr.phase==='tour')return 'Tour squad';
  if(careerOverall(cr.skills)>=CAREER_CALL.bar||sevenReady(cr))return 'Selection standard met';
  if(sevenAssessment(cr))return 'National trial today';
  if(a.route==='camp')return 'Regional squad';
  if(sevenHits(a)>=2)return 'Regional watchlist';
  return 'Club squad';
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
function localStory(cr,ask){
  if(cr.phase!=='league'||!careerBuiltIn(cr.club))return null;
  const a=cr.path, lang=pressLanguage(cr.club,false);
  const where=lang==='en'&&(cr.league==='eng'||cr.league==='en2'||poolTier(cr.league)===2)?'eng':lang;
  const pick=(name,fx,reply)=>({name,fx,reply,code:'meal',place:where});
  const language={fr:'French',ja:'Japanese',it:'Italian'}[lang];
  if(language&&!a.calls[lang]){
    const choice=(name,fx,code,reply)=>({name,fx,code,place:lang,reply});
    return ask('Lost in translation',cr.club.name+' call a short lineout. You’re at the back. How will you learn the calls?',
      choice(language+' lessons',{spirit:8},'lessons','You can now call the lineout. And order lunch.'),
      choice('Extra training',{handling:2},'drill','Great hands. Still at the wrong end.'),
      choice('Ask a teammate',{morale:6,spirit:3},'buddy','You agree on a wink. Nobody mentions the scrum cap.'));
  }
  if(a.calls[lang]&&!a.interviews.includes(lang)&&cr.totals.matches>=a.calls[lang].due){
    const learned=a.calls[lang].code;
    const intro={lessons:'Those lessons paid off. You understand the first question.',drill:'You practised passing. The reporter speaks very quickly.',buddy:'Your teammate is standing by to translate.'}[learned];
    const answer=(name,fx,reply)=>({name,fx,reply,code:'mic',place:lang});
    return ask('The local paper calls',intro+' They want a few words in '+language+'.',
      answer('Give it a go',{morale:learned==='lessons'?10:5},learned==='lessons'?'Your first interview without a translator.':'You thank the referee twice. It makes the headline.'),
      answer('Bring a teammate',{spirit:learned==='buddy'?10:6},'One question. Two answers. Three minutes of laughter.'));
  }
  if(a.meals.includes(where))return null;
  if(where==='eng')return ask('Do you like fish and chips?','The team bus stops at the chippy. The captain hands you a list of orders.',
    pick('Yes. Salt and vinegar',{morale:6},'You get back on the bus. Someone’s eaten your chips.'),
    pick('Get a round of chips',{spirit:7},'You’re voted player of the bus.'),
    pick('Just a battered sausage',{energy:5},'Your new nickname is Bangers.'));
  if(where==='ja')return ask('A knife and fork for sushi?','At the team dinner your prop slides you some cutlery. The rest of the table goes quiet.',
    pick('Use chopsticks',{morale:6},'The first piece lands in the captain’s soy sauce.'),
    pick('Pick up the nigiri',{energy:5},'Safe hands. The coach nods approvingly.'),
    pick('Cut it into seven',{spirit:7},'One piece each. The squad applauds your distribution.'));
  if(where==='fr')return ask('Do you like snails?','Your first team dinner at '+cr.club.name+'. The captain passes you a plate of escargots.',
    pick('Love them',{morale:6},'The captain cheerfully hands you another dozen.'),
    pick('Just the garlic butter',{energy:5},'You finish the bread before the starters arrive.'),
    pick('Only if I can catch them',{spirit:7},'The coach signs you up for sprint training.'));
  if(where==='it')return ask('Pineapple on pizza?','The squad are ordering. Your captain spots you studying the toppings.',
    pick('Margherita, please',{energy:5},'A safe pair of hands, says the captain.'),
    pick('Only on the away kit',{spirit:7},'The kit manager takes notes.'));
  return null;
}
function sevenStory(cr){
  const a=cr.path,k=cr.totals.matches;
  if(!a||!careerAhead(cr)||a.choice===k)return null;
  const option=(name,fx,code)=>({name,fx,code});
  const ask=(q,context,...opts)=>({q,context,opts,story:true});
  if(a.review)return ask('Keep the new shirt?',a.last+' at '+SEVEN[cr.num][0]+'.',
    option('Keep this role',{},'keep'),option('Back to '+SEVEN[a.trial][0],{},'return'));
  if(!cr.season)return null;
  if(careerWhere(cr)==='intl'){
    if(cr.phase==='intl'&&cr.season?.round===0)return ask(a.caps?'Back in camp':'Your first cap','A new squad member is struggling with the calls before kick-off.',
      option('Walk them through it',{spirit:8,energy:-5},'help'),option('Rehearse your own role',{handling:2},'focus'));
    return null;
  }
  if(!a.bond)return ask('Who gets your time?','A new teammate wants help after training. The captain has offered you a one-to-one session.',
    option('Help the newcomer',{spirit:8},'mate'),option('Train with captain',{stamina:2},'mentor'));
  if(k===2)return ask('The club interview',a.bond==='mate'?'Your new teammate did the unseen work. Who gets the credit?':'The captain taught you that move. The club asks how you learnt it.',
    option('Share the credit',{spirit:8},'help'),option('Discuss your game',{morale:8},'focus'));
  if(k>=4&&!a.route)return ask('A clash on Sunday','Regional training clashes with the club’s junior session. Both routes can lead to a cap.',
    option('Regional camp',{stamina:2,energy:-8},'camp'),option('Coach the juniors',{spirit:10},'club'));
  if(k>=8&&!a.captain&&a.trust>=2&&k%4===0)return ask('Lead the side?','The club remembers the time you gave others. The captain offers you the armband.',
    option('Take the armband',{morale:8},'lead'),option('Back a teammate',{spirit:10},'defer'));
  if(!sevenAssessment(cr)){
    const local=localStory(cr,ask);
    if(local)return local;
  }
  if(a.suggest&&!a.trial&&!sevenAssessment(cr))return ask('Try a new position?','The coach spotted your '+SEVEN[a.suggest][0].toLowerCase()+' potential. Try one game, then decide.',
    option('Try '+SEVEN[a.suggest][0],{},'trial'),option('Keep my place',{},'stay'));
  if(sevenAssessment(cr)&&!cr.country)return ask('Selectors are watching',a.route==='camp'?'Your regional coach wants a final session. The club needs help preparing.':'A regional coach has offered you another way into camp.',
    option('Train with the squad',{energy:-8,handling:2},'camp'),option('Stay with the club',{spirit:8},'club'));
  if(a.captain&&k%5===1)return ask('Captain’s call','The squad is tired. Do you run a lighter session or rehearse the defensive line?',
    option('Shorten training',{energy:14},'rest'),option('Lead the drill',{power:2,spirit:4},'help'));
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
  const score=names[0]+' '+us+'–'+them+' '+names[1];
  const pts=p=>5*p.tries+2*p.goals+p.tackles;
  const rows=Object.values(M.pressStats||{}).sort((a,b)=>pts(b)-pts(a));
  const top=rows[0],clear=top && pts(top)>=(rows[1]?pts(rows[1])+1:1);
  const mine=clear && !top.team && top.n===cr.num;
  const who=clear?(mine&&cr.name?cr.name:names[top.team]+' No. '+top.n):'';
  const stats=clear?[[top.tries,'try','tries'],[top.goals,'goal','goals'],[top.tackles,'tackle','tackles']]
    .filter(([n])=>n).map(([n,s,p])=>n+' '+(n===1?s:p)).join(', '):'';
  const margin=Math.abs(us-them),winner=names[us>them?0:1];
  const result=!margin?'Honours even':margin<=2?winner+' edge it by '+margin:winner+' win by '+margin;
  const title=!clear?result:type==='paper'?who+' named player of the match':type==='social'?'Player of the match · '+who:'The panel’s pick · '+who;
  const detail=clear?top.tries>=3?'A hat-trick tells its own story.':top.tackles>top.tries*5?'It was the work in defence that stood out.':top.tries?'It was the finishing that caught my eye.':'It was the kicking that caught my eye.':'';
  const actions=clear?[top.tries&&('scored '+top.tries+(top.tries===1?' try':' tries')),top.goals&&('kicked '+top.goals+(top.goals===1?' goal':' goals')),top.tackles&&('made '+top.tackles+(top.tackles===1?' tackle':' tackles'))].filter(Boolean):[];
  const last=actions.pop();
  const sentence=(actions.length?actions.join(', ')+' and ':'')+last;
  const copy=type==='tv'?(clear?'“'+detail+'”':'“'+result+'. I couldn’t split the players today.”'):
    type==='social'?(clear?stats+' · '+(mine?'One for the scrapbook.':'That’s our pick.'):result+' · No outright player of the match'):
    (clear?who+' '+sentence+'. '+(margin===0?'Neither side could find a winner.':margin<=2?'Just '+(margin===1?'one point':'two points')+' separated the sides at the final whistle.':winner+' finished '+margin+' points clear.'):'No individual award was made.');
  const report={type,score,title,copy,byline:'Year '+cr.year+' · Match '+cr.totals.matches+' · '+(clear?result:'Full time'),stats:type==='tv'||type==='county'||type==='social'?stats:''};
  matchStory(cr,report,mine,clear?top:null,margin,us,them,f.teams[f.user],names[1]);
  M.pressNotice=mine?'Player of the match':type==='tv'?'Studio verdict':type==='paper'?'Match report':'Match reaction';
}
function pressHTML(a){
  return (a.press||[]).map(r=>'<article class="press '+r.type+'"><header>'+outlets[r.type]+'</header><small>'+esc(r.byline)+'</small><strong>'+esc(r.title)+'</strong><b>'+esc(r.score)+'</b><div>'+esc(r.copy)+'</div><small>'+esc(r.stats)+'</small></article>').join('');
}

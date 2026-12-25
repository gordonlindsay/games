// Personal bests, kept in the save: each player's own where a phone has several (src/players.js, 20 Dec 2026), the phone's where it has
// one. Only confirmed full-time results count for match feats.
// Names are phrases (K_), shown with T_. Each line is drawn in the language when it is read (a.line), with its goal in it.
const ACH = [
  ['carry',[15,30,50,80],[K_('First break'),K_('Into space'),K_('Half the pitch'),K_('From deep')],n=>T_('Gain {0} m in one carry',n)],
  ['tries',[1,2,3,5],[K_('Over the line'),K_('At the double'),K_('Take the ball home'),K_('Five alive')],n=>TN_(n,'Score {0} try in one match','Score {0} tries in one match')],
  ['tackles',[1,5,10],[K_('First stop'),K_('Chop shop'),K_('Brick wall')],n=>TN_(n,'Make {0} tackle in one match','Make {0} tackles in one match')],
  ['pace',[75,90,99],[K_('Quick feet'),K_('Afterburners'),K_('Flat out')],n=>T_('Reach {0} pace in Career',n)],
  ['roles',[2,4,7],[K_('Cover'),K_('Utility player'),K_('Full wardrobe')],n=>T_('Finish matches in {0} positions in one career',n)],
  ['caps',[1,10],[K_('First cap'),K_('International regular')],n=>TN_(n,'Earn {0} cap in one career','Earn {0} caps in one career')],
  ['secret1',[1],[K_('Wrong changing room')],()=>T_('Score a hat-trick as a prop in Career'),true],
  ['secret2',[1],[K_('Did anyone bring a ball?')],()=>T_('Finish a match 0–0'),true],
  ['secret3',[1],[K_('Sevens, literally')],()=>T_('Draw a match 7–7'),true],
  ['secret4',[1],[K_('No need for the backs')],()=>T_('Win with a drop goal as the only score'),true]
].flatMap(([key,steps,names,say,hidden])=>steps.map((goal,i)=>({
  id:key+'_'+goal,key,goal,name:names[i],hidden:!!hidden,
  get line(){ return say(goal); }
})));
let records = {};
function readRecords(data){
  records={};
  for(const {key} of ACH) if(Number.isSafeInteger(data?.[key]) && data[key]>0) records[key]=Math.min(data[key],100000);
}
const earned = a => (records[a.key]||0)>=a.goal;
function personalBest(key,value){
  if(Number.isFinite(value) && value>=(records[key]||0)+1) records[key]=Math.floor(value);
}
function careerBests(cr){
  if(!cr)return;
  personalBest('pace',cr.skills?.pace);
  personalBest('roles',cr.path?.games?.filter(n=>n>0).length);
  personalBest('caps',cr.path?.caps);
}
function measureCarry(p,x){
  if(!p || !lockerCounts() || p.team!==lockerSide() || (M.careerPro && p!==M.careerP)){
    M.runStart=null;return;
  }
  if(M.runStart?.player!==p) M.runStart={player:p,x};
  M.longestRun=Math.max(M.longestRun||0,(p.x-M.runStart.x)*dirOf(p.team));
}
function matchBests(me,k){
  const before=ACH.filter(a=>!earned(a)),them=1-me;
  const personal=M.careerPro && M.careerDeeds,skipped=M.skipped;   // skipped to full time: your own part of it, and no record that needs the result (src/skip-time.js)
  personalBest('carry',M.longestRun);
  personalBest('tries',personal?personal.tries:skipped?skipped.tries:M.tries[me]);
  personalBest('tackles',personal?personal.tackles:skipped?skipped.tackles:M.stats.tk?.made?.[me]);
  if(M.career){
    careerBests(career);
    if([1,3].includes(M.careerP?.n) && M.careerDeeds?.tries>=3)personalBest('secret1',1);
  }
  if(!skipped && M.score[me]===M.score[them]){
    if(M.score[me]===0)personalBest('secret2',1);
    if(M.score[me]===7)personalBest('secret3',1);
  }
  if(!skipped && M.score[me]===3 && M.score[them]===0 && k.drops[me]===1)personalBest('secret4',1);
  M.newAwards=before.filter(earned);
}
function awardPanel(el){
  const done=ACH.filter(earned);
  const rows=ACH.map(a=>{
    const yes=earned(a),hide=a.hidden&&!yes,n=hide?0:Math.min(records[a.key]||0,a.goal);
    return '<article class="award'+(yes?' won':'')+'"><strong>'+(hide?T_('Hidden achievement'):T_(a.name))+'</strong><b>'+(yes?'✓':hide?'?':n+' / '+a.goal)+'</b><span>'+(hide?T_('Discover it in a match'):a.line)+'</span><progress max="'+a.goal+'" value="'+n+'"></progress></article>';
  });
  el.innerHTML='<header><b>'+T_('{0} / {1} earned',done.length,ACH.length)+'</b> · '+T_('Best performances across completed matches and careers')+'</header><div class="award-grid">'+rows.join('')+'</div>';
  syncButton(el,done);
}

// Sync is explicitly requested by the player. Completed IDs remain available offline.
function syncButton(el,done){
  if(!done.length || !nativePlugin('TryAwards'))return;
  const btn=document.createElement('button');
  btn.className='btn';btn.textContent=window.Capacitor.getPlatform()==='ios'?T_('Sync to Game Center'):T_('Sync to Play Games');
  btn.onclick=async()=>{
    btn.disabled=true;
    const result=await nativeCall('TryAwards','sync',{ids:done.map(a=>a.id)});
    btn.textContent=result?.ok?T_('Synced'):result?.setup?T_('Service not configured'):T_('Retry sync');
    btn.disabled=!!result?.ok;
  };
  el.querySelector('header').appendChild(btn);
}

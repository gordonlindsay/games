// Device-wide personal bests. Only confirmed full-time results count for match feats.
const ACH = [
  ['carry',[15,30,50,80],['First break','Into space','Half the pitch','From deep'],'Gain {n} m in one carry'],
  ['tries',[1,2,3,5],['Over the line','At the double','Take the ball home','Five alive'],'Score {n} tries in one match'],
  ['tackles',[1,5,10],['First stop','Chop shop','Brick wall'],'Make {n} tackles in one match'],
  ['pace',[75,90,99],['Quick feet','Afterburners','Flat out'],'Reach {n} pace in Career'],
  ['roles',[2,4,7],['Cover','Utility player','Full wardrobe'],'Finish matches in {n} positions in one career'],
  ['caps',[1,10],['First cap','International regular'],'Earn {n} caps in one career'],
  ['secret1',[1],['Wrong changing room'],'Score a hat-trick as a prop in Career',true],
  ['secret2',[1],['Did anyone bring a ball?'],'Finish a match 0–0',true],
  ['secret3',[1],['Sevens, literally'],'Draw a match 7–7',true],
  ['secret4',[1],['No need for the backs'],'Win with a drop goal as the only score',true]
].flatMap(([key,steps,names,line,hidden])=>steps.map((goal,i)=>({
  id:key+'_'+goal,key,goal,name:names[i],hidden:!!hidden,
  line:line.replace('{n}',goal).replace('1 tries','1 try').replace(/^Make 1 tackles/,'Make 1 tackle').replace(/^Earn 1 caps/,'Earn 1 cap')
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
  const personal=M.careerPro && M.careerDeeds;
  personalBest('carry',M.longestRun);
  personalBest('tries',personal?personal.tries:M.tries[me]);
  personalBest('tackles',personal?personal.tackles:M.stats.tk?.made?.[me]);
  if(M.career){
    careerBests(career);
    if([1,3].includes(M.careerP?.n) && M.careerDeeds?.tries>=3)personalBest('secret1',1);
  }
  if(M.score[me]===M.score[them]){
    if(M.score[me]===0)personalBest('secret2',1);
    if(M.score[me]===7)personalBest('secret3',1);
  }
  if(M.score[me]===3 && M.score[them]===0 && k.drops[me]===1)personalBest('secret4',1);
  M.newAwards=before.filter(earned);
}
function awardPanel(el){
  const done=ACH.filter(earned);
  const rows=ACH.map(a=>{
    const yes=earned(a),hide=a.hidden&&!yes,n=hide?0:Math.min(records[a.key]||0,a.goal);
    return '<article class="award'+(yes?' won':'')+'"><strong>'+(hide?'Hidden achievement':a.name)+'</strong><b>'+(yes?'✓':hide?'?':n+' / '+a.goal)+'</b><span>'+(hide?'Discover it in a match':a.line)+'</span><progress max="'+a.goal+'" value="'+n+'"></progress></article>';
  });
  el.innerHTML='<header><b>'+done.length+' / '+ACH.length+' earned</b> · Best performances across completed matches and careers</header><div class="award-grid">'+rows.join('')+'</div>';
  syncButton(el,done);
}

// Sync is explicitly requested by the player. Completed IDs remain available offline.
function syncButton(el,done){
  if(!done.length || !nativePlugin('TryAwards'))return;
  const btn=document.createElement('button');
  btn.className='btn';btn.textContent=window.Capacitor.getPlatform()==='ios'?'Sync to Game Center':'Sync to Play Games';
  btn.onclick=async()=>{
    btn.disabled=true;
    const result=await nativeCall('TryAwards','sync',{ids:done.map(a=>a.id)});
    btn.textContent=result?.ok?'Synced':result?.setup?'Service not configured':'Retry sync';
    btn.disabled=!!result?.ok;
  };
  el.querySelector('header').appendChild(btn);
}

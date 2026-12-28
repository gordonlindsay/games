// Recent coverage rotates after eight stories. Milestones and bookmarks live with the career.
const outlets={paper:'The Touchline Gazette',county:K_('County Rugby##the county paper’s masthead'),social:'@TouchlineDesk',tv:'Touchline TV'};
const pressOutlet=type=>type==='county'?T_(outlets.county):outlets[type];   // the made-up names stay; the county paper's is a description
function cleanCuttings(items){
  if(!Array.isArray(items))return [];
  return items.filter(v=>v && Object.hasOwn(outlets,v.type)).map(v=>{
    const row={};
    for(const k of ['type','score','title','copy','byline','stats','id','mark','tag'])
      row[k]=typeof v[k]==='string'?v[k].slice(0,320):'';
    cleanEdition(row,v);
    return row;
  });
}
function collectPress(a){
  const archive=a.book||[];
  const known=new Set(archive.map(r=>r.id));
  const recent=(a.press||[]).map((r,i)=>{
    if(!r.id)r.id='old-'+r.byline+'-'+r.score;
    return r;
  }).filter(r=>!known.has(r.id));
  return [...archive,...recent].sort((a,b)=>(Number(b.id)||0)-(Number(a.id)||0));
}
function fileStory(cr,report,tag,mark='',slot=0){
  const a=cr.path;if(!a)return;
  const id=cr.totals.matches+'.'+slot;
  a.book ||= [];
  if([...a.book,...a.press].some(r=>r.id===id))return;
  const row=pressEnglish({...report,id,mark,tag});
  a.press=[row,...a.press].slice(0,8);
  if(mark)a.book.unshift(row);
}
function bookmarkStory(a,r){
  if(r.mark)return;
  a.book ||= [];
  const i=a.book.findIndex(x=>x.id===r.id);
  if(i<0)a.book.unshift(r);
  else a.book.splice(i,1);
}
function mediaLevel(cr){
  if(['intl','tour'].includes(cr.phase))return 'tv';
  if(cr.phase==='county')return 'county';
  if(cr.phase==='league'&&poolTier(cr.league)===2)return 'paper';
  return 'social';
}
function pressEvent(cr,kind,team,side){
  if(!cr.path)return;
  const player=cr.name||pressLine(K_('No. {0}##shirt'),cr.num),club=pressSide(cr.club.name),named=pressSide(team);
  const events={
    lead:[1,'Captaincy',pressLine(K_('{0} takes the armband'),player),pressLine(K_('{0} have picked a new captain. {1} accepted the role after earning the squad’s trust.'),club,player),mediaLevel(cr)],
    trophy:[2,'Silverware',pressLine(K_('{0} lift the trophy'),named),pressLine(K_('{0} ends the competition with a winner’s medal. A day to remember for {1}.'),player,named),mediaLevel(cr)],
    call:[3,'Squad call-up',pressLine(K_('{0} makes the {1} squad'),player,named),pressLine(K_('“Getting picked is the first step. Now I want to see how {0} handles the jump from {1} to international rugby.”'),player,club),'tv'],
    move:[4,'Transfer',pressLine(K_('{0} signs for {1}'),player,named),pressLine(K_('After {0}, a new dressing room for {1}. Will the new club keep the {2} in the same position?'),club,player,pressLow(pressLine(SEVEN[cr.num][0]))),'social']
  };
  const [slot,mark,title,copy,type]=events[kind];
  const report={type,byline:'Year '+cr.year,say:{title,copy,stats:'',score:pressSide(team||cr.club.name)}};
  const subject=side||(kind==='call'?careerNations(careerCat(cr)).find(t=>t.name===team):kind==='move'?null:cr.club);
  pressEdition(cr,report,subject,kind);
  fileStory(cr,report,mark,mark,slot);
}
function matchStory(cr,report,mine,top,margin,us,them,side,opponent){
  const a=cr.path,t=cr.totals,me=cr.name||pressLine(K_('No. {0}##shirt'),cr.num),d=M.careerDeeds||{},s=report.say;
  const marks=[];
  if(t.matches===1)marks.push('Debut');
  if(cr.phase==='intl'&&!a.caps)marks.push('First cap');
  if(d.tries && d.tries===t.tries)marks.push('First try');
  if(d.tries>=3)marks.push('Hat-trick');
  if(mine)marks.push('Player of the match');
  if([10,25,50,100,200].includes(t.matches))marks.push(t.matches+' matches');
  const tag=marks.includes('First cap')?'First cap':marks.includes('Debut')?'Debut':marks.includes('Player of the match')?(report.type==='county'?'County cup':report.type==='tv'?'International':cr.club.name)+' · Star player':marks[0]||(us===them?'Draw':us>them?'Win':'Defeat');
  if(mine && d.tries>=3){
    s.title=pressLine(t.matches===1?K_('{0} hits a hat-trick on debut'):K_('{0} hits a hat-trick'),me);
  }else if(mine&&cr.phase==='intl'&&!a.caps){
    s.title=pressLine(K_('{0} shines on international debut'),me);
    s.copy=top.tries===1 && top.tackles>=3?pressLine(K_('“Everyone will remember the try. For me, it’s those {0} tackles. On your first cap, that takes some doing.”'),top.tackles):
      top.tackles>=4?pressLine(K_('“Player of the match on your first cap. The work without the ball impressed me most.”')):pressLine(K_('“Player of the match on your first cap. That’s quite a way to introduce yourself.”'));
  }else if(mine&&report.type==='county'){
    s.title=pressLine(K_('{0} takes the county spotlight'),me);
    s.copy=pressAnd(top.tries===1?pressCount(top.tackles,K_('A try and {0} tackle earned {1} the player of the match award.'),K_('A try and {0} tackles earned {1} the player of the match award.'),me):pressLine(K_('Player of the match with {0}.'),s.stats),
      margin===0?pressLine(K_('Neither side could find the winner.')):margin===1?pressLine(K_('Just one point separated the sides at full time.')):margin===2?pressLine(K_('Just two points separated the sides at full time.')):'');
  }else if(!mine && !top){
    s.copy=margin===0?pressLine(K_('The sides finished level. Nobody took the individual award.')):pressLine(K_('The result was settled on the scoreboard. No individual award was made.'));
  }
  if(mine&&report.type==='social'){
    if(top.tries===2)s.title=pressLine(K_('Two tries for {0}.'),me);
    s.copy=top.tries===2&&us>them&&M.tries?.[0]===2?pressLine(K_('Both tries, {0} tackles and the player of the match award.'),top.tackles):
      pressLine(us>them?K_('{0}. Our pick for player of the match.'):us===them?K_('{0}. Honours even at full time.'):K_('{0}. A bright spot in defeat.'),s.stats);
    if(top.tries===2&&top.tackles>=2)s.copy=pressLine(K_('And {0} tackles for good measure. Our player of the match.'),top.tackles);
  }
  if(mine&&report.type==='paper'&&d.tries>=3)s.copy=pressAnd(pressLine(d.tries===3?K_('{0} scored three tries for {1} and took the player of the match award.'):K_('{0} scored {2} tries for {1} and took the player of the match award.'),me,pressSide(cr.club.name),d.tries),
    us>them?pressCount(margin,K_('The winning margin was {0} point.'),K_('The winning margin was {0} points.')):us===them?pressLine(K_('The match finished level.')):pressLine(K_('It was not enough for the win.')));
  if(report.type!=='tv')s.stats='';
  pressEdition(cr,report,side,'match',top,opponent);
  fileStory(cr,report,tag,marks.join(' · '));
}
/* A cutting as the reader sees it, in the game's language (src/press-local.js). One kept before build 12 has only its English, and perhaps
   the local paper's own edition: that is shown where it is in the game's language. */
function pressText(r){
  const s=r.say;
  if(s)return {title:s.title&&pressSay(s.title)||r.title,copy:s.copy&&pressSay(s.copy)||r.copy,stats:pressSay(s.stats||''),score:s.score&&pressSay(s.score)||r.score,lang:langCode==='xx'?'en':langCode};
  const local=r.local&&r.local.lang===langCode?r.local:null;
  return {title:(local||r).title,copy:(local||r).copy,stats:r.stats,score:r.score,lang:local?local.lang:'en'};
}
function pressLayout(r){
  const w=pressText(r),lang=w.lang;
  const p=r.photo,team=p&&pressSideName(p.team);
  const caption=p?esc(p.name||team)+' · '+esc(team)+' · #'+p.n:'';
  const title=esc(w.title),body=esc(w.copy),score=esc(w.score),stats=esc(w.stats);
  const date=esc(pressDate(r.byline));
  const game=/[0-9]+[–-][0-9]+/.test(r.score);
  const photo=!p||r.type==='tv'?'<div class="press-photo" aria-hidden="true"></div>':
    '<div class="press-photo personalised" style="--club:'+p.kit+';--stripe:'+p.trim+'"><canvas class="press-model" width="380" height="252" aria-hidden="true"></canvas><span>'+caption+'</span></div>';
  if(r.type==='tv')return '<article class="tv-still" lang="'+lang+'">'+photo+
    '<div class="tv-copy"><div class="station">TOUCHLINE <b>TV</b></div><p>'+body+'</p></div>'+
    '<div class="tv-strip"><small>'+esc(game?T_('Studio verdict'):T_('Squad news'))+'</small><h3>'+title+'</h3>'+
    '<div><b>'+score+'</b><span>'+(stats||date)+'</span></div></div></article>';
  if(r.type==='paper')return '<article class="newsprint">'+
    '<div class="mast">The Touchline Gazette<small>'+esc(T_('Sport##the newspaper’s section'))+'</small></div>'+
    '<div class="edition"><b>'+esc(T_('Rugby union'))+'</b><span>'+date+'</span></div>'+
    '<h3>'+title+'</h3><div class="newsbody">'+photo+'<div><b>'+score+'</b><p>'+body+'</p></div></div></article>';
  if(r.type==='county'){
    const [big,...small]=pressOutlet('county').split(' ');   // COUNTY in white, RUGBY in green
    return '<article class="county-news">'+
    '<div class="county-mast"><b>'+esc(big.toUpperCase())+'<span>'+esc(small.join(' ').toUpperCase())+'</span></b><small>'+date+'</small></div>'+
    '<div class="county-body">'+photo+'<div><small>'+esc(game?T_('County cup / Match report'):T_('County cup / News'))+'</small><h3>'+title+'</h3><p>'+body+'</p></div></div>'+
    '<div class="county-score"><small>'+esc(game?T_('Full time'):T_('Club##the side a county paper’s story is about'))+'</small>'+score+'</div></article>';
  }
  return '<article class="club-post" lang="'+lang+'"><div class="account"><i>T</i><div><b>Touchline Desk <span>✓</span></b><small>'+esc(team||T_('Rugby##the press account’s line when it names no side'))+' · '+date+'</small></div></div>'+
    '<div class="postbody"><div><h3>'+title+'</h3><p>'+body+'</p><b>'+score+'</b></div>'+photo+'</div></article>';
}
/* A cutting's tag, mark and byline are kept in English in the save, as every save is (src/lang.js), and the scrapbook's index shows them in
   the language: each part between the dots is looked up, a count of matches counted, and a club's name left as it is. The articles
   themselves are kept as what they say, and said in the language as they are shown (pressText). */
const PRESS_WORDS={Debut:K_('Debut##milestone'),'First cap':K_('First cap##milestone'),'First try':K_('First try##milestone'),'Hat-trick':K_('Hat-trick##milestone'),
  'Player of the match':K_('Player of the match'),'Star player':K_('Star player'),'County cup':K_('County cup'),International:K_('International'),
  Win:K_('Win##result'),Draw:K_('Draw##result'),Defeat:K_('Defeat##result'),
  Captaincy:K_('Captaincy'),Silverware:K_('Silverware'),'Squad call-up':K_('Squad call-up'),Transfer:K_('Transfer##milestone')};
const pressWords=s=>String(s||'').split(' · ').map(x=>{
  const games=/^(\d+) matches$/.exec(x);
  return games?TN_(+games[1],'{0} match##milestone','{0} matches##milestone'):Object.hasOwn(PRESS_WORDS,x)?T_(PRESS_WORDS[x]):x;
}).join(' · ');
const pressDate=byline=>byline.split(' · ').slice(0,2).map(x=>{
  const m=/^(Year|Match) (\d+)$/.exec(x);
  return !m?x:m[1]==='Year'?T_('Year {0}',m[2]):T_('Match {0}',m[2]);
}).join(' · ');
const pressByline=r=>{                                  // the whole byline: its year, its match and the match's result
  const rest=r.byline.split(' · ').slice(2).join(' · ');
  return pressDate(r.byline)+(rest?' · '+(r.say&&r.say.result?pressSay(r.say.result):rest):'');
};
// Kept and recent can have separate copies after loading. Track the story ID without changing the saved career.
const openedCuttings = new WeakMap();
function openCutting(a,r){
  if(!r || (r.type!=='paper' && r.type!=='county'))return;
  if(!openedCuttings.has(a))openedCuttings.set(a,new Set());
  const seen=openedCuttings.get(a);
  if(seen.has(r.id))return;
  seen.add(r.id);
  menuSound('press');
}
function scrapbook(cr,root,chosen='',saved=false){
  const a=cr.path,all=collectPress(a),items=saved?a.book:all;
  const r=items.find(v=>v.id===chosen)||items[0];
  const kept=v=>a.book.some(x=>x.id===v.id);
  const tabs='<div class="book-filter"><button aria-pressed="'+!saved+'">'+esc(T_('All stories'))+'</button><button aria-pressed="'+saved+'">'+esc(T_('Kept · {0}##stories kept in the scrapbook',a.book.length))+'</button></div>';
  const rail=items.map((v,i)=>'<button data-clip="'+i+'" aria-pressed="'+(v===r)+'"><small>'+esc(pressDate(v.byline))+'</small><b>'+esc(v.tag?pressWords(v.tag):pressOutlet(v.type))+'</b></button>').join('');
  const story=r?pressLayout(r):'<div class="book-empty">'+esc(saved?T_('Keep a story to find it here. Milestones stay for your whole career.'):T_('Your first match report will appear here. Milestones stay for your whole career.'))+'</div>';
  root.innerHTML='<div class="book"><aside>'+tabs+'<div class="book-rail">'+rail+'</div></aside><div>'+story+(r?'<footer>'+(r.mark?'<span>★ '+esc(pressWords(r.mark))+'</span>':'<button id="keep-story">'+esc(kept(r)?T_('Remove bookmark'):T_('Keep this story'))+'</button>')+'</footer>':'')+'</div></div>';
  if(r)drawPressPortrait(root,r);
  const bind=(sel,fn)=>[...root.querySelectorAll(sel)].forEach((el,i)=>el.onclick=()=>fn(i));
  const redraw=(id,filter,focus)=>{
    const y=root.querySelector('.book-rail').scrollTop;
    scrapbook(cr,root,id,filter);
    const rail=root.querySelector('.book-rail');
    rail.scrollTop=filter===saved?y:0;
    const target=root.querySelector(focus)||root.querySelector('[data-clip][aria-pressed=true]')||root.querySelector('.book-filter button');
    target.focus({preventScroll:true});if(lastDev==='pad')setFocus(target);
  };
  bind('.book-filter button',i=>redraw('',!!i,'.book-filter [aria-pressed=true]'));
  bind('[data-clip]',i=>{redraw(items[i].id,saved,'[data-clip][aria-pressed=true]');openCutting(a,items[i]);});
  bind('#keep-story',()=>{bookmarkStory(a,r);save();redraw(r.id,saved,'#keep-story');});
  return r;
}

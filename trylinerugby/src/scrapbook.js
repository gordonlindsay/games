// Recent coverage rotates after eight stories. Milestones and bookmarks live with the career.
const outlets={paper:'The Touchline Gazette',county:'County Rugby',social:'@TouchlineDesk',tv:'Touchline TV'};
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
  const row={...report,id,mark,tag};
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
  const player=cr.name||'No. '+cr.num,club=cr.club.name;
  const events={
    lead:[1,'Captaincy',player+' takes the armband',club+' have picked a new captain. '+player+' accepted the role after earning the squad’s trust.',mediaLevel(cr)],
    trophy:[2,'Silverware',team+' lift the trophy',player+' ends the competition with a winner’s medal. A day to remember for '+team+'.',mediaLevel(cr)],
    call:[3,'Squad call-up',player+' makes the '+team+' squad','“Getting picked is the first step. Now I want to see how '+player+' handles the jump from '+club+' to international rugby.”','tv'],
    move:[4,'Transfer',player+' signs for '+team,'After '+club+', a new dressing room for '+player+'. Will the new club keep the '+SEVEN[cr.num][0].toLowerCase()+' in the same position?','social']
  };
  const [slot,mark,title,copy,type]=events[kind];
  const report={type,title,copy,byline:'Year '+cr.year,score:team||club,stats:''};
  const subject=side||(kind==='call'?careerNations(careerCat(cr)).find(t=>t.name===team):kind==='move'?null:cr.club);
  pressEdition(cr,report,subject,kind);
  fileStory(cr,report,mark,mark,slot);
}
function matchStory(cr,report,mine,top,margin,us,them,side,opponent){
  const a=cr.path,t=cr.totals,me=cr.name||'No. '+cr.num,d=M.careerDeeds||{};
  const marks=[];
  if(t.matches===1)marks.push('Debut');
  if(cr.phase==='intl'&&!a.caps)marks.push('First cap');
  if(d.tries && d.tries===t.tries)marks.push('First try');
  if(d.tries>=3)marks.push('Hat-trick');
  if(mine)marks.push('Player of the match');
  if([10,25,50,100,200].includes(t.matches))marks.push(t.matches+' matches');
  const tag=marks.includes('First cap')?'First cap':marks.includes('Debut')?'Debut':marks.includes('Player of the match')?(report.type==='county'?'County cup':report.type==='tv'?'International':cr.club.name)+' · Star player':marks[0]||(us===them?'Draw':us>them?'Win':'Defeat');
  if(mine && d.tries>=3){
    report.title=me+' hits a hat-trick'+(t.matches===1?' on debut':'');
  }else if(mine&&cr.phase==='intl'&&!a.caps){
    report.title=me+' shines on international debut';
    report.copy=top.tries===1 && top.tackles>=3?'“Everyone will remember the try. For me, it’s those '+top.tackles+' tackles. On your first cap, that takes some doing.”':'“Player of the match on your first cap. '+(top.tackles>=4?'The work without the ball impressed me most.':'That’s quite a way to introduce yourself.')+'”';
  }else if(mine&&report.type==='county'){
    report.title=me+' takes the county spotlight';
    report.copy=(top.tries===1?'A try and '+top.tackles+' '+(top.tackles===1?'tackle':'tackles')+' earned '+me+' the player of the match award. ':'Player of the match with '+report.stats+'. ')+(margin===0?'Neither side could find the winner.':margin<=2?'Just '+(margin===1?'one point':'two points')+' separated the sides at full time.':'');
  }else if(!mine && !top){
    report.copy=margin===0?'The sides finished level. Nobody took the individual award.':'The result was settled on the scoreboard. No individual award was made.';
  }
  if(mine&&report.type==='social'){
    if(top.tries===2)report.title='Two tries for '+me+'.';
    report.copy=top.tries===2&&us>them&&M.tries?.[0]===2?'Both tries, '+top.tackles+' tackles and the player of the match award.':report.stats+'. '+(us>them?'Our pick for player of the match.':us===them?'Honours even at full time.':'A bright spot in defeat.');
    if(top.tries===2&&top.tackles>=2)report.copy='And '+top.tackles+' tackles for good measure. Our player of the match.';
  }
  if(mine&&report.type==='paper'&&d.tries>=3)report.copy=me+' scored '+(d.tries===3?'three':d.tries)+' tries for '+cr.club.name+' and took the player of the match award. '+(us>them?'The winning margin was '+margin+(margin===1?' point.':' points.'):us===them?'The match finished level.':'It was not enough for the win.');
  if(report.type!=='tv')report.stats='';
  pressEdition(cr,report,side,'match',top,opponent);
  fileStory(cr,report,tag,marks.join(' · '));
}
function pressLayout(r,english=false){
  const local=r.local;
  const writing=local&&!english?local:r;
  const lang=local&&!english?local.lang:'en';
  const sw=local?'<button class="press-lang" aria-label="'+esc(T_('Switch article language'))+'">'+(english?pressLanguages[local.lang]:'English')+'</button>':'';
  const p=r.photo;
  const caption=p?esc(p.name||p.team)+' · '+esc(p.team)+' · #'+p.n:'';
  const title=esc(writing.title),body=esc(writing.copy),score=esc(r.score),stats=esc(r.stats);
  const date=esc(r.byline.split(' · ').slice(0,2).join(' · '));
  const game=/[0-9]+[–-][0-9]+/.test(r.score);
  const photo=!p||r.type==='tv'?'<div class="press-photo" aria-hidden="true"></div>':
    '<div class="press-photo personalised" style="--club:'+p.kit+';--stripe:'+p.trim+'"><canvas class="press-model" width="380" height="252" aria-hidden="true"></canvas><span>'+caption+'</span></div>';
  if(r.type==='tv')return '<article class="tv-still" lang="'+lang+'">'+photo+
    '<div class="tv-copy"><div class="station">TOUCHLINE <b>TV</b>'+sw+'</div><p>'+body+'</p></div>'+
    '<div class="tv-strip"><small>'+(game?'Studio verdict':'Squad news')+'</small><h3>'+title+'</h3>'+
    '<div><b>'+score+'</b><span>'+(stats||date)+'</span></div></div></article>';
  if(r.type==='paper')return '<article class="newsprint">'+
    '<div class="mast">The Touchline Gazette<small>Sport</small></div>'+
    '<div class="edition"><b>Rugby union</b><span>'+date+'</span></div>'+
    '<h3>'+title+'</h3><div class="newsbody">'+photo+'<div><b>'+score+'</b><p>'+body+'</p></div></div></article>';
  if(r.type==='county')return '<article class="county-news">'+
    '<div class="county-mast"><b>COUNTY<span>RUGBY</span></b><small>'+date+'</small></div>'+
    '<div class="county-body">'+photo+'<div><small>County cup / '+(game?'Match report':'News')+'</small><h3>'+title+'</h3><p>'+body+'</p></div></div>'+
    '<div class="county-score"><small>'+(game?'Full time':'Club')+'</small>'+score+'</div></article>';
  return '<article class="club-post" lang="'+lang+'"><div class="account"><i>T</i><div><b>Touchline Desk <span>✓</span></b><small>'+esc(p?.team||'Rugby')+' · '+date+'</small></div>'+sw+'</div>'+
    '<div class="postbody"><div><h3>'+title+'</h3><p>'+body+'</p><b>'+score+'</b></div>'+photo+'</div></article>';
}
/* A cutting's tag, mark and byline are kept in English in the save, as every save is (src/lang.js), and the scrapbook's index shows them in
   the language: each part between the dots is looked up, a count of matches counted, and a club's name left as it is. The articles
   themselves are the paper's, in the language of the side they cover (src/press-local.js), so they are not looked up. */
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
function scrapbook(cr,root,chosen='',saved=false,english=false){
  const a=cr.path,all=collectPress(a),items=saved?a.book:all;
  const r=items.find(v=>v.id===chosen)||items[0];
  const kept=v=>a.book.some(x=>x.id===v.id);
  const tabs='<div class="book-filter"><button aria-pressed="'+!saved+'">'+esc(T_('All stories'))+'</button><button aria-pressed="'+saved+'">'+esc(T_('Kept · {0}##stories kept in the scrapbook',a.book.length))+'</button></div>';
  const rail=items.map((v,i)=>'<button data-clip="'+i+'" aria-pressed="'+(v===r)+'"><small>'+esc(pressDate(v.byline))+'</small><b>'+esc(v.tag?pressWords(v.tag):outlets[v.type])+'</b></button>').join('');
  const story=r?pressLayout(r,english):'<div class="book-empty">'+esc(saved?T_('Keep a story to find it here. Milestones stay for your whole career.'):T_('Your first match report will appear here. Milestones stay for your whole career.'))+'</div>';
  root.innerHTML='<div class="book"><aside>'+tabs+'<div class="book-rail">'+rail+'</div></aside><div>'+story+(r?'<footer>'+(r.mark?'<span>★ '+esc(pressWords(r.mark))+'</span>':'<button id="keep-story">'+esc(kept(r)?T_('Remove bookmark'):T_('Keep this story'))+'</button>')+'</footer>':'')+'</div></div>';
  if(r)drawPressPortrait(root,r);
  const bind=(sel,fn)=>[...root.querySelectorAll(sel)].forEach((el,i)=>el.onclick=()=>fn(i));
  const redraw=(id,filter,focus,translate=false)=>{
    const y=root.querySelector('.book-rail').scrollTop;
    scrapbook(cr,root,id,filter,translate);
    const rail=root.querySelector('.book-rail');
    rail.scrollTop=filter===saved?y:0;
    const target=root.querySelector(focus)||root.querySelector('[data-clip][aria-pressed=true]')||root.querySelector('.book-filter button');
    target.focus({preventScroll:true});
  };
  bind('.book-filter button',i=>redraw('',!!i,'.book-filter [aria-pressed=true]'));
  bind('[data-clip]',i=>redraw(items[i].id,saved,'[data-clip][aria-pressed=true]'));
  bind('.press-lang',()=>redraw(r.id,saved,'.press-lang',!english));
  bind('#keep-story',()=>{bookmarkStory(a,r);save();redraw(r.id,saved,'#keep-story',english);});
}

// The edition follows the side being covered, never the reader's phone or the opponent.
const pressLanguages={en:'English',fr:'Français',it:'Italiano',ja:'日本語',es:'Español'};
function pressLanguage(side,international){
  if(!side||side.custom)return 'en';
  if(international)return ({FRA:'fr',ITA:'it',ARG:'es',JPN:'ja'})[side.id]||'en';
  if(['TRE','PRM'].includes(side.id))return 'it';
  if(FRANCE.some(t=>t.id===side.id))return 'fr';
  if(JAPAN.some(t=>t.id===side.id))return 'ja';
  return 'en';
}
function pressPortrait(side,look,n,name){
  if(!side||!kitHex(side.kit)||!kitHex(side.trim)||!Number.isInteger(n)||n<1||n>7)return null;
  return {kit:side.kit,trim:side.trim,third:kitHex(side.third)?side.third:null,design:kitDesignOf(side),
    name:String(name||'').slice(0,32),team:String(side.name||'').slice(0,64),n,look:careerLook(look,look?.g===1?'women':'men')};
}
function cleanEdition(row,v){
  if(v.photo){
    const p=v.photo;
    row.photo=pressPortrait({...p,name:p.team},p.look,p.n,p.name);
  }
  if(v.local&&Object.hasOwn(pressLanguages,v.local.lang)&&v.local.lang!=='en'){
    const {lang,title,copy}=v.local;
    if(typeof title==='string'&&typeof copy==='string') row.local={lang,title:title.slice(0,320),copy:copy.slice(0,320)};
  }
}
function pressEdition(cr,r,side,event,star,opponent){
  if(!side)return;
  r.photo=pressPortrait(side,careerLook(cr.look,careerCat(cr)),cr.num,cr.name);
  const lang=pressLanguage(side,event==='call'||(event!=='move'&&cr.phase==='intl'));
  if(lang==='en')return;
  const i=['en','fr','it','ja','es'].indexOf(lang);
  const name=cr.name||'#'+cr.num,club=side.name,from=cr.club.name;
  const stories={
    move:[
      [name+' signs for '+club,'A move from '+from+' to '+club+' for the new No. '+cr.num+'.'],
      [name+' rejoint '+club,'En provenance de '+from+', '+name+' portera le numéro '+cr.num+'.'],
      [name+' firma per '+club,'In arrivo da '+from+', '+name+' vestirà la maglia numero '+cr.num+'.'],
      [club+'に'+name+'が加入',from+'から移籍。背番号は'+cr.num+'。'],
      [name+' ficha por '+club,'Llega desde '+from+' y llevará el dorsal '+cr.num+'.']],
    lead:[[name+' takes the armband',club+' have named '+name+' as captain.'],
      [name+' prend le brassard',club+' confie le capitanat à '+name+'.'],
      ['La fascia a '+name,club+' affida la squadra a '+name+'.'],
      [name+'が新主将に',club+'の新しいキャプテンは'+name+'。'],
      [name+' asume la capitanía',club+' le entrega el brazalete a '+name+'.']],
    trophy:[[club+' lift the trophy',name+' collects a winner’s medal.'],
      [club+' soulève le trophée','Une médaille pour '+name+'.'],
      [club+' alza il trofeo','Medaglia per '+name+'.'],
      [club+'が優勝',name+'が優勝メダルを獲得。'],
      [club+' levanta la copa','Medalla para '+name+'.']],
    call:[[name+' makes the '+club+' squad','“A first call-up for '+name+' after playing for '+from+'.”'],
      [name+' en équipe de France','« Première convocation pour '+name+', qui évolue à '+from+'. »'],
      [name+' in nazionale','« Prima convocazione per '+name+', in forza a '+from+'. »'],
      [name+'が日本代表に', '「'+from+'の'+name+'が代表初選出です。」'],
      [name+' se suma a la selección','«Primera convocatoria para '+name+', que juega en '+from+'.»']]
  };
  let pair=stories[event];
  if(event==='match'){
    const a=star?.team?opponent:club;
    const who=star&&!star.team&&star.n===cr.num?name:a+' #'+star?.n;
    const t=star?.tries||0,k=star?.tackles||0,g=star?.goals||0;
    const stat=(n,one,many)=>n+' '+(n===1?one:many);
    const line=(tries,tackles,goals)=>[t&&tries,k&&tackles,g&&goals].filter(Boolean).join(' · ');
    pair=star?[
      [who+' takes player of the match',line(stat(t,'try','tries'),stat(k,'tackle','tackles'),stat(g,'goal','goals'))+'.'],
      [t===2?'Un doublé pour '+who:t===3?'Triplé de '+who:who+' à l’honneur','Meilleure prestation du match. '+line(stat(t,'essai','essais'),stat(k,'plaquage','plaquages'),stat(g,'but','buts'))+'.'],
      [t===2?'Doppietta per '+who:t===3?'Tripletta per '+who:who+' in evidenza','MVP della partita. '+line(stat(t,'meta','mete'),stat(k,'placcaggio','placcaggi'),stat(g,'calcio a segno','calci a segno'))+'.'],
      [who+'がプレーヤー・オブ・ザ・マッチ',line(t+'トライ','タックル'+k+'回','ゴール'+g+'本')+'。'],
      [who+', figura del partido',line(stat(t,'try','tries'),stat(k,'tackle','tackles'),stat(g,'gol','goles'))+'.']
    ]:[
      ['Full time','No outright player of the match.'],['Coup de sifflet final','Aucune distinction individuelle.'],
      ['Fischio finale','Nessun premio individuale.'],['試合終了','個人賞の選出はありません。'],['Final del partido','Sin premio individual.']
    ];
    if(star&&t>=1&&t<=3&&k>0&&!g){
      const en=['','A try','Two tries','A hat-trick'][t];
      const fr=['','Un essai','Un doublé','Un triplé'][t];
      const it=['','Una meta','Doppietta','Tripletta'][t];
      pair=[
        [en+' for '+who,'And '+stat(k,'tackle','tackles')+' as well. Our player of the match.'],
        [fr+' pour '+who,stat(k,'plaquage','plaquages')+' en prime. Notre coup de cœur du match.'],
        [it+' per '+who,stat(k,'placcaggio','placcaggi')+' in difesa. Il nostro MVP è '+who+'.'],
        [who+'が'+t+'トライ','守ってもタックル'+k+'回。プレーヤー・オブ・ザ・マッチは'+who+'に決定。'],
        [who+' marca '+stat(t,'try','tries'),'También sumó '+stat(k,'tackle','tackles')+'. Para nosotros, la figura del partido.']
      ];
    }
  }
  if(!pair)return;
  [r.title,r.copy]=pair[0];
  r.local={lang,title:pair[i][0],copy:pair[i][1]};
  if(event==='match')r.stats='';
}
// Each skin swatch has a men's and women's photograph. Hair and kit are colour keys.
function pressFace({g,skin}){
  return 4*Math.floor(skin/2)+2*g+skin%2;
}
function pressHair(data,index){
  const hex=LOOK_HAIR[index],rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  for(let i=0;i<data.length;i+=4){
    const R=data[i],G=data[i+1],B=data[i+2];
    if(B<=G||R<=G)continue;
    const mask=Math.min(1,Math.min(B-G,R-G)/14);
    const strength=Math.min(1.13,(R-G*.45)/182);
    const shine=G*.57;
    for(let c=0;c<3;c++)data[i+c]+=mask*(shine+strength*rgb[c]-data[i+c]);
  }
}
function pressShirt(data,kit,trim){
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const main=rgb(kit),edge=rgb(trim);
  // Blue fabric and cyan piping. Keep cloth shading, dirt and highlights.
  for(let i=0;i<data.length;i+=4){
    const R=data[i],G=data[i+1],B=data[i+2];
    if(B<=R+9||B<G)continue;
    const mask=Math.min(1,(B-R-9)/Math.max(14,B*.48));
    const piping=Math.min(1,Math.max(0,((G-R)/(B-R)-.41)*4));
    const shade=Math.min(1.13,(B-R*.68)/(185+36*piping));
    for(let c=0;c<3;c++){
      const colour=main[c]+(edge[c]-main[c])*piping;
      data[i+c]+=mask*(R*.83+shade*colour-data[i+c]);
    }
  }
}
let pressSheet;
function drawPressPortrait(root,r){
  const cv=root.querySelector?.('.press-model'),p=r.photo;
  if(!cv||!p)return;
  if(!pressSheet){
    pressSheet=new Image();
    pressSheet.src='assets/press-players.jpg';
  }
  const draw=()=>{
    if(!cv.isConnected)return;
    const g=cv.getContext('2d'),n=pressFace(p.look);
    const w=pressSheet.naturalWidth/4,h=pressSheet.naturalHeight/3;
    g.drawImage(pressSheet,n%4*w+2,Math.floor(n/4)*h+2,w-4,h-4,0,0,cv.width,cv.height);
    const pixels=g.getImageData(0,0,cv.width,cv.height);
    pressHair(pixels.data,p.look.hair);
    pressShirt(pixels.data,p.kit,p.trim);
    g.putImageData(pixels,0,0);
  };
  if(pressSheet.naturalWidth)draw();
  else pressSheet.addEventListener('load',draw,{once:true});
}

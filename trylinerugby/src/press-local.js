/* The press is kept as what it says, never as words in a language: each line is its English phrase (marked K_) and the values that fill it,
   kept with the cutting in the save (cutting.say), and put into the game's language only as it is shown (pressSay), so a new language changes
   every article, the saved ones too. The cutting also keeps the same lines said in English (title, copy, stats, score), as every save is
   English (src/lang.js). A whole sentence is one phrase; sentences side by side, a list and a count are phrases of their own.
   The edition follows the game's language (the owner, build 12): the local paper's own edition, in the covered side's language, is gone. A side
   the local paper covers (pressLanguage) still has the local paper's lines, in the game's language like every other. A cutting kept before
   build 12 has no say: it shows its English, or its local edition where that is in the game's language. */
const pressLine=(k,...v)=>({k,v});                         // T_(k, ...v)
const pressCount=(n,one,many,...v)=>({n,k:[one,many],v});   // TN_(n, one, many, ...v)
const pressSide=name=>({side:String(name||'')});          // a side's name, kept as it is: said by pressSideName
const pressCat=(...cat)=>({cat});                          // names and numbers side by side, no words: a score, a side's #5
const pressLow=x=>({low:x});                               // in lower case: a position inside a sentence
function pressList(items,dots=false){                      // two or three counts as one phrase: '2 tries, 3 tackles'
  if(items.length<2)return items[0]||'';
  return items.length===2?pressLine(dots?K_('{0} · {1}##two figures from a match, side by side'):K_('{0}, {1}##two figures from a match, in a list'),...items):
    pressLine(dots?K_('{0} · {1} · {2}##three figures from a match, side by side'):K_('{0}, {1}, {2}##three figures from a match, in a list'),...items.slice(0,3));
}
const pressAnd=(a,b)=>pressLine(K_('{0} {1}##two sentences, one after the other'),a,b);
/* A side's name in the language, worked out from the name alone, as every save keeps it (25 Dec 2026): a nation and the touring side whole, a
   club with its category's word (Old Caterhamians Women is Old Caterhamians F, as sideName says it everywhere else). A side the player made, a
   club whose own name ends in the word, and a name the game does not know stay as they are. */
function pressSideName(name){
  if(langCode==='en')return name;
  const t=TEAM_CATS.flatMap(c=>[...careerNations(c.id),cupTourSide(c.id)]).find(t=>t.name===name);
  if(t)return sideName(t);
  const c=TEAM_CATS.find(c=>c.tag&&name.endsWith(c.tag));
  if(!c)return name;
  const bare=name.slice(0,-c.tag.length),clubs=[...ALL_TEAMS,...(importLeague?importLeague.teams:[])];
  const made=[...custom,clubJob&&clubJob.made,career&&career.club&&career.club.custom&&career.club].filter(Boolean);
  if(clubs.some(t=>t.name===name)||made.some(t=>t.name===name||t.name===bare))return name;
  const club=clubs.find(t=>t.name===bare);
  return club?sideName(catSide(club,c.id)):name;
}
/* A line as it is shown; en: as it is kept, in English, whatever the language */
function pressSay(x,en=false,d=0){
  if(typeof x==='string')return x;
  if(typeof x==='number')return String(x);
  if(!x||typeof x!=='object'||d>8)return '';
  const say=y=>pressSay(y,en,d+1);
  if(typeof x.side==='string')return en?x.side:pressSideName(x.side);
  if(Array.isArray(x.cat))return x.cat.map(say).join('');
  if(x.low)return say(x.low).toLowerCase();
  const v=Array.isArray(x.v)?x.v.map(say):[];
  let k=x.k;
  if(Array.isArray(k)){
    if(!Number.isInteger(x.n))return '';
    k=en?(x.n===1?k[0]:k[1]):langPlural(x.n,k[0],k[1]);
    v.unshift(String(x.n));
  }
  if(typeof k!=='string')return '';
  return en?langFill(langBare(k),v):T_(k,...v);
}
/* What a save may hold: lines of the shapes above, of a sensible size */
function pressClean(x,d=0){
  if(typeof x==='string')return x.slice(0,160);
  if(typeof x==='number')return Number.isFinite(x)?x:'';
  if(!x||typeof x!=='object'||Array.isArray(x)||d>6)return '';
  const list=v=>Array.isArray(v)?v.slice(0,4).map(y=>pressClean(y,d+1)):[];
  if(typeof x.side==='string')return {side:x.side.slice(0,64)};
  if(Array.isArray(x.cat))return {cat:list(x.cat)};
  if(x.low)return {low:pressClean(x.low,d+1)};
  if(typeof x.k==='string')return {k:x.k.slice(0,240),v:list(x.v)};
  if(Array.isArray(x.k)&&typeof x.k[0]==='string'&&typeof x.k[1]==='string'&&Number.isInteger(x.n))return {n:x.n,k:[x.k[0].slice(0,240),x.k[1].slice(0,240)],v:list(x.v)};
  return '';
}
const PRESS_SAID=['title','copy','stats','score','result'];
/* The report's lines said in English, as the save keeps them */
function pressEnglish(r){
  const s=r.say||{};
  for(const k of ['title','copy','stats','score'])if(k in s)r[k]=pressSay(s[k],true);
  return r;
}
// The local paper covers the sides of its own country, never the reader's phone or the opponent.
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
  if(v.say&&typeof v.say==='object'&&!Array.isArray(v.say)){
    row.say={};
    for(const k of PRESS_SAID)if(k in v.say)row.say[k]=pressClean(v.say[k]);
  }
  if(v.local&&Object.hasOwn(pressLanguages,v.local.lang)&&v.local.lang!=='en'){   // a cutting from before build 12
    const {lang,title,copy}=v.local;
    if(typeof title==='string'&&typeof copy==='string') row.local={lang,title:title.slice(0,320),copy:copy.slice(0,320)};
  }
}
/* The local paper's lines, for a side it covers: in the game's language, as every line is */
function pressEdition(cr,r,side,event,star,opponent){
  if(!side)return;
  r.photo=pressPortrait(side,careerLook(cr.look,careerCat(cr)),cr.num,cr.name);
  const lang=pressLanguage(side,event==='call'||(event!=='move'&&cr.phase==='intl'));
  if(lang==='en')return;
  const s=r.say,name=cr.name||'#'+cr.num,club=pressSide(side.name),from=pressSide(cr.club.name);
  const said={
    move:[pressLine(K_('{0} signs for {1}'),name,club),pressLine(K_('A move from {0} to {1} for the new No. {2}.'),from,club,cr.num)],
    lead:[pressLine(K_('{0} takes the armband'),name),pressLine(K_('{0} have named {1} as captain.'),club,name)],
    trophy:[pressLine(K_('{0} lift the trophy'),club),pressLine(K_('{0} collects a winner’s medal.'),name)],
    call:[pressLine(K_('{0} makes the {1} squad'),name,club),pressLine(K_('“A first call-up for {0} after playing for {1}.”'),name,from)]
  };
  let pair=said[event];
  if(event==='match'){
    const who=star&&!star.team&&star.n===cr.num?name:pressCat(pressSide(star?.team?opponent:side.name),' #'+star?.n);
    const t=star?.tries||0,k=star?.tackles||0,g=star?.goals||0;
    const figures=[t&&pressCount(t,K_('{0} try'),K_('{0} tries')),k&&pressCount(k,K_('{0} tackle'),K_('{0} tackles')),g&&pressCount(g,K_('{0} goal'),K_('{0} goals'))].filter(Boolean);
    pair=star?[pressLine(K_('{0} takes player of the match'),who),pressLine(K_('{0}.##figures from a match, as a sentence'),pressList(figures,true))]:
      [pressLine(K_('Full time')),pressLine(K_('No outright player of the match.'))];
    if(star&&t>=1&&t<=3&&k>0&&!g)pair=[pressLine([K_('A try for {0}'),K_('Two tries for {0}'),K_('A hat-trick for {0}')][t-1],who),
      pressCount(k,K_('And {0} tackle as well. Our player of the match.'),K_('And {0} tackles as well. Our player of the match.'))];
  }
  if(!pair)return;
  [s.title,s.copy]=pair;
  if(event==='match')s.stats='';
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
const PRESS_SHEET={src:'assets/press-players.jpg',cols:4,rows:3},pressSheets={};   // the career's own dozen; a club's player has his photo from the team sheet's (src/squad-face.js)
function drawPressPortrait(root,r){
  const cv=root.querySelector?.('.press-model'),p=r.photo;
  if(!cv||!p)return;
  const own=Number.isInteger(p.cell),S=own?SQUAD_SHEET:PRESS_SHEET;
  let pressSheet=pressSheets[S.src];
  if(!pressSheet){
    pressSheet=pressSheets[S.src]=new Image();
    pressSheet.src=S.src;
  }
  const draw=()=>{
    if(!cv.isConnected)return;
    const g=cv.getContext('2d'),n=own?p.cell:pressFace(p.look),in_=own?0:2;
    const w=pressSheet.naturalWidth/S.cols,h=pressSheet.naturalHeight/S.rows;
    g.drawImage(pressSheet,n%S.cols*w+in_,Math.floor(n/S.cols)*h+in_,w-2*in_,h-2*in_,0,0,cv.width,cv.height);
    const pixels=g.getImageData(0,0,cv.width,cv.height);
    pressHair(pixels.data,p.look.hair);
    pressShirt(pixels.data,p.kit,p.trim);
    g.putImageData(pixels,0,0);
  };
  if(pressSheet.naturalWidth)draw();
  else pressSheet.addEventListener('load',draw,{once:true});
}

import {T} from './harness.mjs';
import assert from 'node:assert/strict';
const A=T.awards, X=T.teams;
assert.equal(new Set(A.all.map(a=>a.id)).size,23);
A.read({});
const el={}; A.panel(el);
for(const a of A.all.filter(a=>a.hidden))assert(!el.innerHTML.includes(a.name));
T.newMatch(X.CLUBS[0], X.CLUBS[1], {halfLen:60,diff:1,headless:true,humans:[true,false],arcade:true});
const m=T.M, p=m.players.find(p=>p.team===0);
p.x=20; A.carry(p,10);A.carry(null,null);p.x=32;A.carry(p,20);
assert.equal(m.longestRun,12);p.x=35;A.carry(p,32);
assert.equal(m.longestRun,15);
m.score=[7,7];m.tries=[1,1];T.locker.match();
assert.equal(A.values().carry,15);assert.equal(A.values().tries,1);assert.equal(A.values().secret3,1);
A.panel(el);assert(el.innerHTML.includes('Sevens, literally'));assert(!el.innerHTML.includes('Wrong changing room'));
const cr={skills:{pace:99},path:{games:[1,1,1,1,1,1,0],caps:1}};
A.career(cr);assert.equal(A.values().roles,6);cr.path.games[6]++;A.career(cr);
assert.equal(A.values().roles,7);assert.equal(A.values().pace,99);
const save=JSON.stringify(A.values());A.read(JSON.parse(save));assert.equal(A.values().roles,7);
A.read({roles:-1,secret1:'1'});assert.equal(Object.keys(A.values()).length,0);
console.log('23 awards, carry resets, hidden goals, career and persistence passed');
const cr2=T.career.start({club:X.CLUBS[0],name:'Sam',num:7,pos:'B'});
const fixture=T.career.ahead(cr2);
cr2.league='sur';m.score=[12,7];m.pressStats={};
A.credit('tries',{team:0,n:7});A.credit('tries',{team:0,n:7});A.credit('tries',{team:1,n:5});
A.press(cr2,fixture);assert.match(A.html(cr2.path),/Sam named player/);assert.equal(cr2.path.press[0].type,'paper');
cr2.totals.matches++;cr2.league='eng';A.credit('tries',{team:1,n:5});A.press(cr2,fixture);assert.equal(cr2.path.press[0].type,'social');assert.doesNotMatch(cr2.path.press[0].title,/named/);
cr2.totals.matches++;cr2.phase='intl';A.credit('tackles',{team:1,n:5});A.press(cr2,fixture);assert.equal(cr2.path.press[0].type,'tv');assert.match(cr2.path.press[0].title,/panel’s pick · .*No. 5/);
for(let i=0;i<10;i++){cr2.totals.matches++;A.press(cr2,fixture);}
assert.equal(cr2.path.press.length,8);
console.log('Press tiers, tie, opponent winner, archive passed');
const cr3=T.career.start({club:X.CLUBS[0],name:'Sam',num:7,pos:'B'});
const f3=T.career.ahead(cr3);m.pressStats={};m.careerDeeds={};
for(let n=1;n<=14;n++){
 cr3.totals.matches=n; A.press(cr3,f3);
 if(n===2)A.bookmark(cr3.path,cr3.path.press[0]);
}
A.event(cr3,'call','England');
const reloaded=T.career.clean(JSON.parse(JSON.stringify(cr3)));
assert.equal(reloaded.path.press.length,8);
assert.deepEqual(reloaded.path.book.map(r=>r.id),['14.3','10.0','2.0','1.0']);
assert.equal(A.collect(reloaded.path).length,10);
A.bookmark(reloaded.path,reloaded.path.book[2]);
assert.equal(A.collect(reloaded.path).length,9);
assert.match(reloaded.path.book[0].title,/England squad/);
console.log('Milestones, bookmarks, squad call, save reload and recent limit passed');
const traveller=T.career.start({club:X.CLUBS[0],name:'Sam',num:7,pos:'B'});
traveller.look={g:0,b:1,skin:2,hair:1,style:3};
const tls=X.FRANCE.find(t=>t.id==='TLS');
A.event(traveller,'move',tls.name,tls);
traveller.club=tls;
traveller.league='fra';
traveller.totals.matches=14;
m.score=[12,7];m.pressStats={};m.careerDeeds={tries:2,tackles:3};
for(const action of ['tries','tries','tackles','tackles','tackles'])A.credit(action,{team:0,n:7});
A.press(traveller,{teams:[tls,X.JAPAN[0]],user:0,home:0,away:1});
traveller.look.style=0;
traveller.club=X.JAPAN[0];
A.event(traveller,'lead',traveller.club.name);
A.event(traveller,'move','Treviso',X.CELTIC.find(t=>t.id==='TRE'));
const archive=T.career.clean(JSON.parse(JSON.stringify(traveller))).path.book;
// Build 12 (the owner): every article reads in the game's language, said as it is shown, and no cutting carries the local paper's own
// edition. A side the local paper covers (Treviso, Tokyo, Toulouse) still gets the local paper's lines, in English here.
assert.ok(archive.every(r=>!r.local)&&[...reloaded.path.book,...reloaded.path.press].every(r=>!r.local&&r.say));
assert.deepEqual(archive.map(r=>[r.title,r.copy]),[['Sam signs for Treviso','A move from Tokyo to Treviso for the new No. 7.'],['Sam takes the armband','Tokyo have named Sam as captain.'],
  ['Two tries for Sam','And 3 tackles as well. Our player of the match.'],['Sam signs for Toulouse','A move from Farnham to Toulouse for the new No. 7.']]);
const cut=archive[2];
assert.equal(cut.photo.look.style,3);
assert.equal(cut.photo.kit,tls.kit);
assert.equal(cut.photo.team,tls.name);
assert.equal(cut.stats,'');
assert.equal(reloaded.path.book[0].title,'Sam makes the England squad');
const L=T.lang,FR=L.WORDS.fr,shown=r=>{const w=A.text(r);return [w.title,w.copy,w.score,w.lang];};
const english=[...archive,...reloaded.path.book].map(shown);
assert.deepEqual(english.map(w=>w.slice(0,2)),[...archive,...reloaded.path.book].map(r=>[r.title,r.copy]));   // English: exactly what the save keeps
L.set('xx');                                          // the tools' test language: every phrase that went through T_ is bracketed
assert.deepEqual(shown(cut),['⟦Two tries for Sam⟧','⟦And 3 tackles as well. Our player of the match.⟧','Toulouse 12–7 Tokyo','en']);
assert.deepEqual(shown(archive[0]).slice(0,2),['⟦Sam signs for Treviso⟧','⟦A move from Tokyo to Treviso for the new No. 7.⟧']);
assert.deepEqual(shown(reloaded.path.book[0]).slice(0,3),['⟦Sam makes the ⟦England⟧ squad⟧','⟦“Getting picked is the first step. Now I want to see how Sam handles the jump from Farnham to international rugby.”⟧','⟦England⟧']);
const had=Object.hasOwn(FR,'Two tries for {0}')?FR['Two tries for {0}']:undefined;
FR['Two tries for {0}']='Un doublé pour {0}';         // a line of French, as src/lang-fr.js would give it: the cutting follows it
L.set('fr');
assert.deepEqual(shown(cut).slice(0,1).concat(shown(cut).slice(3)),['Un doublé pour Sam','fr']);
assert.equal(shown(reloaded.path.book[0])[2],'Angleterre');   // a nation in the language, a club as it is
const again=T.career.clean(JSON.parse(JSON.stringify(traveller))).path.book[2];   // saved and loaded in French: still the same cutting
assert.equal(shown(again)[0],'Un doublé pour Sam');
if(had===undefined)delete FR['Two tries for {0}'];else FR['Two tries for {0}']=had;
L.set('en');
assert.deepEqual([...archive,...reloaded.path.book].map(shown),english);   // and back in English: nothing was kept translated
// A cutting kept before build 12: no say, perhaps the local paper's edition. Its edition shows where it is in the game's language, its
// English everywhere else; the edition survives a save; nothing else from the old save is invented.
const old=T.career.clean({...JSON.parse(JSON.stringify(traveller)),path:{...traveller.path,book:[{type:'social',id:'14.0',title:'Two tries for Sam',copy:'And 3 tackles as well. Our player of the match.',byline:'Year 1 · Match 14 · Toulouse win by 5',score:'Toulouse 12–7 Tokyo',stats:'',tag:'Win',mark:'',local:{lang:'fr',title:'Un doublé pour Sam',copy:'3 plaquages en prime. Notre coup de cœur du match.'}}]}}).path.book[0];
assert.deepEqual(old.local,{lang:'fr',title:'Un doublé pour Sam',copy:'3 plaquages en prime. Notre coup de cœur du match.'});
assert.ok(!old.say);
assert.deepEqual(shown(old),['Two tries for Sam','And 3 tackles as well. Our player of the match.','Toulouse 12–7 Tokyo','en']);
L.set('fr');assert.deepEqual(shown(old),['Un doublé pour Sam','3 plaquages en prime. Notre coup de cœur du match.','Toulouse 12–7 Tokyo','fr']);
L.set('it');assert.deepEqual(shown(old),['Two tries for Sam','And 3 tackles as well. Our player of the match.','Toulouse 12–7 Tokyo','en']);
L.set('en');
console.log('Overseas reports in the game\'s language, old local editions and historic appearance passed');
const portraits=new Set();
for(let g=0;g<2;g++)for(let skin=0;skin<6;skin++)for(let hair=0;hair<6;hair++){
  const face=A.pressFace({g,skin,hair});
  assert.equal(Math.floor(face%4/2),g);
  const pixel=new Uint8ClampedArray([190,14,140,255]);
  A.pressHair(pixel,hair);
  portraits.add(face+'-'+pixel.join());
}
assert.equal(portraits.size,72);
assert.equal(A.pressFace({g:0,skin:0,hair:2}),0);
const sample=new Uint8ClampedArray([211,165,128,255,0,32,185,255,0,188,221,255]);
A.pressShirt(sample,'#ff0000','#00ff00');
assert.deepEqual([...sample],[211,165,128,255,255,0,0,255,0,255,0,255]);
console.log('Press face selection and shirt recolouring passed');

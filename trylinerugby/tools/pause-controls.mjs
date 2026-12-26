// Run node tools/pause-controls.mjs [path/to/index.html].
// This uses the game's Node harness, without touching saves, a browser or the network.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = path.join(here, '..');
const candidate = path.resolve(process.argv[2] || process.env.GAME || path.join(base,'index.html'));
const html = fs.readFileSync(candidate, 'utf8');
const harness = path.join(here, 'harness.mjs');
process.env.GAME = candidate;
process.env.SEED = '141';
process.env.NO_BROWSER = '1';
process.env.SAVE = JSON.stringify({settings:{myClub:'FAR',cam:4,camPick:true,weather:'night',venue:'international',played:9}});
globalThis.fetch = undefined;
let count=0;
function eq(actual, expected, why) { assert.deepEqual(actual,expected,why); count++; }
function ok(value, why) { assert.ok(value,why); count++; }

// The stock harness fabricates any element asked for. Check that the buttons actually exist.
const markup=html.split('<script>')[0];
const retired = new Set(['md-pause','md-open','m-matchday','md-fields','md-weather','md-ground','md-cam','md-commentary','md-play','md-more','md-done']);
for(const id of retired) {
  ok(!markup.includes('id="'+id+'"'),'Removed Matchday control still present: '+id);
}
const main=markup.split('id="home-main"')[1].split('</nav>')[0];
for(const [key,initial] of [['sound',true],['commentary',false]]) {
  const attrs=main.split('id="home-'+key+'"')[1]?.split('>')[0];
  ok(attrs?.includes('aria-pressed="'+initial+'"'),key+' shortcut and initial state');
}
const panelStart=markup.indexOf('id="m-pause"');
ok(panelStart>=0,'Missing pause card');
const card=markup.slice(panelStart).split(/<div class="modal"/,1)[0];
for(const id of ['pz-sound','pz-commentary','pz-resume','pz-quit']) {
  eq((markup.match(new RegExp('id="'+id+'"','g')) || []).length,1,'Expected one '+id);
  ok(new RegExp('<button\\b[^>]*id="'+id+'"').test(card),'Direct pause button missing: '+id);
}
const cameraMarkup=card.match(/id="pz-cam"[\s\S]*?data-key="cam"[^>]*>([\s\S]*?)<\/div>/);
ok(cameraMarkup, 'Pause needs a direct camera row');
eq([...cameraMarkup[1].matchAll(/<button\b[^>]*>([^<]+)<\/button>/g)].map(m=>m[1].trim()),['Top','Low','Mid','High','Side'],'Camera choices');
// Missing controls must also be absent when a menu handler tries to reach them.
Object.defineProperty(globalThis,'document',{configurable:true,set(doc){
  const get=doc.getElementById.bind(doc);
  doc.getElementById=id=>retired.has(id)?null:get(id);
  Object.defineProperty(globalThis,'document',{configurable:true,writable:true,value:doc});
}});
const {T,camStart,fire}=await import(pathToFileURL(harness).href);
const D=T.debug, S=D.settings(), B=T.matchday, $=id=>document.getElementById(id);
const pause=$('m-pause'), sound=$('pz-sound'), voice=$('pz-commentary'), resume=$('pz-resume');
const cams=document.querySelectorAll('.seg[data-key]').filter(el=>el.dataset.key==='cam');
const row=cams.at(-1);
eq(row.children.length,5,'Five active camera buttons');
const writes=[];
globalThis.localStorage.setItem=(k,v)=>{ if(k==='tryline.v1')writes.push(JSON.parse(v).settings); };
function attrs(node){
  const table=new Map();
  node.setAttribute=(k,v)=>table.set(k,String(v));
  node.getAttribute=k=>table.get(k)??null;
  node.focus=()=>{document.activeElement=node;};
  return node;
}
const hints=[$('pz-h0')];
const homeSound=document.querySelectorAll('.seg[data-key]').find(el=>el.dataset.key==='sound');
const homeVoice=document.querySelectorAll('.seg[data-key]').find(el=>el.dataset.key==='commentary');
const quick=[$('home-sound'),$('home-commentary')];
const controls=[resume,sound,voice,...quick,...homeVoice.children,...homeSound.children,...hints,$('pz-quit')];
for(const node of new Set([...controls,...cams.flatMap(c=>c.children)]))attrs(node);
$('pz-cam').querySelectorAll=sel=>sel==='button'?row.children:[];
for (const id of ['m-gate','m-minis','m-break','m-pen','m-tut','m-practice','m-pause']) $(id).hidden=true;
const pressed=el=>el.getAttribute('aria-pressed');
function audio(a,b,where){
  eq([S.sound,S.commentary],[a,b],where+' preferences');
  eq([pressed(sound),pressed(voice)],[String(a),String(b)],where+' button states');
  eq(homeSound.children.map(pressed),[String(a),String(!a)],where+' home selector');
  eq(homeVoice.children.map(pressed),[String(b),String(!b)],where+' Settings commentary');
  eq(quick.map(pressed),[String(a),String(b)],where+' home shortcut states');
}
function paused(where) {
  eq([D.paused(),pause.hidden,D.navLayer()?.id],[true,false,'m-pause'],where+' should keep the pause card open');
}
function auto(settings,where) {
  for (const key of ['weather','venue']) ok(settings[key]===undefined || settings[key]==='auto',where+' retained a manual '+key);
}
function key(code,repeat=false) {
  T.onKey({code,repeat,preventDefault(){}},true);
  T.onKey({code,preventDefault(){}},false);
}
function openMatch(a,b,ground,o){
  ok(D.startMatch(a,b,false,o),'Fixture failed to start');
  eq(B.venue().id,ground,'Ground must follow the fixture');
  ok(['day','rain','night'].includes(B.conditions()),'Match weather must be resolved');
  $('md-skip').click();
  eq(B.state().intro,0,'Intro can still be skipped');
}
auto(S,'Previous save');
eq([camStart,S.sound,S.commentary],[4,true,false],'Old saves without audio use the new defaults and retain the camera');
D.goHome();
audio(true,false,'Initial defaults');
quick[1].click(); audio(true,true,'Menu commentary enabled');
quick[0].click(); audio(false,true,'Master audio off');
eq([writes.at(-1).sound,writes.at(-1).commentary],[false,true],'Home preferences written to save');
const savedAudio=writes.at(-1);
quick[0].click(); quick[1].click();
T.teams.restore({settings:savedAudio}); D.goHome();
audio(false,true,'Restore both saved preferences');
$('b-set').click();
homeSound.children[0].click(); audio(true,true,'Settings restores audio');
homeVoice.children[1].click(); audio(true,false,'Settings disables commentary');
eq([writes.at(-1).sound,writes.at(-1).commentary],[true,false],'Settings edits saved');
$('hs-back').click(); audio(true,false,'Back to main menu');
S.cam=camStart; // The harness forces Top for its bot after loading the save.
const club=id=>T.teams.ALL_TEAMS.find(t=>t.id===id);
openMatch(club('FAR'),club('GUI'),'club');
const match=T.M;
const matchState=()=>[B.conditions(),B.venue().id,T.M.clock,T.M.stepN,...T.M.score,T.M.ball.x,T.M.ball.y,...T.M.players.flatMap(p=>[p.x,p.y])];
const scene=matchState();
$('b-pause').click();
paused('Pause button');
ok(!sound.hidden && !voice.hidden && !$('pz-cam').hidden,'All controls available in one-player pause');
audio(true,false,'Saved');
// Small DOM fixture for the controller's press on each audio button. The harness has no layout.
for (const [i,node] of [sound,voice,...hints].entries()) {
  node.rect={left:i*112,top:0,width:100,height:44};
}
resume.rect={left:0,top:-110,width:336,height:45};
const skip=$('pz-skip'), quit=$('pz-quit');
ok(!skip.hidden && $('pz-tac').hidden,'A quick match has Skip to Full Time and no Tactics');
attrs(skip); skip.rect={left:0,top:-55,width:336,height:44}; quit.rect={left:0,top:112,width:336,height:44};
for (const [i,node] of row.children.entries()) node.rect={left:i*66,top:56,width:60,height:44};
pause.querySelectorAll=selector=>selector.includes('.btn') ? [resume,skip,sound,voice,...hints,...row.children,quit] : [];
T.navMove(0,0,0);
eq(D.focus()?.id,'pz-resume','First focus goes to Resume');
T.navMove(0,0,1);
eq(D.focus()?.id,'pz-skip','Down from Resume selects Skip to Full Time');
T.navMove(0,1,0);
eq(D.focus()?.id,'pz-skip','Right from Skip, the row to itself, goes nowhere (it went down to Hints)');
T.navMove(0,0,1);
eq(D.focus()?.id,'pz-sound','Then Sound');
T.navMove(0,1,0);
eq(D.focus()?.id,'pz-commentary','Controller reaches the other toggle');
ok(T.navPress(0),'Controller can activate commentary');
audio(true,true,'Commentary on');
T.navMove(0,-1,0);
eq(D.focus()?.id,'pz-sound','Controller returns to sound');
ok(T.navPress(0),'Controller can activate sound');
audio(false,true,'Sound off');
T.navMove(0,0,1);
ok(row.children.includes(D.focus()) && pressed(D.focus())==='true','Down reaches the camera in use');
T.navMove(0,0,1);
eq(D.focus()?.id,'pz-quit','Then Quit Match');
T.navMove(0,0,1);
eq(D.focus()?.id,'pz-quit','And no further');
T.navMove(0,0,-1);
T.navMove(0,0,-1);
eq(D.focus()?.id,'pz-sound','Up from the camera returns to Sound');
T.navMove(0,1,0); T.navMove(0,1,0);
eq(D.focus()?.id,'pz-h0','Hints is on the same row');
T.navMove(0,1,0);
eq(D.focus()?.id,'pz-h0','And is its end');
T.navMove(0,0,-1);
T.navMove(0,0,-1);
eq(D.focus()?.id,'pz-resume','Up returns to Resume');
{ // two players: a Hints each, on a row of their own under Sound and Commentary (the review of PR 122: Down from Sound went straight to Quit)
  const two=$('pz-h1'), was=two.hidden; attrs(two); two.hidden=false; two.rect={left:112,top:56,width:100,height:44}; $('pz-h0').rect={left:0,top:56,width:100,height:44};
  pause.querySelectorAll=selector=>selector.includes('.btn') ? [resume,sound,voice,$('pz-h0'),two,quit] : []; const way=[];
  T.home.ring(resume); for (const [x,y] of [[0,1],[0,1],[1,0],[0,1],[0,-1],[0,-1],[0,-1]]) { T.navMove(0,x,y); way.push(D.focus()?.id); }
  eq(way,['pz-sound','pz-h0','pz-h1','pz-quit','pz-h0','pz-sound','pz-resume'],'Two players: down the card through both Hints and back');
  two.hidden=was;
}
pause.querySelectorAll=()=>[];
paused('Sound off');
voice.click(); audio(false,false,'Commentary off while muted');
voice.click(); audio(false,true,'Commentary on while muted');
sound.click(); audio(true,true,'Sound restored');
voice.click(); audio(true,false,'Commentary off');
paused('Commentary off');
ok(writes.length>0,'Toggles did not write settings');
eq([writes.at(-1).sound,writes.at(-1).commentary],[true,false],'Audio saved');
auto(writes.at(-1),'Updated save');
for (const [i,id] of [0,1,3,4,5].entries()){
  row.children[i].click();
  D.render(T.STEP);
  eq(T.behind.behindOn(),id!==0,'Correct renderer for camera '+id);
  if(id!==0)eq(T.behind.BV.cam.ch,[0,7.5,13,41,24][i],'Camera angle updates in the paused match');
  eq(matchState(),scene,'Camera preview moved the ball, players or clock');
  eq([S.cam,S.camPick,writes.at(-1).cam],[id,true,id],'Camera selection '+id);
  for(const buttons of cams) eq(buttons.children.map(pressed),[0,1,3,4,5].map(x=>String(x===id)),'Camera pressed state '+id);
  paused('Camera '+id);
  if (pause.classList.contains('cam-preview')) {
    $('pz-cam-back').click();
    paused('Back from camera preview');
    ok(!pause.classList.contains('cam-preview'),'Back must leave camera preview');
  }
}
ok(T.M===match,'Camera switch restarted the match');
eq(matchState(),scene,'Playing conditions and clock must not move on pause');
resume.click();
eq([D.paused(),pause.hidden],[false,true],'Resume returns directly to play');
voice.click(); sound.click(); quick[1].click(); quick[0].click();
eq([S.sound,S.commentary],[true,false],'Hidden buttons cannot change a live match');
key('KeyP'); paused('Keyboard pause');
key('KeyP',true); paused('Held pause key');
audio(true,false,'Reopened');
key('Escape');
eq([D.paused(),pause.hidden],[false,true],'Escape resumes in one press');
fire('blur',{}); paused('App switching');
resume.click(); D.exitMatch();

T.teams.restore({settings:{weather:'rain',venue:'club',sound:false,commentary:true,cam:0,camPick:true}});
auto(S,'Second legacy save');
openMatch(0,1,'international');
D.pause(); paused('International fixture');
audio(false,true,'Independent preferences');
sound.click(); audio(true,true,'Sound re-enabled');
resume.click(); D.exitMatch();
openMatch(club('FAR'),club('GUI'),'club',{two:true});
D.pause();
paused('Two player');
ok($('pz-cam').hidden,'Shared-screen play retains its fixed camera');
resume.click(); D.exitMatch();
eq(B.groundFor({cup:'county',nations:false},{id:'county',round:2},'auto').id,'county','County final ground');
eq(B.groundFor({cup:'tour'},null,'auto').id,'international','Tour ground');

T.practice.start('cones',undefined,true); $('pr-retry').click(); D.pause();
paused('Skill game');
ok($('pz-cam').hidden,'Practice retains its own camera');
voice.click(); sound.click();
audio(false,false,'Drill pause');
eq([writes.at(-1).sound,writes.at(-1).commentary],[false,false],'Drill preference changes persisted');
resume.click(); T.practice.leave();
eq([S.sound,S.commentary],[false,false],'Audio remains changed after leaving a drill');
console.log('Pause, camera, sound, commentary and automatic fixtures: '+count+' checks passed');

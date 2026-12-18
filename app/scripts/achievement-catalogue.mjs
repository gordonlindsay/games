// Local export only. Use these IDs for Game Center and the XML resource names for Play Games.
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../../trylinerugby/src/achievements.js', import.meta.url),'utf8');
const lang=fs.readFileSync(new URL('../../trylinerugby/src/lang.js', import.meta.url),'utf8');   // T_, TN_ and K_, in English: the names and lines are phrases
const list=vm.runInNewContext(lang+'\n'+source+'\nACH');
const catalogue=list.map(a=>({name:a.name,description:a.line,hidden:a.hidden,apple:'ai.signcheck.tryline.'+a.id,googleResource:'achievement_'+a.id}));
console.log(JSON.stringify(catalogue,null,2));

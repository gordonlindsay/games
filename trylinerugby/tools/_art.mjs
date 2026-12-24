import fs from 'node:fs';import {createRequire} from 'node:module';const {T}=await import('./harness.mjs');const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
let h='<body style="background:#111;--kit:#7a1f3d;--trim:#f2efe6;margin:8px;display:grid;grid-template-columns:repeat(4,300px);gap:8px;color:#fff;font:12px sans-serif">';
for(const d of T.club.ASKS)for(let i=0;i<2;i++)h+=`<div>${T.careerLife.art({id:'club.'+d.id,opts:d.opts},i)}<br>${d.id}.${i} ${d.opts[i].name}</div>`;
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1250,height:760}});await p.setContent(h);await p.screenshot({path:process.argv[2]});await b.close();process.exit(0)

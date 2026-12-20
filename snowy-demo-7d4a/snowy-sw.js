const CACHE='snowy-7d4a-flight1';
const base=self.registration.scope;
const files=['./','three.js','poster.jpg','snowy.webmanifest'].map(path=>new URL(path,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const home=await fetch(new Request(base+'?v=flight1',{cache:'reload'}));
 if(!home.ok||!(await home.clone().text()).includes('id="flight-status"'))throw Error('Game update incomplete');
 await cache.addAll(files.slice(1).map(url=>new Request(url,{cache:'reload'})));
 await cache.put(base,home);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('message',event=>{
 if(event.data!=='flight-check'||!event.ports[0])return;
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const responses=await Promise.all(files.map(url=>cache.match(url)));
  const ok=responses.every(r=>r&&r.ok)&& (await responses[0].text()).includes('id="flight-status"');
  event.ports[0].postMessage(ok);
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);url.search='';url.hash='';
 const key=url.href===base+'index.html'?base:url.href;
 if(!files.includes(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const stored=await cache.match(key);
  if(key!==base&&stored)return stored;
  const fresh=fetch(req).then(async response=>{
   if(!response.ok||response.redirected)throw Error('Unavailable');
   if(key!==base||(await response.clone().text()).includes('id="flight-status"'))await cache.put(key,response.clone());
   return response;
  }).catch(()=>stored||Response.error());
  return stored?Promise.race([fresh,new Promise(resolve=>setTimeout(()=>resolve(stored),1600))]):fresh;
 })());
});
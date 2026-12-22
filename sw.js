const CACHE='shpion-v22-github';
const ASSETS=['./','./index.html','./style.css?v=22','./words-1.js','./words-2.js','./words-3.js','./words-4.js','./words-5.js','./words-6.js','./words-7.js','./words-8.js','./words-9.js','./words-10.js','./words-11.js?v=22','./solo-ai.js?v=22','./word-descriptions.js?v=22','./solo.js?v=22','./game.js?v=22','./icon.png','./icon-512.png','./manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k.startsWith('shpion-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}
 e.respondWith(fetch(e.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});}return response;}).catch(()=>caches.match(e.request)));
});

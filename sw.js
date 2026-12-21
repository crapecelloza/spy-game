const CACHE='shpion-v2-github';
const ASSETS=['./','./index.html','./style.css','./words-1.js','./words-2.js','./words-3.js','./words-4.js','./words-5.js','./words-6.js','./words-7.js','./words-8.js','./words-9.js','./words-10.js','./game.js','./icon.png','./icon-512.png','./manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k.startsWith('shpion-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}
 e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request)));
});

const CACHE='shpion-v30-github';
const ASSETS=[
 './index.html','./style.css?v=30','./round.css?v=30','./noir.webp',
 './Manrope_400Regular.woff','./Manrope_700Bold.woff','./Oswald_700Bold.woff',
 ...Array.from({length:10},(_,i)=>'./words-'+(i+1)+'.js'),
 './words-11.js?v=30','./expansion.js?v=30','./word-descriptions.js?v=30',
 './deck.js?v=30','./round.js?v=30','./game.js?v=30',
 './icon.png','./icon-512.png','./manifest.json?v=30'
];
const urls=new Set(ASSETS.map(src=>new URL(src,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(ASSETS.map(src=>new Request(new URL(src,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(name=>name.startsWith('shpion-')&&name!==CACHE).map(name=>caches.delete(name)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   try{const response=await fetch(req);if(response.ok)return response}catch{}
   return (await caches.open(CACHE)).match('./index.html');
  })());return;
 }
 if(urls.has(req.url))event.respondWith((async()=>await (await caches.open(CACHE)).match(req)||fetch(req))());
});

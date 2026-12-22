const CACHE='shpion-v34-github';
const ASSETS=[
 './index.html','./style.css?v=34','./round.css?v=34','./noir.webp',
 './Manrope_400Regular.woff','./Manrope_700Bold.woff','./Oswald_700Bold.woff',
 ...Array.from({length:10},(_,i)=>'./words-'+(i+1)+'.js'),
 './words-11.js?v=34','./expansion.js?v=34','./horror.js?v=34','./word-descriptions.js?v=34',
 './deck.js?v=34','./clues.js?v=34','./dealing.js?v=34','./rules.js?v=34','./alternatives.js?v=34','./associations.js?v=34',
 './links.js?v=34','./round.js?v=34','./game.js?v=34',
 './icon.png','./icon-512.png','./manifest.json?v=34'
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

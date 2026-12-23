const CACHE='shpion-v52-github';
const ASSETS=[
 './index.html','./style.css?v=52','./round.css?v=52','./poster.webp?v=52','./players.webp?v=52','./roles.webp?v=52',
 './Manrope_400Regular.woff','./Manrope_700Bold.woff','./Oswald_700Bold.woff',
 ...Array.from({length:10},(_,i)=>'./words-'+(i+1)+'.js'),
 './words-11.js?v=40','./expansion.js?v=40','./horror.js?v=40','./word-descriptions.js?v=40',
 './deck.js?v=40','./clues.js?v=40','./dealing.js?v=40','./rules.js?v=40','./alternatives.js?v=40','./associations.js?v=40',
 './links.js?v=40','./avatars.js?v=40','./protocol.js?v=501','./cinema.css?v=52','./cinema.js?v=52','./studio.css?v=52','./board.css?v=52','./feature.css?v=52',
 './feature.js?v=52','./studio.js?v=52','./round.js?v=52','./game.js?v=52',
 './icon.png?v=40','./icon-512.png?v=40','./manifest.json?v=52'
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
async function navigate(req){
 const index=new URL('./index.html',self.registration.scope).href;
 const fallback=await caches.open(CACHE).then(cache=>cache.match(index)).catch(()=>undefined);
 if(!fallback)return fetch(req);
 let timeout;
 try{
  const response=await Promise.race([fetch(req),new Promise(resolve=>{timeout=setTimeout(()=>resolve(null),3000)})]);
  return response?.ok?response:fallback;
 }catch{return fallback}finally{clearTimeout(timeout)}
}
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){
  event.respondWith(navigate(req));return;
 }
 if(urls.has(req.url))event.respondWith((async()=>await (await caches.open(CACHE)).match(req)||fetch(req))());
});

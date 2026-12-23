const CACHE='shpion-v5212-cache1-github';
const ASSETS=[
 './index.html','./noir.webp?v=523','./poster.webp?v=523','./style.css?v=523','./round.css?v=521',
 './Manrope_400Regular.woff','./Manrope_700Bold.woff','./Oswald_700Bold.woff',
 ...Array.from({length:10},(_,i)=>'./words-'+(i+1)+'.js'),
 './words-11.js?v=40','./expansion.js?v=40','./horror.js?v=40','./word-descriptions.js?v=40',
 './deck.js?v=5212','./clues.js?v=40','./dealing.js?v=40','./rules.js?v=40','./alternatives.js?v=40','./associations.js?v=40',
 './links.js?v=40','./avatars.js?v=523','./protocol.js?v=521','./cinema.css?v=521','./cinema.js?v=521','./round.js?v=529','./game.js?v=5212',
 './icon.png?v=40','./icon-512.png?v=40','./manifest.json?v=521'
];
const urls=new Set(ASSETS.map(src=>new URL(src,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // A stalled precache must not keep an update installing indefinitely.
 // Only a completely precached worker may replace the active worker.
 let timeout;
 try{
  await Promise.race([
   (async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(ASSETS.map(src=>new Request(new URL(src,self.registration.scope),{cache:'reload'})));
   })(),
   new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error('Precache timeout')),60000)})
  ]);
 }finally{clearTimeout(timeout)}
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // A storage cleanup failure must not prevent the new, precached worker
 // from taking control. Old game caches can be cleaned on a later update.
 let timeout,expired=false;
 const deadline=new Promise(resolve=>{timeout=setTimeout(()=>{expired=true;resolve()},3000)});
 const cleanup=(async()=>{
  try{
   const names=await caches.keys();
   // If enumeration finishes after the deadline, leave cleanup to a later worker.
   if(expired)return;
   await Promise.allSettled(names.filter(name=>name.startsWith('shpion-')&&name!==CACHE).map(name=>caches.delete(name)));
  }catch{}
 })();
 try{await Promise.race([cleanup,deadline])}finally{clearTimeout(timeout)}
 await self.clients.claim();
})()));
// CacheStorage can be temporarily unavailable (e.g. storage errors on mobile).
async function cached(req){
 try{return await (await caches.open(CACHE)).match(req)}catch{return undefined}
}
async function navigate(req){
 const index=new URL('./index.html',self.registration.scope).href;
 // Start the network and cache reads concurrently. A stalled CacheStorage
 // must not delay a healthy network response on mobile.
 let timeout;
 const deadline=new Promise(resolve=>{timeout=setTimeout(resolve,3000)});
 // Bound the cache fallback even if the network fails first.
 const fallback=Promise.race([cached(index),deadline]);
 const network=fetch(req).then(async response=>response.ok?response:(await fallback)||response,
  async error=>{const response=await fallback;if(response)return response;throw error});
 try{
  return await Promise.race([network,deadline
   .then(()=>fallback).then(response=>response||network)]);
 }finally{clearTimeout(timeout)}
}
// A hung cache read must not stop scripts and styles from loading online.
async function asset(req){
 let timeout;
 try{
  const response=await Promise.race([cached(req),new Promise(resolve=>{timeout=setTimeout(resolve,3000)})]);
  if(response)return response;
 }finally{clearTimeout(timeout)}
 return fetch(req);
}
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){
  event.respondWith(navigate(req));return;
 }
 if(urls.has(req.url))event.respondWith(asset(req));
});

/* Service worker regression: cache read errors must not block online play. */
async function swTests(source, URLClass=URL){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const scope='https://example.test/spy-game/';
 let count=0;
 function setup(){
  const handlers={},deleted=[],requests=[],timers=new Map();
  let seq=0,mode='hit',network='ok',cleanup='ok',calls=0,claimed=false,skipped=false,cacheName,releaseAdd;
  const hit={ok:true,kind:'cached'},online={ok:true,kind:'network'};
  const self={registration:{scope},addEventListener:(name,fn)=>handlers[name]=fn,
   skipWaiting:async()=>{skipped=true},clients:{claim:async()=>{claimed=true}}};
  const cache={match:async()=>{if(mode==='match-error')throw Error('cache match');if(mode==='stalled')return new Promise(()=>{});return mode==='miss'?undefined:hit},
   addAll:async list=>{if(mode==='add-error')throw Error('cache add');if(mode==='add-stalled')await new Promise(resolve=>{releaseAdd=resolve});requests.push(...list)}};
  const caches={open:async name=>{cacheName=name;if(mode==='open-error')throw Error('cache open');if(mode==='open-stalled')return new Promise(()=>{});return cache},
   keys:async()=>{if(cleanup==='keys-error')throw Error('cache keys');if(cleanup==='keys-stalled')return new Promise(()=>{});return ['shpion-previous','unrelated',cacheName]},delete:async name=>{if(cleanup==='delete-error')throw Error('cache delete');if(cleanup==='delete-stalled')return new Promise(()=>{});deleted.push(name)}};
  const fetch=async()=>{calls++;if(network==='offline')throw Error('offline');if(network==='slow')return new Promise(()=>{});if(network==='bad')return {ok:false};return online};
  const RequestClass=class {constructor(url,options){this.url=url.href;this.cache=options.cache}};
  new Function('self','caches','fetch','URL','Request','setTimeout','clearTimeout',source)(self,caches,fetch,URLClass,RequestClass,fn=>{timers.set(++seq,fn);return seq},id=>timers.delete(id));
  function fire(name,req){let promise;handlers[name]({request:req,respondWith:p=>promise=p,waitUntil:p=>promise=p});return promise}
  const asset={url:scope+'game.js?v=5212',method:'GET',mode:'cors'};
  const nav={url:scope,method:'GET',mode:'navigate'};
  return {hit,online,asset,nav,fire,deleted,requests,timers,mode:v=>mode=v,network:v=>network=v,cleanup:v=>cleanup=v,calls:()=>calls,claimed:()=>claimed,skipped:()=>skipped,releaseAdd:()=>releaseAdd?.()};
 }
 async function assetCase(mode,expected,networkCalls){
  const x=setup();x.mode(mode);
  check(await x.fire('fetch',x.asset)===x[expected],mode+' asset');
  check(x.calls()===networkCalls,mode+' network calls');count++;
 }
 await assetCase('hit','hit',0);
 await assetCase('miss','online',1);
 await assetCase('open-error','online',1);
 await assetCase('match-error','online',1);
 for(const [mode,network,expected] of [['hit','ok','online'],['hit','offline','hit'],['hit','bad','hit'],['miss','ok','online'],['open-error','ok','online'],['match-error','ok','online']]){
  const x=setup();x.mode(mode);x.network(network);
  check(await x.fire('fetch',x.nav)===x[expected],mode+' '+network+' navigation');count++;
 }
 {
  const x=setup();x.network('slow');const pending=x.fire('fetch',x.nav);
  for(let i=0;i<20&&!x.timers.size;i++)await Promise.resolve();
  check(x.timers.size===1,'navigation timeout');
  // Allow ready cache microtasks to settle before simulating three seconds.
  for(let i=0;i<30;i++)await Promise.resolve();
  for(const fn of x.timers.values())fn();
  check(await pending===x.hit,'slow network fallback');check(!x.timers.size,'timeout cleared');count++;
 }
 {
  const x=setup();x.network('offline');
  check(await x.fire('fetch',x.asset)===x.hit,'offline cached asset');count++;
  x.mode('miss');let failed=false;try{await x.fire('fetch',x.asset)}catch{failed=true}
  check(failed,'missing offline asset reports network failure');count++;
 }
 {
  const x=setup();await x.fire('install');check(x.skipped(),'install completes');
  check(x.requests.length>0&&x.requests.every(r=>r.cache==='reload'),'precache requests: '+x.requests.length);
  check(new Set(x.requests.map(r=>r.url)).size===x.requests.length,'unique cache assets');
  check(x.requests.some(r=>r.url===x.asset.url),'versioned game cached');
  check(x.requests.some(r=>r.url===scope+'round.js?v=529'),'versioned round cached');
  await x.fire('activate');check(x.claimed(),'activate claims clients');
  check(x.deleted.join(',')==='shpion-previous','only obsolete game cache removed');count++;
  check(x.fire('fetch',{...x.asset,method:'POST'})===undefined,'POST ignored');
  check(x.fire('fetch',{...x.asset,url:'https://other.test/game.js'})===undefined,'external URL ignored');count++;
 }
 // A failed or stalled install must never activate an incomplete cache.
 for(const mode of ['open-error','add-error']){
  const x=setup();x.mode(mode);let failed=false;
  try{await x.fire('install')}catch{failed=true}
  check(failed&&!x.skipped()&&!x.timers.size,mode+' install rejects and clears timer');count++;
 }
 for(const mode of ['open-stalled','add-stalled']){
  const x=setup();x.mode(mode);let outcome;
  x.fire('install').then(()=>{outcome='installed'},()=>{outcome='rejected'});
  for(let i=0;i<20;i++)await Promise.resolve();
  check(!x.skipped()&&x.timers.size===1,mode+' install deadline');
  for(const fn of x.timers.values())fn();
  for(let i=0;i<30;i++)await Promise.resolve();
  check(outcome==='rejected'&&!x.skipped()&&!x.timers.size,mode+' timed-out install never skips waiting');
  x.releaseAdd();
  for(let i=0;i<20;i++)await Promise.resolve();
  check(!x.skipped(),mode+' late completion cannot activate worker');count++;
 }
 // A stalled cache must not stop online JavaScript or stylesheet loading.
 for(const mode of ['stalled','open-stalled']){
  const x=setup();x.mode(mode);
  const pending=x.fire('fetch',x.asset);
  check(x.timers.size===1&&x.calls()===0,mode+' asset cache deadline');
  for(const fn of x.timers.values())fn();
  check(await pending===x.online,mode+' asset falls back to network');
  check(x.calls()===1&&x.timers.size===0,mode+' asset timer cleared');count++;
 }
 {
  const x=setup();x.mode('stalled');x.network('offline');
  const pending=x.fire('fetch',x.asset);
  for(const fn of x.timers.values())fn();
  let failed=false;try{await pending}catch{failed=true}
  check(failed&&!x.timers.size,'stalled offline asset fails instead of hanging');count++;
 }
 // Navigation must not wait for a stuck cache when the network is healthy.
 for(const mode of ['stalled','open-stalled']){
  const x=setup();x.mode(mode);
  const pending=x.fire('fetch',x.nav);
  let result;pending.then(v=>{result=v});
  for(let i=0;i<30&&result===undefined;i++)await Promise.resolve();
  check(result===x.online,mode+' must not delay online navigation');
  check(x.calls()===1&&x.timers.size===0,mode+' timer cleared');count++;
 }
 // Network failure plus stalled CacheStorage must settle after the deadline.
 for(const mode of ['stalled','open-stalled']){
  for(const network of ['offline','bad']){
   const x=setup();x.mode(mode);x.network(network);
   let outcome;
   x.fire('fetch',x.nav).then(r=>{outcome=r},()=>{outcome='rejected'});
   for(let i=0;i<30;i++)await Promise.resolve();
   for(const fn of x.timers.values())fn();
   for(let i=0;i<60&&outcome===undefined;i++)await Promise.resolve();
   check(network==='offline'?outcome==='rejected':outcome?.ok===false,mode+' '+network+' navigation settles');
   check(x.calls()===1&&!x.timers.size,mode+' '+network+' clears timer');count++;
  }
 }
 // If the cache misses, do not abort a slow but working network request.
 {
  const x=setup();x.mode('miss');x.network('slow');
  const pending=x.fire('fetch',x.nav);let settled=false;
  pending.then(()=>{settled=true},()=>{settled=true});
  for(const fn of x.timers.values())fn();
  for(let i=0;i<30;i++)await Promise.resolve();
  check(!settled,'slow network without fallback remains pending');count++;
 }
 // Activation must still take control when only obsolete-cache cleanup fails.
 for(const cleanup of ['keys-error','delete-error']){
  const x=setup();await x.fire('install');x.cleanup(cleanup);
  await x.fire('activate');check(x.claimed(),cleanup+' does not block activation');
  x.network('offline');check(await x.fire('fetch',x.asset)===x.hit,cleanup+' offline assets remain available');
  check(await x.fire('fetch',x.nav)===x.hit,cleanup+' offline navigation remains available');count++;
 }
 // A stalled cleanup must not prevent a freshly precached worker taking control.
 for(const cleanup of ['keys-stalled','delete-stalled']){
  const x=setup();await x.fire('install');x.cleanup(cleanup);
  const pending=x.fire('activate');
  check(x.timers.size===1,cleanup+' activation deadline');
  for(let i=0;i<20;i++)await Promise.resolve();
  check(!x.claimed(),cleanup+' waits briefly');
  for(const fn of x.timers.values())fn();
  await pending;check(x.claimed()&&!x.timers.size,cleanup+' activation completes');
  x.network('offline');check(await x.fire('fetch',x.asset)===x.hit,cleanup+' offline assets remain available');
  check(await x.fire('fetch',x.nav)===x.hit,cleanup+' offline navigation remains available');count++;
 }
 return count+' service worker scenarios passed';
}
if(typeof module!=='undefined'&&module.exports){
 const fs=require('node:fs'),path=require('node:path');
 swTests(fs.readFileSync(path.join(__dirname,'sw.js'),'utf8')).then(console.log).catch(e=>{console.error(e);process.exitCode=1});
}

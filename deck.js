'use strict';
// Names are normalised once. Identical entries share a key across categories.
// Store stable group/position references for built-ins and literal keys for custom words.
const Deck=(()=>{
 const key=w=>String(w).toLowerCase().trim().replace(/ё/g,'е').replace(/\s+/gu,' ');
 // Distinct cards must also be distinct under the round's accepted guess spelling.
 // Keep persisted word keys and built-in references unchanged.
 const guessKey=w=>key(w).replace(/[‐‑‒–—−-]/g,'-').replace(/\s*-\s*/g,'-');
 const distinctWords=(a,b)=>guessKey(a)!==guessKey(b);
 const different=(a,b)=>distinctWords(a.word,b.word);
 const cache=new WeakMap(),refs=new Map(),builtin=window.BUILTIN_GROUPS;
 function index(g){
  let cached=cache.get(g);
  if(cached)return cached;
  if(g.entries){
   const prefix=g.id+'.';
   g.entries.forEach((entry,i)=>refs.set(entry.n,prefix+i.toString(36)));
   cached={items:g.entries,pools:new Map()};cache.set(g,cached);return cached;
  }
  const easy=new Set(g.levels?.easy),hard=new Set(g.levels?.hard),special=['g19','g20'].includes(g.id);
  const items=g.words.map((word,i)=>{
    const n=key(word), single=!/[\s—]/u.test(word);
    const level=g.custom?'all':easy.has(word)?'easy':hard.has(word)||special?'hard':'medium';
    if(!g.custom&&!refs.has(n))refs.set(n,g.id+'.'+i.toString(36));
    return {n,word,single,level};
  });
  cached={items,pools:new Map()};cache.set(g,cached);return cached;
 }
 for(const g of builtin)index(g);
 const sourceById=new Map(builtin.map(g=>[g.id,g]));
 function restore(s){
  if(typeof s!=='string')return '';
  if(s[0]===':')return s.slice(1);
  const [id,pos]=s.split('.'),g=sourceById.get(id);
  if(id==='g23'&&pos&&parseInt(pos,36)>=132){const old=sourceById.get('g24')?.legacyAdultWords[parseInt(pos,36)-132];if(old)return key(old);}
  return g&&pos?index(g).items[parseInt(pos,36)]?.n||'':s;
 }
 const serialize=n=>refs.get(n)||':'+n;
 const size=()=>refs.size;
 function filtered(g,d,f){
  const c=index(g),k=d+'/'+f;
  if(!c.pools.has(k))c.pools.set(k,c.items.filter(w=>(d==='all'||w.level==='all'||w.level===d)&&(f==='all'||w.single===(f==='single'))));
  return c.pools.get(k);
 }
 function count(groups,d='all',f='all'){
  // Expansion packs are disjoint by construction. Re-use that invariant for instant filter counts.
  let extra=0; const shared=new Set(),cross=groups.some(g=>g.custom||g.id==='g24');
  for(const g of groups){
   const list=filtered(g,d,f);
   if(!cross&&g.id.startsWith('x'))extra+=list.length;
   else for(const entry of list)shared.add(entry.n);
  }
  return extra+shared.size;
 }
 const random=a=>a[Math.floor(Math.random()*a.length)];
 function alternate(pool,entry){
  // Nearby items in the original collections are semantically grouped.
  const at=pool.indexOf(entry), candidates=pool.slice(Math.max(0,at-8),at+9).filter(e=>different(e,entry));
  const tokens=entry.n.split(/[\s—]+/u).filter(t=>t.length>=4);
  const close=candidates.filter(e=>tokens.some(t=>e.n.split(/\s+/u).includes(t)));
  return random(close.length?close:candidates.length?candidates:pool.filter(e=>different(e,entry)));
 }
 function draw(groups,d,f,used,needDouble=false){
  let options=groups.map(g=>({g,pool:filtered(g,d,f)})).filter(o=>o.pool.length>0&&(!needDouble||o.pool.some(e=>different(e,o.pool[0]))));
  if(!options.length)return null;
  let available=options.filter(o=>o.pool.some(e=>!used.has(e.n)));
  if(!available.length){
   // Exhaustion affects only the selected pool, even after changing filters.
   for(const o of options)for(const e of o.pool)used.delete(e.n);
   available=options;
  }
  const {g,pool}=random(available);
  let picked=random(pool);
  if(used.has(picked.n))picked=random(pool.filter(e=>!used.has(e.n)));
  const other=needDouble?alternate(pool,picked):null;
  if(needDouble&&!other)return null;
  used.add(picked.n);
  const explain=w=>g.explain?.(w)||WordDescriptions.describe(w,g);
  return {word:picked.word,description:explain(picked.word),group:g.name,groupId:g.id,decoy:other?.word,decoyDescription:other?explain(other.word):''};
 }
 return {key,distinctWords,filtered,count,draw,serialize,restore,size,invalidate:g=>cache.delete(g)};
})();

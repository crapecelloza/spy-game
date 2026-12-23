/* Test the public symbols on a saved roster after updating from 5.2. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const stored={players:['Айнур','Саша','Ира','Илья'],avatars:[6,0,9,23],theme:'lime',cinemaLevel:'max',
  protocolLooks:true,groups:['g24'],horrorPackV2:true,v3:true,teams:[{name:'Друзья',players:['А','Б','В'],avatars:[4,0,29]}]};
let saved;
const context=vm.createContext({
  console,navigator:{},document:{documentElement:{dataset:{}},addEventListener(){},
    querySelector(){return {addEventListener(){},classList:{add(){},remove(){}}}}},
  setTimeout,clearTimeout,scrollTo(){},addEventListener(){},
  localStorage:{getItem:()=>JSON.stringify(stored),setItem:(_,v)=>saved=JSON.parse(v)}
});
context.window=context;
const run=s=>vm.runInContext(s,context);
for(const [,file] of read('index.html').matchAll(/<script defer src="([^"?]+)/g))run(read(file));
for(const [k,v] of Object.entries(stored))assert.deepEqual(saved[k],v,k);
const symbols=Array.from({length:30},(_,i)=>context.SpyAvatars.face(i));
assert.equal(new Set(symbols).size,30);
assert(symbols.every(svg=>svg.includes('<svg')&&!/<image|<img|url\(/.test(svg)));
assert(!run('app.innerHTML.includes("pick-avatar")'));
run('db.players=Array.from({length:30},(_,i)=>"Игрок "+(i+1));db.avatars=[0,0,null,-1,50,5];save()');
const ids=saved.avatars;
assert.equal(ids.length,30);
assert.equal(ids[0],0);assert.equal(ids[5],5);
assert.deepEqual([...ids].sort((a,b)=>a-b),Array.from({length:30},(_,i)=>i));
run('db.players[1]="Дима";save()');assert.deepEqual(saved.avatars,ids);
run('db.players.shift();db.avatars.shift();save()');assert.deepEqual(saved.avatars,ids.slice(1));
run('db.players.push("Ира");save()');assert.equal(saved.avatars[29],ids[0]);
console.log('Avatar migration, uniqueness, stability, and all 30 seats passed.');

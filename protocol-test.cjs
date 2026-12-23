const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx=vm.createContext({});ctx.window=ctx;
for(const name of ['rules.js','protocol.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,name),'utf8'),ctx);
const {ids,issue,deal}=ctx.SpyProtocol;
let checked=0;
for(let n=3;n<=30;n++){
 for(let spies=1;spies<=Math.min(5,Math.floor((n-1)/2));spies++){
  for(let mask=1;mask<(1<<ids.length);mask++){
   const modes=ids.filter((_,i)=>mask&(1<<i));
   for(const roles of [[],['judge'],['detective'],['mute'],['joker'],['judge','detective']]){
    const valid=n>=4&&modes.length<=2&&!(modes.includes('shift')&&(modes.length!==1||roles.length))&&!(modes.includes('market')&&modes.includes('secrets'))&&!(modes.includes('lastchance')&&spies!==1)&&(!roles.length||(n>=6&&roles.length===1&&modes.length===1&&['judge','detective','mute'].includes(roles[0])&&!(modes.includes('interrogation')&&roles[0]==='mute')));
    assert.equal(!issue(modes[0],modes,roles,n,spies),valid,JSON.stringify({n,spies,modes,roles}));checked++;
   }
  }
 }
}
for(let n=4;n<=30;n++){
 const players=Array.from({length:n},(_,i)=>'Игрок '+i),shuffle=a=>a.reverse();
 const p=deal(players,['market','secrets'],shuffle);
 assert.equal(p.moves.length,n);assert(p.used.every(x=>!x));
 assert.equal(new Set(p.secrets.map(s=>s.topic)).size,n);
 for(let i=0;i<n;i++){assert.notEqual(p.secrets[i].name,players[i]);assert.equal(p.secrets[i].lead,p.secrets[players.indexOf(p.secrets[i].name)].topic)}
}
console.log('Protocol compatibility and private assignment passed:',checked,'combinations');

/* Regression: adding a legacy mode must be rejected in either selection order. */
let mixed=0;
const legacy=ctx.SpyRules.modes.filter(id=>!ids.includes(id));
for(let n=3;n<=30;n++){
 for(let spies=1;spies<=Math.min(5,Math.floor((n-1)/2));spies++){
  for(const old of legacy){
   assert.equal(issue(old,[],[],n,spies),'');
   for(const fresh of ids){
    assert(issue(old,[fresh],[],n,spies),old+' after '+fresh);
    assert(issue(fresh,[old],[],n,spies),fresh+' after '+old);
    mixed+=2;
   }
  }
 }
}
assert.equal(issue('missions',['taboo'],[],6,1),'');
assert.equal(issue('judge',['market'],[],6,1),'');
assert(issue('mute',['interrogation'],[],6,1));
console.log('Mixed-mode regression passed:',mixed,'ordered combinations');

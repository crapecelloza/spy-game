/* Regression: duplicate spellings are not two different secret words. */
function deckTests(source){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const math=Object.create(Math);math.random=()=>0;
 const d=new Function('window','WordDescriptions','Math',source+'\nreturn Deck')({BUILTIN_GROUPS:[]},{describe:w=>'Описание: '+w},math);
 const group=(id,words)=>({id,name:id,words,custom:true});
 const duplicate=group('c1',['Ёлка','елка','  ЕЛКА  ']), valid=group('c2',['Море','Лес']), mixed=group('c3',['Ёлка','елка','Лес']);
 let count=0;
 const used=new Set(['елка']);
 check(d.draw([duplicate],'all','all',used,true)===null,'duplicate-only pool has no pair');
 check(used.size===1&&used.has('елка'),'invalid pool does not erase history');count++;
 const pair=d.draw([duplicate,valid],'all','all',new Set(),true);
 check(pair&&pair.groupId==='c2'&&d.key(pair.word)!==d.key(pair.decoy),'choose valid category instead of failing');count++;
 const single=d.draw([duplicate],'all','all',new Set(),false);
 check(single&&d.key(single.word)==='елка','classic mode still accepts one distinct word');count++;
 const history=new Set(['елка','море','лес']);
 const next=d.draw([duplicate,valid],'all','all',history,true);
 check(next&&next.groupId==='c2'&&history.has('елка'),'exhaustion only resets eligible groups');count++;
 const p=d.draw([mixed],'all','all',new Set(),true);
 check(p&&d.key(p.word)!==d.key(p.decoy),'duplicate spelling never used as alternate');count++;
 const filtered=group('c4',['Ёлка','елка','Красное море']);
 check(d.draw([filtered],'all','single',new Set(),true)===null,'format filter cannot create false pair');count++;
 const phrase=d.draw([filtered],'all','phrase',new Set(),false);
 check(phrase&&phrase.word==='Красное море','classic phrase filter preserved');count++;
 // A guess accepts all dash variants and spaces around them; alternate cards must not be equivalent.
 const dashed=group('c5',['Научно-фантастический','Научно — фантастический','научно‑фантастический']);
 const keep=new Set(['научно-фантастический']);
 check(d.draw([dashed],'all','all',keep,true)===null,'dash variants cannot form a pair');
 check(keep.has('научно-фантастический'),'existing persisted key kept');count++;
 const dashMixed=group('c6',[...dashed.words,'Документальный']);
 const dp=d.draw([dashed,dashMixed],'all','all',new Set(),true);
 check(dp.groupId==='c6'&&dp.decoy==='Документальный','skip equivalent nearby alternatives');count++;
 const reverse=d.draw([dashMixed],'all','all',new Set(dashed.words.map(d.key)),true);
 check(reverse.word==='Документальный'&&reverse.decoy!=='Документальный','alternate exists from other direction');count++;
 check(d.key('Научно — фантастический')==='научно — фантастический','stored keys unchanged');count++;
 return count+' deck scenarios passed';
}
if(typeof module!=='undefined'&&module.exports){
 const fs=require('node:fs'),path=require('node:path');
 console.log(deckTests(fs.readFileSync(path.join(__dirname,'deck.js'),'utf8')));
}

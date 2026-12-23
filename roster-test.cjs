/* Regression test: automatic player names use the same normalized uniqueness rule as manual names. */
function rosterTests(game,deck){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const normal=new Function('window',deck+'\nreturn Deck.key')({BUILTIN_GROUPS:[]});
 const start=game.indexOf("document.addEventListener('submit',e=>{");
 const end=game.indexOf("modal.addEventListener('click'",start);
 check(start>=0&&end>start,'submit handler found');
 const checkStart=game.indexOf('function checkPlayers(){');
 const checkEnd=game.indexOf('function start(){',checkStart);
 check(checkStart>=0&&checkEnd>checkStart,'player validation found');
 const submitSource=game.slice(start,end);
 let count=0;
 function add(players,value){
  let submit,saves=0,renders=0,notice='',focuses=0;
  const db={players:[...players]},field={value,focus(){focuses++}};
  const document={activeElement:field,addEventListener(k,f){if(k==='submit')submit=f}};
  const $=s=>s==='#new-player'?field:{scrollHeight:10,lastElementChild:{classList:{add(){}}}};
  const env={document,db,$,normal,findGroup:()=>null,editId:'',feedback:()=>{},save:()=>saves++,render:()=>renders++,toast:s=>notice=s};
  new Function(...Object.keys(env),submitSource)(...Object.values(env));
  submit({target:{id:'add-player'},preventDefault(){}});
  const issue=new Function('db','normal',game.slice(checkStart,checkEnd)+'\nreturn checkPlayers()')(db,normal);
  return {players:db.players,saves,renders,notice,issue,focuses};
 }
 for(const [players,value,expected] of [
  [['Анна','Борис','игрок 4'],'','Игрок 5'],
  [['Анна','Борис','  ИГРОК   4  '],' ','Игрок 5'],
  [['игрок 5','ИГРОК 6','Игрок  7','Анна'],'','Игрок 8'],
  [['Анна','Борис','Вера'],'','Игрок 4'],
  [['Анна','Борис','Вера'],'  Глеб  ','Глеб'],
  [Array.from({length:29},(_,i)=>'Игрок '+(i+2)),'','Игрок 31']
 ]){
  const r=add(players,value);
  check(r.players.length===players.length+1&&r.players.at(-1)===expected,'expected '+expected);
  check(r.saves===1&&r.renders===1&&!r.notice&&!r.issue,'valid saved roster');
  check(r.focuses===Number(r.players.length<30),'focus only enabled add field');
  check(r.players.slice(0,-1).every((p,i)=>p===players[i]),'existing names untouched');
  count++;
 }
 const dup=add(['Анна','Борис','Игрок 3'],'  ИГРОК  3 ');
 check(dup.players.length===3&&dup.saves===0&&dup.notice,'manual duplicate rejected');count++;
 const cap=add(Array.from({length:30},(_,i)=>'Игрок '+(i+1)),'');
 check(cap.players.length===30&&cap.saves===0,'30 player cap');count++;
 // Exercise the real keydown handler without a browser.
 const ks=game.indexOf("document.addEventListener('keydown',e=>{");
 const ke=game.indexOf("document.addEventListener('submit',e=>{",ks);
 check(ks>=0&&ke>ks,'keyboard handler found');
 function enter({next=false,add=true,disabled=false,composing=false,keyCode=13,key='Enter'}={}){
  let handler,focused=0,selected=0,blurred=0,prevented=0;
  const field={disabled,focus(){focused++},select(){selected++}};
  const target={dataset:{player:'29'},hasAttribute:k=>k==='data-player',blur(){blurred++}};
  const document={addEventListener(k,f){handler=f}};
  const $=s=>s==='#new-player'?(add?field:null):(next?field:null);
  new Function('document','$',game.slice(ks,ke))(document,$);
  handler({key,keyCode,isComposing:composing,target,preventDefault(){prevented++}});
  return [focused,selected,blurred,prevented].join(',');
 }
 for(const [options,expected] of [[{next:true},'1,1,0,1'],[{},'1,1,0,1'],[{disabled:true},'0,0,1,1'],[{add:false},'0,0,1,1'],[{composing:true},'0,0,0,0'],[{keyCode:229},'0,0,0,0'],[{key:'Tab'},'0,0,0,0']]){
  check(enter(options)===expected,'keyboard '+JSON.stringify(options));count++;
 }
 return count+' roster scenarios passed';
}
if(typeof module!=='undefined'&&module.exports){
 const fs=require('node:fs'),path=require('node:path');
 const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 console.log(rosterTests(read('game.js'),read('deck.js')));
}

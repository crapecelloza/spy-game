/* Regression: the final round setup must never override a valid pair with an equivalent spelling. */
function wordPairTests(deckSource,game,alternativesSource){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const math=Object.create(Math);math.random=()=>0;
 const wordDescriptions={describe:w=>'Описание: '+w};
 const Deck=new Function('window','WordDescriptions','Math',deckSource+'\nreturn Deck')({BUILTIN_GROUPS:[]},wordDescriptions,math);
 const window={};
 new Function('window','WordDescriptions','Math',alternativesSource)(window,wordDescriptions,math);
 const cut=(a,b)=>{const i=game.indexOf(a),j=game.indexOf(b,i);check(i>=0&&j>i,'source functions found');return game.slice(i,j)};
 const rule= cut('function ruleLock(code){','const possibleRules=');
 const start= cut('function start(){','function useShiftWord');
 const group=words=>({id:'c1',name:'Слова',custom:true,words,explain:w=>'Своё: '+w});
 const a='Научно-фантастический',b='Научно — фантастический',c='Документальный';
 const db={randomRule:true,difficulty:'all',format:'all'};
 function lock(g,code){return new Function('db','unavailable','selected','Deck',rule+'\nreturn ruleLock('+JSON.stringify(code)+')')(db,()=>'',()=>[g],Deck)}
 let count=0;
 for(const code of ['double','sleeper','shift']){
  check(!!lock(group([a,b]),code),'equivalent-only category unavailable: '+code);count++;
  check(!lock(group([a,b,c]),code),'valid pair available: '+code);count++;
 }
 check(!lock(group([a,b]),'missions'),'unrelated rule allowed');count++;
 function launch(g,mode,roles=[],history=[],similar=window.SpyAlternatives.similar){
  let result,warning;
  const used=new Set(history.map(Deck.key)),state={players:['А','Б','В','Г'],spies:1,spyLevel:'medium',seconds:300,timerEnabled:false,difficulty:'all',format:'all',modes:mode?[mode]:[],roles,randomRule:false,history:[]};
  const globals={db:state,Deck,normal:Deck.key,used,Math:math,checkPlayers:()=>'',selected:()=>[g],findGroup:()=>g,SpyAlternatives:{similar},WordDescriptions:wordDescriptions,SpyClues:{hint:()=>''},RoundGame:{start:o=>result=o},closePanel:()=>{},save:()=>{},available:()=>true,show:(_,s)=>warning=s,button:()=>''};
  new Function(...Object.keys(globals),start+'\nstart()')(...Object.values(globals));
  return {result,warning,used};
 }
 const g=group([a,b,c]);
 const shift=launch(g,'shift',[],[c]);
 check(shift.result.word===a&&shift.result.decoy===c,'shift ignores unused equivalent spelling');count++;
 check(shift.result.decoyDescription==='Своё: '+c,'shift explanation matches');count++;
 const sleeper=launch(g,'sleeper',[],[],()=>b);
 check(sleeper.result.decoy===c&&sleeper.result.decoyDescription==='Своё: '+c,'sleeper rejects equivalent semantic override');count++;
 const actualSleeper=launch(g,'sleeper');
 check(Deck.distinctWords(actualSleeper.result.word,actualSleeper.result.decoy),'actual semantic selector preserves distinction');count++;
 const validSleeper=launch(g,'sleeper',[],[],()=>c);
 check(validSleeper.result.decoy===c&&validSleeper.result.decoyDescription==='Своё: '+c,'valid semantic override retains custom explanation');count++;
 const double=launch(g,'',['double']);
 check(Deck.distinctWords(double.result.word,double.result.decoy),'double remains valid');count++;
 const classic=launch(group([a,b]),'');
 check(classic.result.word===a&&!classic.result.decoy,'classic accepts one distinct word');count++;
 for(const mode of ['shift','sleeper']){
  const invalid=launch(group([a,b]),mode);
  check(!invalid.result&&invalid.warning&&invalid.used.size===0,'invalid pair does not start or consume word');count++;
 }
 check(Deck.key(a)!==Deck.key(b),'saved keys unchanged');count++;
 return count+' word-pair integration scenarios passed';
}
if(typeof module!=='undefined'&&module.exports){
 const fs=require('node:fs'),path=require('node:path');
 const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 console.log(wordPairTests(read('deck.js'),read('game.js'),read('alternatives.js')));
}

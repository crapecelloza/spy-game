/* Duplicate entries must not discard an explicitly supplied definition. */
function customWordTests(game,deck){
 const normal=new Function('window',deck+'\nreturn Deck.key')({BUILTIN_GROUPS:[]});
 const first=game.indexOf('function wordEntries(s){'),last=game.indexOf('const inputHint=',first);
 if(first<0||last<=first)throw Error('Parser not found');
 const {wordEntries,customDescriptions}=new Function('normal',game.slice(first,last)+'\nreturn {wordEntries,customDescriptions}')(normal);
 const check=(v,m)=>{if(!v)throw Error(m)};
 let count=0;
 for(const [input,word,description] of [
  ['Ёлка | Хвойное дерево\nелка','елка','Хвойное дерево'],
  ['Фонарь | Светильник\nФОНАРЬ, фонарь; Фонарь','Фонарь','Светильник'],
  ['Луна\nлуна | Спутник Земли','луна','Спутник Земли'],
  ['Луна | Старое\nЛуна | Новое\nлуна','луна','Новое'],
  ['Луна | Спутник\nЛуна |   ','Луна','Спутник'],
  ['Красная  площадь | Место\nкрасная площадь','красная площадь','Место'],
  ['Слово | Часть | пояснения\nСлово','Слово','Часть | пояснения'],
  ['Луна, ЛУНА','ЛУНА','']
 ]){
  const entries=wordEntries(input);
  check(entries.length===1&&entries[0].word===word&&entries[0].description===description,input);
  count++;
 }
 const entries=wordEntries('Фонарь | Источник света\nфонарь, Луна');
 const saved=customDescriptions(entries,{луна:'Спутник',арбуз:'Ягода'});
 check(entries.length===2&&saved.фонарь==='Источник света'&&saved.луна==='Спутник'&&saved.арбуз==='Ягода','existing definitions preserved');count++;
 check(wordEntries(' | описание\n'+ 'а'.repeat(161)).length===0,'invalid words rejected');count++;
 check(wordEntries('Луна | '+ 'а'.repeat(650)+'\nлуна')[0].description.length===600,'description limit kept');count++;
 return count+' custom word scenarios passed';
}
if(typeof module!=='undefined'&&module.exports){
 const fs=require('node:fs'),path=require('node:path');
 const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 console.log(customWordTests(read('game.js'),read('deck.js')));
}


/* The total in the category header must follow deletion, not the current search. */
function wordCountTests(game,deck){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const Deck=new Function('window',deck+'\nreturn Deck')({BUILTIN_GROUPS:[]});
 const g={id:'ctest',name:'Своя',custom:true,words:Array.from({length:41},(_,i)=>'Слово '+(i+1))};
 let total='',writes=0;
 const fields={'#word-total':{get textContent(){return total},set textContent(v){total=v;writes++}},'#word-search':{value:''},'#word-list':{innerHTML:''}};
 const start=game.indexOf('function wordRows(){'),end=game.indexOf('function toggle(',start);
 check(start>=0&&end>start,'wordRows found');
 check(game.includes('id="word-total" aria-live="polite"'),'accessible count exists');
 const run=new Function('$','findGroup','normal','format','Deck','sym','safe','WordDescriptions','editId','wordPage',game.slice(start,end)+'\nreturn {render:()=>wordRows(),setPage:v=>wordPage=v,page:()=>wordPage}')(
  k=>fields[k],()=>g,Deck.key,String,Deck,()=>'',String,{describe:()=>''},g.id,1);
 run.render();check(total==='Слов и фраз: 41.'&&run.page()===1,'initial total and page');
 g.words.pop();Deck.invalidate(g);run.render();check(total==='Слов и фраз: 40.'&&run.page()===0,'deletion updates total and clamps page');
 const before=writes;fields['#word-search'].value='не найдено';run.render();
 check(total==='Слов и фраз: 40.'&&writes===before&&fields['#word-list'].innerHTML.includes('Ничего не найдено'),'search does not change or reannounce total');
 g.words=[];Deck.invalidate(g);run.render();check(total==='Слов и фраз: 0.'&&run.page()===0,'empty category updates total');
 return '4 live dictionary count scenarios passed';
}
if(typeof module!=='undefined'&&module.exports){
 const fs=require('node:fs'),path=require('node:path');
 const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 console.log(wordCountTests(read('game.js'),read('deck.js')));
}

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

/* Pagination replaces both buttons; keyboard focus must stay within the dictionary. */
function wordNavigationTests(game,deck){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const Deck=new Function('window',deck+'\nreturn Deck')({BUILTIN_GROUPS:[]});
 const g={id:'ctest',name:'Своя',custom:true,words:Array.from({length:81},(_,i)=>'Слово '+(i+1))};
 let focused='',html='';
 const focus=name=>({focus(options){check(options?.preventScroll===true,'no scroll jump');focused=name}});
 const search={value:'',...focus('search')};
 const fields={'#word-total':{textContent:''},'#word-search':search,'#word-list':{get innerHTML(){return html},set innerHTML(v){html=v;focused=''}}};
 const $=selector=>{
  if(fields[selector])return fields[selector];
  const action=selector.match(/data-action="(prev|next)"/)?.[1];
  if(!action)throw Error('unexpected selector '+selector);
  return html.includes('data-action="'+action+'" enabled')?focus(action):null;
 };
 const sym=(action,icon,label,attr)=>'<button data-action="'+action+'" '+(attr==='disabled'?'disabled':'enabled')+'>'+label+'</button>';
 const a=game.indexOf('function wordRows(){'),b=game.indexOf('function toggle(',a);
 check(a>=0&&b>a,'dictionary functions found');
 check(game.includes("moveWordPage(a==='next'?1:-1,e.detail===0)"),'click handler distinguishes keyboard');
 const run=new Function('$','findGroup','normal','format','Deck','sym','safe','WordDescriptions','editId','wordPage',game.slice(a,b)+'\nreturn {render:wordRows,move:moveWordPage,page:()=>wordPage}')($,()=>g,Deck.key,String,Deck,sym,String,{describe:()=>''},g.id,0);
 run.render();check(html.includes('Предыдущая страница')&&html.includes('Следующая страница'),'descriptive labels');
 run.move(1,true);check(run.page()===1&&focused==='next','next retains focus');
 run.move(1,true);check(run.page()===2&&focused==='prev','last page focuses enabled previous');
 run.move(-1,true);check(run.page()===1&&focused==='prev','previous retains focus');
 run.move(-1,true);check(run.page()===0&&focused==='next','first page focuses enabled next');
 run.move(1,false);check(run.page()===1&&focused==='','touch does not steal focus');
 search.value='не найдено';run.move(1,true);check(run.page()===0&&focused==='search','no enabled controls falls back to search');
 return '7 dictionary navigation scenarios passed';
}
if(typeof module!=='undefined'&&module.exports){
 const fs=require('node:fs'),path=require('node:path');
 const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 console.log(wordNavigationTests(read('game.js'),read('deck.js')));
}

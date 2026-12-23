/* Integration smoke test with a simulated DOM and the actual round controller. */
function privacyTests(load){
 const check=(v,m)=>{if(!v)throw Error(m)};
 function setup(modes=[],roles=[],spies=1){
  const events={},winEvents={},timeouts=new Map();let seq=0,html='',entry=null,fields={},finale=null;
  const math=Object.create(Math);math.random=()=>0.42;
  const window={addEventListener:(k,f)=>winEvents[k]=f};
  const document={hidden:false,addEventListener:(k,f)=>events[k]=f,querySelectorAll:()=>[],
   querySelector:k=>fields[k]||null};
  const history={state:null,pushState(v){this.state=v}};
  const makeField=()=>({value:'',blur(){this.blurred=true}});
  const renderRound=h=>{html=h;fields={'#rg-count':{textContent:''},'[data-round="submit"]':{disabled:true}};
   if(h.includes('id="guess-word"'))fields['#guess-word']=makeField();
   if(h.includes('id="rg-witness-pick"'))fields['#rg-witness-pick']=makeField();
  };
  const globals={window,document,history,Math:math,renderRound,db:{protocolLooks:false},safe:String,
   portrait:i=>'[avatar '+i+']',logo:'[logo]',icon:()=>'',feedback:()=>{},toast:()=>{},recordRound:e=>entry=e,
   navigate:()=>{},useShiftWord:()=>{},setInterval:()=>1,clearInterval:()=>{},
   setTimeout:f=>{timeouts.set(++seq,f);return seq},clearTimeout:id=>timeouts.delete(id)};
  const exec=src=>new Function(...Object.keys(globals),src)(...Object.values(globals));
  exec(load('rules.js'));globals.SpyRules=window.SpyRules;
  exec(load('protocol.js'));globals.SpyProtocol=window.SpyProtocol;
  exec(load('dealing.js'));globals.SpyDeal=window.SpyDeal;
  exec(load('feature.js'));
  globals.SpyArt=window.SpyArt;
  const tiles=['civil','spy','agent','sleeper','knower','seeker',...globals.SpyRules.roles].map(window.SpyArt.tile);
  check(tiles.every(Boolean)&&new Set(tiles).size===14,'distinct role illustrations');
  check(new Set(Array.from({length:30},(_,i)=>window.SpyArt.photo(i))).size===30,'distinct player portraits');
  globals.SpyFinale=window.SpyFinale={show(options){check(entry&&phase('result'),'save before reveal');finale=options}};
  exec(load('round.js'));
  const api=window.RoundGame;
  const players=['Анна','Борис','Вера','Глеб','Дина','Егор'];
  const phase=p=>html.includes('data-phase="'+p+'"');
  const assertPhase=p=>check(phase(p),'Expected '+p);
  const click=(action,i)=>{const b={dataset:{round:action,i:String(i)},isConnected:true,disabled:false};events.click({target:{closest:()=>b}})};
  const hold=()=>{const b={isConnected:true,classList:{add(){},remove(){}},closest:q=>null,setPointerCapture(){}};
   events.pointerdown({target:{closest:()=>b},button:0,isPrimary:true,pointerId:1,preventDefault(){}});
   for(const [id,f] of [...timeouts]){timeouts.delete(id);f()}
  };
  const start=()=>api.start({players,spies,roles,modes,seconds:0,word:'Ёлка',group:'Растения',description:'Дерево',spyLevel:'medium'});
  const deal=()=>{const enemies=[];for(let i=0;i<players.length;i++){
    assertPhase('deal');hold();check(html.includes('rg-revealed'),'card opens');if(html.includes('rg-enemy'))enemies.push(i);
    click('hide');
   }assertPhase('talk');return enemies};
  const vote=i=>{assertPhase('cover');click('open');assertPhase('ballot');click('pick',i);click('submit')};
  const submitGuess=value=>{fields['#guess-word'].value=value;events.submit({target:{id:'rg-guess'},preventDefault(){}})};
  return {api,events,winEvents,document,players,start,deal,hold,click,vote,submitGuess,assertPhase,
   html:()=>html,entry:()=>entry,finale:()=>finale,art:window.SpyArt,field:k=>fields[k],hide:()=>{document.hidden=true;events.visibilitychange();document.hidden=false;events.visibilitychange()}};
 }
 // Private card still closes when the device is backgrounded.
 {
  const x=setup();x.start();x.hold();check(x.html().includes('rg-revealed'),'card visible');
  check(x.html().includes('role-art'),'private portrait present');
  x.hide();check(!x.html().includes('rg-revealed'),'card concealed');
  check(!x.html().includes('role-art'),'private art removed immediately');
  check(!x.html().includes('Ёлка'),'word absent from covered screen');
  x.hold();check(x.html().includes('rg-revealed'),'same player can reopen');
 }
 // Unsubmitted choices must not return; previous confirmed vote stays counted.
 {
  const x=setup();x.start();const [spy]=x.deal();x.click('vote');
  const other=spy===0?1:0;
  x.vote(spy===0?other:spy);
  x.click('open');x.click('pick',spy===1?0:spy);
  check(x.field('#rg-count').textContent==='Выбрано 1 из 1','vote selected');
  x.hide();x.assertPhase('cover');x.click('open');
  check(x.html().includes('Выбрано 0 из 1'),'draft ballot cleared on background');
  check(!x.html().includes('aria-pressed="true"'),'no restored selection');
  x.click('pick',spy===1?0:spy);x.click('submit');
  for(let i=2;i<x.players.length;i++)x.vote(i===spy?0:spy);
  x.assertPhase('result');check(x.entry().winners.length===5,'classic civil win');check(x.finale().caught,'reveal after vote');
  check(x.html().includes('5 голосов'),'all five confirmed civil votes counted');
 }
 // Repeat the privacy reset during a multi-select ballot and other conceal paths.
 {
  const x=setup([],[],2);x.start();x.deal();x.click('vote');x.click('open');
  x.click('pick',1);x.click('pick',2);x.winEvents.blur();x.assertPhase('cover');x.click('open');
  check(x.html().includes('Выбрано 0 из 2'),'both selections cleared on blur');
  x.click('pick',1);x.events.keydown({key:'Escape'});x.assertPhase('cover');x.click('open');
  check(x.html().includes('Выбрано 0 из 2'),'Escape clears draft');
  x.click('pick',2);x.winEvents.popstate();x.assertPhase('cover');x.click('open');
  check(x.html().includes('Выбрано 0 из 2'),'back clears draft');
  x.click('pick',1);x.winEvents.pagehide();x.assertPhase('cover');x.click('open');
  check(x.html().includes('Выбрано 0 из 2'),'pagehide clears draft');
 }
 // Witness's optional guess also disappears after closing a private ballot.
 {
  const x=setup([],['witness']);x.start();const [spy]=x.deal();x.click('vote');
  for(let i=0;i<spy;i++)x.vote(spy);
  x.click('open');check(x.field('#rg-witness-pick'),'witness dropdown present');
  x.field('#rg-witness-pick').value=String((spy+1)%x.players.length);x.click('pick',(spy+1)%x.players.length);
  x.hide();x.click('open');check(x.field('#rg-witness-pick').value==='','witness draft discarded');
  check(x.html().includes('Выбрано 0 из 1'),'witness ballot discarded');
 }
 // Unsubmitted guess is cleared without consuming the attempt.
 for(const correct of [true,false]){
  const x=setup();x.start();x.deal();x.click('guess');x.assertPhase('guess');
  check(x.html().includes('autocorrect="off"'),'iPhone autocorrect disabled');
  x.field('#guess-word').value='черновик';x.hide();x.assertPhase('guess');
  check(x.field('#guess-word').value===''&&x.field('#guess-word').blurred,'guess cleared and blurred');
  check(!x.entry(),'no result from discarded draft');
  x.submitGuess(correct?'  елка ':'неверно');x.assertPhase('result');
  check(x.entry().winners.length===(correct?1:5),'classic guess result unchanged');
  check(x.finale().guessed&&!x.finale().caught,'voluntary guess distinct from a vote');
 }
 // A tie still starts a fresh ballot and two ties award the spies the win.
 {
  const x=setup();x.start();x.deal();x.click('vote');
  for(let i=0;i<x.players.length;i++)x.vote((i+1)%x.players.length);
  x.assertPhase('tie');x.click('runoff');x.click('open');x.click('pick',1);x.hide();x.click('open');
  check(x.html().includes('Выбрано 0 из 1'),'runoff draft cleared');
  x.click('pick',1);x.click('submit');
  for(let i=1;i<x.players.length;i++)x.vote((i+1)%x.players.length);
  x.assertPhase('result');check(x.entry().winners.length===1,'runoff tie gives spies win');
 }
 // Last chance remains active after the draft is discarded.
 for(const correct of [true,false]){
  const x=setup(['lastchance']);x.start();const [spy]=x.deal();x.click('vote');
  for(let i=0;i<x.players.length;i++)x.vote(i===spy?(spy+1)%x.players.length:spy);
  x.assertPhase('guess');check(x.html().includes('Последний шанс'),'last chance offered');
  x.field('#guess-word').value='секрет';x.winEvents.pagehide();check(!x.field('#guess-word').value,'last chance draft cleared');
  x.submitGuess(correct?'Ёлка':'неверно');x.assertPhase('result');check(x.entry().winners.length===(correct?1:5),'last chance result');
  check(x.finale().guessed&&x.finale().caught,'last chance follows exposure');
 }
 {
  const x=setup(['sleeper']);x.start();
  for(let i=0;i<x.players.length;i++){
    check(!x.html().includes('role-art'),'identical cover');
    x.hold();check(x.html().includes(x.art.tile('civil')),'sleeper retains civil illustration');
    x.click('hide');
  }
  x.click('vote');x.click('open');
  check(!x.html().includes('role-art'),'no private illustration on ballot');
 }
 return 'Privacy smoke tests passed: card, ballot, witness, multi-select, runoff, classic guess, last chance.';
}
if(typeof module!=='undefined'&&module.exports){
 const fs=require('node:fs'),path=require('node:path');
 console.log(privacyTests(n=>fs.readFileSync(path.join(__dirname,n),'utf8')));
}

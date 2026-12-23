/* Integration smoke test with a simulated DOM and the actual round controller. */
function privacyTests(load){
 const check=(v,m)=>{if(!v)throw Error(m)};
 function setup(modes=[],roles=[],spies=1){
  const events={},winEvents={},timeouts=new Map();let seq=0,html='',entry=null,fields={},recipientFocus=0;
  const math=Object.create(Math);math.random=()=>0.42;
  const window={addEventListener:(k,f)=>winEvents[k]=f};
  const document={hidden:false,addEventListener:(k,f)=>events[k]=f,querySelectorAll:()=>[],
   querySelector:k=>fields[k]||null};
  const history={state:null,pushState(v){this.state=v}};
  const makeField=()=>({value:'',blur(){this.blurred=true}});
  const renderRound=h=>{html=h;fields={'#rg-count':{textContent:''},'[data-round="submit"]':{disabled:true}};
   if(h.includes('rg-recipient')&&h.includes('tabindex="-1"'))fields['.rg-recipient h1']={focus(options){check(options?.preventScroll===true,'focus without scroll');check(!html.includes('rg-revealed'),'never focus a revealed card');recipientFocus++}};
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
  exec(load('round.js'));
  const api=window.RoundGame;
  const players=['Анна','Борис','Вера','Глеб','Дина','Егор'];
  const phase=p=>html.includes('data-phase="'+p+'"');
  const assertPhase=p=>check(phase(p),'Expected '+p);
  const click=(action,i,connected=true)=>{const b={dataset:{round:action,i:String(i)},isConnected:connected,disabled:false};events.click({target:{closest:()=>b}})};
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
  return {api,events,winEvents,document,players,start,deal,hold,click,vote,submitGuess,assertPhase,dialog:open=>{fields['dialog[open]']=open?{}:null},
   html:()=>html,entry:()=>entry,recipientFocus:()=>recipientFocus,field:k=>fields[k],hide:()=>{document.hidden=true;events.visibilitychange();document.hidden=false;events.visibilitychange()}};
 }
 // Private card still closes when the device is backgrounded.
 {
  const x=setup();x.start();x.hold();check(x.html().includes('rg-revealed'),'card visible');
  x.hide();check(!x.html().includes('rg-revealed'),'card concealed');
  check(!x.html().includes('Ёлка'),'word absent from covered screen');
  x.hold();check(x.html().includes('rg-revealed'),'same player can reopen');
 }
 // A player can manually hide a card without handing off the device.
 {
  const x=setup();x.start();
  for(let i=0;i<x.players.length;i++){
   x.assertPhase('deal');
   check(x.html().includes(x.players[i]),'correct recipient');
   check(!x.html().includes('data-round="conceal-card"'),'conceal only when open');
   x.hold();const opened=x.html();
   check(opened.includes('data-round="conceal-card"'),'manual conceal available');
   x.click('conceal-card',0,false);check(x.html()===opened,'stale button ignored');
   x.click('conceal-card');x.assertPhase('deal');
   check(x.html().includes(x.players[i]),'same recipient after conceal');
   check(!x.html().includes('rg-revealed')&&!x.html().includes('Ёлка')&&!x.html().includes('Дерево'),'secret removed');
   x.click('hide');x.assertPhase('deal');x.click('conceal-card');
   x.click('request-reveal');check(!x.html().includes('rg-revealed'),'reveal confirmation remains private');
   x.click('confirm-reveal');check(x.html()===opened,'same private card restored');
   x.click('hide');
  }
  x.assertPhase('talk');x.click('vote');x.assertPhase('cover');
 }
 // Explicit handoffs and concealment restore focus to the public recipient only.
 {
  const x=setup();x.start();check(x.recipientFocus()===0,'no automatic focus at start');
  x.hold();x.hide();check(x.recipientFocus()===0,'background conceal does not steal focus');
  x.hold();x.click('conceal-card');check(x.recipientFocus()===1,'manual card conceal restores focus');
  check(x.html().includes('Анна')&&!x.html().includes('Ёлка'),'public recipient only');
  x.hold();x.click('hide');check(x.recipientFocus()===2&&x.html().includes('Борис'),'handoff focuses next recipient');
  for(let i=1;i<x.players.length;i++){x.hold();x.click('hide')}
  x.assertPhase('talk');x.click('vote');x.click('open');x.click('pick',1);
  const before=x.recipientFocus();x.click('conceal-ballot');
  check(x.recipientFocus()===before+1,'manual ballot conceal restores focus');
  x.click('open');x.click('pick',1);x.hide();check(x.recipientFocus()===before+1,'background ballot conceal does not steal focus');
  x.vote(1);check(x.recipientFocus()===before+2&&x.html().includes('Борис'),'confirmed vote focuses next voter');
 }
 // Two-step alternative: a first tap never shows the secret, and stale confirmations cannot reveal it.
 {
  const x=setup();x.start();
  const closed=()=>{check(!x.html().includes('rg-revealed'),'card stays closed');check(!x.html().includes('Ёлка'),'word absent');check(!x.html().includes('Дерево'),'definition absent')};
  check(x.html().includes('Открыть без удержания'),'accessible alternative visible');
  x.click('confirm-reveal');closed();
  x.click('request-reveal');closed();check(x.html().includes('data-round="confirm-reveal"'),'confirmation available');
  x.click('request-reveal');closed();x.hold();closed();
  x.click('cancel-reveal');closed();check(!x.html().includes('data-round="confirm-reveal"'),'cancel removes confirmation');
  x.click('confirm-reveal');closed();
  for(const conceal of [()=>x.hide(),()=>x.winEvents.blur(),()=>x.winEvents.pagehide(),()=>x.winEvents.popstate(),()=>x.events.keydown({key:'Escape'}),()=>x.winEvents.pageshow({persisted:true})]){
   x.click('request-reveal');closed();conceal();closed();
   check(!x.html().includes('data-round="confirm-reveal"'),'privacy event cancels confirmation');
   x.click('confirm-reveal');closed();
  }
  x.click('request-reveal');x.click('confirm-reveal',0,false);closed();
  x.document.hidden=true;x.click('confirm-reveal');closed();x.document.hidden=false;
  x.dialog(true);x.click('confirm-reveal');closed();x.dialog(false);
  x.click('confirm-reveal');check(x.html().includes('rg-revealed'),'confirmed tap reveals card');
  x.click('hide');closed();check(!x.html().includes('data-round="confirm-reveal"'),'next player has fresh closed card');
  x.click('confirm-reveal');closed();
  x.hold();check(x.html().includes('rg-revealed'),'original hold still works');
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
  x.assertPhase('result');check(x.entry().winners.length===5,'classic civil win');
  check(x.html().includes('5 голосов'),'all five confirmed civil votes counted');
 }
 // Manual concealment is always available, discards private choices, and never advances the voter.
 {
  const x=setup([],['witness']);x.start();const [spy]=x.deal();x.click('vote');
  for(let i=0;i<spy;i++)x.vote(spy);
  x.document.hidden=true;x.click('open');x.assertPhase('cover');x.document.hidden=false;
  x.dialog(true);x.click('open');x.assertPhase('cover');x.dialog(false);
  x.click('open');x.assertPhase('ballot');check(x.html().includes('data-round="conceal-ballot"'),'manual conceal available');
  const target=(spy+1)%x.players.length;
  x.field('#rg-witness-pick').value=String(target);x.click('pick',target);
  x.click('conceal-ballot');x.assertPhase('cover');
  check(!x.html().includes('rg-witness-pick')&&!x.html().includes('rg-option'),'private content removed');
  check(x.html().includes(x.players[spy]),'same voter remains');
  x.click('submit');x.assertPhase('cover');
  x.click('open');x.assertPhase('ballot');check(x.field('#rg-witness-pick').value==='','manual conceal clears witness draft');
  check(x.html().includes('Выбрано 0 из 1'),'manual conceal clears vote');
  x.click('pick',target);x.click('submit');
  for(let i=spy+1;i<x.players.length;i++)x.vote(spy);
  x.assertPhase('result');check(x.entry().winners.length===5,'previous votes preserved after manual conceal');
 }
 // Repeat the privacy reset during a multi-select ballot and other conceal paths.
 {
  const x=setup([],[],2);x.start();x.deal();x.click('vote');x.click('open');
  x.click('pick',1);x.click('pick',2);x.click('conceal-ballot');x.assertPhase('cover');x.click('open');
  check(x.html().includes('Выбрано 0 из 2'),'both selections cleared manually');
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
 }
 return 'Privacy smoke tests passed: card, ballot, witness, multi-select, runoff, classic guess, last chance.';
}
if(typeof module!=='undefined'&&module.exports){
 const fs=require('node:fs'),path=require('node:path');
 console.log(privacyTests(n=>fs.readFileSync(path.join(__dirname,n),'utf8')));
}

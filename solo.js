'use strict';
// Single-player is separate from the pass-and-play round and shares only settings/word packs.
let solo=null;
const SOLO_BOTS=[
 {name:'Артём',persona:'analyst',trait:'Аналитик',symbol:'◈'},
 {name:'Лера',persona:'talk',trait:'Общительная',symbol:'✦'},
 {name:'Макс',persona:'brief',trait:'Молчаливый',symbol:'−'},
 {name:'Кира',persona:'careful',trait:'Осторожная',symbol:'◇'},
 {name:'Даниил',persona:'suspect',trait:'Подозрительный',symbol:'?'},
 {name:'Соня',persona:'talk',trait:'Разговорчивая',symbol:'✧'},
 {name:'Рома',persona:'brief',trait:'Прямолинейный',symbol:'•'},
 {name:'Алина',persona:'analyst',trait:'Наблюдательная',symbol:'◉'},
 {name:'Илья',persona:'careful',trait:'Хитрый',symbol:'◒'},
 {name:'Ника',persona:'suspect',trait:'Недоверчивая',symbol:'!'},
 {name:'Миша',persona:'talk',trait:'Любопытный',symbol:'✷'},
 {name:'Полина',persona:'brief',trait:'Сдержанная',symbol:'●'}
];
const SOLO_LEVELS={easy:{name:'Легко',rounds:8,weight:.7,noise:3.0,shortlist:22},normal:{name:'Нормально',rounds:10,weight:1.1,noise:2.1,shortlist:10},hard:{name:'Сложно',rounds:12,weight:1.55,noise:1.1,shortlist:4}};
function soloSettings(){
 db.soloBots=Math.min(9,Math.max(3,Number(db.soloBots)||4));
 if(!SOLO_LEVELS[db.soloLevel])db.soloLevel='normal';
 if(!['random','civil','spy'].includes(db.soloRole))db.soloRole='random';
 if(typeof db.soloName!=='string')db.soloName='Вы';
 if(!db.soloStats||typeof db.soloStats!=='object')db.soloStats={games:0,wins:0};
 db.soloStats.games=Math.max(0,Number(db.soloStats.games)||0);db.soloStats.wins=Math.max(0,Number(db.soloStats.wins)||0);
}
function modeSelector(){return `<div class="game-modes" aria-label="Режим игры"><button class="game-mode ${db.mode!=='solo'?'current':''}" data-action="mode-party" aria-pressed="${db.mode!=='solo'}"><span class="mode-art party-art">◉</span><span><strong>С компанией</strong><small>На одном телефоне</small></span></button><button class="game-mode ${db.mode==='solo'?'current':''}" data-action="mode-solo" aria-pressed="${db.mode==='solo'}"><span class="mode-art solo-art">✦</span><span><strong>Одиночная игра</strong><small>Против ботов</small></span></button></div>`}
function soloSetup(){
 soloSettings();
 const count=poolCount(),sg=selected(),level=SOLO_LEVELS[db.soloLevel],stats=db.soloStats;
 return `<section class="hero solo-hero"><div><h1>Не выдай <span class="accent">себя.</span></h1><p>Играй против виртуальных соперников. Задавай хитрые вопросы, слушай ответы и вычисляй шпиона.</p></div><div class="hero-stat"><strong>${format(totalCount())}</strong><span>слов и словосочетаний</span></div></section>${modeSelector()}
 <div class="grid solo-config"><div class="stack"><section class="panel"><div class="panel-head"><h2>Состав игры</h2><span class="count">${db.soloBots+1} игроков</span></div>
 <div class="field" style="margin-top:0"><label for="solo-name">Твоё имя</label><input id="solo-name" maxlength="30" autocomplete="off" placeholder="Вы" value="${safe(db.soloName)}"></div>
 <div class="setting"><div><span>Количество ботов</span><small>От 3 до 9 соперников</small></div><div class="stepper">${btn('−','solo-bot-minus','',db.soloBots<=3?'disabled aria-label="Меньше ботов"':'aria-label="Меньше ботов"')}<strong>${db.soloBots}</strong>${btn('+','solo-bot-plus','',db.soloBots>=9?'disabled aria-label="Больше ботов"':'aria-label="Больше ботов"')}</div></div>
 <p class="hint">Возможные соперники</p><div class="solo-preview">${SOLO_BOTS.slice(0,db.soloBots).map((b,i)=>`<div title="${safe(b.trait)}">${avatar(b.name,i+1)}<span>${safe(b.name)}</span></div>`).join('')}</div>
 </section><section class="panel"><div class="panel-head"><h2>Твоя статистика</h2></div><div class="solo-stat-grid"><div><strong>${stats.games}</strong><span>Раундов</span></div><div><strong>${stats.wins}</strong><span>Побед</span></div><div><strong>${stats.games?Math.round(stats.wins/stats.games*100):0}%</strong><span>Винрейт</span></div></div></section></div>
 <div class="stack"><section class="panel"><div class="panel-head"><h2>Настройки игры</h2></div><div class="field" style="margin-top:0"><label>Сложность</label><div class="solo-segment">${Object.entries(SOLO_LEVELS).map(([v,d])=>`<button data-action="solo-level" data-value="${v}" class="${db.soloLevel===v?'sel':''}" aria-pressed="${db.soloLevel===v}">${d.name}</button>`).join('')}</div><p class="hint">${db.soloLevel==='easy'?'Боты менее внимательны и чаще ошибаются.':db.soloLevel==='hard'?'Боты точнее сопоставляют ответы и голосуют осмысленнее.':'Боты сравнивают ответы, но могут ошибаться.'}</p></div><div class="field"><label>Твоя роль</label><div class="solo-segment">${[['random','Случайная'],['civil','Мирный'],['spy','Шпион']].map(([v,l])=>`<button data-action="solo-role-setting" data-value="${v}" class="${db.soloRole===v?'sel':''}" aria-pressed="${db.soloRole===v}">${l}</button>`).join('')}</div></div>
 <div class="setting"><div><span>Подсказка шпиону</span><small>Показать категорию</small></div><button class="switch ${db.hint?'on':''}" role="switch" aria-checked="${db.hint}" aria-label="Подсказка шпиону" data-action="toggle-hint"></button></div>
 <div class="setting"><div><span>Сложность слов</span><small>Повседневные или редкие</small></div><select id="difficulty" aria-label="Сложность слов" class="solo-select">${[['easy','Простая'],['medium','Средняя'],['hard','Сложная'],['all','Любая']].map(([v,l])=>`<option value="${v}" ${db.difficulty===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="setting"><div><span>Формат слов</span></div><select id="format" aria-label="Формат слов" class="solo-select"><option value="all" ${db.format==='all'?'selected':''}>Любые</option><option value="single" ${db.format==='single'?'selected':''}>Одно слово</option><option value="phrase" ${db.format==='phrase'?'selected':''}>Фразы</option></select></div>
 </section><section class="panel"><div class="panel-head"><h2>Категории</h2><span class="count">${sg.length} / ${groups().length}</span></div><div class="category-preview">${sg.slice(0,4).map(g=>`<div class="mini-group"><span>${safe(g.icon)}</span><span>${safe(g.name)}</span></div>`).join('')||'<p>Нет выбранных категорий.</p>'}</div><p style="font-size:14px;margin-bottom:12px">${format(count)} доступных слов и фраз</p>${btn('Выбрать категории / свои слова','library','secondary full')}</section></div></div>
 <section class="summary"><div><strong>Начать раунд?</strong><p>${db.soloBots} ботов · 1 шпион · до ${level.rounds} ходов</p></div>${btn('Начать одиночную игру','solo-start','primary',count?'':'disabled')}</section>`
}
function soloHelp(){showModal(modalHead('Одиночная игра')+`<ol class="rules"><li><strong>Мирный:</strong> знаешь секретное слово. Задавай косвенные вопросы и вычисли того, кто не знает ответа.</li><li><strong>Шпион:</strong> не знаешь слово. Слушай реплики, отвечай убедительно и попробуй угадать его.</li><li><strong>Диалог:</strong> выбери бота и напиши собственный вопрос или воспользуйся подсказкой. Боты тоже спрашивают других, иногда — тебя. Отвечай свободным текстом.</li><li><strong>Голосование:</strong> в конце выбери подозреваемого. У каждого один голос, за себя голосовать нельзя. Ничья или неверный выбор — победа шпиона.</li><li><strong>Догадка:</strong> шпион может один раз назвать слово до голосования. Правильный ответ — его победа, ошибка — победа мирных.</li></ol><p class="hint">Боты используют локальную модель правил и признаков, а не внешний чат-бот. Для незнакомых и авторских слов некоторые ответы могут быть общими. Игра работает без подключения к ИИ-сервису.</p>${btn('Понятно','close-modal','primary full','style="margin-top:16px"')}`)}
function soloStart(){
 soloSettings();const chosen=chooseWord();if(!chosen){toast('Выбери категорию со словами.');return}
 const source=selected().find(g=>g.name===chosen.group);
 const name=db.soloName.trim()||'Вы';
 const bots=shuffled(SOLO_BOTS.filter(b=>normal(b.name)!==normal(name))).slice(0,db.soloBots);
 const players=[{name,persona:'human',trait:'Ты'},...bots];
 const spy=db.soloRole==='spy'?0:db.soloRole==='civil'?1+rand(bots.length):rand(players.length);
 const candidates=pool().flatMap(g=>g.words.map(word=>({word,group:g.name,id:g.id,f:SpyAI.profile(word,g.id)})));
 // If a category hint is enabled, the spy may narrow their guesses to that category.
 solo={players,spy,word:chosen.word,group:chosen.group,description:chosen.description,groupId:source?.id,f:SpyAI.profile(chosen.word,source?.id),hint:db.hint,level:db.soloLevel,candidates,
  uniqueCandidates:[...new Map([...candidates].reverse().map(c=>[normal(c.word),c])).values()],evidence:[],messages:[],usedQuestions:[],sus:players.map(()=>players.map(()=>0)),turn:0,limit:SOLO_LEVELS[db.soloLevel].rounds,
  pending:null,target:1,ballot:null,tallies:null,votes:null,guess:null,guesser:null,winner:null,reason:'',finished:false};
 go('soloRole');
}
function soloRoleView(){
 const isSpy=solo.spy===0;
 return `<section class="round-view"><div class="center"><h1>Твоя роль</h1><p style="margin-top:8px">Ты играешь с ${solo.players.length-1} ботами.</p></div>
 <div class="secret-card ${isSpy?'spy':''}"><span class="symbol">${isSpy?'🕶️':'🔎'}</span><span class="label">${isSpy?'Секретная роль':'Секретное слово'}</span><div class="secret">${isSpy?'ШПИОН':safe(solo.word)}</div>${isSpy?'':wordExplanation(solo.description)}<p>${isSpy?(solo.hint?'Категория: <strong>'+safe(solo.group)+'</strong>. ':'')+'Не выдай себя. Собирай подсказки из ответов других игроков.':'Категория: '+safe(solo.group)+'. Вычисли шпиона, не раскрывая слово.'}</p></div>
 <div class="solo-roster solo-roster-role">${solo.players.map((b,i)=>`<div class="solo-person">${avatar(b.name,i)}<div><strong>${safe(b.name)}</strong><small>${safe(b.trait)}</small></div></div>`).join('')}</div>
 ${btn('Начать обсуждение','solo-discuss','primary role-button')}${btn('Выйти','abort','ghost full','style="margin-top:12px"')}</section>`
}
function soloLog(who,text,kind='speech',to=null,key=null){solo.messages.push({who,text,kind,to,key});}
function soloSystem(text){soloLog(-1,text,'system');}
function soloRefresh(){render();const log=document.querySelector('#solo-log');if(log)log.scrollTop=log.scrollHeight;}
function soloCandidates(){return solo.hint?solo.candidates.filter(c=>c.id===solo.groupId):solo.uniqueCandidates}
function inferred(bot,limit=24){
 const evidence=solo.evidence.filter(e=>e.who!==bot);
 return SpyAI.infer(soloCandidates(),evidence,limit)
}
function spyModel(bot){
 const cfg=SOLO_LEVELS[solo.level],rank=inferred(bot,cfg.shortlist);
 if(!rank.length)return null;
 const max=rank[0].s,close=rank.filter(r=>r.s>=max-(solo.level==='hard'?1:solo.level==='easy'?4:2.2));
 return SpyAI.pick(close.length?close:rank).c.f
}
function botQuestion(bot,target){
 const spy=solo.spy===bot;
 const f=spy?(solo.evidence.length>1?spyModel(bot):null):solo.f;
 const key=SpyAI.selectQuestion(f,solo.usedQuestions,solo.level,spy);
 solo.usedQuestions.push(key);if(solo.usedQuestions.length>17)solo.usedQuestions.shift();
 let question=SpyAI.phraseQuestion(key,f);
 if(solo.players[bot].persona==='analyst'&&Math.random()<.30)question='Давай уточним: '+question[0].toLowerCase()+question.slice(1);
 if(solo.players[bot].persona==='suspect'&&Math.random()<.35)question='Проверим тебя. '+question;
 return {key,question};
}
function botAnswer(bot,key,q){
 const spy=solo.spy===bot,f=spy?spyModel(bot):solo.f,person=solo.players[bot].persona;
 let a;
 if(!key){
  if(f?.association&&Math.random()<.67){a=SpyAI.reply(f,'association',person,solo.level);a.text='Не хочу говорить прямо. '+a.text;a.key='association';}
  else a={text:SpyAI.pick(['Сложно ответить так, чтобы не выдать лишнего. Спроси про признаки.','Я бы сказал, всё зависит от обстоятельств.','Сформулируй вопрос конкретнее: например, про размер, место или назначение.']),code:null,evasive:true};
 } else if(!f||spy&&solo.level==='easy'&&Math.random()<.24){
  a={text:SpyAI.pick(['По-разному, нет одного ответа.','Думаю, бывает и так, и так.','Не уверен, зависит от ситуации.']),code:null,evasive:true};
 } else {a=SpyAI.reply(f,key,person,solo.level);}
 return a
}
function assess(who,key,code,text,evasive=false){
 if(key&&code)solo.evidence.push({key,code,who,weight:who===0?.85:1});
 const cfg=SOLO_LEVELS[solo.level];
 for(let i=1;i<solo.players.length;i++){
  if(i===who)continue;
  const persona=solo.players[i].persona;
  let d=0;
  if(solo.spy!==i){
   const expected=SpyAI.value(solo.f,key);
   if(expected&&code){const rel=SpyAI.compatible(expected,code);if(rel<0)d=1.6;else if(rel===1)d=-.38;else d=.1;}
   else if(evasive&&key&&expected)d=.68;
   if(who===0&&text.trim().length<2)d+=.2;
  }else if(evasive)d=.4;
  if(persona==='suspect'&&d>0)d*=1.35;
  if(persona==='careful'&&d>0)d*=.78;
  solo.sus[i][who]=Math.max(-2,Math.min(16,solo.sus[i][who]+d*cfg.weight));
 }
}
function botAddress(bot,target,q,key){
 soloLog(bot,q,'question',target,key);
 if(target===0){solo.pending={bot,q,key};return}
 const a=botAnswer(target,key,q);
 soloLog(target,a.text,'answer',bot,key);assess(target,a.key||key,a.code,a.text,a.evasive);
}
function chooseBotTarget(bot,forceHuman=false){
 if(forceHuman)return 0;
 const options=solo.players.map((_,i)=>i).filter(i=>i!==bot);
 const score=i=>solo.sus[bot][i]+Math.random()*4;
 let candidate=options[0],max=-Infinity;for(const i of options){const s=score(i);if(s>max){max=s;candidate=i}}return candidate;
}
function botTurn(forceHuman=false){
 if(solo.pending||solo.finished)return;
 // Prefer rotating speakers, and periodically ask the human.
 const bots=solo.players.slice(1).map((_,i)=>i+1),recent=solo.messages.slice(-4).filter(m=>m.kind==='question').map(m=>m.who);
 const available=bots.filter(i=>!recent.includes(i)),bot=SpyAI.pick(available.length?available:bots);
 const target=chooseBotTarget(bot,forceHuman||solo.turn%3===2);
 const {key,question}=botQuestion(bot,target);botAddress(bot,target,question,key);
}
function maybeSpyGuess(){
 if(solo.spy===0||solo.turn<5||solo.pending||solo.finished)return false;
 const relevant=solo.evidence.filter(e=>e.who!==solo.spy);
 if(new Set(relevant.map(e=>e.key)).size<4)return false;
 const rank=inferred(solo.spy,12);if(!rank.length)return false;
 const best=rank[0].s,second=rank[1]?.s??-99;
 const tied=rank.filter(r=>r.s>=best-.1).length;
 // A bot only volunteers a guess from clues actually heard, never the secret variable.
 const threshold=solo.level==='hard'?.55:solo.level==='normal'?.85:1.1;
 const chance=solo.level==='hard'?.50:solo.level==='normal'?.27:.12;
 if(tied===1&&best-second>=threshold&&best>=3&&Math.random()<chance){
  solo.guesser=solo.spy;solo.guess=rank[0].c.word;
  const correct=soloMatch(solo.guess,solo.word);
  finishSolo(correct?'spy':'civil',correct?solo.players[solo.spy].name+' раскрыл секретное слово.':solo.players[solo.spy].name+' рискнул угадать слово, но ошибся.');
  return true
 }
 return false
}
function soloAdvance(){
 solo.turn++;
 if(maybeSpyGuess())return;
 // One or two bot exchanges keep the table moving, not just replying to the player.
 if(solo.turn<solo.limit){
  botTurn(false);
  if(!solo.pending&&solo.turn%2===0)botTurn(true);
 }else soloSystem(solo.spy===0?'Обсуждение окончено. Пора голосовать или сделать последнюю догадку.':'Обсуждение окончено. Пора голосовать.');
 soloRefresh();
}
function soloStartDiscussion(){
 soloSystem('Раунд начался. Слушай ответы и не называй секретное слово.');
 botTurn(true);go('soloChat');soloRefresh()
}
function soloMatch(a,b){const canon=s=>normal(s).replace(/[–—-]/g,' ').replace(/[^\p{L}\p{N}\s]/gu,'').replace(/\s+/g,' ').trim();return canon(a)===canon(b)}
function soloAsk(text){
 if(solo.pending||solo.turn>=solo.limit)return;
 const target=solo.target||1,key=SpyAI.intent(text);soloLog(0,text,'question',target,key);
 const a=botAnswer(target,key,text);soloLog(target,a.text,'answer',0,key);assess(target,a.key||key,a.code,a.text,a.evasive);
 soloAdvance();
}
function soloAnswer(text){
 if(!solo.pending)return;const {bot,key}=solo.pending;soloLog(0,text,'answer',bot,key);
 const code=SpyAI.interpret(key,text),evasive=/не знаю|без понятия|не уверен|затрудняюсь|сложно сказать|зависит|как когда/i.test(text);
 assess(0,key,code,text,evasive);
 if(solo.sus[bot][0]>.7&&Math.random()<.6){
  const line=SpyAI.pick(['Хм, запомню этот ответ.','Не совсем убедительно.','Интересно. Сравню с другими ответами.','Ладно, спрошу остальных.']);soloLog(bot,line,'comment',0);
 }
 else if(Math.random()<.26)soloLog(bot,SpyAI.pick(['Хорошо, понял.','Звучит правдоподобно.','Ясно, продолжаем.']),'comment',0);
 solo.pending=null;
 if(maybeSpyGuess())return;soloRefresh();
}
function soloMessage(m){
 if(m.who<0)return `<div class="solo-system">${safe(m.text)}</div>`;
 const b=solo.players[m.who],to=m.to!==null?solo.players[m.to]?.name:null;
 return `<div class="solo-message ${m.who===0?'mine':''}">${avatar(b.name,m.who)}<div class="solo-bubble-wrap"><div class="solo-meta"><strong>${m.who===0?'Ты':safe(b.name)}</strong>${to?`<span>${m.kind==='question'?'вопрос':'ответ'} · ${m.to===0?'тебе':safe(to)}</span>`:''}</div><div class="solo-bubble ${m.kind==='question'?'question':''}">${safe(m.text)}</div></div></div>`
}
function soloQuickAnswers(key){
 const opts={size:['Небольшое.','Довольно крупное.','Бывает по-разному.'],place:['Чаще в помещении.','Чаще на улице.','В разных местах.'],use:['Для повседневных дел.','Для развлечения.','Зависит от ситуации.'],material:['Из разных материалов.','Из природных материалов.','Зависит от варианта.'],color:['Цвета бывают разные.','Чаще светлый.','Чаще тёмный.'],taste:['Скорее сладкий.','Скорее несладкий.','Зависит от приготовления.'],association:['Скорее привычная вещь.','Не хочу говорить слишком прямо.','Зависит от ситуации.'],frequency:['Часто.','Редко.','Зависит от человека.'],price:['Обычно недорого.','Довольно дорого.','По-разному.'],time:['Днём.','Вечером.','В любое время.'],season:['Летом.','Зимой.','Круглый год.'],experience:['Довольно легко.','Нужен опыт.','По-разному.'],duration:['Недолго.','Довольно долго.','Зависит.'],crowd:['Обычно много людей.','Чаще немного.','Зависит.'],hot:['Обычно горячее.','Скорее холодное.','По-разному.'],texture:['Мягкое.','Твёрдое.','Зависит.']};
 return opts[key]||['Да, вполне.','Скорее нет.','Зависит от ситуации.'];
}
function soloChatView(){
 const spy=solo.spy===0,p=solo.pending,ended=solo.turn>=solo.limit;
 return `<div class="solo-game"><div class="solo-game-head"><div><div class="phase-meta"><span>Одиночная игра</span><span>Ход ${Math.min(solo.turn+1,solo.limit)} / ${solo.limit}</span></div><h1>Обсуждение</h1></div><button class="ghost small" data-action="abort">Выйти</button></div>
 <div class="solo-secret ${spy?'spy':''}"><div><span>${spy?'Твоя роль':'Твоё слово'}</span><strong>${spy?'🕶️ Шпион':safe(solo.word)}</strong></div><span class="solo-secret-caption">${spy?(solo.hint?safe(solo.group):'Слово неизвестно'):safe(solo.group)}</span></div>
 ${spy?'':wordExplanation(solo.description)}<div class="solo-game-grid"><section class="panel solo-chat-panel"><div class="panel-head"><h2>Общий чат</h2><span class="count">${solo.players.length} в игре</span></div>
 <div id="solo-log" class="solo-log" role="log">${solo.messages.map(soloMessage).join('')}</div>
 <div class="solo-composer">${p?`<div class="solo-pending"><strong>${safe(solo.players[p.bot].name)} спрашивает тебя</strong><p>${safe(p.q)}</p></div><form id="solo-answer-form"><label class="hidden-accessible" for="solo-answer">Твой ответ</label><textarea id="solo-answer" rows="2" maxlength="350" placeholder="Напиши свой ответ…" required></textarea><div class="solo-quick">${soloQuickAnswers(p.key).map(q=>`<button type="button" class="pill" data-action="solo-fill-answer" data-text="${safe(q)}">${safe(q)}</button>`).join('')}</div><button class="primary full" type="submit">Ответить</button></form>`:ended?`<div class="solo-pending"><strong>Время решать</strong><p>${spy?'Выбери подозреваемого или попробуй угадать слово.':'Выбери подозреваемого.'}</p></div>`:`<form id="solo-ask-form"><div class="solo-ask-head"><label for="solo-target">Кого спросить</label><select id="solo-target" class="solo-select">${solo.players.slice(1).map((b,i)=>`<option value="${i+1}" ${solo.target===i+1?'selected':''}>${safe(b.name)}</option>`).join('')}</select></div><label class="hidden-accessible" for="solo-question">Твой вопрос</label><textarea id="solo-question" rows="2" maxlength="350" placeholder="Напиши свой вопрос…" required></textarea><div class="solo-quick">${['Где это встречается?','Это дорого?','Можно взять в руки?'].map(q=>`<button type="button" class="pill" data-action="solo-fill-question" data-text="${safe(q)}">${safe(q)}</button>`).join('')}</div><button class="primary full" type="submit">Задать вопрос</button></form>${btn('Передать ход ботам','solo-pass','ghost full','style="margin-top:9px"')}`}</div></section><div class="solo-mobile-actions">${btn('Голосовать','solo-vote-open','secondary')}${spy?btn('Угадать слово','solo-guess-open','primary'):''}</div>
 <aside class="stack solo-aside"><section class="panel"><div class="panel-head"><h2>Игроки</h2></div><div class="solo-roster">${solo.players.map((b,i)=>`<div class="solo-person">${avatar(b.name,i)}<div><strong>${i===0?(b.name==='Вы'?'Ты':'Ты · '+safe(b.name)):safe(b.name)}</strong><small>${safe(b.trait)}</small></div></div>`).join('')}</div></section><section class="panel solo-actions"><h2>Решение</h2><p class="hint" style="margin:5px 0 12px">Можно закончить обсуждение досрочно.</p>${btn('Голосовать','solo-vote-open','secondary full')}${spy?btn('Угадать слово','solo-guess-open','primary full','style="margin-top:9px"'):''}</section></aside></div></div>`
}
function soloVoteView(){
 return `<section class="round-view"><div class="center"><h1>Кто шпион?</h1><p style="margin-top:8px">Выбери одного подозреваемого. Боты проголосуют одновременно с тобой.</p></div><div class="vote-list">${solo.players.slice(1).map((b,j)=>{const i=j+1;return `<button class="vote-choice ${solo.ballot===i?'selected':''}" aria-pressed="${solo.ballot===i}" data-action="solo-vote-pick" data-i="${i}">${avatar(b.name,i)}<span>${safe(b.name)}</span><span class="check">${solo.ballot===i?'✓':''}</span></button>`}).join('')}</div>${btn('Подтвердить голос','solo-vote-submit','primary role-button',solo.ballot===null?'disabled':'')}<div class="row-buttons">${btn('Вернуться в чат','solo-return-chat','ghost')}</div></section>`
}
function soloVote(){
 const cfg=SOLO_LEVELS[solo.level],n=solo.players.length,votes=[solo.ballot];
 for(let i=1;i<n;i++){
  let best=-Infinity,target=0;
  for(let j=0;j<n;j++){if(i===j)continue;let val=solo.sus[i][j]+Math.random()*cfg.noise;
   // Different characters weigh the latest exchanges slightly differently.
   if(solo.players[i].persona==='suspect'&&solo.messages.slice(-4).some(m=>m.who===j&&m.kind==='answer'))val+=.3;
   if(val>best){best=val;target=j}
  }votes.push(target);
 }
 const tallies=Array(n).fill(0);votes.forEach(i=>tallies[i]++);
 const order=tallies.map((v,i)=>({i,v})).sort((a,b)=>b.v-a.v),tie=order[0].v===order[1].v,win=!tie&&order[0].i===solo.spy;
 solo.votes=votes;solo.tallies=tallies;
 finishSolo(win?'civil':'spy',tie?'Голоса разделились поровну. Шпион остался нераскрытым.':win?solo.players[solo.spy].name+' получил больше всего голосов. Шпион найден!':'Большинство выбрало невиновного. Шпион остался в игре.');
}
function soloGuessView(){
 return `<section class="round-view"><div class="center"><h1>Сделать догадку</h1><p style="margin-top:9px">У тебя одна попытка. Угадай слово — и победишь.</p></div><form id="solo-guess-form" class="panel" style="margin-top:23px"><div class="field" style="margin-top:0"><label for="solo-guess">Предполагаемое слово</label><input id="solo-guess" required maxlength="200" placeholder="Твой вариант" autocomplete="off"></div><button class="primary full" type="submit">Проверить ответ</button><p class="hint">Ошибка завершит раунд победой мирных.</p></form><div class="row-buttons">${btn('Вернуться в чат','solo-return-chat','ghost')}</div></section>`
}
function finishSolo(winner,reason){
 if(solo.finished)return;
 solo.finished=true;solo.winner=winner;solo.reason=reason;
 const win=(winner==='spy')===(solo.spy===0);
 soloSettings();db.soloStats.games++;if(win)db.soloStats.wins++;save();go('soloResult')
}
function soloResultView(){
 const win=(solo.winner==='spy')===(solo.spy===0);
 const title=win?'Ты победил!':'Ты проиграл';
 return `<section class="round-view"><div class="center"><div style="font-size:47px;margin:6px 0 11px">${win?'🎉':'🕶️'}</div><h1 class="result-title ${win?'accent':'danger'}">${title}</h1><p>${safe(solo.reason)}</p></div><section class="panel result-card"><div class="phase-meta"><span>Секретное слово</span><span>${safe(solo.group)}</span></div><div class="result-word">${safe(solo.word)}</div>${wordExplanation(solo.description)}${solo.guess!==null?`<p style="margin-top:6px">Догадка ${solo.guesser===0?'твоя':safe(solo.players[solo.guesser].name)}: <strong>${safe(solo.guess)}</strong></p>`:''}
 <div class="result-list">${solo.players.map((b,i)=>`<div class="result-row">${avatar(b.name,i)}<div class="name"><strong>${i===0?(b.name==='Вы'?'Ты':'Ты · '+safe(b.name)):safe(b.name)}</strong><span class="role-tag ${solo.spy===i?'bad':''}">${solo.spy===i?'Шпион':'Мирный'}</span>${solo.votes?`<span class="role-tag">Голос: ${safe(solo.players[solo.votes[i]].name)}</span>`:''}</div>${solo.tallies?`<span class="result-votes">${solo.tallies[i]} голос.</span>`:''}</div>`).join('')}</div></section>${btn('Новый раунд','solo-start','primary role-button')}<div class="row-buttons">${btn('Настройки игры','home','secondary')}</div><details class="panel solo-recap"><summary>История обсуждения</summary><div class="solo-log">${solo.messages.map(soloMessage).join('')}</div></details></section>`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const a=b.dataset.action;
 switch(a){
  case 'mode-party':db.mode='party';save();go('setup');break;
  case 'mode-solo':db.mode='solo';soloSettings();save();go('setup');break;
  case 'solo-bot-minus':db.soloBots--;soloSettings();save();render();break;
  case 'solo-bot-plus':db.soloBots++;soloSettings();save();render();break;
  case 'solo-level':db.soloLevel=b.dataset.value;soloSettings();save();render();break;
  case 'solo-role-setting':db.soloRole=b.dataset.value;soloSettings();save();render();break;
  case 'solo-start':soloStart();break;
  case 'solo-discuss':soloStartDiscussion();break;
  case 'solo-fill-question':{const input=document.querySelector('#solo-question');if(input){input.value=b.dataset.text;input.focus()}break;}
  case 'solo-fill-answer':{const input=document.querySelector('#solo-answer');if(input){input.value=b.dataset.text;input.focus()}break;}
  case 'solo-pass':if(solo&&!solo.pending&&solo.turn<solo.limit){soloSystem('Ты передал ход.');soloAdvance()}break;
  case 'solo-vote-open':solo.ballot=null;go('soloVote');break;
  case 'solo-vote-pick':solo.ballot=Number(b.dataset.i);render();break;
  case 'solo-vote-submit':if(solo.ballot!==null)soloVote();break;
  case 'solo-guess-open':if(solo.spy===0)go('soloGuess');break;
  case 'solo-return-chat':go('soloChat');soloRefresh();break;
 }
});
document.addEventListener('input',e=>{if(e.target.id==='solo-name'){db.soloName=e.target.value;save()}});
document.addEventListener('change',e=>{if(e.target.id==='solo-target'&&solo)solo.target=Number(e.target.value)||1});
document.addEventListener('submit',e=>{
 const f=e.target;if(!['solo-answer-form','solo-ask-form','solo-guess-form'].includes(f.id))return;e.preventDefault();
 if(f.id==='solo-answer-form'){const text=document.querySelector('#solo-answer').value.trim();if(text)soloAnswer(text)}
 else if(f.id==='solo-ask-form'){const text=document.querySelector('#solo-question').value.trim();if(text){solo.target=Number(document.querySelector('#solo-target').value);soloAsk(text)}}
 else if(f.id==='solo-guess-form'&&solo.spy===0){const text=document.querySelector('#solo-guess').value.trim();if(!text)return;solo.guess=text;solo.guesser=0;const good=soloMatch(text,solo.word);finishSolo(good?'spy':'civil',good?'Ты угадал секретное слово!':'Твоя догадка оказалась неверной.')}
});

'use strict';
const app=document.querySelector('#app'),modal=document.querySelector('#modal'),mc=document.querySelector('#modal-content'),toastEl=document.querySelector('#toast');
const built=window.BUILTIN_GROUPS||[], colors=['#57507a','#346655','#795342','#365978','#79576c','#777045','#4c676d','#805448'];
const KEY='shpion-2026-v1';
const normal=s=>String(s).trim().toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/\s+/g,' ');
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const rand=n=>Math.floor(Math.random()*n);
const shuffled=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const format=n=>Number(n).toLocaleString('ru-RU');
const defaultData={mode:'party',soloBots:4,soloLevel:'normal',soloRole:'random',soloName:'Вы',soloStats:{games:0,wins:0},players:['Игрок 1','Игрок 2','Игрок 3','Игрок 4'],spies:1,minutes:5,hint:false,format:'all',difficulty:'easy',groups:built.filter(g=>!g.adult).map(g=>g.id),custom:[],used:[]};
let db;try{const raw=JSON.parse(localStorage.getItem(KEY)||'null');db=raw&&typeof raw==='object'?{...defaultData,...raw}:structuredClone(defaultData)}catch{db=JSON.parse(JSON.stringify(defaultData))}
if(!Array.isArray(db.players))db.players=[...defaultData.players]; if(!Array.isArray(db.custom))db.custom=[];if(!Array.isArray(db.groups))db.groups=[...defaultData.groups];if(!Array.isArray(db.used))db.used=[];
if(!db.extraPacksV1){
 const ordinaryBefore=built.filter(g=>!g.adult&&g.id!=='g22');
 if(ordinaryBefore.every(g=>db.groups.includes(g.id))&&!db.groups.includes('g22'))db.groups.push('g22');
 db.groups=db.groups.filter(id=>id!=='g23');
 db.extraPacksV1=true;
}
if(!db.horrorPackV1){db.groups=db.groups.filter(id=>id!=='g23');db.horrorPackV1=true;}
if(!['party','solo'].includes(db.mode))db.mode='party';
db.players=db.players.filter(x=>typeof x==='string').slice(0,30);
db.custom=db.custom.filter(g=>g&&typeof g.id==='string'&&typeof g.name==='string'&&Array.isArray(g.words)).map(g=>({...g,words:g.words.filter(w=>typeof w==='string')}));
let phase='setup',round=null,libTab='all',libQuery='',toastTimer;
const maxSpies=()=>Math.max(1,Math.min(5,Math.floor((db.players.length-1)/2)));
function clamp(){if(!['easy','medium','hard','all'].includes(db.difficulty))db.difficulty='easy';db.spies=Math.min(maxSpies(),Math.max(1,Number(db.spies)||1));db.minutes=Math.min(30,Math.max(1,Number(db.minutes)||5));}
function save(){clamp();try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}}
function groups(){return [...built,...db.custom]}
function selected(){return groups().filter(g=>db.groups.includes(g.id))}
function matches(w){return db.format==='single'? !/[\s—]/.test(w):db.format==='phrase'?/[\s—]/.test(w):true}
function levelMatches(g,w){
 if(db.difficulty==='all'||g.custom)return true;
 const easy=g.levels?.easy||[],hard=g.levels?.hard||[];
 if(['g19','g20'].includes(g.id))return db.difficulty==='easy'?easy.includes(w):db.difficulty==='hard'?!easy.includes(w):false;
 return db.difficulty==='easy'?easy.includes(w):db.difficulty==='hard'?hard.includes(w):!easy.includes(w)&&!hard.includes(w)
}
function pool(){return selected().map(g=>({...g,words:g.words.filter(w=>matches(w)&&levelMatches(g,w))})).filter(g=>g.words.length)}
function poolCount(){return new Set(pool().flatMap(g=>g.words.map(normal))).size}
function totalCount(){return new Set(groups().flatMap(g=>g.words.map(normal))).size}
function avatar(name,i){let letter=String(name||'?').trim().slice(0,1)||'?';return `<span class="avatar" style="--avatar:${colors[i%colors.length]}">${escapeHtml(letter)}</span>`}
function toast(s){toastEl.textContent=s;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2300)}
function go(p){phase=p;render();window.scrollTo({top:0,behavior:'instant'})}
function btn(label,action,cls='secondary',extra=''){return `<button class="${cls}" data-action="${action}" ${extra}>${label}</button>`}
const safe=escapeHtml;
function wordExplanation(description){return description?`<div class="word-explanation"><span>Что это значит</span><p>${safe(description)}</p></div>`:'';}
function setup(){
 if(db.mode==='solo')return soloSetup();
 const sg=selected(),count=poolCount(),n=db.players.length;
 return `<section class="hero"><div><h1>Кто из вас <span class="accent">шпион?</span></h1><p>Один не знает секретное слово. Попробуйте вычислить его раньше, чем он догадается.</p></div><div class="hero-stat"><strong>${format(totalCount())}</strong><span>слов и словосочетаний</span></div></section>
 ${modeSelector()}<div class="grid"><section class="panel"><div class="panel-head"><h2>Игроки</h2><span class="count">${n} / 30</span></div><div class="player-list">${db.players.map((name,i)=>`<div class="player-row">${avatar(name,i)}<input aria-label="Имя игрока ${i+1}" data-player="${i}" value="${safe(name)}" maxlength="30" placeholder="Игрок ${i+1}" autocomplete="off"><button class="icon-btn" data-action="remove-player" data-i="${i}" aria-label="Удалить игрока ${i+1}">×</button></div>`).join('')}</div>
 <form id="add-player" class="input-row"><input id="new-player" aria-label="Имя нового игрока" placeholder="Имя нового игрока" maxlength="30" autocomplete="off" ${n>=30?'disabled':''}><button class="secondary" ${n>=30?'disabled':''} type="submit">＋ Добавить</button></form><p class="hint">От 3 до 30 игроков. Имена можно изменить.</p></section>
 <div class="stack"><section class="panel"><div class="panel-head"><h2>Настройки раунда</h2></div><div class="settings">
 <div class="setting"><div><span>Количество шпионов</span><small>Тайная роль</small></div><div class="stepper">${btn('−','spies-minus','',db.spies<=1?'disabled aria-label="Уменьшить число шпионов"':'aria-label="Уменьшить число шпионов"')}<strong>${db.spies}</strong>${btn('+','spies-plus','',db.spies>=maxSpies()?'disabled aria-label="Увеличить число шпионов"':'aria-label="Увеличить число шпионов"')}</div></div>
 <div class="setting"><div><span>Время раунда</span><small>Для обсуждения</small></div><div class="stepper">${btn('−','minutes-minus','',db.minutes<=1?'disabled aria-label="Уменьшить время"':'aria-label="Уменьшить время"')}<strong>${db.minutes} м</strong>${btn('+','minutes-plus','',db.minutes>=30?'disabled aria-label="Увеличить время"':'aria-label="Увеличить время"')}</div></div>
 <div class="setting"><div><span>Подсказка шпиону</span><small>Показать название категории</small></div><button class="switch ${db.hint?'on':''}" role="switch" aria-checked="${db.hint}" aria-label="Подсказка шпиону" data-action="toggle-hint"></button></div>
 <div class="setting"><div><span>Сложность</span><small>Повседневные или редкие слова</small></div><select id="difficulty" aria-label="Сложность слов" style="max-width:170px;background:#121318;color:var(--text);border:1px solid var(--border);border-radius:10px;padding:8px 11px">${[['easy','Простая'],['medium','Средняя'],['hard','Сложная'],['all','Любая']].map(([v,l])=>`<option value="${v}" ${db.difficulty===v?'selected':''}>${l}</option>`).join('')}</select></div>
 <div class="setting"><div><span>Формат слов</span><small>Любые или короткие</small></div><select id="format" aria-label="Формат слов" style="max-width:170px;background:#121318;color:var(--text);border:1px solid var(--border);border-radius:10px;padding:8px 11px"><option value="all" ${db.format==='all'?'selected':''}>Любые</option><option value="single" ${db.format==='single'?'selected':''}>Одно слово</option><option value="phrase" ${db.format==='phrase'?'selected':''}>Фразы</option></select></div>
 </div></section>
 <section class="panel"><div class="panel-head"><h2>Категории</h2><span class="count">${sg.length} / ${groups().length}</span></div><div class="category-preview">${sg.slice(0,4).map(g=>`<div class="mini-group"><span>${safe(g.icon)}</span><span>${safe(g.name)}</span></div>`).join('') || '<p>Нет выбранных категорий.</p>'}</div><p style="font-size:14px;margin-bottom:12px">${format(count)} доступных слов и фраз</p>${btn('Выбрать категории / свои слова','library','secondary full')}</section></div></div>
 <section class="summary"><div><strong>Всё готово?</strong><p>${n} игр. · ${db.spies} шп. · ${db.minutes} мин · ${format(count)} слов и фраз</p><p id="setup-error" class="danger" role="alert"></p></div>${btn('Начать игру','start','primary',n<3||count===0?'disabled':'')}</section>`
}
function library(){
 const all=groups(),q=normal(libQuery);
 const filtered=all.filter(g=>(libTab==='all'||(libTab==='custom'&&g.custom)||(libTab==='selected'&&db.groups.includes(g.id)))&&(!q||normal(g.name).includes(q)));
 return `<section class="library-header"><div><h1>Категории</h1><p>${format(totalCount())} уникальных слов и фраз · ${all.length} категорий</p></div>${btn('＋ Своя категория','new-group','primary')}</section>
 <div class="library-controls"><input id="group-search" value="${safe(libQuery)}" placeholder="Поиск категории" aria-label="Поиск категории" autocomplete="off">${btn('Все обычные','select-all','ghost small')}${btn('Снять выбор','select-none','ghost small')}</div>
 <div class="tabs">${[['all','Все'],['selected','Выбранные'],['custom','Мои категории']].map(([v,l])=>`<button class="tab ${libTab===v?'active':''}" data-action="lib-tab" data-tab="${v}">${l}</button>`).join('')}</div>
 <div id="group-grid" class="groups">${groupCards(filtered)}</div>
 <div class="sticky-save"><div><strong id="lib-count">${selected().length} выбрано</strong><p id="lib-words">${format(poolCount())} слов с текущим фильтром</p></div>${btn('Готово','home','primary')}</div>`
}
function groupCards(items){return items.map(g=>`<section class="group-card ${db.groups.includes(g.id)?'active':''} ${g.adult?'adult-pack':''}"><button data-action="toggle-group" data-id="${safe(g.id)}" aria-pressed="${db.groups.includes(g.id)}" aria-label="${safe(g.name)}"><span class="check">${db.groups.includes(g.id)?'✓':''}</span><span class="group-icon">${safe(g.icon)}</span><span class="group-name">${safe(g.name)}</span><span class="group-details">${format(g.words.length)} слов и фраз${g.adult?' · Только 18+':g.id==='g22'?' · Простая сложность':''}</span></button>${btn(g.custom?'Редактировать':'Посмотреть слова','manage-group','manage',`data-id="${safe(g.id)}"`)}</section>`).join('')||'<p class="empty">Категории не найдены.</p>'}
function refreshLibraryList(){const q=normal(libQuery);document.querySelector('#group-grid').innerHTML=groupCards(groups().filter(g=>(libTab==='all'||(libTab==='custom'&&g.custom)||(libTab==='selected'&&db.groups.includes(g.id)))&&(!q||normal(g.name).includes(q))));document.querySelector('#lib-count').textContent=selected().length+' выбрано';document.querySelector('#lib-words').textContent=format(poolCount())+' слов с текущим фильтром';}
function chooseWord(){
 let pp=pool(),used=new Set(db.used),available=pp.map(g=>({...g,words:g.words.filter(w=>!used.has(normal(w)))})).filter(g=>g.words.length);
 if(!pp.length)return null;
 if(!available.length){const keys=new Set(pp.flatMap(g=>g.words.map(normal)));db.used=db.used.filter(w=>!keys.has(w));available=pp}
 const g=available[rand(available.length)],word=g.words[rand(g.words.length)];
 db.used.push(normal(word));save();return {group:g.name,groupId:g.id,word,description:WordDescriptions.describe(word,g)};
}
function begin(){
 clamp(); const players=db.players.map(p=>p.trim());const error=document.querySelector('#setup-error');
 if(players.length<3||players.some(p=>!p)){if(error)error.textContent='Укажите имена как минимум трёх игроков.';return}
 if(new Set(players.map(normal)).size!==players.length){if(error)error.textContent='У каждого игрока должно быть уникальное имя.';return}
 const secret=chooseWord();if(!secret){toast('Выберите категорию со словами.');return}
 db.players=players;save();
 const ids=players.map((_,i)=>i);
 round={players:[...players],spies:shuffled(ids).slice(0,db.spies),word:secret.word,group:secret.group,description:secret.description,hint:db.hint,idx:0,revealed:false,duration:db.minutes*60,remaining:db.minutes*60,deadline:null,starter:rand(players.length),voter:0,votes:[],choices:[],winner:null,reason:'',guess:null};
 go('role')
}
function progress(i,n,label){return `<div class="phase-meta"><span>${label}</span><span>${i} / ${n}</span></div><div class="progress"><b style="width:${100*i/n}%"></b></div>`}
function role(){
 let i=round.idx,n=round.players.length,isSpy=round.spies.includes(i);
 let card=round.revealed?(isSpy?`<div class="secret-card spy"><span class="symbol">🕶️</span><span class="label">Ваша роль</span><div class="secret">ШПИОН</div><p>${round.hint?'Категория: <strong>'+safe(round.group)+'</strong>. ':''}Не выдавайте себя. Угадайте секретное слово.</p></div>`:`<div class="secret-card"><span class="label">Ваше секретное слово</span><div class="secret">${safe(round.word)}</div>${wordExplanation(round.description)}<p>Категория: ${safe(round.group)}. Задавайте вопросы, не называя слово.</p></div>`):`<div class="secret-card hidden"><span class="symbol">🔒</span><div class="secret">Роль скрыта</div><p>Убедитесь, что никто не смотрит на экран.</p></div>`;
 return `<section class="round-view">${progress(i+1,n,'Раздача ролей')}<div class="center" style="margin-top:24px"><p>Передайте телефон</p><h1>${safe(round.players[i])}</h1></div>${card}${btn(round.revealed?(i===n-1?'Скрыть и начать раунд':'Скрыть и передать'):'Показать мою роль',round.revealed?'next-role':'reveal-role','primary role-button')}<p class="hint center">${round.revealed?'Запомните роль и обязательно скройте её.':'Только текущий игрок должен видеть свою роль.'}</p><div class="row-buttons">${btn('Завершить игру','abort','ghost')}</div></section>`
}
function left(){if(!round)return 0;return round.deadline===null?round.remaining:Math.max(0,Math.ceil((round.deadline-Date.now())/1000))}
function clock(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
function discussion(){const t=left();return `<section class="round-view"><div class="center"><h1>Найдите шпиона</h1><p style="margin-top:9px">Первым задаёт вопрос: <strong style="color:var(--text)">${safe(round.players[round.starter])}</strong></p></div><section class="panel timer-panel"><div class="timer-ring" id="timer-ring" style="--timer:${100*t/round.duration}%"><div class="timer-face"><div id="timer-text" class="time">${clock(t)}</div><small id="timer-status">${t===0?'Время вышло':round.deadline?'Раунд идёт':'Пауза'}</small></div></div><div class="timer-note center">Задавайте вопросы друг другу, но не произносите секретное слово.</div><div class="row-buttons" style="width:100%;margin:0">${btn(round.deadline?'Пауза':'Продолжить','pause','secondary',t===0?'disabled':'')}${btn('Голосование','begin-vote','primary')}</div></section>${btn('Шпион хочет угадать слово','guess','secondary full')}<p class="hint center">Если шпион угадает слово, он победит. Если ошибётся — победят мирные.</p><div class="row-buttons">${btn('Раскрыть роли','reveal-all','ghost')}${btn('Завершить игру','abort','ghost')}</div></section>`}
function updateTimer(){if(phase!=='discussion'||!round)return;const t=left(),el=document.querySelector('#timer-text');if(!el)return;el.textContent=clock(t);document.querySelector('#timer-ring').style.setProperty('--timer',(100*t/round.duration)+'%');if(t===0&&round.deadline!==null){round.deadline=null;round.remaining=0;render();toast('Время вышло! Пора голосовать.');}}
setInterval(updateTimer,200);
function pauseTime(){round.remaining=left();round.deadline=null}
function voteCover(){return `<section class="round-view">${progress(round.voter+1,round.players.length,'Голосование')}<div class="center" style="margin-top:24px"><p>Передайте телефон</p><h1>${safe(round.players[round.voter])}</h1></div><div class="secret-card hidden"><span class="symbol">🗳️</span><div class="secret">Тайное голосование</div><p>Выберите ${round.spies.length===1?'одного подозреваемого':round.spies.length+' подозреваемых'}. Другие игроки не должны видеть ваш выбор.</p></div>${btn('Голосовать','show-vote','primary role-button')}${btn('Отменить игру','abort','ghost full','style="margin-top:12px"')}</section>`}
function vote(){return `<section class="round-view">${progress(round.voter+1,round.players.length,'Голосование')}<div style="margin-top:23px"><h1>Кто шпион?</h1><p style="margin-top:8px">${safe(round.players[round.voter])}, выберите ${round.spies.length} из остальных игроков.</p></div><div class="vote-list">${round.players.map((name,i)=>i===round.voter?'':`<button class="vote-choice ${round.choices.includes(i)?'selected':''}" aria-pressed="${round.choices.includes(i)}" data-action="pick-vote" data-i="${i}">${avatar(name,i)}<span>${safe(name)}</span><span class="check">${round.choices.includes(i)?'✓':''}</span></button>`).join('')}</div>${btn('Подтвердить голос','submit-vote','primary role-button',round.choices.length!==round.spies.length?'disabled':'')}<p class="hint center">Выбрано ${round.choices.length} из ${round.spies.length}</p></section>`}
function tally(){
 const votes=Array(round.players.length).fill(0);round.votes.flat().forEach(i=>votes[i]++);
 const order=votes.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v),k=round.spies.length,top=order.slice(0,k),tie=order[k-1].v===order[k].v;
 round.tally=votes;
 const win=!tie&&top.every(x=>round.spies.includes(x.i));
 round.winner=win?'civil':'spy';
 round.reason=tie?'Ничья на границе голосования. Шпионы остались нераскрытыми.':win?'Мирные вычислили всех шпионов.':'Не все шпионы были вычислены.';
 go('result')
}
function guessView(){return `<section class="round-view"><div class="center"><h1>Последний шанс</h1><p style="margin-top:9px">Шпион, назовите секретное слово. Попытка одна.</p></div><form id="guess-form" class="panel" style="margin-top:23px"><div class="field" style="margin-top:0"><label for="guess-word">Ваш вариант</label><input id="guess-word" required maxlength="200" placeholder="Секретное слово или фраза" autocomplete="off"></div><button type="submit" class="primary full">Проверить ответ</button><p class="hint">Если ответ отличается только регистром или буквой ё, он будет принят.</p></form><div class="row-buttons">${btn('Вернуться к обсуждению','cancel-guess','ghost')}</div></section>`}
function result(){
 const win=round.winner==='civil',spy=round.winner==='spy',title=win?'Мирные победили!':spy?'Шпионы победили!':'Роли раскрыты';
 return `<section class="round-view"><div class="center"><div style="font-size:47px;margin:6px 0 11px">${win?'🎉':spy?'🕶️':'🔎'}</div><h1 class="result-title ${win?'accent':spy?'danger':''}">${title}</h1><p>${safe(round.reason)}</p></div><section class="panel result-card"><div class="phase-meta"><span>Секретное слово</span><span>${safe(round.group)}</span></div><div class="result-word">${safe(round.word)}</div>${wordExplanation(round.description)}${round.guess!==null?`<p style="margin-top:6px">Ответ шпиона: ${safe(round.guess)}</p>`:''}<div class="result-list">${round.players.map((name,i)=>`<div class="result-row">${avatar(name,i)}<div class="name"><strong>${safe(name)}</strong><span class="role-tag ${round.spies.includes(i)?'bad':''}">${round.spies.includes(i)?'Шпион':'Мирный'}</span></div>${round.tally?`<span class="result-votes">${round.tally[i]} голосов</span>`:''}</div>`).join('')}</div></section>${btn('Новый раунд','start','primary role-button')}<div class="row-buttons">${btn('Настройки игры','home','secondary')}</div></section>`
}
function render(){
 const f={setup,library,role,discussion,voteCover,vote,guess:guessView,result,soloRole:soloRoleView,soloChat:soloChatView,soloVote:soloVoteView,soloGuess:soloGuessView,soloResult:soloResultView}[phase]||setup;
 app.innerHTML=f();
}
function showModal(html){mc.innerHTML=html;if(!modal.open)modal.showModal()}
function closeModal(){if(modal.open)modal.close();mc.innerHTML=''}
function modalHead(title){return `<div class="modal-head"><h2>${title}</h2>${btn('×','close-modal','icon-btn','aria-label="Закрыть"')}</div>`}
function showHelp(){if(db.mode==='solo'&&phase!=='library'){soloHelp();return}showModal(modalHead('Как играть')+`<ol class="rules"><li><strong>Добавьте игроков.</strong> Выберите количество шпионов, время, категории и сложность. Простая сложность — повседневные знакомые слова. Свои категории доступны при любой сложности.</li><li><strong>Раздайте роли.</strong> Передавайте телефон по очереди. У мирных игроков одно слово, шпионы его не знают. Скрывайте карточку перед передачей.</li><li><strong>Обсуждайте.</strong> Каждый задаёт вопрос любому игроку. Не называйте слово, иначе шпион догадается.</li><li><strong>Голосуйте.</strong> Каждый тайно выбирает столько подозреваемых, сколько шпионов. Мирные побеждают, если лидеры голосования — все шпионы и нет ничьи на границе.</li><li><strong>Шанс шпиона.</strong> До голосования шпион может один раз назвать слово: верный ответ — его победа, неверный — победа мирных.</li></ol><p class="hint">Игра рассчитана на одну компанию и один телефон. Имена, настройки и свои слова сохраняются на этом устройстве.</p>${btn('Понятно','close-modal','primary full','style="margin-top:18px"')}`)}
function newGroup(){showModal(modalHead('Новая категория')+`<form id="new-group-form"><div class="field"><label for="custom-name">Название</label><input id="custom-name" required maxlength="45" placeholder="Например, наша компания"></div><div class="field"><label for="custom-words">Слова и фразы</label><textarea id="custom-words" required placeholder="По одному слову на строку&#10;Можно вставить целый список"></textarea><p class="hint">Слова можно разделять запятыми, точками с запятой или строками. Чтобы задать пояснение, напишите на одной строке: слово | пояснение.</p></div><p id="custom-error" class="invalid"></p><button type="submit" class="primary full">Создать категорию</button></form>`)}
function wordEntries(s){
 const m=new Map();
 for(const line of s.split(/\n+/)){
  if(line.includes('|')){const [w,...rest]=line.split('|'),word=w.trim(),description=rest.join('|').trim().slice(0,600);if(word&&word.length<=160)m.set(normal(word),{word,description});}
  else for(const word of line.split(/[,;]+/).map(x=>x.trim()).filter(x=>x&&x.length<=160))m.set(normal(word),{word,description:''});
 }
 return [...m.values()];
}
function wordsFrom(s){return wordEntries(s).map(e=>e.word)}
function customDescriptions(entries,existing={}){return Object.fromEntries([...Object.entries(existing||{}),...entries.filter(e=>e.description).map(e=>[normal(e.word),e.description])]);}
function manage(id){
 const g=groups().find(x=>x.id===id);if(!g)return;
 const title=safe(g.name); const custom=g.custom;
 showModal(modalHead(title)+`<p>${format(g.words.length)} слов и фраз. ${custom?'Редактируйте список ниже.':safe(g.description||'Встроенная категория.')}</p>${custom?`<form id="rename-group" class="input-row" data-id="${safe(id)}"><input id="rename-name" value="${safe(g.name)}" maxlength="45" required aria-label="Название категории"><button class="secondary" type="submit">Переименовать</button></form><form id="add-words" data-id="${safe(id)}"><div class="field"><label for="new-words">Добавить слова</label><textarea id="new-words" placeholder="Слово | пояснение (необязательно)" required></textarea></div><p class="hint">Можно дополнить описание существующего слова, указав его снова через |.</p><button class="primary full" type="submit">Добавить</button></form>`:''}
 <div class="field"><label for="word-search">Поиск по словам</label><input id="word-search" placeholder="Найти слово" data-id="${safe(id)}" autocomplete="off"></div><div class="word-list" id="word-list">${wordRows(g,'')}</div><p class="hint" id="word-list-hint">${g.words.length>120?'Показаны первые 120. Используйте поиск для остальных.':''}</p>
 ${custom?btn('Удалить категорию','delete-group','ghost full danger',`data-id="${safe(id)}" style="margin-top:14px"`):''}`)
}
function wordRows(g,q){const found=g.words.filter(w=>!q||normal(w).includes(normal(q)));return found.slice(0,120).map(w=>`<div class="word-row"><div class="word-entry"><strong>${safe(w)}</strong><small>${safe(WordDescriptions.describe(w,g))}</small></div>${g.custom?btn('×','delete-word','icon-btn',`data-id="${safe(g.id)}" data-word="${safe(w)}" aria-label="Удалить слово"`):''}</div>`).join('')||'<p class="empty">Слов пока нет.</p>'}
function confirmAction(title,message,action,extra=''){showModal(modalHead(title)+`<p>${safe(message)}</p><div class="row-buttons">${btn('Отмена','close-modal','secondary')}${btn('Подтвердить',action,'primary',extra)}</div>`)}
function active(){return ['role','discussion','voteCover','vote','guess','soloRole','soloChat','soloVote','soloGuess'].includes(phase)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
 const a=b.dataset.action, id=b.dataset.id,i=Number(b.dataset.i);
 switch(a){
 case 'home':if(active())confirmAction('Завершить раунд?','Текущая игра будет потеряна.','confirm-abort');else{round=null;go('setup')}break;
 case 'help':showHelp();break;
 case 'close-modal':closeModal();break;
 case 'remove-player':db.players.splice(i,1);save();render();break;
 case 'spies-minus':db.spies--;save();render();break;
 case 'spies-plus':db.spies++;save();render();break;
 case 'minutes-minus':db.minutes--;save();render();break;
 case 'minutes-plus':db.minutes++;save();render();break;
 case 'toggle-hint':db.hint=!db.hint;save();render();break;
 case 'library':libQuery='';libTab='all';go('library');break;
 case 'lib-tab':libTab=b.dataset.tab;render();break;
 case 'select-all':db.groups=groups().filter(g=>!g.adult).map(g=>g.id);save();refreshLibraryList();break;
 case 'select-none':db.groups=[];save();refreshLibraryList();break;
 case 'toggle-group':{
  const g=groups().find(x=>x.id===id);if(!g)return;
  if(g.adult&&!db.groups.includes(id)){confirmAction('Включить категорию 18+?','Интимная лексика, азартные игры, смерть, расчленение и тяжёлые травмы. Только для взрослых и не для слабонервных. В категории нет изображений.','enable-adult',`data-id="${safe(id)}"`);break;}
  db.groups=db.groups.includes(id)?db.groups.filter(x=>x!==id):[...db.groups,id];save();refreshLibraryList();break;
 }
 case 'enable-adult':if(groups().some(g=>g.id===id&&g.adult)&&!db.groups.includes(id)){db.groups.push(id);save()}closeModal();refreshLibraryList();break;
 case 'new-group':newGroup();break;
 case 'manage-group':if(groups().find(g=>g.id===id)?.adult&&!db.groups.includes(id)){confirmAction('Открыть список 18+?','Список содержит интимную лексику, слова о смерти и тяжёлых травмах. Только для взрослых.','view-adult',`data-id="${safe(id)}"`)}else manage(id);break;
 case 'view-adult':manage(id);break;
 case 'delete-group':confirmAction('Удалить категорию?','Все слова в этой категории будут удалены.','confirm-delete-group',`data-id="${safe(id)}"`);break;
 case 'confirm-delete-group':db.custom=db.custom.filter(g=>g.id!==id);db.groups=db.groups.filter(x=>x!==id);save();closeModal();render();toast('Категория удалена');break;
 case 'delete-word':{const g=db.custom.find(g=>g.id===id);if(!g)return;g.words=g.words.filter(w=>w!==b.dataset.word);if(g.descriptions)delete g.descriptions[normal(b.dataset.word)];save();refreshLibraryList();manage(id);toast('Слово удалено');break}
 case 'start':begin();break;
 case 'reveal-role':round.revealed=true;render();break;
 case 'next-role':round.revealed=false;if(round.idx<round.players.length-1){round.idx++;render()}else{round.deadline=Date.now()+round.duration*1000;go('discussion')}break;
 case 'pause':if(round.deadline)pauseTime();else if(round.remaining>0)round.deadline=Date.now()+round.remaining*1000;render();break;
 case 'begin-vote':pauseTime();round.voter=0;round.votes=[];round.choices=[];go('voteCover');break;
 case 'show-vote':round.choices=[];go('vote');break;
 case 'pick-vote':if(round.choices.includes(i))round.choices=round.choices.filter(x=>x!==i);else if(round.choices.length<round.spies.length)round.choices.push(i);else{toast('Сначала снимите один из выбранных голосов.');break}render();break;
 case 'submit-vote':if(round.choices.length!==round.spies.length)return;round.votes.push([...round.choices]);round.choices=[];if(++round.voter<round.players.length)go('voteCover');else tally();break;
 case 'guess':pauseTime();go('guess');break;
 case 'cancel-guess':go('discussion');break;
 case 'reveal-all':confirmAction('Раскрыть роли?','Раунд закончится без определения победителя.','confirm-reveal');break;
 case 'confirm-reveal':closeModal();round.winner=null;round.reason='Раунд завершён вручную.';go('result');break;
 case 'abort':confirmAction('Завершить игру?','Текущий раунд будет потерян.','confirm-abort');break;
 case 'confirm-abort':closeModal();round=null;go('setup');break;
 }
});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.matches('[data-player]')){db.players[Number(el.dataset.player)]=el.value;save();const avatar=el.parentElement.querySelector('.avatar');avatar.textContent=el.value.trim().slice(0,1)||'?';const error=document.querySelector('#setup-error');if(error)error.textContent=''}
 if(el.id==='group-search'){libQuery=el.value;refreshLibraryList()}
 if(el.id==='word-search'){const g=groups().find(g=>g.id===el.dataset.id);if(g){document.querySelector('#word-list').innerHTML=wordRows(g,el.value);const c=g.words.filter(w=>normal(w).includes(normal(el.value))).length;document.querySelector('#word-list-hint').textContent=c>120?'Показаны первые 120 из '+c+' совпадений.':''}}
});
document.addEventListener('change',e=>{if(['format','difficulty'].includes(e.target.id)){db[e.target.id]=e.target.value;save();render()}});
document.addEventListener('submit',e=>{
 const f=e.target;e.preventDefault();
 if(f.id==='add-player'){if(db.players.length>=30)return;const inp=document.querySelector('#new-player'),v=inp.value.trim()||'Игрок '+(db.players.length+1);if(db.players.some(p=>normal(p)===normal(v))){toast('Игрок с таким именем уже есть.');return}db.players.push(v);save();render();document.querySelector('#new-player')?.focus()}
 if(f.id==='new-group-form'){const name=document.querySelector('#custom-name').value.trim(),entries=wordEntries(document.querySelector('#custom-words').value),words=entries.map(e=>e.word),error=document.querySelector('#custom-error');if(!name||!words.length){error.textContent='Введите название и хотя бы одно слово до 160 символов.';return}if(groups().some(g=>normal(g.name)===normal(name))){error.textContent='Категория с таким названием уже есть.';return}const id='c'+Date.now()+Math.random().toString(36).slice(2,7);db.custom.push({id,name,icon:'✦',custom:true,words,descriptions:customDescriptions(entries)});db.groups.push(id);save();libTab='custom';libQuery='';closeModal();render();toast('Категория создана')}
 if(f.id==='add-words'){const g=db.custom.find(g=>g.id===f.dataset.id);if(!g)return;const existing=new Set(g.words.map(normal));const entries=wordEntries(document.querySelector('#new-words').value),add=entries.map(e=>e.word).filter(w=>!existing.has(normal(w)));g.words.push(...add);g.descriptions=customDescriptions(entries,g.descriptions);save();refreshLibraryList();manage(g.id);toast(add.length?'Добавлено: '+add.length:entries.some(e=>e.description)?'Пояснения сохранены':'Новых слов нет')}
 if(f.id==='rename-group'){const g=db.custom.find(g=>g.id===f.dataset.id);const name=document.querySelector('#rename-name').value.trim();if(!g||!name)return;if(groups().some(x=>x.id!==g.id&&normal(x.name)===normal(name))){toast('Такое название уже есть.');return}g.name=name;save();refreshLibraryList();manage(g.id);toast('Название обновлено')}
 if(f.id==='guess-form'){const guess=document.querySelector('#guess-word').value.trim();if(!guess)return;round.guess=guess;const win=normal(guess)===normal(round.word);round.winner=win?'spy':'civil';round.reason=win?'Шпион угадал секретное слово.':'Шпион не угадал секретное слово.';go('result')}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='role'&&round?.revealed){round.revealed=false;render()}if(document.hidden&&phase==='vote'&&round){round.choices=[];phase='voteCover';render()}});
modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
clamp();save();render();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});

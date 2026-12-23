'use strict';
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal'),mc=$('#modal-content'),header=$('#header'),notice=$('#toast');
const normal=Deck.key;
const safe=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const format=n=>Number(n).toLocaleString('ru-RU');
const plural=(n,a,b,c)=>n%100>=11&&n%100<=14?c:n%10===1?a:n%10>1&&n%10<5?b:c;
const {info:roleInfo,roles:special,modes:modeKeys}=window.SpyRules;
const totalRules=()=>db.roles.length+db.modes.length;
const marks={
 spy:'M3 11h18M6 10l2-7 4 1 4-1 2 7M10 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0zm11 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0zM10 16q2-2 4 0',
 play:'M7 4l13 8-13 8z',pause:'M8 5v14m8-14v14',check:'M4 13l5 5L20 6',
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',next:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M6 6l12 12M6 18 18 6',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-6 8-6t8 6',
 users:'M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21q0-6 8-6t8 6M17 3.5a4 4 0 0 1 0 7.3M19 15q3 1 3 5',
 time:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 8v5l3 2M9 1h6M19 6l2-2',
 history:'M3 4v6h6M3 10a9 9 0 1 1 1 7m8-10v6l3 2',
 level:'M3 20v-3h3v3zm7 0v-9h3v9zm7 0V4h3v16z',
 game:'M8 6h8c3 0 4 2 5 6l1 5q0 4-4 2l-3-3H9l-3 3q-4 2-4-2l1-5q1-6 5-6zM6 11h4m-2-2v4m7-1h.1m2-2h.1',
 book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1zm0 0v15',
 grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
 settings:'M10 2h4l.6 2.5 2 .9L19 4l2.4 3.7-1.6 2 .2 2.1 2 1.6-1.7 4-2.6-.3-1.6 1.4-.2 2.6-4.1.9-1.3-2.2-2.2-.5L6 20.5l-3-3 1.2-2.3-.7-2.1L1.5 12l.7-4.1 2.6-.3L6.2 6 6 3.8 10 2M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 sliders:'M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-6 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 layers:'M2 8l10-5 10 5-10 5-10-5zm0 4 10 5 10-5M2 16l10 5 10-5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2M12 17v.2',
 star:'M12 2l3 6.4 7 1-5 4.9 1.2 7L12 18l-6.2 3.3 1.2-7-5-4.9 7-1z',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6',phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 18h2',
 edit:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM15 5l4 4',
 save:'M5 21V4q0-2 2-2h10q2 0 2 2v17l-7-4z',
 lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2M7 10V7a5 5 0 0 1 10 0v3M12 15v2',
 eye:'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 eyeOff:'M2 3l20 18M4 8l-2 4q6 9 14 6M9 5q7-2 13 7l-2 3',
 trophy:'M6 3h12v5q0 7-6 7t-6-7zM6 5H2q0 6 5 6m11-6h4q0 6-5 6m-5 4v5m-5 1h10',
 vote:'M6 10l-3 4v7h18v-7l-3-4M3 14h18M8 6l5-4 4 5-5 4z',
 shield:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM8 12l3 3 5-6',
 masks:'M3 5q5-2 10 0v6q0 5-5 8-5-3-5-8zM6 9h1m3 0h1m-5 4q2 2 4 0M16 7l5 1v6q0 4-5 7l-3-2m3-8h2m-3 6q1-2 3-1',
 joker:'M4 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M6 19h12M6 16 3 7l6 3 3-7 3 7 6-3-3 9z',
 traitor:'M3 19 18 4l3-1-1 4L5 22zM4 12l8 8M3 3l6 2 1 4m5 5 5 5',
 double:'M2 4h13v13H2zm16 4h4v13H9v-1',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
 judge:'M6 6l4-4 9 9-4 4zM10 11 2 19m9 2h11',
 amnesiac:'M12 22v-4h3q2 0 2-2v-3h3l-2-5A8 8 0 1 0 5 15v6M9 7q2-3 4 0t-2 4m0 3v.2',
 bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zm1 3h4',
 trash:'M3 6h18M9 6V3h6v3m4 1-1 14H6L5 7m5 3v7m4-7v7',
 speaker:'M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q6 7 0 14',
 };
function icon(name,size=20){
 const d=marks[name]||marks[{detective:'search',civil:'user'}[name]]||marks.help;
 return '<svg class="ic ic-'+name+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
}
const KEY='shpion-2026-v1',built=window.BUILTIN_GROUPS,ordinary=built.filter(g=>!g.adult),newPacks=built.filter(g=>g.id.startsWith('x'));
const defaults={players:['Игрок 1','Игрок 2','Игрок 3','Игрок 4'],groups:ordinary.map(g=>g.id),custom:[],favorites:[],spies:1,seconds:300,timerEnabled:false,difficulty:'easy',format:'all',roles:[],modes:[],randomRule:false,randomPool:[],protocolLooks:false,cinemaLevel:'minimal',protocolPresets:[],spyLevel:'medium',sound:true,vibration:true,motion:true,avatars:[],theme:'noir',card:'plain',teams:[],history:[],scores:[],used:[]};
let db,loaded={};
try{loaded=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
db=Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,(Array.isArray(v)?Array.isArray(loaded[k]):typeof loaded[k]===typeof v)?loaded[k]:v]));
// Keep existing games' timer and hint settings when upgrading from 3.1.
if(typeof loaded.timerEnabled!=='boolean')db.timerEnabled=!!(loaded.seconds||loaded.minutes);
if(!loaded.spyLevel&&typeof loaded.hint==='boolean')db.spyLevel=loaded.hint?'medium':'hard';
if(!loaded.v3){
 if(!loaded.horrorPackV1)db.groups=db.groups.filter(id=>id!=='g23');
 if(ordinary.filter(g=>!g.id.startsWith('x')&&g.id!=='g22').every(g=>db.groups.includes(g.id)))db.groups=[...new Set([...db.groups,'g22',...newPacks.map(g=>g.id)])];
 if(Number.isFinite(loaded.minutes))db.seconds=loaded.minutes*60;
}
if(!loaded.horrorPackV2)db.groups=db.groups.filter(id=>id!=='g24');
db.horrorPackV2=true;
db.players=db.players.filter(p=>typeof p==='string').slice(0,30);
db.custom=db.custom.filter(g=>g&&typeof g.id==='string'&&g.id.startsWith('c')&&typeof g.name==='string'&&Array.isArray(g.words)).map(g=>({...g,custom:true,words:g.words.filter(w=>typeof w==='string')}));
const used=new Set(db.used.map(w=>loaded.v3?Deck.restore(w):normal(w)).filter(Boolean));
db.v3=true;
if(!SpyCinema.allowed(loaded.cinemaLevel))db.cinemaLevel=db.protocolLooks?'cinematic':'minimal';
loaded=null;
let page='home',activeTab='all',query='',toastTimer,ctx,wordPage=0,editId='',warnedSave=false;
const spyLevels={
 easy:['Лёгкий','Категория и косвенная подсказка'],
 medium:['Средний','Только название категории'],
 hard:['Сложный','Никаких подсказок']
};
const diffLabels={easy:'Простая',medium:'Средняя',hard:'Сложная',all:'Любая'};
const formatLabels={all:'Слова и фразы',single:'Одно слово',phrase:'Только фразы'};
const groups=()=>[...built,...db.custom],findGroup=id=>groups().find(g=>g.id===id);
const selected=()=>groups().filter(g=>db.groups.includes(g.id));
const maxSpies=()=>Math.min(5,Math.max(1,Math.floor((db.players.length-1)/2)));
const capacity=()=>Math.max(0,db.players.length-db.spies-1);
const canTraitor=()=>db.spies+1<=Math.floor(db.players.length/2);
const incompatibleWithLinks=['double','sleeper','agent','taboo','alarm'];
function unavailable(code,modes=db.modes,roles=db.roles){
 const protocolIssue=SpyProtocol.issue(code,modes,roles,db.players.length,db.spies);
 if(protocolIssue)return protocolIssue;
 const enabled=[...modes,...roles];
 let conflict;
 if(code==='reverse')conflict=enabled.find(id=>id!=='missions');
 else if(modes.includes('reverse')&&code!=='missions')conflict='reverse';
 else if(code==='links')conflict=enabled.find(id=>incompatibleWithLinks.includes(id));
 else if(modes.includes('links')&&incompatibleWithLinks.includes(code))conflict='links';
 if(conflict)return 'Сначала отключите «'+roleInfo[conflict][0]+'».';
 const ordinarySpies=db.spies-Number(modes.includes('sleeper')||code==='sleeper')-Number(modes.includes('agent')||code==='agent');
 if(code==='signal'&&ordinarySpies<2){
  if(modes.includes('agent'))return 'Отключите Двойного агента и выберите хотя бы двух шпионов.';
  if(modes.includes('sleeper'))return 'Нужны два обычных шпиона. Со Спящим выберите хотя бы трёх шпионов.';
  return db.players.length<5?'Нужно минимум 5 игроков и 2 шпиона.':'Выберите хотя бы двух шпионов в настройках раунда.';
 }
 if(code==='witness'&&ordinarySpies<1)return 'Свидетелю нужен хотя бы один обычный шпион.';
 if(modes.includes('signal')&&ordinarySpies<2)return 'Отключите «Тайный сигнал» или добавьте ещё одного шпиона.';
 if(roles.includes('witness')&&ordinarySpies<1)return 'Сначала отключите Свидетеля во вкладке «Особые роли».';
 if(code==='agent'){
  if(db.spies!==1)return 'Оставьте одного шпиона в настройках раунда.';
  if(modes.includes('sleeper'))return 'Сначала отключите Спящего шпиона.';
  if(modes.includes('misinfo'))return 'Сначала отключите «Ложную информацию».';
 }
 if(code==='sleeper'){
  if(modes.includes('agent'))return 'Сначала отключите Двойного агента.';
  if(roles.includes('double'))return 'Сначала отключите Двойника во вкладке «Особые роли».';
  if(db.spies===1&&modes.includes('misinfo'))return 'Отключите «Ложную информацию» или добавьте второго шпиона.';
 }
 if(code==='misinfo'){
  if(modes.includes('agent'))return 'Отключите Двойного агента. Он уже знает слово.';
  if(db.spyLevel==='hard')return 'Выберите лёгкий или средний уровень шпиона. На сложном нет подсказок.';
  if(modes.includes('sleeper')&&db.spies===1)return 'Отключите Спящего шпиона или добавьте второго шпиона.';
 }
 if(code==='double'&&modes.includes('sleeper'))return 'Сначала отключите Спящего шпиона во вкладке «Режимы».';
 if(code==='traitor'&&!canTraitor())return 'Увеличьте число игроков или уменьшите число шпионов.';
 if(special.includes(code)&&roles.length>=capacity())return 'Освободите место, отключив другую роль, или добавьте игрока.';
 return '';
}
function ruleLock(code){
 if(!db.randomRule)return unavailable(code);
 const reason=unavailable(code,[],[]);
 if(!reason&&['double','sleeper','shift'].includes(code)&&!selected().some(g=>{
  const pool=Deck.filtered(g,db.difficulty,db.format);
  return pool.some(e=>e.n!==pool[0].n);
 }))return 'Нужны два разных слова в одной выбранной категории с учётом фильтров.';
 return reason;
}
const possibleRules=()=>db.randomPool.filter(id=>!ruleLock(id));
const allFaces=Array.from({length:30},(_,i)=>i);
function alignAvatars(){
 const taken=new Set();
 const seats=db.players.map((_,i)=>{
  const id=db.avatars[i];
  if(!allFaces.includes(id)||taken.has(id))return null;
  taken.add(id);return id;
 });
 const free=allFaces.filter(id=>!taken.has(id));
 db.avatars=seats.map(id=>id??free.shift());
}
function sanitize(){
 alignAvatars();
 db.spies=Math.max(1,Math.min(maxSpies(),Math.floor(db.spies)||1));
 db.seconds=Math.max(30,Math.min(3600,Math.floor(db.seconds)||300));
 db.roles=[...new Set(db.roles)].filter(r=>special.includes(r)&&(r!=='traitor'||canTraitor())).slice(0,capacity());
 if(!Object.prototype.hasOwnProperty.call(spyLevels,db.spyLevel))db.spyLevel='medium';
 db.randomPool=[...new Set(db.randomPool)].filter(id=>modeKeys.includes(id)||special.includes(id));
 const enabled=[];
 for(const id of new Set(db.modes))if(modeKeys.includes(id)&&!unavailable(id,enabled))enabled.push(id);
 db.modes=enabled;
 db.protocolPresets=db.protocolPresets.filter(p=>p&&typeof p.name==='string'&&Array.isArray(p.modes)&&Array.isArray(p.roles)).slice(0,20);
 if(!Object.prototype.hasOwnProperty.call(diffLabels,db.difficulty))db.difficulty='easy';
 if(!Object.prototype.hasOwnProperty.call(formatLabels,db.format))db.format='all';
}
function save(){
 const previous=[...db.roles,...db.modes];sanitize();
 const removed=previous.filter(id=>!db.roles.includes(id)&&!db.modes.includes(id)&&roleInfo[id]);
 if(removed.length)toast('Из-за настроек отключено — '+removed.map(id=>roleInfo[id][0]).join(', '));
 try{localStorage.setItem(KEY,JSON.stringify(db))}catch{if(!warnedSave){toast('Не удалось сохранить данные на устройстве');warnedSave=true}}
}
function toast(text){
 notice.classList.remove('show');
 if(modal.open){
  let err=$('#modal-message');
  if(!err){err=document.createElement('p');err.id='modal-message';err.setAttribute('role','alert');mc.append(err)}
  err.textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>err.remove(),3300);return;
 }
 notice.textContent=text;notice.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>notice.classList.remove('show'),3100)}
function stopSounds(){if(ctx)SpyCinema.silence(ctx)}
function feedback(kind){
 if(document.hidden)return;
 if(db.vibration&&navigator.vibrate)try{navigator.vibrate(kind==='time'?[100,80,120]:(kind==='end'||kind.startsWith('win-'))?85:kind==='reveal'?18:9)}catch{}
 if(!db.sound)return;
 try{
  ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  SpyCinema.sound(ctx,kind);
 }catch{}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSounds()});
const button=(a,label,c='secondary',attr='')=>`<button type="button" class="${c}" data-action="${a}" ${attr}>${label}</button>`;
const sym=(a,i,label,attr='',c='sym')=>button(a,icon(i),c,`aria-label="${safe(label)}" title="${safe(label)}" ${attr}`);
const badge=n=>`<span class="badge">${n}</span>`;
const switcher=(a,on,label,attrs='')=>button(a,'','switch',`role="switch" aria-label="${safe(label)}" aria-checked="${!!on}" ${attrs}`);
function show(title,html,wide=false){
 mc.innerHTML=`<div class="modal-head"><h2 id="modal-heading">${safe(title)}</h2>${sym('close','close','Закрыть')}</div><div class="modal-body">${html}</div>`;
 modal.classList.toggle('wide',wide);if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function closePanel(){
 if(modal.open){
  modal.close();pull=null;modal.style.transform='';modal.classList.remove('pulled','pulling');
 }
 mc.innerHTML='';
}
// Only a deliberate downward drag on the sheet header dismisses it.
// Lists, forms, and private cards retain their regular touch handling.
let pull;
modal.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!e.target.closest('.modal-head')||e.target.closest('button')||innerWidth>580)return;
 pull={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0,animated:db.motion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches};
 e.target.closest('.modal-head').setPointerCapture(e.pointerId);
});
modal.addEventListener('pointermove',e=>{
 if(!pull||pull.id!==e.pointerId)return;
 const dy=e.clientY-pull.y;
 pull.distance=Math.abs(e.clientX-pull.x)>dy?0:dy;
 if(!pull.animated||(!modal.classList.contains('pulling')&&pull.distance<6))return;
 modal.classList.add('pulled','pulling');
 modal.style.transform='translateY('+Math.min(190,pull.distance*.8)+'px)';
});
function releaseSheet(e){
 if(!pull||e.pointerId!==pull.id)return;
 const dismiss=e.type==='pointerup'&&pull.distance>Math.min(100,modal.offsetHeight*.35);
 pull=null;
 modal.style.transform='';
 modal.classList.remove('pulling');
 if(dismiss)closePanel();
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])modal.addEventListener(ev,releaseSheet);
function showConfirm(title,text,a,attr='',yes='Подтвердить'){show(title,`<p>${safe(text)}</p><div class="btns">${button('close','Отмена','secondary')}${button(a,yes,'primary',attr)}</div>`)}
const logo='<svg class="logo" width="48" height="44" viewBox="0 0 48 44" fill="currentColor" aria-hidden="true"><path d="M11 16.8 15 5a3 3 0 0 1 4-2l5 2 6-2a3 3 0 0 1 3.6 2l3.8 11.6Q24 14 11 16.8Z"/><path d="M.8 22Q23 13 47 22c1 .5 1 1.4 0 1.7L24 25 1 23.7Q-.4 23.4.8 22Z"/><path d="m8 26 13 1.1q3-1.6 6 0L40 26l-2.7 6.1Q29 36 26 29.8q-2-2-4 0Q19 36 11 32Z"/><path d="M5 30 18 37l4 5L8 38l2-2Zm38 0-5 6 2 2-14 4 4-5Z"/></svg>';
function nav(){
 const home=page==='home',playing=page==='round';
 document.documentElement.dataset.screen=page;
 delete document.documentElement.dataset.private;
 const brand=home?button('studio','<span class="osw-mark" aria-hidden="true"></span>OSW','studio-mark','aria-label="Заставка Obsidian Software Works"')
  :button('home',icon('back',20)+'<b>ШПИОН</b>','brand','aria-label="Шпион, на главную"');
 const tools=[...(!playing?[['history','history','История']]:[]),['help','book','Правила'],['preferences','settings','Настройки']];
 header.innerHTML=`<div class="wrap bar">${brand}<div class="tools">${tools.map(([action,mark,name])=>button(action,icon(mark,20)+'<span>'+name+'</span>','head-action',`aria-label="${name}" title="${name}"`)).join('')}</div></div>`;
}
function navigate(id){
 window.SpyFinale?.stop();closePanel();if(page==='round'&&id!=='round')window.RoundGame?.destroy();
 if(id==='library'){query='';activeTab='all'}
 page=id;nav();render(true);window.scrollTo(0,0);
}
function renderRound(html){
 if(page!=='round'){page='round';nav()}
 app.setAttribute('class','wrap round-host');app.innerHTML=html;
 document.documentElement.toggleAttribute('data-private',!!app.querySelector('.rg-open'));window.scrollTo(0,0);
}
function render(enter=false){
 app.className='wrap screen-'+page;
 if(page==='home'){
  const opened=enter?[]:Array.from(app.querySelectorAll('details.setup[open]'),el=>el.id);
  app.innerHTML=home();
  for(const id of opened){const panel=document.getElementById(id);if(panel)panel.open=true}
 }
 else if(page==='library')app.innerHTML=library();
 else if(page==='history')app.innerHTML=historyPage();
 if(enter)app.firstElementChild?.classList.add('enter');

}
const clock=s=>[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');
function avatarArt(id){return SpyArt.photo(id)}
function portrait(i){return avatarArt(db.avatars[i]??i)}
let avatarSeat=-1;
function chooseAvatar(i){
 avatarSeat=i;
 const choices=allFaces.map(id=>{
  const assigned=db.avatars.indexOf(id);
  const label=assigned<0?'Аватар '+(id+1):'Аватар игрока '+db.players[assigned];
  return button('pick-avatar',avatarArt(id)+(id===db.avatars[i]?icon('check',15):''),'avatar-choice',`data-i="${id}" aria-label="${safe(label)}" aria-pressed="${id===db.avatars[i]}"`);
 }).join('');
 show('Выберите аватар',`<p class="avatar-name">${safe(db.players[i]||'Игрок '+(i+1))}</p><div class="avatar-palette">${choices}</div><p class="avatar-hint">Если выбрать занятый портрет, игроки обменяются аватарами.</p>`);
}
function playerRows(){
 return db.players.map((p,i)=>`<div class="player-row">
  ${button('avatar',portrait(i),'change-avatar',`data-i="${i}" aria-label="Выбрать аватар для ${safe(p)}"`)}
  <input data-player="${i}" value="${safe(p)}" maxlength="30" aria-label="Имя игрока ${i+1}" placeholder="Имя игрока" autocomplete="off" spellcheck="false">
  ${sym('edit-player','edit','Изменить имя',`data-i="${i}"`)}
  ${sym('remove','close','Убрать игрока',`data-i="${i}"`)}</div>`).join('');
}
function spyCount(){
 const step=(by,mark,verb,disabled)=>button('step',icon(mark,17),'',`aria-label="${verb} число шпионов" data-key="spies" data-dir="${by}" ${disabled?'disabled':''}`);
 return `<div class="stepper">${step(-1,'minus','Уменьшить',db.spies<=1)}<b>${db.spies}</b>${step(1,'plus','Увеличить',db.spies>=maxSpies())}</div>`;
}
const setting=(i,label,right)=>`<div class="setting"><span>${icon(i,20)}${label}</span>${right}</div>`;
const linkSetting=(i,label,a,val)=>`<button class="setting linked" data-action="${a}"><span>${icon(i,20)}${label}</span><b>${safe(val)}${icon('next',16)}</b></button>`;
function rulesPanel(){
 const reverse=!db.randomRule&&db.modes.includes('reverse');
 return `${reverse?setting('lock','Знаток','<b>1 игрок</b>'):setting('spy','Шпионы',spyCount())}
 ${setting('time','Таймер',`<div class="timer-tools">${button('duration',(db.timerEnabled?clock(db.seconds):'Без лимита')+icon('down',15),'duration','aria-label="Время раунда, '+(db.timerEnabled?clock(db.seconds):'без лимита')+'"')}${switcher('timer-toggle',db.timerEnabled,'Таймер')}</div>`)}
 ${linkSetting('level','Сложность слов','filters',diffLabels[db.difficulty])}
 ${reverse?'':linkSetting('bulb','Уровень шпиона','hint',spyLevels[db.spyLevel][0])}`;
}
function roundSummary(){
 return (!db.randomRule&&db.modes.includes('reverse')?'Знаток':db.spies+' '+plural(db.spies,'шпион','шпиона','шпионов'))+' · '+(db.timerEnabled?clock(db.seconds):'без таймера');
}
function updateSetup(){
 $('#options').innerHTML=rulesPanel();
 $('#round-summary').textContent=roundSummary();
 $('#mode-summary').textContent=modeSummary();
}
function modeSummary(){return db.randomRule?'Случайно':totalRules()?'Включено '+totalRules():'Классика'}
function available(){
 return Deck.count(selected(),db.difficulty,db.format);
}
function facesPreview(){
 return db.players.slice(0,4).map((_,i)=>portrait(i)).join('')+(db.players.length>4?`<small>+${db.players.length-4}</small>`:'');
}
function home(){
 const n=available(),count=selected().length;
 return `<section class="banner">
   <h1>ШПИОН</h1>
   <div class="intro"><span>${icon('users',17)}3–30 игроков</span><i></i><span>${icon('phone',16)}Один телефон</span></div>
 </section>
 <div class="ops-menu">
  <div class="launch-area">${button('start',icon('play',23)+'<span>Начать игру</span>'+icon('arrow',23),'primary launch')}</div>
  <p id="problem" role="alert"></p>
  <details class="setup" id="team-setup">
   <summary class="menu-line">${icon('users',21)}<strong>Игроки <em>${db.players.length}</em></strong><span class="faces-preview" aria-hidden="true">${facesPreview()}</span>${icon('down',18)}</summary>
   <section class="players">
    <div class="panel-head"><h2>Состав</h2>${button('teams',icon('save',17)+'Сохранённые','text-btn')}</div>
    <div class="roster">${playerRows()||'<p class="empty">Добавьте хотя бы трёх игроков</p>'}</div>
    <form id="add-player" class="inline"><input maxlength="30" placeholder="${db.players.length>=30?'Максимум 30 игроков':'Имя игрока'}" id="new-player" aria-label="Имя нового игрока" autocomplete="off" ${db.players.length>=30?'disabled':''}><button class="add" type="submit" ${db.players.length>=30?'disabled':''}>${icon('plus',18)} Добавить</button></form>
    ${button('fold','Готово','secondary full')}
   </section>
  </details>
  ${button('library',icon('grid',21)+'<strong>Категории</strong><span>'+count+' из '+groups().length+'</span>'+icon('next',18),'menu-line')}
  ${button('roles',icon('masks',21)+'<strong>Режимы и роли</strong><span id="mode-summary">'+modeSummary()+'</span>'+icon('next',18),'menu-line')}
  <details class="setup" id="round-setup">
   <summary class="menu-line">${icon('sliders',21)}<strong>Раунд</strong><span id="round-summary">${roundSummary()}</span>${icon('down',18)}</summary>
   <section id="options" class="options">${rulesPanel()}</section>
   ${button('fold','Готово','secondary full')}
  </details>
  <button class="word-stat" data-action="filters">${icon('layers',16)}<span>${format(n)} ${plural(n,'вариант','варианта','вариантов')} · ${diffLabels[db.difficulty].toLowerCase()} сложность</span>${icon('next',15)}</button>
 </div>`;
}
function checkPlayers(){
 if(db.players.length<3)return 'Для старта нужны хотя бы 3 игрока.';
 if(db.players.some(w=>!w.trim()))return 'Заполните все имена игроков.';
 if(new Set(db.players.map(normal)).size!==db.players.length)return 'Для каждого игрока нужно своё имя.';
 return '';
}
function start(){
 let reason=checkPlayers();
 if(reason){if(page!=='home')navigate('home');$('#team-setup').open=true;$('#problem').textContent=reason;toast(reason);return}
 let randomId='';
 if(db.randomRule){
  const pool=possibleRules();
  if(!pool.length){
   rolesView('modes');
   toast('Отметьте хотя бы один доступный режим или роль для случайного выбора.');return;
  }
  randomId=pool[Math.floor(Math.random()*pool.length)];
 }
 const modes=randomId?(modeKeys.includes(randomId)?[randomId]:[]):[...db.modes];
 const roles=randomId?(special.includes(randomId)?[randomId]:[]):[...db.roles];
 const has=id=>modes.includes(id);
 const roll=has('chaos')||has('alarm')?Math.random():1;
 const surprise=has('chaos')&&roll<0.03;
 const alarm=has('alarm')&&!surprise&&roll<(has('chaos')?0.06:0.03);
 const misleading=!surprise&&!alarm&&has('misinfo')&&Math.random()<0.20;
 // Only an all-spy prank has no real word. Its cover is not consumed.
 const chosen=Deck.draw(selected(),db.difficulty,db.format,surprise?new Set(used):used,roles.includes('double')||has('sleeper')||has('shift'));
 if(!chosen){
  const who=has('shift')?'смены слова':has('sleeper')?'Спящего шпиона':'Двойника';
  show('Проверьте словарь',`<p>${available()?'Для '+who+' нужны два разных слова в одной из выбранных категорий.':'С текущими настройками нет доступных слов. Выберите категории или измените фильтр.'}</p><div class="btns">${button('filters','Фильтры')}${button('library','Категории','primary')}</div>`);return;
 }
 const source=findGroup(chosen.groupId);
 if(has('shift')){
  const alternates=Deck.filtered(source,db.difficulty,db.format).filter(e=>e.n!==normal(chosen.word)&&!used.has(e.n));
  if(alternates.length){
   chosen.decoy=alternates[Math.floor(Math.random()*alternates.length)].word;
   chosen.decoyDescription=source.explain?.(chosen.decoy)||WordDescriptions.describe(chosen.decoy,source);
  }
 }
 if(!surprise&&!alarm&&has('sleeper')){
  const pool=Deck.filtered(source,db.difficulty,db.format);
  chosen.decoy=SpyAlternatives.similar(chosen.word,source,pool)||chosen.decoy;
  chosen.decoyDescription=WordDescriptions.describe(chosen.decoy,source);
 }
 const trueClue=db.spyLevel==='easy'?SpyClues.hint(chosen.word,source,chosen.description):'';
 let clue=trueClue,spyGroup=chosen.group;
 if(misleading&&db.spyLevel==='easy')clue=SpyAlternatives.falseClue(chosen.word,source,chosen.description,trueClue);
 if(misleading&&db.spyLevel==='medium'){
  const answer=normal(chosen.word);
  const other=ordinary.filter(g=>normal(g.name)!==normal(chosen.group)&&!normal(g.name).includes(answer)&&!Deck.filtered(g,'all','all').some(e=>e.n===answer));
  if(other.length)spyGroup=other[Math.floor(Math.random()*other.length)].name;
 }
 const links=has('links')&&!surprise?SpyLinks.make(chosen.word,source,chosen.description,db.players.length-db.spies):[];
 if(!links){
  used.delete(normal(chosen.word));
  show('Не хватает ассоциаций','<p>Для этого слова не нашлось разных подсказок на всю компанию. Выберите другую категорию или добавьте пояснения к своим словам.</p><div class="btns">'+button('close','Закрыть')+button('library','Категории','primary')+'</div>');return;
 }
 const taboo=has('taboo')&&!surprise?SpyAssociations.taboo(chosen.word,source,chosen.description):[];
 const alternateTaboo=taboo.length&&chosen.decoy?SpyAssociations.taboo(chosen.decoy,source,chosen.decoyDescription):[];
 if(surprise)Object.assign(chosen,{word:'',description:'',decoy:'',decoyDescription:''});
 window.SpyFinale?.stop();closePanel();db.players=db.players.map(p=>p.trim());db.used=Array.from(used,Deck.serialize);save();
 const reverse=has('reverse'),tracked=reverse?['knower']:['spy','agent','sleeper'];
 const recent=db.history.filter(r=>!r?.surprise&&!r?.alarm&&Array.isArray(r?.players)&&Array.isArray(r.roles)&&r.roles.includes('knower')===reverse)
  .slice(0,5).map(r=>r.players.filter((_,i)=>tracked.includes(r.roles[i])));
 RoundGame.start({...chosen,shiftClue:has('shift')&&db.spyLevel==='easy'?SpyClues.hint(chosen.decoy,source,chosen.decoyDescription):'',players:[...db.players],spies:db.spies,recent,spyLevel:db.spyLevel,clue,trueClue,spyGroup,seconds:db.timerEnabled?db.seconds:0,roles,modes,randomId,links,surprise,alarm,misleading,taboo,alternateTaboo});
}
function useShiftWord(word){used.add(normal(word));db.used=Array.from(used,Deck.serialize);save()}
function recordRound({players,roles,winners,title,reason,word,group,surprise=false,alarm=false,notes=[]}){
 const entry={players:[...players],roles:[...roles],winners:[...winners],title,reason,word,group,time:Date.now(),adult:built.some(g=>g.adult&&g.name===group),surprise,alarm,notes};
 db.history=[entry,...db.history].slice(0,100);
 if(winners.length)players.forEach((name,i)=>{
  let record=db.scores.find(r=>normal(r.name)===normal(name));
  if(!record){record={name,games:0,wins:0};db.scores.push(record)}
  record.name=name;record.avatar=db.avatars[i];record.games++;if(winners.includes(i))record.wins++;
 });
 save();
}
function historyPage(){
 const scores=[...db.scores].sort((a,b)=>b.wins-a.wins||a.games-b.games||a.name.localeCompare(b.name,'ru'));
 return `<div class="page-head"><div><h1>История</h1><p>За каждую победу игрок получает одно очко.</p></div>${button('reset-ask','Сбросить','ghost',db.history.length||db.scores.length?'':'disabled')}</div>
 <div class="history-layout"><section class="panel"><div class="panel-head"><h2>${icon('trophy',23)}Счёт игроков</h2></div>
 ${scores.length?`<div class="scoreline head"><span>Игрок</span><span>Игр</span><span>Очки</span></div>${scores.map((s,i)=>`<div class="scoreline"><span>${avatarArt(s.avatar??i)}${safe(s.name)}</span><span>${s.games}</span><b>${s.wins}</b></div>`).join('')}`:'<p class="empty">Счёт появится после первой победы.</p>'}
 </section><section class="panel"><div class="panel-head"><h2>${icon('history',22)}Последние раунды</h2></div>
 ${db.history.map((r,i)=>`<button class="match" data-action="recap" data-i="${i}"><span><strong>${safe(r.title)}</strong><small>${safe(r.surprise?'Розыгрыш':r.adult?'Слово скрыто · 18+':r.word)} · ${r.players.length} ${plural(r.players.length,'игрок','игрока','игроков')}</small></span><time>${new Date(r.time).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</time>${icon('next',16)}</button>`).join('')||'<p class="empty">Здесь сохранятся результаты последних 100 раундов.</p>'}
 </section></div><div class="center">${button('home','К игре '+icon('arrow'),'primary')}</div>`;
}
function recap(i){
 const r=db.history[i];if(!r)return;
 show(r.title,`<h3>${r.surprise?'Слова не было':safe(r.word)}</h3><p>${r.surprise?'':safe(r.group)+' · '}${safe(r.reason)}</p>${(r.notes||[]).map(t=>`<p class="spaced">${safe(t)}</p>`).join('')}<div class="recap">${r.players.map((name,j)=>`<div class="item"><b>${safe(name)}</b><span>${safe(roleInfo[r.roles[j]]?.[0])}${r.winners.includes(j)?'<b class="accent"> +1</b>':''}</span></div>`).join('')}</div>`);
}
function ruleDetails(id,control=false,open=false){
 const [title,short,rule,example,mark]=roleInfo[id],mode=modeKeys.includes(id);
 const random=id==='random';
 const active=random?db.randomRule:(db.randomRule?db.randomPool:mode?db.modes:db.roles).includes(id);
 const reason=control&&!random&&(!active||db.randomRule)?ruleLock(id):'';
 const toggleControl=!control?'':random?switcher('random-rule',active,title):
  switcher(mode?'toggle-mode':'toggle-role',active,title,`data-${mode?'mode':'role'}="${id}" ${reason&&!active?'disabled':''}`);
 return `<section class="rule-option ${control&&active?'selected-rule':''}" data-rule="${id}">
 <div class="rule-top">${window.SpyArt?.has(id)?SpyArt.tile(id):icon(mark||id,20)}<b>${title}</b>${toggleControl}</div>
 <p>${short}</p>${reason?`<small class="rule-lock">${reason}</small>`:''}
 <details ${open?'open':''}><summary>Правила и пример ${icon('down',15)}</summary>
 ${rule.split('\n').map(part=>`<p>${safe(part)}</p>`).join('')}<div class="rule-example"><b>Пример</b>${safe(example)}</div></details></section>`;
}
let rulesTab='modes';
function rolesView(tab=rulesTab,preserve=false){
 const top=preserve?modal.scrollTop:0;
 const opened=preserve?Array.from(mc.querySelectorAll('.rule-option details[open]'),el=>el.parentElement.dataset.rule):[];
 rulesTab=tab;
 const list=tab==='roles'?special:modeKeys;
 const checked=ids=>db.randomRule?db.randomPool.filter(id=>ids.includes(id)).length:ids===special?db.roles.length:db.modes.length;
 const tabs=[['modes','Режимы',checked(modeKeys)],['roles','Особые роли',checked(special)]];
 const availableCount=db.randomRule?possibleRules().length:0;
 show('Режимы и роли',`${button('protocol-presets','Мои режимы · конструктор','secondary full')}
 ${ruleDetails('random',true,opened.includes('random'))}
 <p class="rule-caption">Протокол хаоса: до двух новых правил. Смена слова действует отдельно. С одной особой ролью от шести игроков доступно одно новое правило.</p>
 ${db.randomRule?`<p class="rule-caption random-caption">${db.randomPool.length?'Доступно для выбора '+availableCount+' из '+db.randomPool.length+'.':'Выберите хотя бы один режим или роль ниже.'} Выпадет один вариант. Ручные настройки сохранены.</p>`:''}
 <div class="rule-tabs">${tabs.map(([id,text,count])=>button('rules-tab',text+(count?' · '+count:''),'pill',`data-tab="${id}" aria-pressed="${tab===id}"`)).join('')}</div>
 ${tab==='roles'&&!db.randomRule?`<p class="rule-caption">${db.modes.includes('reverse')?'В режиме «Всё наоборот» играют Знаток и Искатели.':'Выбрано '+db.roles.length+' из '+capacity()+'. В игре должен остаться хотя бы один обычный мирный.'}</p>`:''}
 ${list.map(id=>(tab==='modes'&&id==='sleeper'?'<h3 class="rule-section">Вместо обычного шпиона</h3>':tab==='modes'&&id==='missions'?'<h3 class="rule-section">Дополнительные правила</h3>':'')+ruleDetails(id,true,opened.includes(id))).join('')}
 <div class="btns rule-footer">${button('classic','Отключить всё','ghost',db.randomRule||db.randomPool.length||totalRules()?'':'disabled')}${button('close','Готово','primary')}</div>`);
 modal.scrollTop=top;
}
function protocolPresets(){
 const nameList=list=>list.map(id=>roleInfo[id]?.[0]).filter(Boolean).join(', ')||'Классика';
 show('Конструктор режимов',`<p>Выберите правила и роли в обычных вкладках, затем сохраните комбинацию. Ограничения проверяются при включении и загрузке. Категории, игроки и таймер не изменяются.</p>
 <div class="item"><div><b>Текущий набор</b><small>${safe(db.randomRule?'Случайный выбор':nameList([...db.modes,...db.roles]))}</small></div></div>
 <form id="protocol-save" class="inline"><input id="protocol-name" required maxlength="35" placeholder="Название" aria-label="Название режима"><button type="submit" class="primary" ${db.randomRule||db.protocolPresets.length>=20?'disabled':''}>Сохранить</button></form>
 ${db.protocolPresets.map((p,i)=>`<div class="item protocol-preset"><div><b>${safe(p.name)}</b><small>${safe(nameList([...p.modes,...p.roles]))}</small></div><div class="btns">${button('protocol-load','Выбрать','secondary',`data-i="${i}"`)}${sym('protocol-delete','trash','Удалить',`data-i="${i}"`)}</div></div>`).join('')}
 ${button('roles','К правилам','secondary full')}`);
}
function loadProtocol(i){
 const p=db.protocolPresets[i];if(!p)return;
 const modes=[],roles=[];
 for(const id of [...p.modes,...p.roles]){
  const issue=unavailable(id,modes,roles);
  if(issue||(!modeKeys.includes(id)&&!special.includes(id))){toast(issue||'Правило недоступно');return}
  (modeKeys.includes(id)?modes:roles).push(id);
 }
 db.modes=modes;db.roles=roles;db.randomRule=false;save();render();rolesView('modes');toast('Режим загружен');
}
function chooseSpyLevel(){
 const examples={easy:'«Животные» и «Опасное животное»',medium:'«Животные»',hard:'Только роль «Шпион»'};
 show('Сложность для шпиона',`<p class="rule-caption">Что увидит шпион, если загадано слово «крокодил»?</p><div class="level-picker">${Object.entries(spyLevels).map(([v,[label,note]])=>
  button('spy-level',`<span><b>${label}</b><small>${note}</small><small class="level-example">${examples[v]}</small></span><i>${v===db.spyLevel?icon('check',16):''}</i>`,'level-choice',`data-val="${v}" aria-pressed="${v===db.spyLevel}"`)).join('')}</div>`);
}
function duration(){
 show('Время раунда',`<div class="pills">${[0,60,180,300,600,900].map(v=>button('preset',v?v/60+' мин':'Без таймера','pill',`data-i="${v}" aria-pressed="${v===(db.timerEnabled?db.seconds:0)}"`)).join('')}</div>
 <form id="timer-form"><div class="inline"><label>Минуты<input type="number" inputmode="numeric" min="0" max="60" required id="mins" value="${Math.floor(db.seconds/60)}"></label><label>Секунды<input type="number" inputmode="numeric" min="0" max="59" required id="secs" value="${db.seconds%60}"></label></div><p>От 30 секунд до 60 минут.</p><button class="primary full">Установить</button></form>`);
}
function filters(){
 const opts=(k,o)=>Object.entries(o).map(([v,l])=>button('set-filter',l,'pill',`data-key="${k}" data-val="${v}" aria-pressed="${db[k]===v}"`)).join('');
 show('Слова для раунда',`<h3>Сложность</h3><div class="pills">${opts('difficulty',diffLabels)}</div>
 <h3>Формат</h3><div class="pills">${opts('format',formatLabels)}</div>
 <p>Доступно слов и фраз — <strong>${format(available())}</strong>. Свои слова доступны при любой сложности.</p>
 <div class="btns">${button('library','Категории')}${button('close','Готово','primary')}</div>`);
}
function teams(){
 show('Составы игроков',`<p>Текущий состав сохраняется на этом устройстве. Для разных компаний можно сохранить отдельные списки.</p>
 <form id="save-team" class="inline"><input id="team-name" maxlength="40" placeholder="Название компании" aria-label="Название компании" required><button class="primary">Сохранить</button></form>
 ${db.teams.map((t,i)=>`<div class="item"><button class="team" data-action="use-team" data-i="${i}"><b>${safe(t.name)}</b><small>${safe(t.players.join(', '))}</small></button>${sym('remove-team','trash','Удалить состав',`data-i="${i}"`)}</div>`).join('')}`);
}
const themes={noir:'Нуар',violet:'Ирис',lime:'Лайм',blue:'Лёд',orange:'Янтарь'},backs={plain:'Классика',grid:'Сетка',lines:'Полосы'};
function applyDesign(){
 document.documentElement.dataset.theme=Object.prototype.hasOwnProperty.call(themes,db.theme)?db.theme:'noir';
 document.documentElement.dataset.motion=db.motion?'on':'off';
 document.documentElement.dataset.protocol=db.protocolLooks?'on':'off';
 document.documentElement.dataset.cinema=SpyCinema.levelFor(db);
 document.documentElement.dataset.card=backs[db.card]?db.card:'plain';
}
function designChoices(k,options){
 return '<div class="pills design-pills">'+Object.entries(options).map(([v,label])=>button('design','<i aria-hidden="true"></i>'+label,'pill',`data-key="${k}" data-val="${v}" aria-pressed="${v===db[k]}"`)).join('')+'</div>';
}
function preferences(){
 show('Настройки приложения',`<h3>Цвет темы</h3>${designChoices('theme',themes)}<h3>Рубашка карточки</h3>${designChoices('card',backs)}
 <h3>Уровень эффектов</h3><div class="cine-levels">${Object.entries(SpyCinema.levels).map(([v,label])=>button('cinema-level','<b>'+label+'</b><small>'+({minimal:'Портреты ролей и короткий финал',cinematic:'Расшифровка, дождь и длинный финал',max:'Дождь, туман, VHS и расширенная анимация'})[v]+'</small>','cine-level',`data-val="${v}" aria-pressed="${v===SpyCinema.levelFor(db)}"`)).join('')}</div>
 <p class="hint">Эффекты не влияют на роли, время или правила. Звук и движение выключаются отдельно.</p>
 <div class="item"><div><b>Анимации</b><small>${window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'Движение ограничено в настройках устройства':'Заставка студии, карточки и финальная сцена'}</small></div>${switcher('motion',db.motion,'Анимации')}</div>
 <div class="item"><div><b>Звуки</b><small>Нажатия, раздача, таймер и итог</small></div>${switcher('sound',db.sound,'Звуки')}</div>
 <div class="item"><div><b>Вибрация</b><small>${typeof navigator.vibrate==='function'?'Короткий отклик во время игры':'Недоступна в этом браузере'}</small></div>${switcher('vibration',db.vibration&&!!navigator.vibrate,'Вибрация',navigator.vibrate?'':'disabled')}</div>
 <p class="spaced">Слова из выбранных категорий повторяются только после исчерпания доступного набора.</p>
 ${button('close','Готово','primary full')}`);
}
function help(){
 show('Как играть',`<ol class="guide"><li><b>Подготовьте компанию.</b> Откройте «Игроки» и впишите имена 3–30 участников. Чтобы сменить портрет, нажмите на него. Выберите категории и число шпионов. Таймер можно выключить. По возможности игра назначает каждого шпионом не чаще двух раз за пять раундов.</li>
 <li><b>Передавайте телефон по кругу.</b> Удерживайте кнопку до открытия карточки, запомните роль и нажмите «Скрыть и передать». Мирные видят слово с пояснением. Шпион получает подсказки в зависимости от выбранного уровня. При сворачивании игры карточка закроется.</li>
 <li><b>Задавайте друг другу вопросы.</b> Кто-то отвечает слишком общо? Возможно, это шпион. Не произносите загаданное слово и не читайте определение. Шпион может сделать одну догадку до голосования.</li>
 <li><b>Голосуйте по очереди.</b> Выберите столько подозреваемых, сколько шпионов. Мирные побеждают, если выявлены все шпионы. При ничьей за решающие места пройдёт повторный тур. В классической игре при второй ничьей побеждают шпионы. Каждый победитель получает очко.</li></ol>
 <h3>Режимы и роли</h3>
 ${['classic','civil','spy','random',...modeKeys,'knower','seeker',...special].map(id=>ruleDetails(id)).join('')}
 ${button('close','Понятно','primary full')}`);
}
function library(){
 const n=Deck.size();
 return `<div class="page-head"><div><h1>Категории</h1><p>${format(n)} уникальных слов и фраз во встроенной базе</p></div>${button('new-group',icon('plus',18)+'Своя категория','primary')}</div>
 <div class="lib-tools"><label class="search">${icon('search')}<input id="group-search" placeholder="Поиск категории" aria-label="Поиск категории" value="${safe(query)}" autocomplete="off"></label>
 <div class="pills">${[['all','Все'],['adult','18+'],['picked','Выбранные'],['favorites','Избранное'],['mine','Мои']].map(([t,name])=>button('tab',name,'pill',`data-tab="${t}" aria-pressed="${activeTab===t}"`)).join('')}</div></div>
 <div class="bulk">${button('ordinary','Все обычные','text-btn')}${button('pick-favorites','Только избранные','text-btn',db.favorites.length?'':'disabled')}${button('deselect','Снять выбор','text-btn')}</div>
 <div class="groups" id="group-grid">${cards()}</div>
 <div class="sticky"><div id="lib-count">${libCount()}</div>${button('filters',icon('sliders',18)+'Фильтры','secondary')}${button('home','Готово','primary')}</div>`;
}
function libCount(){return `<b>Выбрано ${selected().length} из ${groups().length}</b><small>${format(available())} с учётом фильтров</small>`}
function cards(){
 const visible=groups().filter(g=>(activeTab==='all'||activeTab==='adult'&&g.adult||activeTab==='mine'&&g.custom||activeTab==='picked'&&db.groups.includes(g.id)||activeTab==='favorites'&&db.favorites.includes(g.id))&&normal(g.name+(g.adult?' 18+':'')+(g.id==='g24'?' расчленение хоррор ужасы':'' )).includes(normal(query))).sort((a,b)=>Number(b.id==='g24')-Number(a.id==='g24')||Number(b.adult)-Number(a.adult));
 return visible.map(g=>{
  const picked=db.groups.includes(g.id),star=db.favorites.includes(g.id),attr=`data-id="${safe(g.id)}"`;
  return `<article class="group panel ${picked?'picked':''} ${g.adult?'adult':''}">
  <button class="group-main" data-action="group" ${attr} aria-pressed="${picked}"><span class="symbol">${safe(g.icon)}</span><span><b>${safe(g.name)}</b><small>${format(g.words.length)} слов и фраз${g.adult&&g.name!=='18+'?' <span class="adult-age">18+</span>':''}</small></span><i>${picked?icon('check',15):''}</i></button>
  <div>${button('view-group',g.custom?'Редактировать':'Смотреть слова','text-btn',attr)}${sym('star','star',star?'Из избранного':'В избранное',attr+' aria-pressed="'+star+'"','sym star')}</div></article>`;
 }).join('')||'<p class="empty">Нет подходящих категорий.</p>';
}
function refresh(){if(page==='library'){$('#group-grid').innerHTML=cards();$('#lib-count').innerHTML=libCount();$('[data-action="pick-favorites"]').disabled=!db.favorites.length}else if(page==='home')render()}
function adultWarning(a,attr=''){
 showConfirm('Только для взрослых','Категории 18+ могут содержать интимную лексику, алкоголь, темы смерти, тяжёлых травм и телесных изменений. Продолжайте только если вам уже есть 18 лет.',a,attr,'Мне есть 18');
}
function wordEntries(s){
 const m=new Map();
 for(const line of s.split(/\n+/)){
  if(line.includes('|')){const [w,...rest]=line.split('|'),word=w.trim(),description=rest.join('|').trim().slice(0,600);if(word&&word.length<=160)m.set(normal(word),{word,description});}
  else for(const word of line.split(/[,;]+/).map(x=>x.trim()).filter(x=>x&&x.length<=160))m.set(normal(word),{word,description:''});
 }
 return [...m.values()];
}
function customDescriptions(entries,existing={}){return Object.fromEntries([...Object.entries(existing||{}),...entries.filter(e=>e.description).map(e=>[normal(e.word),e.description])]);}
const inputHint='<p class="hint">Вводите слова через запятую или с новой строки. Для пояснения используйте отдельную строку в формате «слово | описание».</p>';
function newGroup(){
 show('Своя категория',`<form id="new-group"><label>Название<input id="custom-name" placeholder="Например, наша компания" maxlength="45" required></label><label>Слова и фразы<textarea required id="custom-words" rows="5" placeholder="Фонарь | Прибор, который освещает дорогу"></textarea></label>${inputHint}<button class="primary full">Создать</button></form>`);
}
function manage(id){
 const g=findGroup(id);if(!g)return;
 editId=id;wordPage=0;
 show(g.name,`<p>${format(g.words.length)} слов и фраз. ${safe(g.description||'')}</p>
 ${g.custom?`<form id="rename" class="inline"><input aria-label="Название" id="rename-name" maxlength="45" required value="${safe(g.name)}"><button class="secondary">Переименовать</button></form>
 <form id="add-words"><textarea aria-label="Новые слова" placeholder="Слово | пояснение" required id="new-words" rows="3"></textarea>${inputHint}<p class="hint">Чтобы обновить пояснение, добавьте слово повторно.</p><button class="primary full">Добавить</button></form>`:''}
 <label class="search">${icon('search')}<input id="word-search" placeholder="Найти слово" aria-label="Найти слово" autocomplete="off"></label>
 <div id="word-list"></div>${g.custom?button('delete-group','Удалить категорию','ghost danger full'):''}`,true);
 wordRows();
}
function wordRows(){
 const g=findGroup(editId);if(!g)return;
 const q=normal($('#word-search').value),limit=40;
 const list=Deck.filtered(g,'all','all').filter(e=>e.n.includes(q));
 const pages=Math.max(1,Math.ceil(list.length/limit));wordPage=Math.min(Math.max(0,wordPage),pages-1);
 const sub=list.slice(wordPage*limit,(wordPage+1)*limit);
 $('#word-list').innerHTML=`<div class="page-nav">${sym('prev','back','Назад',wordPage?'':'disabled')}<small>${format(list.length)} найдено · ${wordPage+1} / ${pages}</small>${sym('next','arrow','Вперёд',wordPage+1<pages?'':'disabled')}</div>
 <div class="word-scroll">${sub.map(({word})=>`<div class="item"><span><b>${safe(word)}</b><small>${safe(g.explain?.(word)||WordDescriptions.describe(word,g))}</small></span>${g.custom?sym('delete-word','trash','Удалить слово',`data-word="${safe(word)}"`):''}</div>`).join('')||'<p class="empty">Ничего не найдено</p>'}</div>`;
}
function toggle(list,key){return list.includes(key)?list.filter(x=>x!==key):[...list,key]}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;
 const {action:a,id,key:k,role:r}=b.dataset,i=Number(b.dataset.i),g=findGroup(id||editId),attr=`data-id="${safe(id)}"`;
 if(!['sound','studio','studio-replay'].includes(a))feedback('tap');
 if(page==='round'&&['home','preferences','help','studio'].includes(a))RoundGame.conceal();
 switch(a){
  case 'home':
   if(page==='round'&&RoundGame.active())showConfirm('Выйти из раунда?','Текущая игра завершится без сохранения результата.','leave','','Выйти');
   else navigate('home');break;
  case 'leave':navigate('home');break;
  case 'history':case 'library':navigate(a);break;
  case 'close':closePanel();break;
  case 'help':help();break;
  case 'preferences':preferences();break;
  case 'cinema-level':{
   const level=b.dataset.val;if(!SpyCinema.allowed(level))break;
   db.cinemaLevel=level;db.protocolLooks=level!=='minimal';applyDesign();save();preferences();break;
  }
  case 'studio':case 'studio-replay':closePanel();SpyStudio.play({manual:true});break;
  case 'design':if(k==='theme'||k==='card'){db[k]=b.dataset.val;applyDesign();save();preferences()}break;
  case 'motion':case 'vibration':case 'sound':
   db[a]=!db[a];if(a==='sound'&&!db.sound&&ctx)SpyCinema.silence(ctx);applyDesign();save();if(db[a])feedback('tap');preferences();break;
  case 'avatar':chooseAvatar(i);break;
  case 'pick-avatar':{
   if(avatarSeat<0||avatarSeat>=db.players.length||!allFaces.includes(i))break;
   const prev=db.avatars.indexOf(i);
   if(prev>=0)db.avatars[prev]=db.avatars[avatarSeat];
   db.avatars[avatarSeat]=i;save();closePanel();
   document.querySelectorAll('.change-avatar').forEach((el,seat)=>{el.innerHTML=portrait(seat)});
   if($('.faces-preview'))$('.faces-preview').innerHTML=facesPreview();
   const changed=$('.change-avatar[data-i="'+avatarSeat+'"]');
   changed?.focus({preventScroll:true});changed?.firstElementChild?.classList.add('chosen');avatarSeat=-1;
   break;
  }
  case 'edit-player':{const el=$('[data-player="'+i+'"]');el.focus();el.select();break}
  case 'remove':{
   const top=$('.roster').scrollTop;
   db.players.splice(i,1);db.avatars.splice(i,1);save();render();$('.roster').scrollTop=top;break;
  }
  case 'fold':{
   const panel=b.closest('details');panel.open=false;panel.querySelector('summary').focus({preventScroll:true});window.scrollTo(0,0);break;
  }
  case 'teams':teams();break;
  case 'remove-team':showConfirm('Удалить состав?',db.teams[i].name,'confirm-team',`data-i="${i}"`,'Удалить');break;
  case 'confirm-team':db.teams.splice(i,1);save();teams();break;
  case 'use-team':db.players=[...db.teams[i].players];db.avatars=[...(db.teams[i].avatars||[])];save();closePanel();render();break;
  case 'step':{
    db.spies+=Number(b.dataset.dir);
    save();updateSetup();$('.stepper b')?.classList.add('bump');break;
  }
  case 'duration':duration();break;
  case 'timer-toggle':db.timerEnabled=!db.timerEnabled;save();updateSetup();break;
  case 'preset':db.timerEnabled=i>0;if(i>0)db.seconds=i;save();closePanel();render();break;
  case 'hint':chooseSpyLevel();break;
  case 'spy-level':db.spyLevel=b.dataset.val;closePanel();save();render();break;
  case 'roles':rolesView('modes');break;
  case 'protocol-presets':protocolPresets();break;
  case 'protocol-load':loadProtocol(i);break;
  case 'protocol-delete':db.protocolPresets.splice(i,1);save();protocolPresets();break;
  case 'rules-tab':rolesView(b.dataset.tab);break;
  case 'random-rule':db.randomRule=!db.randomRule;save();rolesView(rulesTab,true);render();break;
  case 'toggle-mode':case 'toggle-role':case 'classic':{
   if(a==='classic'){db.modes=[];db.roles=[];db.randomRule=false;db.randomPool=[]}
   else{
    const code=b.dataset.mode||r,list=db.randomRule?'randomPool':a==='toggle-mode'?'modes':'roles';
    if(!db[list].includes(code)&&ruleLock(code))break;
    db[list]=toggle(db[list],code);
   }
   save();rolesView(rulesTab,true);render();break;
  }
  case 'filters':filters();break;
  case 'set-filter':if(['format','difficulty'].includes(k)){db[k]=b.dataset.val;save();refresh();filters()}break;
  case 'start':start();break;
  case 'reset-ask':showConfirm('Сбросить счёт и историю?','Все результаты на этом устройстве будут удалены. Составы и категории сохранятся.','reset','','Сбросить');break;
  case 'reset':db.scores=[];db.history=[];save();closePanel();render();break;
  case 'recap':if(db.history[i]?.adult)adultWarning('adult-recap',`data-i="${i}"`);else recap(i);break;
  case 'adult-recap':recap(i);break;
  case 'tab':activeTab=b.dataset.tab;render();break;
  case 'deselect':case 'ordinary':case 'pick-favorites':case 'confirm-favorites':{
   if(a==='pick-favorites'&&groups().some(g=>g.adult&&db.favorites.includes(g.id)&&!db.groups.includes(g.id))){adultWarning('confirm-favorites');break}
   db.groups=a==='deselect'?[]:a==='ordinary'?groups().filter(g=>!g.adult).map(g=>g.id):[...db.favorites];
   closePanel();save();refresh();break;
  }
  case 'star':db.favorites=toggle(db.favorites,id);save();refresh();break;
  case 'group':case 'enable-adult':{
   if(!g)break;
   if(g.adult&&!db.groups.includes(id)&&a!=='enable-adult'){adultWarning('enable-adult',attr);break}
   db.groups=toggle(db.groups,id);closePanel();save();refresh();break;
  }
  case 'view-group':if(g?.adult&&!db.groups.includes(id))adultWarning('view-adult',attr);else manage(id);break;
  case 'view-adult':manage(id);break;
  case 'new-group':newGroup();break;
  case 'prev':case 'next':wordPage+=a==='next'?1:-1;wordRows();break;
  case 'delete-word':
   if(!g?.custom)return;g.words=g.words.filter(w=>w!==b.dataset.word);if(g.descriptions)delete g.descriptions[normal(b.dataset.word)];Deck.invalidate(g);save();refresh();wordRows();break;
  case 'delete-group':if(g?.custom)showConfirm('Удалить категорию?',g.name+' и все её слова будут удалены.','confirm-delete','','Удалить');break;
  case 'confirm-delete':
   if(!g?.custom)break;db.custom=db.custom.filter(x=>x!==g);db.groups=db.groups.filter(x=>x!==editId);db.favorites=db.favorites.filter(x=>x!==editId);save();closePanel();refresh();break;
 }
 // A settings update replaces the controls. Animate only the one that changed.
 if(b.getAttribute('role')==='switch'&&!b.isConnected){
  const switches=(modal.open?mc:app).querySelectorAll('button[role=switch]');
  const changed=Array.from(switches).find(el=>el.getAttribute('aria-label')===b.getAttribute('aria-label'));
  changed?.classList.add('switched');
  if(e.detail===0)changed?.focus({preventScroll:true});
 }
});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.hasAttribute('data-player')){db.players[Number(el.dataset.player)]=el.value;
  el.parentElement.querySelector('.change-avatar').setAttribute('aria-label','Выбрать аватар для '+el.value);
  save();$('#problem').textContent=''}
 if(el.id==='group-search'){query=el.value;refresh()}
 if(el.id==='word-search'){wordPage=0;wordRows()}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.hasAttribute('data-player')){
  e.preventDefault();const n=Number(e.target.dataset.player)+1,next=$('[data-player="'+n+'"]')||$('#new-player');next.focus();next.select();
 }
});
document.addEventListener('submit',e=>{
 const f=e.target;if(f.id==='rg-guess')return;e.preventDefault();
 const g=findGroup(editId);feedback('tap');
 if(f.id==='add-player'&&db.players.length<30){
  let name=$('#new-player').value.trim(),j=db.players.length+1;
  const keepTyping=!!name||document.activeElement===$('#new-player');
  if(!name){while(db.players.includes('Игрок '+j))j++;name='Игрок '+j}
  if(db.players.some(w=>normal(w)===normal(name))){toast('Игрок с этим именем уже есть');return}
  db.players.push(name);save();render();const list=$('.roster');list.scrollTop=list.scrollHeight;list.lastElementChild?.classList.add('arrived');
  if(keepTyping)$('#new-player').focus({preventScroll:true});
 }
 if(f.id==='protocol-save'){
  const name=$('#protocol-name').value.trim();
  if(db.randomRule||db.protocolPresets.length>=20||!name||db.protocolPresets.some(p=>normal(p.name)===normal(name))){toast('Укажите уникальное название и ручной набор правил');return}
  db.protocolPresets.push({name,modes:[...db.modes],roles:[...db.roles]});save();protocolPresets();toast('Режим сохранён');
 }
 if(f.id==='save-team'){
  const name=$('#team-name').value.trim(),issue=checkPlayers();if(issue){toast(issue);return}
  if(!name||db.teams.some(t=>normal(t.name)===normal(name))){toast('Укажите уникальное название');return}
  db.teams.push({name,players:db.players.map(p=>p.trim()),avatars:[...db.avatars]});save();teams();toast('Состав сохранён');
 }
 if(f.id==='timer-form'){
  const duration=Number($('#mins').value)*60+Number($('#secs').value);
  if(duration<30||duration>3600){toast('Введите время от 00:30 до 60:00');return}
  db.seconds=duration;db.timerEnabled=true;save();closePanel();render();
 }
 if(f.id==='new-group'||f.id==='rename'){
  const name=$(f.id==='new-group'?'#custom-name':'#rename-name').value.trim();
  if(!name||groups().some(x=>(f.id!=='rename'||x!==g)&&normal(x.name)===normal(name))){toast('Укажите уникальное название категории');return}
  if(f.id==='rename'){if(!g?.custom)return;g.name=name;save();refresh();manage(editId);return}
  const items=wordEntries($('#custom-words').value);if(!items.length){toast('Добавьте слово длиной до 160 символов');return}
  const id='c'+Date.now().toString(36)+Math.random().toString(36).slice(3,8);
  db.custom.push({id,name,icon:'✦',custom:true,words:items.map(x=>x.word),descriptions:customDescriptions(items)});db.groups.push(id);save();activeTab='mine';query='';closePanel();render();toast('Категория создана и выбрана');
 }
 if(f.id==='add-words'&&g?.custom){
  const entries=wordEntries($('#new-words').value),old=new Set(g.words.map(normal));
  if(!entries.length){toast('Допустимая длина слова до 160 символов');return}
  g.words.push(...entries.map(e=>e.word).filter(w=>!old.has(normal(w))));g.descriptions=customDescriptions(entries,g.descriptions);
  Deck.invalidate(g);save();refresh();manage(editId);toast('Словарь обновлён');
 }
});
modal.addEventListener('click',e=>{if(e.target===modal)closePanel()});
modal.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
document.addEventListener('toggle',event=>{
 const d=event.target;
 if(!d.open||!d.classList?.contains('setup')||!d.isConnected)return;
 const other=d.id==='team-setup'?$('#round-setup'):$('#team-setup');
 if(other)other.open=false;
 if(d.getBoundingClientRect().bottom>window.innerHeight-16)d.scrollIntoView({block:'nearest'});
},true);
applyDesign();save();nav();render(true);
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});

/* One-phone party round. Only the current private screen contains secret text. */
window.RoundGame = (() => {
  'use strict';
  const titles=Object.fromEntries(Object.entries(window.SpyRules.info).map(([id,[label]])=>[id,label]));
  const hints = {
    knower: 'Только вы знаете слово. Не выдайте себя. Если выберут другого игрока или дважды будет ничья, вы победите.',
    seeker: 'Слово знает только Знаток. Ищите того, кто отвечает слишком уверенно. Выберите его на голосовании.',
    witness: 'Вы за мирных. Помогите им найти шпиона, не раскрывая себя. Если он узнает вас при первом голосовании, вы останетесь без очка.',
    agent: 'Убедите остальных проголосовать за вашу цель. Если выберут кого-то другого, победят мирные.',
    civil: 'Вычислите шпионов. Не называйте слово и не читайте вслух пояснение.',
    spy: 'Слушайте ответы и постарайтесь угадать слово. Сохраняйте свою роль в тайне.',
    detective: 'Вы за мирных. Можно тайно проверить роль одного игрока при первой раздаче.',
    joker: 'Соберите больше половины голосов против себя, чтобы победить в одиночку.',
    traitor: 'Вы за шпионов. Отводите от них подозрения, но не сообщайте им слово.',
    double: 'Вы за мирных. У вас другое слово. Ищите шпионов по ответам остальных.',
    mute: 'Вы за мирных. На вопросы отвечайте только «да» или «нет».',
    judge: 'Вы за мирных. При подсчёте каждый ваш голос считается за два.',
    amnesiac: 'Вы за мирных. В середине обсуждения вы получите секретное слово.'
  };
  const signals=[
    'Дважды коснитесь подбородка.', 'Дважды поправьте воротник.', 'Коснитесь носа тыльной стороной ладони.',
    'Потрите мочку уха.', 'Положите ладонь на противоположное плечо.', 'Дважды кивните и коснитесь щеки.',
    'Проведите пальцем по брови.', 'Переплетите пальцы и положите руки на стол.', 'Коснитесь виска двумя пальцами.'
  ];
  const normalized = value => String(value).trim().toLowerCase().replace(/ё/g, 'е')
    .replace(/[‐‑‒–—−-]/g, '-').replace(/\s*-\s*/g, '-').replace(/\s+/g,' ');
  const rand = n => Math.floor(Math.random() * n);
  function shuffle(items) {
    for(let i=items.length-1;i>0;i--) {
      const j=rand(i+1);
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }
  const clock = seconds => [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  const glyph = (name,size=20) => typeof icon==='function'?icon(name,size):'';
  const btn = (label, action, cls='primary', extra='') =>
    `<button type="button" class="${cls}" data-round="${action}" ${extra}>${label}</button>`;
  const leave = '<button type="button" class="ghost" data-action="home">Выйти из раунда</button>';
  const explanation = text => text ? `<div class="rg-definition"><small>Что это значит</small>${safe(text)}</div>` : '';
  const countLabel = (n,one,few,many) => n+' '+(n%100>=11 && n%100<=14 ? many : n%10===1?one:n%10>=2&&n%10<=4?few:many);
  const votesLabel = n => countLabel(n,'голос','голоса','голосов');
  const personLabel = n => countLabel(n,'игрока','игроков','игроков');
  const undercover = role => ['spy','sleeper','agent'].includes(role);
  const dangerTeam = role => undercover(role)||role==='traitor';
  let s=null, timer=null;
  const active = () => !!s && s.page!=='result';
  function stopTimer() { if(timer!==null)clearInterval(timer); timer=null; }
  function destroy() { cancelHold();stopTimer();s=null; }
  function start(options) {
    destroy();
    const players = options.players.slice();
    const n=players.length;
    const modes=options.modes||[],has=id=>modes.includes(id),reverse=has('reverse');
    const spies=reverse?1:Math.min(n-1,Math.max(1,Math.floor(options.spies)||1));
    const special=reverse?[]:[...new Set(options.roles||[])].filter(code=>SpyRules.roles.includes(code)).slice(0,n-spies-1);
    const chosen=new Set(SpyDeal.pick(players,spies,options.recent||[]));
    const otherRoles=shuffle([...special,...Array(n-spies-special.length).fill('civil')]);
    const roles=players.map((_,i)=>reverse?(chosen.has(i)?'knower':'seeker'):chosen.has(i)?'spy':otherRoles.pop());
    const canGuess=!has('lastchance')&&!has('shift')&&!reverse&&!has('agent')&&(!has('sleeper')||spies>1);
    let target=-1;
    if(options.surprise)roles.fill('spy');
    else if(options.alarm)roles.fill('civil');
    else if(has('sleeper'))roles[[...chosen][rand(spies)]]='sleeper';
    else if(has('agent')){
      roles[roles.indexOf('spy')]='agent';
      const possible=roles.map((_,i)=>i).filter(i=>roles[i]==='civil');
      target=possible[rand(possible.length)];
    }
    // Lock all private information to the deal, including a second pass for the amnesiac.
    const spiesInPlay=players.map((_,i)=>i).filter(i=>roles[i]==='spy');
    const watched=roles.includes('witness')?spiesInPlay[rand(spiesInPlay.length)]:-1;
    const signal=has('signal')&&spiesInPlay.length>=2?signals[rand(signals.length)]:'';
    const pool=shuffle([...(options.links||[])]);
    const links=pool.length?roles.map(role=>role==='spy'?'':pool.pop()):[];
    const missions=has('missions')?dealTasks(n,options):[];
    const length=options.seconds===0?0:Math.max(1,Math.round(Number(options.seconds)||300))*1000;
    s={...options,protocol:SpyProtocol.deal(players,modes,shuffle),lastGuess:false,players,n,spies,roles,modes,canGuess,reverse,watched,witnessCaught:false,signal,links,target,missions,redeal:special.includes('amnesiac')||has('shift'),ids:players.map((_,i)=>i),starter:rand(n),
      page:'deal',index:0,opened:false,confirmReveal:false,checked:-1,second:false,length,left:length,
      deadline:null,resume:false,guess:null,weight:n+Number(roles.includes('judge')),tallies:null,
      firstLeaders:[],ballot:[],candidates:null,needed:spies,runoff:false};
    paint();
  }
  function dealTasks(n,options){
    // Avoid asking anyone to elicit the secret or a forbidden word.
    const avoid=[options.word,options.decoy,...(options.taboo||[]),...(options.alternateTaboo||[])].filter(Boolean).map(normalized);
    const tasks=SpyRules.tasks.filter(t=>!avoid.some(w=>normalized(t).split(/[^\p{L}\p{N}]+/u).includes(w)||normalized(t).includes('«'+w+'»')));
    const extra=['Опишите жестом свою реакцию на ответ.','Поменяйте темп речи дважды за обсуждение.','Ответьте с улыбкой.','Задайте вопрос, который начинается с «Если бы…».','Получите два разных ответа на один вопрос.','Попросите сравнить два ответа.','Попросите собеседника привести пример.','Начните свой ход с паузы.'];
    const pool=shuffle(tasks.concat(extra));
    while(pool.length<n)pool.push('Задайте вопрос из '+(pool.length+1)+' слов.');
    return pool.slice(0,n);
  }
  function header(text) {
    return `<div class="rg-meter"><span>${text}</span><b>${s.index+1} / ${s.n}</b></div>
      <div class="rg-track" aria-hidden="true">${s.ids.map(i=>`<i class="${i===s.index?'now':i<s.index?'done':''}"></i>`).join('')}</div>`;
  }
  function recipient() {
    return `<div class="rg-title rg-recipient">${portrait(s.index)}
      <div><p>${s.opened?'Ваша карточка':'Передайте телефон'}</p><h1 tabindex="-1">${safe(s.players[s.index])}</h1></div></div>`;
  }
  // The card back is entirely public. Its geometry never depends on the role.
  const engraving=`<svg class="rg-engraving" aria-hidden="true" viewBox="0 0 220 296" fill="none" stroke="currentColor">
    <path d="M25 10h170l15 15v246l-15 15H25l-15-15V25Z" opacity=".8"/>
    <path d="M29 15h162l14 14v238l-14 14H29l-14-14V29Z" opacity=".45"/>
    ${['','translate(220 0) scale(-1 1)','translate(220 296) scale(-1 -1)','translate(0 296) scale(1 -1)'].map((t,index)=>`<g transform="${t}">
      <path d="m18 18 2-7 2 7 7 2-7 2-2 7-2-7-7-2Z" fill="currentColor" stroke="none"/>
      <path d="M33 21h41m-53 12v48m0-31 29-29${index<2?'m11 0-40 40m0 11 51-51':''}" opacity=".5"/>
      <path d="M32 29v6m-3-3h6M16 123l7-7V95l-7-7M83 15l6 6h21"/>
    </g>`).join('')}
    <g transform="translate(110 139)">
      ${Array.from({length:48},(_,i)=>`<path d="M0 -56V-${i%4===0?91:i%2===0?78:70}" transform="rotate(${i*7.5})" opacity="${i%4===0 ? .85 : .34}"/>`).join('')}
      <circle r="82" opacity=".32" stroke-dasharray="1 3.95"/><circle r="60" opacity=".35"/>
      <path d="M0-102Q14-45 88 0 14 45 0 102Q-14 45-88 0-14-45 0-102Z" opacity=".55"/>
      <path d="M-89 0Q0-84 89 0 0 84-89 0Z" fill="var(--rg-stock)" stroke-width="1.6"/>
      <path d="M-78 0Q0-69 78 0 0 69-78 0Z" opacity=".6"/>
      <circle r="45" fill="var(--rg-stock)" stroke-width="1.4"/><circle r="40" stroke-dasharray=".9 2.4"/>
      <path fill="currentColor" stroke="none" d="M0-111l3 9-3 9-3-9ZM0 111l3-9-3-9-3 9ZM-94 0l7-3 7 3-7 3Zm188 0-7-3-7 3 7 3Z"/>
    </g>
  </svg>`;
  function covered(voting=false){
    const caption=voting?'Выбор скрыт':'Роль скрыта';
    return `<section class="rg-card rg-covered ${voting?'rg-voting':'secret-card'}">
      <div class="rg-deck">
        <div class="rg-art">${engraving}<div class="rg-seal" aria-hidden="true">${voting?glyph('vote',44):logo}</div>
          <h2>${caption}</h2>${db.protocolLooks&&!voting?'<span class="cine-classified" aria-hidden="true">'+(s.protocol.shifted&&s.second?'КЛЮЧ ОБНОВЛЁН':'СОВЕРШЕННО СЕКРЕТНО')+'</span>':''}</div>
      </div>
      <p>${glyph('lock',15)}${voting?'Голосуйте, пока никто не видит экран. При закрытии бюллетеня неподтверждённый выбор сбрасывается.':'Убедитесь, что экран видите только вы.'}</p>
    </section>`;
  }
  function radar(content){
    return `<div class="rg-radar" aria-hidden="true"><div class="rg-sweep"></div>
      <i></i><i></i><i></i><div class="rg-dot">${content}</div></div>`;
  }
  function medal(mark) {
    return `<div class="rg-win" aria-hidden="true"><svg viewBox="0 0 160 80">
      ${['','translate(160 0) scale(-1 1)'].map(t=>`<g transform="${t}" fill="currentColor">
        <path d="M66 70Q20 61 24 19Q20 60 59 64Z"/><path d="M25 31Q10 19 24 5Q30 15 25 31M27 44Q14 42 9 23Q23 27 27 44M34 56Q13 57 5 41Q25 43 34 56M49 65Q30 74 16 60Q36 57 49 65M64 69Q51 83 32 75Q45 67 64 69"/>
        <path d="M26 40Q26 26 40 20Q39 33 26 40M32 52Q30 39 44 31Q44 43 32 52M44 62Q37 50 48 41Q52 53 44 62" opacity=".7"/>
        <path d="M48 4l1.5 6L56 12l-6.5 1.5L48 20l-1.7-6.5L40 12l6.3-2Z"/>
      </g>`).join('')}
    </svg>${glyph(mark,43)}</div>`;
  }
  function detective() {
    if(s.checked!==-1) return `<div class="rg-check-confirm">Проверка завершена<br><b>${safe(s.players[s.checked])} · ${titles[s.roles[s.checked]]}</b></div>`;
    if(s.second)return '';
    return `<div class="rg-investigate"><label for="rg-target">Чью роль проверить?</label>
      <div><select id="rg-target"><option value="">Выберите игрока</option>${s.ids.filter(i=>i!==s.index).map(i=>`<option value="${i}">${safe(s.players[i])}</option>`).join('')}</select>
      ${btn('Проверить','inspect','secondary','disabled')}</div></div>`;
  }
  function cardHint(role,link){
    if(role==='amnesiac'){
      if(!s.second)return s.links.length?'Вы за мирных. В середине обсуждения вы получите свою ассоциацию.':hints[role];
      if(!link)return 'Теперь вы знаете слово. Помогите мирным найти шпионов.';
    }
    if(!link)return hints[role];
    const basic=['civil','amnesiac'].includes(role);
    const goal=basic?'Вычислите шпионов.':role==='traitor'?'Вы за шпионов. Отводите от них подозрения.':hints[role];
    return goal+' У каждого своя ассоциация к общему слову. Не произносите её вслух.';
  }
  function deal() {
    const actual=s.roles[s.index],role=actual==='sleeper'?'civil':actual;
    const alt=role==='double'||actual==='sleeper',knows=role!=='spy'&&role!=='seeker'&&(role!=='amnesiac'||s.second);
    const link=knows&&s.links[s.index];
    const banned=knows?(alt?s.alternateTaboo:s.taboo):null;
    const word=alt?s.decoy:s.word,desc=alt?s.decoyDescription:s.description;
    const last=s.index===s.n-1;
    const sub=cardHint(role,link);
    const hasCategory=role==='spy'&&['easy','medium'].includes(s.spyLevel);
    const categoryKey=v=>' '+normalized(v).replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
    const categoryName=hasCategory?s.spyGroup||s.group:s.group;
    const category=hasCategory&&s.word&&categoryKey(categoryName).includes(categoryKey(s.word))?'Категория скрыта, чтобы не выдать слово':categoryName;
    const label=s.second?'Повторная раздача':'Раздача ролей';
    return `${header(label)}${recipient()}
      ${s.opened ? `<section class="secret-card rg-card rg-open ${dangerTeam(role)?'rg-enemy':''}">
        <div class="rg-overline">${knows?`<strong>${titles[role]}</strong><span> · </span>${link?'ваша ассоциация':role==='double'?'ваше слово':'секретное слово'}`:'Ваша роль'}</div>
        <h2 class="rg-word">${knows?safe(link||word):titles[role]}</h2>
        ${(knows&&!link)||hasCategory?`<div class="rg-category">${hasCategory&&category===categoryName?'<span>Категория · </span>':''}${safe(category)}</div>`:''}
        ${knows&&!link?explanation(desc):role==='spy'&&s.spyLevel==='easy'&&s.clue?`<div class="rg-definition rg-clue"><small>${glyph('bulb',16)} Косвенная подсказка</small>${safe(s.clue)}</div>`:''}
        ${role==='spy'&&s.signal?`<div class="rg-extra rg-signal"><small>Тайный сигнал</small><b>${safe(s.signal)}</b> У других обычных шпионов тот же жест.</div>`:''}
        ${role==='witness'?`<div class="rg-extra rg-witness"><small>Вы знаете шпиона</small><b class="rg-witness-name">${safe(s.players[s.watched])}</b></div>`:''}
        ${s.index===s.watched?'<div class="rg-extra"><small>Вас видел Свидетель</small>На первом голосовании можно тайно угадать его имя и лишить его очка.</div>':''}
        ${role==='agent'?`<div class="rg-definition rg-agent"><small>Ваша цель</small><b class="rg-target-name">${safe(s.players[s.target])}</b></div>`:''}
        ${banned?.length?`<div class="rg-definition rg-taboo"><small>Нельзя говорить</small><div>${banned.map(w=>`<b>${safe(w)}</b>`).join('')}</div></div>`:''}
        ${s.missions.length?`<div class="rg-definition rg-mission"><small>${glyph('layers',16)} Секретное задание</small>${safe(s.missions[s.index])}</div>`:''}
        ${s.protocol.moves.length?`<div class="rg-definition"><small>Чёрный рынок · один раз</small>${safe(s.protocol.moves[s.index])}</div>`:''}
        ${s.protocol.secrets.length?`<div class="rg-definition"><small>Личный секрет</small>Ваша тема — ${safe(s.protocol.secrets[s.index].topic)}.<br>Тема игрока ${safe(s.protocol.secrets[s.index].name)} — ${safe(s.protocol.secrets[s.index].lead)}.</div>`:''}
        <p>${sub}</p>${role==='detective'?detective():''}</section>`
        : covered()}
      <div class="rg-actions">${s.opened?btn(glyph('eyeOff')+(last?(s.second?'Скрыть и продолжить':'Скрыть и начать раунд'):'Скрыть и передать'),'hide')+btn('Скрыть карточку без передачи','conceal-card','secondary'):s.confirmReveal?
        btn('Показать роль','confirm-reveal')+btn('Отмена','cancel-reveal','ghost'):
        btn('<span>'+glyph('eye')+'Удерживайте, чтобы открыть</span>','show','primary rg-hold')+btn('Открыть без удержания','request-reveal','ghost')}
      ${s.opened?'':leave}</div>`;
  }
  function remaining() { return s.deadline===null ? s.left : Math.max(0,s.deadline-Date.now()); }
  function running() { return s.deadline!==null; }
  function pause() { s.left=remaining();s.deadline=null;stopTimer(); }
  function resume() {
    if(s.left>0&&!running()){
      s.deadline=Date.now()+s.left;
      stopTimer();timer=setInterval(tick,200);
    }
  }
  // Focus only the public recipient after an explicit handoff or concealment.
  // Never move focus in response to background/visibility events.
  function focusRecipient(){
    if(document.hidden||document.querySelector('dialog[open]'))return;
    document.querySelector('.rg-recipient h1')?.focus({preventScroll:true});
  }
  function nextCard() {
    s.opened=false;s.confirmReveal=false;
    if(++s.index>=s.n){s.page='talk';resume();}
    paint();
    if(s.page==='deal')focusRecipient();
  }
  function tick() {
    if(!s||s.page!=='talk'||!running())return;
    const left=remaining();
    if(!s.second&&s.redeal&&left<=s.length/2) {
      pause();s.left=Math.ceil(s.length/2);s.page='mid';feedback('time');paint();return;
    }
    if(!left){pause();feedback('time');paint(true);return;}
    const dial=document.querySelector('#rg-dial'),digit=document.querySelector('#rg-clock');
    if(dial)dial.style.setProperty('--remaining',(100*left/s.length)+'%');
    const value=clock(Math.ceil(left/1000));
    if(digit&&digit.textContent!==value)digit.textContent=value;
  }
  function changeWord(){
    if(!s.modes.includes('shift')||s.protocol.shifted)return;
    s.protocol.shifted=true;s.oldWord=s.word;s.word=s.decoy;s.description=s.decoyDescription;
    s.clue=s.shiftClue;s.trueClue=s.shiftClue;s.canGuess=true;
    useShiftWord(s.word);if(db.protocolLooks)feedback('shift');
  }
  function midpoint() {
    return `<div class="rg-title">${db.protocolLooks&&s.modes.includes('shift')?'<div class="cine-rekey-label" aria-hidden="true">ПРОТОКОЛ СМЕНЫ КЛЮЧА</div>':''}<h1>Половина раунда</h1></div>
      <section class="rg-card">${radar(glyph('amnesiac',38))}
        <h2>${s.modes.includes('shift')?'Секретное слово меняется':'Посмотрите карточки ещё раз'}</h2>
        <p>Передайте телефон каждому по очереди. ${s.modes.includes('shift')?'Роли сохраняются, слово обновится.':'Амнезик получит '+(s.links.length?'ассоциацию':'слово')+'.'} Обсуждение пока на паузе.</p>
      </section><div class="rg-actions">${btn('Раздать карточки','second')}${leave}</div>`;
  }
  function protocolPanel(){
    const p=s.protocol;
    return `<div class="protocol-actions">
      ${p.moves.length?`<details class="rg-tasks"><summary>Чёрный рынок · ${p.used.filter(Boolean).length} из ${s.n}</summary><p>Объявите свой приём и отметьте его использование.</p>${s.players.map((name,i)=>`<div class="protocol-row"><span>${safe(name)}${p.used[i]?'<small>'+safe(p.moves[i])+'</small>':''}</span>${p.used[i]?'✓':btn('Применить','market','secondary','data-i="'+i+'"')}</div>`).join('')}</details>`:''}
      ${s.modes.includes('interrogation')?(p.interrogation>=0?`<p class="rg-note">Допрос · ${safe(s.players[p.interrogation])}. Задайте три вопроса подряд.</p>`:btn('Допросить игрока','interrogate','secondary')):''}
    </div>`;
  }
  function protocolChoice(){
    const market=s.page==='market';
    return `<section class="rg-card">${db.protocolLooks&&!market?'<div class="cine-interrogation" aria-hidden="true"><span><i></i> REC</span><strong>ДОПРОС</strong><span>● ● ●</span></div>':''}<h2>${market?'Использовать приём?':'Выберите подозреваемого'}</h2><p>${market?'Отметка доступна один раз за раунд. Приём будет виден всем.':'Компания задаёт выбранному игроку три вопроса подряд. Допрос не раскрывает роль.'}</p>
      ${market?`<p><b>${safe(s.players[s.pendingMarket])}</b></p>`:`<label for="rg-interrogate">Игрок</label><select id="rg-interrogate">${s.players.map((name,i)=>`<option value="${i}">${safe(name)}</option>`).join('')}</select>`}
      <div class="rg-actions">${btn(market?'Подтвердить':'Начать допрос',market?'market-confirm':'interrogate-confirm')}${btn('Отмена','back','secondary')}</div></section>`;
  }
  function talk() {
    const left=remaining(),seconds=Math.ceil(left/1000),waiting=s.redeal&&!s.second;
    const prompt=s.reverse?'Кто из вас знает слово? Задавайте вопросы и следите, кто выдаёт себя деталями.':
      s.links.length?'У мирных разные ассоциации к одному слову. Ищите общую тему, не зачитывая свои подсказки.':'Задавайте вопросы друг другу, не называя секретное слово.';
    return `<div class="rg-title">${db.protocolLooks&&SpyCinema.levelFor(db)==='max'?'<div class="cine-camera" aria-hidden="true"><i></i> CAM 01 · ЭФИР</div>':''}<h1>${s.reverse?'Кто знает слово?':s.spies>1?'Найдите шпионов':'Найдите шпиона'}</h1>
      <p>${s.second?'Продолжайте обсуждение':'Первый вопрос задаёт'}${s.second?'':` <b>${safe(s.players[s.starter])}</b>`}</p></div>
      <section class="panel rg-panel">
        ${s.length?`<div id="rg-dial" class="rg-dial ${left?'':'rg-ended'}" style="--remaining:${100*left/s.length}%">
          <div class="rg-dial-face"><strong id="rg-clock" role="timer" aria-live="off">${clock(seconds)}</strong>
            <span>${!left?'Время вышло':running()?'Обсуждение':'Пауза'}</span></div></div>
        <p>${!left?'Обсуждение окончено. Пора выбрать подозреваемых.':waiting?(s.modes.includes('shift')?'В середине раунда слово изменится.':'В середине раунда у всех будет повторная раздача.'):prompt}</p>`
        :`${radar(s.second?glyph('users',38):portrait(s.starter))}
        <p>${waiting?(s.modes.includes('shift')?'В середине обсуждения запустите смену слова.':'В середине обсуждения раздайте карточки ещё раз, чтобы амнезик получил подсказку.'):prompt}</p>
        ${waiting?btn(glyph('layers')+(s.modes.includes('shift')?'Сменить слово':'Раздать ещё раз'),'second','secondary'):''}`}
        <div class="rg-inline">
          ${left?btn(running()?glyph('pause',17)+'Пауза':glyph('play',17)+'Продолжить','pause','secondary'):''}
          ${btn(glyph('vote')+'Голосование','vote','primary',s.modes.includes('shift')&&!s.second?'disabled':'')}</div></section>
      ${protocolPanel()}
      <div class="rg-actions">${s.canGuess?btn(glyph('spy')+'Шпион угадывает слово','guess','secondary'):''}
        <div class="rg-inline">${btn('Раскрыть роли','expose','ghost')}${leave}</div></div>`;
  }
  function guess() {
    return `<div class="rg-title"><div class="rg-role-icon">${glyph('spy',30)}</div><h1>${s.lastGuess?'Последний шанс':'Догадка шпиона'}</h1><p>${s.lastGuess?'Шпион разоблачён. Теперь у него одна попытка спастись.':'У команды шпионов одна попытка. Ошибка принесёт победу мирным.'}</p></div>
      <form class="panel rg-panel" id="rg-guess" autocomplete="off">
        <label for="guess-word">Какое слово загадано?</label>
        <input id="guess-word" required maxlength="250" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Слово или фраза">
        <p>Регистр, лишние пробелы, «е» и «ё» не влияют на ответ. При сворачивании игры черновик очищается, попытка не расходуется.</p>
        <button type="submit" class="primary">Проверить ответ</button>
      </form><div class="rg-actions"> ${s.lastGuess?btn('Признать поражение','give-up','secondary'):btn('Вернуться к обсуждению','back','ghost')}</div>`;
  }
  function confirm() {
    const exposure=s.page==='expose';
    return `<section class="rg-card"><div class="rg-role-icon">${glyph(exposure?'eye':'vote',28)}</div><h2>${exposure?'Раскрыть все роли?':'Начать голосование?'}</h2>
      <p>${exposure?'Все увидят слово и роли. Раунд завершится без начисления очков.':'Амнезик ещё ждёт вторую раздачу. Если начать голосование сейчас, повторной раздачи не будет.'}</p></section>
      <div class="rg-actions">${exposure?btn('Раскрыть без зачёта','finish'):btn('Начать голосование','early')}${btn('Вернуться к обсуждению','back','secondary')}</div>`;
  }
  function interrupt(page) {
    s.resume=running();pause();s.page=page;paint();
  }
  function ballotCover() {
    return `${header(s.runoff?'Повторное голосование':'Тайное голосование')}
      ${recipient()}${covered(true)}
      <div class="rg-actions">${btn(glyph('vote')+'Голосовать','open')}${leave}</div>`;
  }
  function witnessPick(){
    if(s.runoff||s.index!==s.watched)return '';
    return `<div class="rg-investigate rg-private-pick">
      <label for="rg-witness-pick">Кто Свидетель?</label>
      <select id="rg-witness-pick"><option value="">Пропустить догадку</option>${s.ids.filter(i=>i!==s.index).map(i=>`<option value="${i}">${safe(s.players[i])}</option>`).join('')}</select>
      <p>Если угадаете, Свидетель не получит очко. Ниже проголосуйте как обычно.</p></div>`;
  }
  function ballot() {
    return `${header(s.runoff?'Повторное голосование':'Тайное голосование')}
      <div class="rg-title"><h1>${s.reverse?'Кто Знаток?':s.needed===1?'Кто шпион?':'Кто шпионы?'}</h1>
        <p><b>${safe(s.players[s.index])}</b>, выберите ${personLabel(s.needed)}${s.runoff?' из списка с равным числом голосов':''}.</p></div>
      ${witnessPick()}<div class="rg-options">${s.candidates.filter(i=>i!==s.index).map(i=>`
        <button type="button" class="rg-option" data-round="pick" data-i="${i}" aria-pressed="${s.ballot.includes(i)}">
          <span class="rg-avatar" aria-hidden="true">${portrait(i)}</span>
          <span>${safe(s.players[i])}</span><i aria-hidden="true">${glyph('check',15)}</i>
        </button>`).join('')}</div>
      <div class="rg-actions rg-submit"><div id="rg-count" class="rg-count" role="status">Выбрано ${s.ballot.length} из ${s.needed}</div>${btn('Подтвердить голос','submit','primary',s.ballot.length===s.needed?'':'disabled')}${btn('Скрыть бюллетень','conceal-ballot','secondary')}</div>`;
  }
  function selectCandidate(i) {
    if(!s.candidates.includes(i)||i===s.index)return;
    if(s.ballot.includes(i))s.ballot=s.ballot.filter(j=>j!==i);
    else if(s.needed===1)s.ballot=[i];
    else if(s.ballot.length<s.needed)s.ballot.push(i);
    else {document.querySelector('#rg-count').textContent='Снимите отметку, чтобы изменить выбор';return;}
    document.querySelectorAll('.rg-option').forEach(b=>b.setAttribute('aria-pressed',String(s.ballot.includes(Number(b.dataset.i)))));
    document.querySelector('.rg-options')?.classList.toggle('cine-has-selection',s.ballot.length>0);
    document.querySelector('[data-round="submit"]').disabled=s.ballot.length!==s.needed;
    document.querySelector('#rg-count').textContent='Выбрано '+s.ballot.length+' из '+s.needed;
  }
  function startBallot(runoff=false) {
    pause();if(db.protocolLooks)feedback('vote');
    s.runoff=runoff;
    if(!runoff)s.candidates=[...s.ids];
    s.ballot=[];s.index=0;s.counts=Array(s.n).fill(0);
    s.page='cover';paint();
  }
  function submitVote() {
    if(s.ballot.length!==s.needed)return;
    if(!s.runoff&&s.watched===s.index){
      const choice=document.querySelector('#rg-witness-pick').value;
      s.witnessCaught=choice!==''&&Number(choice)===s.roles.indexOf('witness');
    }
    for(const i of s.ballot)s.counts[i]+=s.roles[s.index]==='judge'?2:1;
    // Keep only totals. Individual ballots are discarded before passing the phone.
    s.ballot=[];
    if(++s.index<s.n) {s.page='cover';paint();focusRecipient();return;}
    decide();
  }
  function decide() {
    if(!s.runoff)s.tallies=s.counts.slice();
    if(s.surprise||s.alarm){finish('none','');return;}
    const joker=s.roles.indexOf('joker');
    if(joker>=0&&s.counts[joker]*2>s.weight){
      finish('joker','За шута подано больше половины голосов с учётом их веса.');return;
    }
    const order=s.candidates.slice().sort((i,j)=>s.counts[j]-s.counts[i]);
    const limit=s.counts[order[s.needed-1]];
    const certain=order.filter(i=>s.counts[i]>limit),tied=order.filter(i=>s.counts[i]===limit);
    if(certain.length+tied.length>s.needed) {
      if(s.runoff){
        if(s.reverse)finish('knower','Дважды вышла ничья. Знаток остался нераскрытым.');
        else if(s.target>=0)finish('civil','Повторная ничья. Двойному агенту не удалось подставить цель.');
        else finish('spy','Второе голосование снова закончилось ничьей.');
        return;
      }
      s.firstLeaders=certain;s.needed-=certain.length;s.candidates=tied;s.page='tie';paint();return;
    }
    const accused=[...s.firstLeaders,...order.slice(0,s.needed)];
    if(s.reverse){
      const found=s.roles[accused[0]]==='knower';
      finish(found?'seeker':'knower',found?'Искатели вычислили Знатока.':'Большинство голосов получил Искатель. Знаток остался нераскрытым.');
      return;
    }
    if(s.target>=0){
      const hit=accused.includes(s.target);
      finish(hit?'spy':'civil',hit?'Компания выбрала цель Двойного агента.':'Компания выбрала другого игрока. Двойной агент не выполнил задание.');
      return;
    }
    const correct=accused.every(i=>undercover(s.roles[i]));
    if(correct&&s.modes.includes('lastchance')){s.lastGuess=true;s.page='guess';paint();return;}
    finish(correct?'civil':'spy',correct?(s.spies===1?'Мирные вычислили шпиона.':'Мирные вычислили всех шпионов.'):(s.spies===1?'Подозрение пало на другого игрока.':'Хотя бы один шпион избежал разоблачения.'));
  }
  function tie() {
    return `<div class="rg-title"><p>Равное число голосов</p><h1>Ничья</h1></div>
      <section class="rg-card"><h2>Повторное голосование</h2>
        <p>Каждый снова выберет ${personLabel(s.needed)}. При новой ничьей ${s.reverse?'победит Знаток':s.target>=0?'победят мирные':'победят шпионы'}.</p>
        <div class="rg-tied">${s.candidates.map(i=>`<span>${portrait(i)}${safe(s.players[i])}</span>`).join('')}</div>
      </section><div class="rg-actions">${btn('Голосовать ещё раз','runoff')}${leave}</div>`;
  }
  function finish(team, reason) {
    if(!active())return;
    pause();s.page='result';
    s.title=({seeker:'Искатели победили',knower:'Знаток победил',civil:'Мирные победили',spy:s.spies===1&&!s.roles.includes('traitor')?'Шпион победил':'Команда шпионов победила',joker:'Шут победил'})[team]||'Роли раскрыты';
    if(s.target>=0&&team==='spy')s.title='Двойной агент победил';
    if(s.surprise){
      s.title='Все оказались шпионами!';
      team='none';reason='Сработал режим «Никому не верь». Секретного слова не было. Этот раунд без очков.';
    }
    if(s.alarm){
      s.title='Все оказались мирными!';
      team='none';reason='Сработала «Ложная тревога». У каждого было одно и то же слово. Шпионов не было, очки не начисляются.';
    }
    s.reason=reason;s.outcome=team;
    s.caught=s.target<0&&(s.lastGuess||(team==='civil'&&!!s.tallies));
    const notes=[];
    if(s.randomId)notes.push('Выпало правило «'+titles[s.randomId]+'».');
    if(!s.surprise&&!s.alarm){
      if(s.watched!==-1){
        notes.push('Свидетель знал, что '+s.players[s.watched]+' — шпион.'+(s.witnessCaught?' Шпион узнал Свидетеля. Свидетель остался без очка.':s.tallies?' Шпион не раскрыл Свидетеля.':''));
      }
      if(s.signal)notes.push('Тайный сигнал — «'+s.signal+'»');
      if(s.target>=0)notes.push('Цель Двойного агента — '+s.players[s.target]);
      if(s.roles.includes('sleeper'))notes.push('Слово Спящего шпиона — '+s.decoy);
      if(s.roles.includes('double'))notes.push('Слово Двойника — '+s.decoy);
      if(s.modes.includes('misinfo')){
        if(!s.misleading)notes.push('В этом раунде подмены подсказки не было.');
        else if(s.spyLevel==='easy')notes.push('Ложный намёк — «'+s.clue+'». Верный намёк — «'+s.trueClue+'».');
        else notes.push('Шпионам показали ложную категорию «'+s.spyGroup+'».');
      }
      if(s.taboo?.length)notes.push('Запретные слова — '+s.taboo.join(', '));
    }
    if(s.oldWord)notes.push('До смены слово было «'+s.oldWord+'».');
    if(s.protocol.interrogation>=0)notes.push('Допросили игрока '+s.players[s.protocol.interrogation]+'.');
    if(s.lastGuess)notes.push('Шпион воспользовался последним шансом.');
    s.notes=notes;
    s.winners=s.ids.filter(i=>{
      const role=s.roles[i];
      if(s.reverse)return role===team;
      if(role==='witness'&&s.witnessCaught)return false;
      if(team==='joker')return role==='joker';
      if(team==='spy')return dangerTeam(role);
      return team==='civil'&&role!=='joker'&&!dangerTeam(role);
    });
    const {players,roles,winners,title,word,group}=s;
    recordRound({players:[...players],roles:[...roles],winners:[...winners],title,reason,word,group:s.surprise?'Никому не верь':group,surprise:!!s.surprise,alarm:!!s.alarm,notes});
    feedback(db.protocolLooks?(team==='civil'?'win-civil':team==='spy'?'win-spy':'end'):'end');paint();
  }
  function result() {
    return `<div class="rg-title cine-outcome" data-outcome="${s.outcome}">${s.winners.length?medal('trophy'):''}
      ${db.protocolLooks?`<div class="cine-stamp" aria-hidden="true">${s.outcome==='civil'?'ОПЕРАЦИЯ УСПЕШНА':s.outcome==='spy'?'ОПЕРАЦИЯ ПРОВАЛЕНА':'ДОСЬЕ ОТКРЫТО'}</div>`:''}<h1>${s.title}</h1><p>${safe(s.reason)}</p></div>
      <section class="panel rg-panel rg-result">
        ${s.surprise?`<div class="rg-role-icon">${glyph('masks',32)}</div>`:`
          <div class="rg-overline">Секретное слово · ${safe(s.group)}</div>
          <h2 class="rg-word">${safe(s.word)}</h2>
          ${explanation(s.description)}
          ${s.guess!==null?`<p>Догадка шпиона — <b>${safe(s.guess)}</b></p>`:''}`}
        ${s.notes.map(note=>`<p class="rg-note">${safe(note)}</p>`).join('')}
        ${s.links.length?`<details class="rg-tasks"><summary>У кого какая ассоциация</summary>
          ${s.links.map((link,i)=>link?`<p><b>${safe(s.players[i])}</b> · ${safe(link)}${s.roles[i]==='amnesiac'&&!s.second?' (не выдана)':''}</p>`:'').join('')}</details>`:''}
        ${s.missions.length?`<details class="rg-tasks"><summary>Секретные задания</summary>
          ${s.missions.map((task,i)=>`<p><b>${safe(s.players[i])}</b><br>${safe(task)}</p>`).join('')}</details>`:''}
        <div class="rg-scoreboard">${s.ids.map(i=>`
          <div class="rg-score" style="--row:${Math.min(i,7)}">
            <span class="rg-avatar" aria-hidden="true">${portrait(i)}</span>
            <div class="rg-name"><b>${safe(s.players[i])}</b>
              <small class="${dangerTeam(s.roles[i])?'rg-mark':''}">${titles[s.roles[i]]}</small>${db.protocolLooks&&s.caught&&undercover(s.roles[i])?'<span class="cine-exposed" aria-hidden="true">РАСКРЫТ</span>':''}</div>
            ${s.tallies?`<div class="rg-score-votes">${votesLabel(s.tallies[i])}${s.runoff&&s.candidates.includes(i)?`<small>Повтор · ${s.counts[i]}</small>`:''}</div>`:''}
            <span class="rg-point">${s.winners.includes(i)?'+1':''}</span>
          </div>`).join('')}</div></section>
      <div class="rg-actions"><button type="button" class="primary" data-action="start">Новый раунд ${glyph('arrow')}</button><button type="button" class="secondary" data-action="home">${glyph('sliders',18)} К настройкам</button></div>`;
  }
  function paint(refresh=false) {
    if(!s)return;
    const view=({deal,mid:midpoint,talk,guess,market:protocolChoice,interrogate:protocolChoice,expose:confirm,early:confirm,cover:ballotCover,ballot,tie,result})[s.page];
    const label=s.randomId&&['deal','talk'].includes(s.page)?`<div class="rg-random">${glyph('sliders',16)} Выпало «${safe(titles[s.randomId])}»</div>`:'';
    renderRound(`<section class="round-view rg${refresh?' rg-refresh':''}${s.opened?' rg-revealed':''}" data-phase="${s.page}" style="--hold-ms:${holdTime}ms">${label}${view()}</section>`);
    if(db.protocolLooks)SpyCinema.decorate(document.querySelector('.rg'),s.page,s.opened,refresh,s.protocol.shifted&&s.second);
  }
  document.addEventListener('change',e=>{
    if(!s||s.page!=='deal'||!s.opened||e.target.id!=='rg-target')return;
    const b=document.querySelector('[data-round="inspect"]');if(b)b.disabled=e.target.value==='';
  });
  document.addEventListener('submit',e=>{
    if(!s||s.page!=='guess'||e.target.id!=='rg-guess')return;
    e.preventDefault();
    const value=document.querySelector('#guess-word').value.trim();
    if(!value)return;
    s.guess=value;
    const match=normalized(s.word)===normalized(value);
    finish(match?'spy':'civil',match?'Шпион угадал секретное слово.':'Шпион не угадал секретное слово.');
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-round]');
    if(!b||!active()||b.disabled||!b.isConnected)return;
    const action=b.dataset.round;
    if(s.page==='deal') {
      if(action==='show'&&!s.opened&&!s.confirmReveal){toast('Удерживайте кнопку чуть дольше');}
      else if(action==='request-reveal'&&!s.opened&&!s.confirmReveal&&!document.hidden&&!document.querySelector('dialog[open]')){
        cancelHold();guard();s.confirmReveal=true;paint();
        document.querySelector('[data-round="confirm-reveal"]')?.focus({preventScroll:true});
      } else if(action==='cancel-reveal'&&!s.opened&&s.confirmReveal){
        cancelHold();s.confirmReveal=false;paint();
        document.querySelector('[data-round="request-reveal"]')?.focus({preventScroll:true});
      } else if(action==='confirm-reveal'&&s.confirmReveal){
        cancelHold();openCard(b);
      }
      else if(action==='conceal-card'&&s.opened){conceal();focusRecipient();}
      else if(action==='hide'&&s.opened){feedback('tap');nextCard();}
      else if(action==='inspect'&&s.opened&&s.roles[s.index]==='detective'&&s.checked===-1&&!s.second){
        const target=document.querySelector('#rg-target').value;
        if(target!==''&&s.ids.includes(Number(target))&&Number(target)!==s.index){s.checked=Number(target);paint(true);}
      }
    } else if(action==='second'&&(s.page==='mid'||(s.page==='talk'&&!s.length&&!s.second&&s.redeal))){
      changeWord();s.index=0;s.second=true;s.opened=false;s.confirmReveal=false;s.page='deal';paint();
    } else if(s.page==='talk') {
      tick();if(s.page!=='talk')return;
      if(action==='pause'){running()?pause():resume();feedback('tap');paint(true);}
      else if((action==='guess'&&s.canGuess)||action==='expose')interrupt(action);
      else if(action==='market'&&s.protocol.moves.length){
        const i=Number(b.dataset.i);if(s.ids.includes(i)&&!s.protocol.used[i]){s.pendingMarket=i;interrupt('market');}
      }
      else if(action==='interrogate'&&s.modes.includes('interrogation')&&s.protocol.interrogation<0){if(db.protocolLooks)feedback('interrogate');interrupt('interrogate');}
      else if(action==='vote') {
        if(s.modes.includes('shift')&&!s.second)return;
        if(!s.second&&s.redeal)interrupt('early');
        else startBallot();
      }
    } else if(s.page==='guess'&&s.lastGuess&&action==='give-up')finish('civil','Шпион отказался от последнего шанса.');
    else if(s.page==='market'&&action==='market-confirm'){
      s.protocol.used[s.pendingMarket]=true;s.page='talk';if(s.resume)resume();paint();
    } else if(s.page==='interrogate'&&action==='interrogate-confirm'){
      const i=Number(document.querySelector('#rg-interrogate').value);
      if(s.ids.includes(i)){s.protocol.interrogation=i;s.page='talk';if(s.resume)resume();paint();}
    } else if(['guess','expose','early','market','interrogate'].includes(s.page)&&action==='back'&&!s.lastGuess) {
      s.page='talk';if(s.resume)resume();paint();
    } else if(s.page==='early'&&action==='early')startBallot();
    else if(s.page==='expose'&&action==='finish')finish('none','Раунд завершён без начисления очков.');
    else if(s.page==='cover'&&action==='open'&&!document.hidden&&!document.querySelector('dialog[open]')){guard();s.page='ballot';paint();}
    else if(s.page==='ballot'&&action==='conceal-ballot'){conceal();focusRecipient();}
    else if(s.page==='ballot'&&action==='pick')selectCandidate(Number(b.dataset.i));
    else if(s.page==='ballot'&&action==='submit'){feedback('tap');submitVote();}
    else if(s.page==='tie'&&action==='runoff')startBallot(true);
  });
  // The only browser history entry is an opaque guard. Never store a role,
  // word, player number or vote in a URL or history state.
  function guard() {
    try {
      if(!history.state?.spyGuard)history.pushState({spyGuard:true},'');
    }catch{} // Local viewers may not expose the History API.
  }
  const holdTime=550;
  let hold=null;
  function cancelHold(){
    if(!hold)return;
    clearTimeout(hold.timer);
    hold.button.classList.remove('holding');
    hold.button.closest('.rg')?.classList.remove('rg-holding');
    hold=null;
  }
  // Both the hold gesture and the explicit two-step alternative use this gate.
  function openCard(button){
    if(s?.page!=='deal'||s.opened||document.hidden||!button.isConnected||document.querySelector('dialog[open]'))return;
    s.confirmReveal=false;guard();s.opened=true;feedback('reveal');paint();
  }
  function beginHold(button,pointer,key){
    if(hold||s?.page!=='deal'||s.opened||s.confirmReveal||document.hidden||!button.isConnected)return;
    const pending=hold={button,pointer,key};
    button.classList.add('holding');
    button.closest('.rg')?.classList.add('rg-holding');
    pending.timer=setTimeout(()=>{
      if(hold!==pending)return;
      cancelHold();
      if(s?.confirmReveal)return;
      openCard(button);
    },holdTime);
  }
  const revealButton=e=>e.target.closest?.('[data-round="show"]');
  document.addEventListener('pointerdown',e=>{
    if(hold){cancelHold();return;}
    const b=revealButton(e);
    if(!b||e.button!==0||e.isPrimary===false)return;
    e.preventDefault();
    try{b.setPointerCapture(e.pointerId)}catch{}
    beginHold(b,e.pointerId,null);
  });
  document.addEventListener('pointermove',e=>{
    if(!hold||hold.pointer!==e.pointerId)return;
    const r=hold.button.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancelHold();
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    document.addEventListener(name,e=>{if(hold&&hold.pointer===e.pointerId)cancelHold()},true);
  }
  document.addEventListener('contextmenu',e=>{if(revealButton(e))e.preventDefault()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){conceal();return;}
    const b=revealButton(e);
    if(!b||![' ','Enter'].includes(e.key))return;
    e.preventDefault();
    if(!e.repeat)beginHold(b,null,e.key);
  });
  document.addEventListener('keyup',e=>{if(hold&&hold.key===e.key)cancelHold()});
  document.addEventListener('focusout',e=>{if(hold&&hold.key&&e.target===hold.button)cancelHold()});
  function conceal() {
    cancelHold();
    if(!s)return;
    if(s.page==='deal'&&(s.opened||s.confirmReveal)){s.opened=false;s.confirmReveal=false;paint();}
    else if(s.page==='ballot'){
      // Never restore an unsubmitted ballot after the private screen is closed.
      // The witness dropdown is discarded by repainting, too.
      s.ballot=[];s.page='cover';paint();
    } else if(s.page==='guess'){
      // A draft is not an attempt. Do not retain it in a backgrounded screen.
      const field=document.querySelector('#guess-word');
      if(field){field.value='';field.blur();}
    }
  }
  document.addEventListener('visibilitychange',()=>document.hidden?conceal():tick());
  window.addEventListener('blur',conceal);
  window.addEventListener('pagehide',conceal);
  window.addEventListener('pageshow',e=>{if(e.persisted){conceal();tick()}});
  window.addEventListener('popstate',()=>{
    if(!s)return;
    conceal();
    if(!active())navigate('home');
  });
  return Object.freeze({start,destroy,active,conceal});
})();

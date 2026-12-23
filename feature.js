/* The public player portraits and the private role illustrations have separate atlases.
   Never index the public portrait sheet by a role or load a role-specific image URL. */
window.SpyArt=(()=>{
 const ids=['civil','spy','witness','detective','joker','traitor','double','mute','judge','amnesiac','agent','knower','seeker','sleeper','alley','investigation'];
 function position(i,columns,rows){
  return 'background-position:'+(100*(i%columns)/(columns-1))+'% '+(100*Math.floor(i/columns)/(rows-1))+'%';
 }
 function tile(id){
  const n=ids.indexOf(id);
  return n<0?'':'<span aria-hidden="true" class="role-art" style="'+position(n,4,4)+'"></span>';
 }
 function photo(id){
  const n=Number.isInteger(id)&&id>=0&&id<30?id:0;
  // Crop each 210 × 168 landscape tile to a centered square.
  const x=100*((n%6)*210+21)/(1260-168);
  return '<span class="portrait" aria-hidden="true"><span class="agent-face film-face" style="background-position:'+x+'% '+Math.floor(n/6)*25+'%"></span></span>';
 }
 return Object.freeze({has:id=>ids.includes(id),tile,photo});
})();

window.SpyFinale=(()=>{
 'use strict';
 let current=null;
 function stop(){if(current)current(false)}
 function show({team,roles,players,spies,reverse,caught,guessed}){
  stop();
  const endSound=team==='civil'?'win-civil':team==='spy'?'win-spy':'end';
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if(!db.motion||reduced?.matches||document.hidden||team==='none'){
    if(!document.hidden)feedback(endSound);
    return;
  }
  const compact=SpyCinema.levelFor(db)==='minimal';
  const names=players.filter((_,i)=>reverse?roles[i]==='knower':team==='joker'?roles[i]==='joker':['spy','sleeper','agent'].includes(roles[i]));
  const agent=roles.includes('agent'),sleeper=spies===1&&roles.includes('sleeper');
  const subject=team==='joker'?'Шут':reverse?'Знаток':agent?'Двойной агент':sleeper?'Спящий шпион':spies>1?'Шпионы':'Шпион';
  const art=team==='joker'?'joker':reverse?'knower':agent?'agent':sleeper?'sleeper':team==='spy'?'alley':'spy';
  const verdict=agent?(team==='spy'?'Цель подставлена':'Цель не подставлена'):
    team==='joker'?'Шут победил':team==='seeker'?'Знаток раскрыт':team==='knower'?'Знаток победил':
    team==='spy'?(guessed?'Слово угадано':spies>1?'Шпионы победили':'Шпион победил'):
    caught?(spies>1?'Раскрыты':'Раскрыт'):'Слово не угадано';
  const stage=document.createElement('dialog');
  stage.id='case-finale';stage.className=compact?'cut-short':'cut-long';
  stage.setAttribute('aria-label','Разоблачение');stage.dataset.win=team;
  const duration=compact?2350:3300,impact=compact?660:1110;
  stage.style.setProperty('--impact',impact+'ms');
  stage.style.setProperty('--span',duration+'ms');
  stage.innerHTML=`<div class="film-still" aria-hidden="true">${SpyArt.tile(art)}<i class="film-scan"></i></div>
   <div class="film-gate" aria-hidden="true"></div>
   <div class="film-credit"><span>${subject}</span><b>${names.map(safe).join(' · ')}</b><strong>${verdict}</strong></div>
   <button autofocus type="button">К итогам ${icon('arrow',18)}</button>`;
  let timer,sting;
  function finish(ring=false){
   if(current!==finish)return;
   current=null;clearTimeout(timer);clearTimeout(sting);
   document.removeEventListener('visibilitychange',hide);
   window.removeEventListener('pagehide',hide);
   reduced?.removeListener?.(hide);
   if(stage.open&&stage.close)stage.close();
   stage.remove();
   if(sting)stopSounds();
   if(ring&&!document.hidden)feedback(endSound);
  }
  function hide(){finish(false)}
  current=finish;
  stage.addEventListener('click',()=>finish(!!sting));
  stage.addEventListener('cancel',hide);
  stage.addEventListener('close',hide);
  document.addEventListener('visibilitychange',hide);
  window.addEventListener('pagehide',hide);
  reduced?.addListener?.(hide);
  document.body.appendChild(stage);
  try{stage.showModal()}catch{stage.setAttribute('open','')}
  feedback('unmask');
  sting=setTimeout(()=>{sting=null;if(current===finish&&!document.hidden)feedback(endSound)},impact);
  timer=setTimeout(hide,duration);
 }
 return Object.freeze({show,stop});
})();

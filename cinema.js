/* Local-only effects. All private decoration exists only inside the open card.
   Sound is synthesized, never recorded, and never depends on a hidden role. */
window.SpyCinema=(()=>{
 'use strict';
 const levels={minimal:'Минимальный',cinematic:'Кинематографический',max:'Максимальный'};
 const allowed=level=>Object.prototype.hasOwnProperty.call(levels,level);
 const levelFor=db=>db.protocolLooks?(allowed(db.cinemaLevel)&&db.cinemaLevel!=='minimal'?db.cinemaLevel:'cinematic'):'minimal';
 const monogram='<span class="cine-monogram" aria-hidden="true"><i></i><b>OSW</b></span>';
 function decorate(root,phase,opened,refresh,shifted){
  if(!root||document.documentElement.dataset.cinema==='minimal')return;
  if(phase==='deal'&&opened&&!refresh){
   const heading=root.querySelector('.rg-open .rg-word');
   if(heading){
    // Random-looking fixed-length code is decorative; it contains no secret data.
    const veil=document.createElement('span');
    veil.className='cine-decode';veil.setAttribute('aria-hidden','true');
    for(const code of ['7A·03·9F','0B·81·2C','4E·6D·11']){
     const lane=document.createElement('span');lane.textContent=code;veil.append(lane);
    }
    const wrapper=document.createElement('div');wrapper.className='cine-word-wrap';heading.replaceWith(wrapper);wrapper.append(heading,veil);
   }
  }
  if(phase==='deal'&&shifted&&!opened)root.classList.add('cine-rekey');
 }
 // Finite one-shot cues, synthesized directly on the native audio thread.
 // Only the shared mono noise buffer needs PCM generation in JavaScript.
 const banks=new WeakMap();
 function silence(ctx){
  const bank=banks.get(ctx);
  if(!bank)return;
  for(const src of bank.active){try{src.stop()}catch{}src.disconnect()}
  bank.active.clear();bank.recent.clear();
 }
 function sound(ctx,kind){
  if(ctx.state==='closed')return;
  let bank=banks.get(ctx);
  if(!bank){
   // A local, deterministic source keeps reveal sounds identical and does
   // not advance the game's random generator.
   const rate=Math.min(16000,ctx.sampleRate);
   const noise=ctx.createBuffer(1,Math.ceil(rate*.65),rate);
   const samples=noise.getChannelData(0);
   let seed=81271;
   for(let i=0;i<samples.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    samples[i]=seed/2147483648-1;
   }
   bank={noise,recent:new Map(),active:new Set()};
   banks.set(ctx,bank);
  }
  const clock=ctx.currentTime;
  if(clock-(bank.recent.get(kind)??-Infinity)<(kind==='tap'?.047:.11))return;
  bank.recent.set(kind,clock);
  const start=clock+.006;
  function play(src,at,duration,level,attack,filter){
   const gain=ctx.createGain(),param=gain.gain;
   const t=start+at,peak=t+attack;
   param.setValueAtTime(.00001,t);
   if(param.linearRampToValueAtTime)param.linearRampToValueAtTime(level,peak);
   else param.exponentialRampToValueAtTime(level,peak);
   param.exponentialRampToValueAtTime(level*.002,t+duration);
   if(filter){src.connect(filter);filter.connect(gain)}else src.connect(gain);
   gain.connect(ctx.destination);
   bank.active.add(src);
   src.onended=()=>{
    bank.active.delete(src);src.disconnect();filter?.disconnect();gain.disconnect();
   };
   if(filter)src.start(t,0,duration);
   else{src.start(t);src.stop(t+duration+.001)}
  }
  function noise(at,duration,level,low,high,attack=.002){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
   src.buffer=bank.noise;filter.type='bandpass';
   const center=Math.sqrt(low*high);
   filter.frequency.value=center;filter.Q.value=Math.max(.55,center/(high-low));
   play(src,at,duration,level*.7,attack,filter);
  }
  function tone(at,duration,level,from,to=from,attack=.004,metal=0){
   function partial(factor,gain,span){
    const src=ctx.createOscillator(),freq=src.frequency;
    src.type='sine';freq.setValueAtTime(from*factor,start+at);
    if(from!==to)freq.exponentialRampToValueAtTime(to*factor,start+at+span*.43);
    play(src,at,span,gain,Math.min(attack,span*.7));
   }
   partial(1,level,duration);
   if(metal)partial(2.013,level*metal,duration*.42);
  }
  function key(at,v){
   noise(at,.024,.085*v,1100,6900);
   noise(at+.015,.035,.038*v,500,3700);
   tone(at,.031,.026*v,1590,710,.001,.2);
   tone(at+.009,.047,.03*v,415,238,.002);
  }
  function pulse(at,v){
   // A second, higher partial keeps the impact audible on phone speakers.
   tone(at,.17,.082*v,154,65,.005,.54);
   tone(at+.012,.11,.027*v,284,141,.004);
   noise(at,.077,.063*v,70,480,.006);
  }
  function bell(at,d,f,v){
   tone(at,d,v,f,f,.009,.15);
   tone(at+.019,d*.8,v*.24,f*1.502,f*1.5,.025);
  }
  switch(kind){
   case 'tap':key(0,.68);break;
   case 'reveal':
    // Folder opening, then three short typewriter strokes.
    noise(0,.19,.085,420,3100,.044);noise(.06,.14,.05,1900,6600,.02);
    key(.112,.92);key(.19,.62);key(.248,.78);bell(.272,.205,659,.022);break;
   case 'interrogate':
    key(0,.95);noise(.025,.36,.038,700,3900,.045);
    tone(.06,.38,.015,340,175,.016,.25);
    pulse(.145,.77);pulse(.325,.52);key(.528,.56);break;
   case 'vote':
    noise(0,.27,.046,180,1850,.075);pulse(.06,.8);pulse(.225,.52);
    tone(.26,.26,.026,330,294,.026);break;
   case 'shift':
    noise(0,.19,.087,670,5300,.018);noise(.199,.25,.063,1400,5300,.045);
    tone(.01,.19,.032,704,218,.013,.32);key(.213,.91);
    tone(.256,.26,.035,225,554,.043,.15);bell(.367,.253,831,.017);break;
   case 'win-civil':
    pulse(.03,.61);noise(.018,.39,.042,500,3400,.12);
    bell(.052,.7,196,.036);bell(.19,.62,293.66,.044);
    bell(.315,.6,493.88,.042);bell(.325,.53,587.33,.018);break;
   case 'win-spy':
    pulse(.01,.82);noise(.08,.38,.06,310,2500,.033);
    tone(.035,.78,.045,201,146.83,.035,.32);tone(.135,.62,.034,311,293.66,.05);
    noise(.29,.2,.04,600,3900,.045);tone(.31,.6,.038,246.94,220,.012,.32);break;
   case 'end':
    noise(.03,.19,.06,420,3100,.032);key(.037,.7);
    bell(.052,.44,293.66,.036);bell(.228,.43,220,.03);break;
   case 'time':
    for(const t of [0,.148,.296]){noise(t,.037,.039,1100,5100);tone(t,.133,.035,739.99,740,.005,.27)}
    break;
   case 'intro':case 'brand':{
    // OSW signature: a slow glassy rise, lock click, bright open fifth.
    const k=kind==='intro'?1:.76;
    noise(0,.62*k,.06,180,2500,.218*k);
    tone(.01,.8*k,.047,124,146.83,.165*k,.33);
    bell(.176*k,.64*k,293.66,.035);key(.342*k,.67);
    bell(.36*k,.58*k,440,.044);bell(.459*k,.48*k,659.25,.022);
    tone(.532*k,.36*k,.009,1318.51);tone(.532*k,.35*k,.006,1321.51);break;
   }
   case 'unmask':
    // Public, outcome-neutral build and stamp before either team's sting.
    noise(0,.54,.064,280,2400,.266);
    tone(0,.45,.03,125,295,.231,.4);
    key(.079,.65);key(.175,.55);key(.25,.58);
    pulse(.352,1);noise(.358,.22,.102,180,3900);
    tone(.371,.38,.041,302,147,.009,.28);break;
  }
 }
 return Object.freeze({levels,allowed,levelFor,monogram,decorate,sound,silence});
})();

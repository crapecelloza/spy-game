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
 function tone(ctx,freq,end,at,duration,volume,type='sine'){
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=type;osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(end,at+duration);
  gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  osc.connect(gain);gain.connect(ctx.destination);
  osc.onended=()=>{osc.disconnect();gain.disconnect()};osc.start(at);osc.stop(at+duration+.01);
 }
 let noise=null,noiseContext=null,lastTap=-Infinity;
 function rustle(ctx,at,seconds,volume,frequency){
  if(noiseContext!==ctx){noiseContext=ctx;noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.45),ctx.sampleRate);
   const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();src.buffer=noise;
  filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.85;
  gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.01);gain.gain.exponentialRampToValueAtTime(.0001,at+seconds);
  src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.onended=()=>{src.disconnect();filter.disconnect();gain.disconnect()};
  src.start(at,0,seconds);
 }
 function sound(ctx,kind){
  const t=ctx.currentTime;
  const note=(f,e,delay,d,v,type)=>tone(ctx,f,e,t+delay,d,v,type);
  const hiss=(delay,d,v,f)=>rustle(ctx,t+delay,d,v,f);
  switch(kind){
   case 'tap':if(t-lastTap<.045)return;lastTap=t;hiss(0,.034,.026,1700);note(690,350,0,.045,.02,'triangle');return;
   case 'reveal':hiss(0,.19,.04,1100);for(let i=0;i<3;i++)note(990+i*150,450+i*90,.06+i*.05,.05,.024,'triangle');return;
   case 'interrogate':note(92,62,0,.16,.07);note(92,62,.24,.14,.05);hiss(.09,.08,.04,2200);return;
   case 'vote':note(110,72,0,.1,.07);note(88,55,.21,.17,.07);return;
   case 'shift':hiss(0,.24,.045,1800);note(400,135,0,.2,.04,'triangle');note(380,780,.23,.19,.034);return;
   case 'win-civil':[262,330,392,523].forEach((f,i)=>note(f,f,.09*i,.24,.055));return;
   case 'win-spy':hiss(0,.34,.045,850);[246,185,123].forEach((f,i)=>note(f,f*.92,i*.12,.25,.06,'triangle'));return;
   case 'end':[196,294,392].forEach((f,i)=>note(f,f,i*.14,.16,.048));return;
   case 'time':[740,740,740].forEach((f,i)=>note(f,f,i*.14,.12,.046));return;
   case 'brand':note(165,330,0,.22,.06);note(440,660,.19,.26,.04);return;
  }
 }
 return Object.freeze({levels,allowed,levelFor,monogram,decorate,sound});
})();

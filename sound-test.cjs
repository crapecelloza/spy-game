/* Verify finite gain envelopes, private cue identity and cleanup. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const math=Object.create(Math);
math.random=()=>{throw Error('audio should not affect the gameplay RNG')};
const window={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'cinema.js'),'utf8'),{window,Math:math});
const {sound,silence}=window.SpyCinema;
const cues=['tap','reveal','interrogate','vote','shift','win-civil','win-spy','end','time','brand','intro','unmask'];
function device(sampleRate){
 const sources=[],gains=[],out={};
 function parameter(){
  const events=[];
  function set(value,time){assert(value>0&&Number.isFinite(value));assert(time>=4&&time<5);events.push([value,time])}
  return {events,setValueAtTime:set,linearRampToValueAtTime:set,exponentialRampToValueAtTime:set};
 }
 const node=()=>({connect(to){this.target=to},disconnect(){this.closed=true}});
 function source(){
  const src={...node(),frequency:parameter(),
   stop(t){if(t===undefined)this.stopped=true;else this.end=t},
   start(t,offset,duration){this.at=t;if(duration)this.end=t+duration}
  };
  sources.push(src);return src;
 }
 return {sampleRate,destination:out,currentTime:4,sources,gains,buffers:0,
  createBuffer(channels,size,rate){
   assert(channels===1&&rate<=sampleRate&&size>0&&size<=sampleRate);
   const data=new Float32Array(size);this.buffers++;
   return {getChannelData:()=>data};
  },
  createOscillator:source,createBufferSource:source,
  createBiquadFilter:()=>({...node(),frequency:parameter(),Q:parameter()}),
  createGain(){const g={...node(),gain:parameter()};gains.push(g);return g}
 };
}
function render(ctx,name){
 const offset=ctx.sources.length;
 sound(ctx,name);
 const stems=ctx.sources.slice(offset);
 assert(stems.length>=2&&stems.length<=25,name);
 const graph=stems.map(src=>{
  assert(src.at>=4&&src.end>src.at&&src.end<5,name+' duration');
  const g=src.buffer?src.target.target:src.target;
  assert.equal(g.target,ctx.destination);
  const env=g.gain.events;
  assert(env.length===3&&env[0][1]<env[1][1]&&env[1][1]<env[2][1],name+' envelope');
  assert(env[0][0]<.001&&env[1][0]<.1&&env[2][0]<.001,name+' peak and fade');
  return [src.at,src.end,src.frequency.events,env];
 });
 return {graph,stems};
}
for(const rate of [44100,48000]){
 const ctx=device(rate);
 for(const name of cues){
  const first=render(ctx,name),sourceCount=ctx.sources.length;
  sound(ctx,name);
  assert.equal(ctx.sources.length,sourceCount,'retrigger gate');
  first.stems.forEach(s=>s.onended());silence(ctx);
  const second=render(ctx,name);
  assert.equal(ctx.buffers,1,'noise cache');
  assert.deepEqual(first.graph,second.graph,'sound changed on replay');
  if(name==='reveal')assert.deepEqual(first.graph,render(device(rate),name).graph);
  silence(ctx);
  assert([...first.stems,...second.stems].every(s=>s.closed));
  assert(second.stems.every(s=>s.stopped));
 }
 console.log(rate+' Hz · '+cues.length+' cues · cache, finite envelopes, privacy and shutdown passed');
}

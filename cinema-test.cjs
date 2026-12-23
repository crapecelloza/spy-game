const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const ctx=vm.createContext({});ctx.window=ctx;
vm.runInContext(read('cinema.js'),ctx);
const C=ctx.SpyCinema;
for(const [state,level] of [[{},'minimal'],[{protocolLooks:false,cinemaLevel:'max'},'minimal'],[{protocolLooks:true},'cinematic'],[{protocolLooks:true,cinemaLevel:'max'},'max']])assert.equal(C.levelFor(state),level);
function fakeAudio(){
 const durations=[],param=()=>({setValueAtTime(){},exponentialRampToValueAtTime(){}});
 const make=()=>({connect(){},disconnect(){},frequency:param(),gain:param(),Q:param(),start(){},stop(t){durations.push(t)}});
 return {durations,currentTime:20,sampleRate:8000,destination:{},createOscillator:make,createGain:make,createBiquadFilter:make,
 createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),createBufferSource:()=>({...make(),start:(t,offset,d)=>durations.push(t+d)})};
}
const audio=fakeAudio();
for(const kind of ['tap','reveal','interrogate','vote','shift','win-civil','win-spy','end','time','brand'])C.sound(audio,kind);
assert(audio.durations.length>20&&audio.durations.every(t=>t<=21),'bounded sound cues');
const bootCode=read('index.html').match(/<script>\s*([\s\S]*?)<\/script>/)[1];
function boot(roll,saved){
 const node=()=>({hidden:true,dataset:{},classList:{add(){}},remove(){this.removed=true},setAttribute(){},addEventListener(){}});
 const elements={'boot':node(),'boot-caption':node(),'boot-retry':node(),'boot-skip':node(),'boot-progress':node()},root=node();let loaded,ready=true,timeout,show;
 const globals={document:{getElementById:id=>elements[id],documentElement:root,addEventListener:(_,f)=>loaded=f,querySelector:()=>ready?{}:null},
 localStorage:{getItem:()=>JSON.stringify(saved)},sessionStorage:{getItem:()=>null,setItem(){}},
 Math:Object.assign(Object.create(Math),{random:()=>roll}),window:{matchMedia:()=>({matches:false})},setTimeout:(fn,delay)=>{if(delay===18000)timeout=fn;if(delay===250)show=fn;return 1},clearTimeout(){},location:{reload(){}}};
 vm.runInNewContext(bootCode,globals);
 return {elements,root,show:()=>show(),done:()=>loaded(),fail:()=>{ready=false;timeout()}};
}
for(const [roll,v] of [[0,3],[.00999,3],[.01,1],[.105,2],[.20,0],[.99,0]]){
 const b=boot(roll,{protocolLooks:true,cinemaLevel:'max'});
 assert.equal(b.elements.boot.dataset.variant,String(v));assert.equal(b.root.dataset.cinema,'max');
}
const fast=boot(.5,{});fast.done();fast.show();assert(fast.elements.boot.hidden&&fast.elements.boot.removed);
const b=boot(.5,{protocolLooks:true});assert(b.elements.boot.hidden);b.show();assert(!b.elements.boot.hidden);
b.elements['boot-skip'].onclick();assert(b.elements.boot.hidden&&!b.elements['boot-progress'].hidden);b.done();assert(b.elements.boot.removed&&b.elements['boot-progress'].removed);
const failure=boot(.5,{});failure.elements['boot-skip'].onclick();failure.fail();assert(!failure.elements.boot.hidden&&!failure.elements['boot-retry'].hidden&&failure.elements['boot-skip'].hidden);
console.log('Cinema levels, finite sound cues, 1% splash boundary, skip and failure recovery passed.');

// Deterministic Web Audio graph double. No speaker access or external assets.
const assert=require('node:assert/strict');
global.window=global;
require('../src/game.js');
require('../src/foley.js');
let made=0,starts=0,peakNodes=0,ctx,voices=new Set(),samples=[],history=[];
class Param{
 constructor(value=0){this.value=value;}
 setTargetAtTime(v,t,amount){assert(Number.isFinite(v));assert(t>=0);assert(amount>0);this.value=v;}
 cancelScheduledValues(){}
}
class Node{
 connect(target){this.next=target;return target;}
 disconnect(){this.next=null;}
}
class Source extends Node{
 constructor(){super();this.playbackRate=new Param(1);}
 start(at,offset=0){
  assert(at>=0);starts++;voices.add(this);
  peakNodes=Math.max(peakNodes,voices.size);
  this.at=at;this.offset=offset;this.stopAt=this.loop?Infinity:at+this.buffer.duration/this.playbackRate.value;
 }
 stop(){voices.delete(this);this.stopAt=Math.min(this.stopAt,ctx.currentTime);this.onended?.();}
}
class MockContext{
 constructor(){made++;this.currentTime=0;this.state='suspended';ctx=this;this.destination={};}
 resume(){this.state='running';return Promise.resolve();}
 createGain(){let n=new Node();n.gain=new Param(1);if(!this.bus)this.bus=n;return n;}
 createStereoPanner(){let n=new Node();n.pan=new Param(0);return n;}
 createBufferSource(){return new Source();}
 createBuffer(ch,n,hz){assert.equal(ch,1);let ar=new Float32Array(n);let b={duration:n/hz,hz,getChannelData:()=>ar};samples.push(ar);return b;}
 tick(dt,mix=false){
  const next=this.currentTime+dt,num=Math.floor(dt*32000+.5);
  if(mix){let left=new Float32Array(num),right=new Float32Array(num);
   for(const v of voices){let data=v.buffer.getChannelData(),rate=v.playbackRate.value;
    let gain=v.next.gain.value*this.bus.gain.value,p=v.next.next.pan.value,angle=(p+1)*Math.PI/4;
    let gL=gain*Math.cos(angle),gR=gain*Math.sin(angle);
    for(let i=0;i<num;i++){
      let t=this.currentTime+i/32000;if(t<v.at||t>v.stopAt)continue;
      let index=Math.floor(((t-v.at)*rate+v.offset)*32000)%data.length;
      left[i]+=gL*data[index];right[i]+=gR*data[index];
    }
   }
   history.push([left,right]);
  }
  this.currentTime=next;
  for(const v of voices)if(v.stopAt<=next)v.stop();
 }
}
const audio=makeFoley(),model=new Legion.Campaign((n,s)=>audio.event(n,s));
audio.volume(.93);audio.mute(true);audio.pause(false);audio.update(model.s);assert.equal(made,0);
global.AudioContext=MockContext;
console.time('bake');audio.unlock();console.timeEnd('bake');
audio.unlock();assert.equal(made,1);assert.equal(ctx.state,'running');
assert.equal(voices.size,6);assert.equal(ctx.bus.gain.value,0);
audio.mute(false);audio.volume(1);
for(let ar of samples){
 let peak=0,power=0;for(const v of ar){peak=Math.max(peak,Math.abs(v));power+=v*v;}
 assert(peak<1.1&&peak>.68);assert(Math.sqrt(power/ar.length)>.01);
}
model.start();let steps=0;
while(model.s.phase!=='end'&&steps++<10000){
 const s=model.s;if(s.phase==='threat'&&s.progress>.367)model.order(s.threat);
 model.step(.025);audio.update(s);ctx.tick(.025,true);
}
assert.equal(model.s.hits,15);assert.equal(model.s.phase,'end');assert(peakNodes<=30);
model.start();for(let i=0;i<390;i++){model.step(.025);audio.update(model.s);ctx.tick(.025,true);}
assert.equal(model.s.losses,1);
let peak=0,power=0,n=0;
for(const frame of history)for(const ar of frame)for(const x of ar){peak=Math.max(peak,Math.abs(x));power+=x*x;n++;}
console.log({peak,dbFS:10*Math.log10(power/n),seconds:n/64000,peakNodes,starts});
assert(peak<1);assert(peak>.08);
audio.mute(true);let prev=starts;
audio.event('order',model.s);assert.equal(starts,prev);assert.equal(voices.size,6);
audio.mute(false);audio.pause(true);audio.event('order',model.s);assert.equal(starts,prev);
audio.pause(false);
for(let i=0;i<80;i++)audio.event('order',model.s);assert(voices.size<=30);
ctx.tick(2);assert.equal(voices.size,6);
console.log('PASS normal, rout, mute, pause, voice cap and cleanup');

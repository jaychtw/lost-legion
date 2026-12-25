const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {createCanvas,Path2D,Image}=require('@napi-rs/canvas');
const html=fs.readFileSync(process.argv[2]||require('path').resolve(__dirname,'../dist/Lost-Legion.html'),'utf8');
const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/ig),m=>m[1]);
assert.equal(scripts.length,13);assert(!html.includes('<script src='));
let raf,now=500,states=[],save={},controller=null,errors=[],lastDraw;
let isPortrait=false,portrait={get matches(){return isPortrait}};
class E{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.attrs={};this.dataset={};this.children=[];this.hidden=false;this.events={};this.style={};this.classList={toggle(){}}}
 addEventListener(k,fn){(this.events[k]??=[]).push(fn)}
 emit(k,event={}){for(const f of this.events[k]||[])f({target:this,preventDefault(){},...event})}
 focus(){doc.activeElement=this}
 setAttribute(k,v){assert.notEqual(v,undefined);this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 contains(node){return this.children.includes(node)}
 insertBefore(child,next){child.remove();child.parent=this;this.children.splice(next?this.children.indexOf(next):this.children.length,0,child)}
 remove(){if(this.parent){let i=this.parent.children.indexOf(this);this.parent.children.splice(i,1);delete this.parent}}
 replaceChildren(){for(const n of this.children.slice())n.remove()}
 click(detail=1){if(!this.disabled)this.emit('click',{detail})}
}
const els={live:new E("span")};for(let m of html.matchAll(/<([a-z]+) id="([a-z]*)"/g))els[m[2]]=new E(m[1]);
els.hud=createCanvas(800,450);els.view.clientWidth=936;els.battle.getContext=()=>({});
const doc=Object.assign(new E(),{documentElement:new E(),body:new E(),hasFocus:()=>true,fullscreenEnabled:true,hidden:false,
 getElementById:id=>els[id],createElement:tag=>tag==='canvas'?createCanvas(2,2):new E(tag)});
doc.documentElement.requestFullscreen=async()=>{doc.fullscreenElement=doc.documentElement;doc.emit('fullscreenchange')};
doc.exitFullscreen=async()=>{doc.fullscreenElement=null;doc.emit('fullscreenchange')};
const ctx=Object.assign(new E(),{document:doc,console:{log:console.log,warn:console.warn,error:(...e)=>{errors.push(e);console.error(...e)}},Path2D,Image,devicePixelRatio:1,requestAnimationFrame:f=>(raf=f),atob,btoa,
 localStorage:{getItem:k=>save[k]??'{bad json',setItem:(k,v)=>save[k]=v},
 navigator:{language:'en-US',getGamepads:()=>[controller]},matchMedia:q=>q.includes('aspect')?portrait:{matches:false}});
ctx.window=ctx;ctx.self=ctx;ctx.addEventListener=ctx.addEventListener.bind(ctx);
vm.createContext(ctx);let rcount=0;
for(let [i,code] of scripts.entries()){
 if(i===scripts.length-1){
   const orig=ctx.makeUI;
   ctx.makeUI=(cv,cover)=>{let {draw}=orig(cv,cover);return {draw(s,o){
     let items=draw(s,o);lastDraw={s:{...s},o:{...o}};
     for(let b of items){assert(b.label&&b.x>=0&&b.y>=0&&b.x+b.w<=1441&&b.y+b.h<=811)}
     return items;
   }}};
   ctx.THREE.WebGLRenderer=class{setSize(w,h){els.battle.width=w;els.battle.height=h}};
   ctx.makeWorld=(r,tex)=>{assert(tex.normal&&tex.sky.image.width>800);return {render:s=>{rcount++;if(states.at(-1)?.phase!==s.phase)states.push({...s})}}};
 }
 new vm.Script(code,{filename:'inline-'+i+'.js'}).runInContext(ctx);
}
let btn=id=>(isPortrait?els.pad:els.buttons).children.find(b=>b.dataset.action===id);
let tap=(id,detail=1)=>{let b=btn(id);assert(b,'no button '+id);assert(!b.disabled);b.click(detail)};
let key=key=>ctx.emit('keydown',{key,target:doc.body});
let frame=(dt=73)=>{assert(raf);let f=raf;raf=null;f(now+=dt);assert.equal(errors.length,0)};
let wait=(fn,limit=130)=>{while(!fn()&&limit-->0)frame();assert.ok(fn(),JSON.stringify(lastDraw.s))};
let pad=(i,hold=0)=>{controller??={mapping:'standard',index:0,buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0],connected:true};controller.buttons[i].pressed=true;frame();for(let j=0;j<hold;j++)frame();controller.buttons[i].pressed=false;frame()};
let get=()=>lastDraw.s,options=()=>lastDraw.o;
(async()=>{
 for(let i=0;i<800&&!raf;i++)await new Promise(r=>setTimeout(r,8));
 assert(raf);assert(btn('start'));frame();assert(els.load.hidden);
 console.log('Embedded textures decoded. Testing input and canvas HUD.');
 tap('manual',0);assert.equal(doc.activeElement.dataset.action,'close');key('Escape');assert.equal(doc.activeElement.dataset.action,'manual');
 tap('settings');tap('reduce');tap('assist');tap('volumeDown');tap('full');assert(options().full);tap('full');assert(!options().full);assert.equal(options().volume,.7);
 tap('lang');assert.equal(doc.documentElement.lang,'zh-Hant-TW');tap('close');tap('mute');assert(options().muted);tap('unmute');
 tap('start');frame();assert.equal(get().level,1);assert.equal(get().phase,'march');assert(btn('stance2').disabled);
 wait(()=>get().phase==='threat');assert.equal(get().window,3.5*1.55);
 doc.hidden=true;doc.emit('visibilitychange');let freeze=get().t;
 frame(60000);doc.hidden=false;doc.emit('visibilitychange');frame(60000);
 assert.equal(freeze,get().t);assert(btn('resume'));
 tap('settings');tap('lang');tap('assist');tap('reduce');tap('close');assert(btn('resume'));tap('resume');
 wait(()=>get().phase==='rout');wait(()=>get().phase==='march');assert.equal(get().losses,1);
 key('Escape');tap('manual');tap('close');tap('restart');frame();
 wait(()=>get().phase==='threat');key('2');assert.equal(get().stance,2);key('m');key('m');assert(!options().muted);
 wait(()=>get().phase==='impact');assert.equal(get().hits,1);
 wait(()=>get().phase==='threat');assert.equal(get().threat,3);
 isPortrait=true;els.view.clientWidth=390;ctx.emit('resize');frame();assert.equal(els.buttons.children.length,0);tap('stance3');assert.equal(get().stance,3);assert(els.readout.textContent.includes('Shield Line'));
 isPortrait=false;els.view.clientWidth=1340;ctx.emit('resize');frame();
 pad(9);assert(btn('resume'));pad(0);assert(!options().panel);
 wait(()=>get().phase==='threat'&&get().threat===4);pad(3,4);assert.equal(get().stance,4);
 controller=null;frame();assert(btn('resume'));tap('resume');
 wait(()=>get().level===2);assert.equal(options().saved,2);
 tap('pause');tap('quit');tap('start');frame();assert.equal(get().level,2);
 for(let i=0;i<2200&&get().phase!=='end';i++){
  if(get().phase==='threat'&&get().stance!==get().threat)pad(get().threat-1);
  else frame(80);
 }
 assert.equal(get().phase,'end');assert.equal(get().losses,0);assert.equal(get().hits,12);
 wait(()=>btn('replay'));tap('replay');frame();assert.equal(get().level,1);
 key('Escape');tap('quit');assert(btn('new'));assert.equal(options().saved,5);tap('new');frame();ctx.emit('blur');assert(get().paused);tap('quit');
 btn('start').focus();pad(13);pad(13);pad(0);assert.equal(options().panel,'manual');pad(1);assert.equal(options().panel,null);
 isPortrait=true;ctx.emit('resize');frame();
 els.buttons.getBoundingClientRect=()=>({left:0,top:0,width:1440,height:810});
 els.buttons.emit('click',{clientX:380,clientY:616});frame();assert.equal(get().phase,'march');
 ctx.localStorage.setItem=()=>{throw Error('storage disabled')};
 tap('pause');tap('settings');tap('lang');tap('close');tap('resume');frame();
 assert.equal(get().phase,'march');
 console.log('PASS · packaged scripts, virtual DOM, 2D canvas, keyboard, click, gamepad, fullscreen simulation, portrait layout, pause, zh/en, failure, assist, save, resume, end and replay',{rcount,states:states.length,errors:errors.length});
})().catch(e=>{console.error(e);process.exit(1)});

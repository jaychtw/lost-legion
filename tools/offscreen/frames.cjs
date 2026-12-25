// Optional macOS diagnostic. Runs the game renderer against an offline CGL target.
// The campaign advances by simulation steps. Only the sampled states are rasterized.
const fs=require('node:fs'),path=require('node:path'),can=require('@napi-rs/canvas');
const root=path.join(__dirname,'../..'),dest=path.join(root,'dist/frames');
const T=global.THREE=require(path.join(root,'vendor/three.min.js'));
global.Path2D=can.Path2D;global.self=global.window=global;
global.document={createElement:()=>can.createCanvas(1,1),createElementNS:()=>can.createCanvas(1,1)};
const Context=global.WebGL2RenderingContext=require('./context.cjs');
const W=1280,H=720,ctx=new Context(W,H),r=new T.WebGLRenderer({canvas:ctx.canvas,context:ctx});
r.setSize(W,H,false);
for(let f of ['game','aquila','terrain','romans','enemies','vfx','world','ui'])require(path.join(root,'src/'+f+'.js'));
(async()=>{
 const tex=global.LLtex={};
 for(let name of ['sky','ground','moor','cover','tower','dusk']){
  let t=tex[name]=new T.Texture(await can.loadImage(path.join(root,'assets/'+name+'.webp')));
  t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;
 }
 tex.normal=soilNormal(tex.ground);
 const w=makeWorld(r,tex,true),c=new Legion.Campaign(),s=c.s;
 const uiCanvas=can.createCanvas(W,H),ui=makeUI(uiCanvas,tex.cover.image);
 const o={lang:'en',small:false,ready:true,volume:.8,canFull:true,hover:'',clock:3.3};
 fs.mkdirSync(dest,{recursive:true});
 for(const [title,level,wave,phase,elapsed] of [
   ['Testudo',1,1,'impact',.115],['Wedge',3,1,'impact',.102],
   ['Storm',5,2,'threat',1.26],['Brace',4,1,'threat',1.545],['Shield-Wall',2,1,'threat',2.464]
 ]){
  c.start(level);
  let iter=0;
  while(++iter<3600){
   if(s.phase==='threat'&&s.elapsed>.54)c.order(s.threat);
   if(s.wave===wave&&s.level===level&&s.phase===phase&&s.elapsed>=elapsed)break;
   c.step(1/60);
  }
  if(iter>=3600)throw Error('State unreachable for '+title);
  const original=r.render;r.render=()=>{};
  w.render({...s,dt:.9,t:s.t-1.1});w.render({...s,t:s.t-.05,dt:.91});r.render=original;
  w.render(s);
  const buf=ctx.pixels();
  if(ctx.getError())throw Error('GL error');
  console.log(title,s.level,s.wave,s.stance,s.phase,s.elapsed,r.info.render);
  const c2=can.createCanvas(W,H),g=c2.getContext('2d');
  g.putImageData(new can.ImageData(new Uint8ClampedArray(buf),W,H),0,0);
  const grad=g.createRadialGradient(.5*W,.25*W,.13*W,.5*W,.25*W,.62*W);
  grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,'rgba(0,3,8,.45)');
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  ui.draw(s,o);g.drawImage(uiCanvas,0,0);
  fs.writeFileSync(path.join(dest,title+'.jpg'),c2.toBuffer('image/jpeg',94));
  if(process.env.FIRST_FRAME_ONLY)break;
 }
})().catch(e=>{console.error(e);process.exit(1)});

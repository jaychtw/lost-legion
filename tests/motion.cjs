// Sample body positions through ordinary and interrupted changes, then run
// both a clean campaign and the rout animation against the shared joint graph.
const assert=require('node:assert/strict');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const T=global.THREE=require('../vendor/three.min.js');
global.window=global;global.document={createElement:()=>createCanvas(2,2)};global.Path2D=Path2D;
for(const file of ['game','aquila','romans'])require('../src/'+file+'.js');
let scene=new T.Scene(),unit=makeRomans(scene),model=new Legion.Campaign(),s=model.s;
const meshes=[],bodies=[];
scene.traverse(o=>{if(o.isInstancedMesh){
 meshes.push(o);if(o.name==='Lorica segmentata')bodies.push(o);
}});
const M=new T.Matrix4(),a=new T.Vector3(),points=Array.from({length:60},()=>new T.Vector3());
let minimum=Infinity,steps=0,changes=0;
function pose(){
 let n=0;
 for(let mesh of bodies)for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,M);points[n++].set(0,1.34,0).applyMatrix4(M);
 }
 assert.equal(n,60);
 for(let i=0;i<60;i++)for(let j=0;j<i;j++){
  const p=a.copy(points[i]).sub(points[j]);
  minimum=Math.min(minimum,Math.sqrt(p.x*p.x+p.z*p.z));
 }
 if(steps++%9===0)for(let o of meshes)assert(o.instanceMatrix.array.every(Number.isFinite),o.name);
}
model.start(2);
function run(stance,frames){
 s.stance=stance;s.orderAge=0;changes++;
 for(let j=0;j<frames;j++){
  s.dt=1/30;s.distance+=s.dt*s.speed;s.t+=s.dt;s.orderAge+=s.dt;unit.update(s);pose();
 }
}
for(let i=1;i<=4;i++)for(let j=1;j<=4;j++)if(i!==j){run(i,25);run(j,25)}
let seed=831,pick=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(let j=0;j<146;j++)run(1+(s.stance+Math.floor(pick()*3))%4,3+Math.floor(21*pick()));
assert(minimum>.35,'Excessive torso overlap');
console.log({steps,changes,minimum});
model.start();
for(let k=0;k<5000&&s.phase!=='end';k++){
 if(s.phase==='threat'&&s.left<.14)model.order(s.threat);
 model.step(1/30);unit.update(s);
 if(k%7===0)for(let m of meshes)assert(m.instanceMatrix.array.every(Number.isFinite));
}
assert.equal(s.hits,15);assert.equal(s.phase,'end');
model.start();
for(let i=0;i<320;i++){
 model.step(1/30);unit.update(s);
 for(let m of meshes)assert(m.instanceMatrix.array.every(Number.isFinite));
}
assert.equal(s.losses,1);assert.equal(s.wave,1);assert.equal(s.phase,'march');
console.log('PASS · sixty soldiers, slot changes, late orders, rout, recovery');

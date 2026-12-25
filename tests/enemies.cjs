global.THREE=require('../vendor/three.min.js'); global.window=global;
require('../src/game.js'); require('../src/enemies.js');
const scene=new THREE.Scene();const foes=makeEnemies(scene);let checks=0,tris=0,poses=0;
for(const assist of [false,true]){
 const campaign=new Legion.Campaign(),s=campaign.s;
 s.assist=assist;campaign.start();
 let last='',time=0,passes=0;
 while(s.phase!=='end'&&time<20000){
  if(s.phase==='threat'&&s.progress>.55)campaign.order(s.threat);
  campaign.step(1/30);time++;
  s.frontZ=s.stance===3?-10.53:-8.56;foes.update(s);
  let triangles=0;
  if(s.phase==='impact'||s.phase==='threat')poses++;
  if(s.phase==='impact'&&s.elapsed===0)passes++;
  if(time%9===0)scene.traverseVisible(o=>{
    if(!o.isInstancedMesh)return;
    if(!o.instanceMatrix.array.every(Number.isFinite))throw Error('invalid pose');
    triangles+=o.geometry.index.count*o.count/3;
    checks++;
  });
  tris=Math.max(tris,triangles);
 }
 console.log({assist,passes,phase:s.phase,hits:s.hits,losses:s.losses,time});
 if(passes!==15||s.phase!=='end'||s.hits!==15)throw Error('campaign incomplete');
}
for(let k=1;k<=4;k++)for(let i=0;i<45;i++){
 const s={phase:'rout',threat:k,elapsed:i/30,t:i/30,stance:1,level:3,progress:1,frontZ:-8.53};
 foes.update(s);scene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.instanceMatrix.array.every(Number.isFinite))throw Error('rout');});
}
console.log({checks,poses,tris});

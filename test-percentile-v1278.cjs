'use strict';
const assert=require('node:assert/strict');
const frames=[];
const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:12})},{get:(o,k)=>o[k]??(()=>{})});
const node=()=>({appendChild(){},replaceWith(){},addEventListener(){},style:{},clientWidth:800,clientHeight:520,replaceChildren(){},getContext:type=>type==="2d"?context:null});
global.document={createElement:node,body:node()};global.devicePixelRatio=1;
global.requestAnimationFrame=fn=>frames.push(fn);
// Replay the same launch in a separate Node process, with a synthetic frame clock.
let seed,clock;
Object.defineProperty(global,'crypto',{value:{getRandomValues(a){for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=seed}return a}}});
Object.defineProperty(global,'performance',{value:{now:()=>clock}});
(async()=>{
 seed=12345;clock=0;
 const els={}, handlers={};
 for(const id of ['throw','drop','count','die','skin','cancel','log','tray','status','result','pairs'])els[id]=node();
 els.die.value='20';els.count.value='2';
 document.getElementById=id=>els[id];
 document.addEventListener=(k,fn)=>handlers[k]=fn;
 global.window={dispatchEvent(){}};
 global.ResizeObserver=class{observe(){}};
 const warn=console.warn,err=console.error;
 try{console.warn=console.error=()=>{};await import('./dice-demo.js')}finally{console.warn=warn;console.error=err}
 const demo=window.Zar3D;
 assert(demo.ok);
 const frame=()=>{clock+=1000/60;frames.splice(0).forEach(fn=>fn(clock))};
 els.die.value='100';els.count.value='1';
 const labels=new Set();
 context.clearRect=()=>labels.clear();
 context.fillText=v=>labels.add(v);
 const roll=demo.roll;
 let faces;
 demo.roll=async specs=>{
   assert.deepEqual(specs,[{f:'t'},{f:'u'}]);
   faces=await roll(specs);
   return faces;
 };
 for(let i=0;i<10;i++){
   clock=0;
   const p=els.throw.onclick();
   while(frames.length&&clock<46000)frame();
   await p;
   assert.equal(els.status.textContent,'Zarlar durdu.');
   assert(labels.has(String(faces[0]).padStart(2,'0')));
   assert(labels.has(String(faces[1])));
   assert.equal(els.result.textContent,'Z100 → '+(faces[0]+faces[1]||100));
 }
 for(let i=0;i<100;i++){
   const t=i-i%10,u=i%10;
   demo.roll=async()=>[t,u];
   await els.throw.onclick();
   assert.equal(els.result.textContent,'Z100 → '+(i||100));
   assert.equal(els.pairs.textContent,String(t).padStart(2,'0')+' + '+u+' → '+(i||100));
 }
 els.count.value='4';
 demo.roll=async()=>[0,0,0,9,90,0,90,9];
 await els.throw.onclick();
 assert.equal(els.result.textContent,'100 + 9 + 90 + 99  →  298');
 const log=els.log.textContent;
 assert.equal(log.split('\n').length,8);
 els.count.value='1';
 try{
   console.warn=()=>{};
   for(const invalid of [[20],[],[0,0,0],[0,10],[1,1],[100,0],[0,-1],[0,1.5],[NaN,2],['0',0],null]){
     demo.roll=async()=>invalid;
     await els.throw.onclick();
     assert.equal(els.log.textContent,log);
     assert.equal(els.result.textContent,'Geçerli yüz okunamadı.');
     assert.equal(els.pairs.textContent,'');
     assert.equal(els.throw.disabled,false);
   }
 }finally{console.warn=warn}
 els.die.value='6';demo.roll=async()=>[5];await els.throw.onclick();
 assert.equal(els.pairs.textContent,'');
 assert.match(els.log.textContent,/^1Z6: 5/);
 console.log('10 physical pairs, 100 combinations, 4Z100, 11 invalid inputs and recovery passed');
})().catch(e=>{console.error(e);process.exitCode=1});

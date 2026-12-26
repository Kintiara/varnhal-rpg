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
 const {createPhysicalDice}=await import('./lib/physical-dice-v1011.js');
 const engine=createPhysicalDice(node());
 async function run(specs,fps,initial=0){
  clock=0;seed=12345;
  const result=engine.roll(specs.map(f=>({f}))).catch(e=>e);
  clock=initial;
  while(frames.length&&clock<50000){clock+=1000/fps;frames.splice(0).forEach(fn=>fn(clock))}
  assert(!frames.length,'animation timed out');
  const values=await result;if(values instanceof Error)throw values;
  assert(engine.inspect().every(d=>d.flat));return {ms:Math.round(clock),values}
 }
 const rates=[60,30,15,10,5,4],runs=[];
 for(const fps of rates)runs.push({fps,...await run([20],fps)});
 console.log(runs);
 for(const r of runs){assert.deepEqual(r.values,runs[0].values);assert(Math.abs(r.ms-runs[0].ms)<550)}
 for(const specs of [[4,6,8,10,12,20,'t','u'],Array(24).fill(6)]){
  const normal=await run(specs,60),slow=await run(specs,5);
  assert.deepEqual(normal.values,slow.values);assert(Math.abs(slow.ms-normal.ms)<500);
  console.log(specs.length,'dice at 60 and 5 fps',normal.ms,slow.ms)
 }
 const resumed=await run([20],10,3000);assert.deepEqual(resumed.values,runs[0].values);
 assert(resumed.ms>=runs[0].ms+2400,'long pause must not skip the whole animation');
 global.window={dispatchEvent(){}};
 global.ResizeObserver=class{observe(){}};
 await import('./lib/zar3d.js');
 const demo=window.Zar3D;
 const warn=console.warn,err=console.error;
 try{console.warn=console.error=()=>{};demo.init(node())}finally{console.warn=warn;console.error=err}
 assert(demo.ok,demo.error);assert.equal(demo.renderer,'canvas-physics');
 const demoRun=async fps=>{
  seed=12345;clock=0;
  const p=demo.roll([{f:20}]);
  while(frames.length&&clock<46000){clock+=1000/fps;frames.splice(0).forEach(fn=>fn(clock))}
  assert.equal(frames.length,0);const values=await p;
  demo.mark(0,'crit');return {values,ms:Math.round(clock)}
 };
 const a=await demoRun(60),b=await demoRun(5);
 console.log('Workshop',a,b);
 assert.deepEqual(a.values,b.values);assert(Math.abs(a.ms-b.ms)<300);
 console.log('timing checks passed')
})().catch(e=>{console.error(e);process.exitCode=1})

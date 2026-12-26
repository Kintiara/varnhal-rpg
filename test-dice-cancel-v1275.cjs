'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const frames=[],els={};
const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:12})},{get:(o,k)=>o[k]??(()=>{})});
const node=()=>({style:{},clientWidth:800,clientHeight:520,setAttribute(){},appendChild(){},replaceChildren(){},addEventListener(k,f){this[k]=f},getContext:()=>context,showModal(){this.open=true},close(){this.open=false},querySelector(k){return els[k]??=node()}});
global.document={createElement:node,body:node()};global.devicePixelRatio=1;
global.requestAnimationFrame=fn=>frames.push(fn);
(async()=>{
 const mod=await import('./lib/physical-dice-v1011.js');
 const engine=mod.createPhysicalDice(node()),roll=()=>engine.roll([{f:20}]);
 let clock=performance.now();
 const frame=()=>{clock+=16;frames.splice(0).forEach(fn=>fn(clock))};
 const first=roll();frame();engine.cancel();
 const second=roll();frame();await assert.rejects(first,/iptal/);assert.equal(engine.inspect().length,1);
 engine.cancel();await assert.rejects(second,/iptal/);frame();assert.equal(engine.inspect().length,0);
 const source=fs.readFileSync(path.join(__dirname,'game-dice-v1011.js'),'utf8').replace(/import\('\.\/lib\/physical-dice-v1011.js[^']*'\)/,'Promise.resolve(diceModule)');
 const dice=new Function('localStorage','diceModule',source+'\nreturn GameDice')({getItem:()=>null},{createPhysicalDice:()=>engine});
 const request=()=>dice.batch(20,1,'Test'),close=()=>els['#gdClose'].onclick();
 const loading=request();frame();frame();assert.equal(els['#gdClose'].disabled,false);close();assert.equal(await loading,null);
 const playing=request();frame();frame();await new Promise(setImmediate);frame();assert.equal(engine.inspect().length,1);
 close();const next=request();await new Promise(setImmediate);assert.equal(await playing,null);assert.equal(engine.inspect().length,0);
 els['#gdNumeric'].onclick();frame();frame();assert.equal(els['#gdThrow'].textContent,'Sonucu uygula');els['#gdThrow'].onclick();
 const result=await next;assert(result[0]>=1&&result[0]<=20);
 console.log('Physical dice cancellation, stale frames, loading, rapid retry and numeric fallback passed')
})().catch(e=>{console.error(e);process.exitCode=1})

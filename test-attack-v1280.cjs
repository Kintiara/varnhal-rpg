'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const [A,D]=new Function(['class-actions.js','game-dice-v1011.js'].map(p=>fs.readFileSync(path.join(__dirname,p),'utf8')).join('\n')+'\nreturn [ClassActions,GameDice]')();
const c={level:5},w={bonus:4,ability:3,count:1,die:8};
(async()=>{
 let cases=0;
 for(const adv of [false,true])for(const disadv of [false,true]){
  const weapon={...w,disadv};
  for(const ally of [false,true])assert.equal(A.sneakAllowed(adv,disadv,ally),adv===disadv?ally:adv);
  for(let a=1;a<=20;a++)for(let b=1;b<=20;b++){
   const pair=adv!==disadv,selected=pair?(adv?Math.max(a,b):Math.min(a,b)):a;
   const hit=selected>=9,critical=selected>=19,damage=hit?(critical?12:10):0;
   const rolls=pair?[a,b]:[a],ds=hit?(critical?[7,2]:[7]):[];
   const queue=[...rolls,...ds];
   const direct=A.attack(c,weapon,13,{adv,crit:19},()=>queue.shift());
   assert.equal(queue.length,0);
   const result=await D.attack(c,weapon,13,{adv,crit:19,roll:async(f,n)=>{
    const values=f===20?rolls:ds;assert.equal(n,values.length);return values;
   }});
   for(const r of [result,direct]){
    assert.equal(r.d,selected);assert.equal(r.hit,hit);assert.equal(r.critical,critical);assert.equal(r.damage,damage);
   }
   cases++;
  }
 }
 for(const bad of [null,[],[1,2],[NaN],[0],[9],[1.5],Array(1),['4']]){
  assert.equal(await D.attack(c,w,13,{roll:async f=>f===20?[15]:bad}),null);
 }
 for(const bad of [[],[5],[21,3],[20,0],Array(2),null]){
  assert.equal(await D.attack(c,w,13,{adv:true,roll:async()=>bad}),null);
 }
 const miss=await D.attack(c,{...w,bonus:30},10,{roll:async f=>{assert.equal(f,20);return [1]}});
 assert(!miss.hit&&miss.damage===0);
 const auto=await D.attack(c,{...w,count:2,great:true},50,{roll:async f=>f===20?[20]:[1,2,3,4]});
 assert(auto.hit&&auto.critical);assert.equal(auto.damage,16);
 const frenzy=await D.attack(c,w,13,{rage:true,strength:true,frenzy:true,roll:async(f,n)=>Array(n).fill(f)});
 assert.equal(frenzy.extra,2+4*6);assert.equal(frenzy.damage,16+3+26);
 const crit=await D.attack(c,w,13,{sneak:true,roll:async(f,n)=>Array(n).fill(f)});
 assert.equal(crit.damage,16+36+3);
 assert.equal(await D.attack(c,w,13,{sneak:true,roll:async(f,n)=>f===6?null:Array(n).fill(f)}),null);
 console.log(cases,'attack combinations, sneak, cancellation and malformed dice passed');
})().catch(e=>{console.error(e);process.exitCode=1});

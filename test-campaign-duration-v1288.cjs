'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
const {K,U,P,Q,X,F,B,C,DB,S,SP}=new Function('document','localStorage','window',scripts.join('\n')+'\nreturn {K:Campaign,U:CampaignUI,P:CampaignPreparation,Q:CampaignRecharge,X:CampaignEffects,F:FieldMagic,B:MixedCombat,C:Completion,DB:spellData,S:SpellCombat,SP:SpellPreparation};')({querySelector(){return {addEventListener(){}}},querySelectorAll(){return []},addEventListener(){}},{getItem(){return null},setItem(){}},{addEventListener(){}});
(async()=>{
 const c={scores:[10,14],campEffects:[{id:'Longstrider',end:112},{id:'Mage Armor',end:106}]};
 const a={effects:X.effects(c,100)},t={tokens:{ally1:a}};
 const s={round:1,mastery:{initiativeEnabled:true,initiativeRound:1},effects:X.effects(c,100)};
 const labels=o=>o.effects.map(e=>e.spell);
 const expected=['Longstrider','Mage Armor'];
 for(let turn=0;turn<2;turn++){
  s.effects=B.expire(s.effects,true);
  const result=await S.endTurn(a.effects,{campaignClock:true},async()=>null);
  a.effects=result.effects;
  X.tick(s,t,100);
  assert.deepEqual(labels(s),expected);
  assert.deepEqual(labels(a),expected);
  assert.deepEqual(s.effects.map(e=>e.turns),[2,1]);
  assert.equal(result.logs.length,0);
 }
 s.mastery.initiativeRound=2;X.tick(s,t,100);
 for(const actor of [s,a]){
  assert.deepEqual(labels(actor),['Longstrider']);
  assert.equal(actor.effects[0].turns,1);
 }
 s.mastery.initiativeRound=3;X.tick(s,t,100);
 assert.equal(a.effects.length+s.effects.length,0);
 const local={spell:'Shield',turns:1,label:'Kalkan'};
 assert.deepEqual(B.expire([local],true),[]);
 assert.equal((await S.endTurn([local],{campaignClock:true},null)).effects.length,0);
 assert.equal(B.expire(X.effects(c,100)).length,1);
 const manual={round:2,effects:X.effects(c,100)};X.tick(manual,t,100);
 assert.deepEqual(labels(manual),['Longstrider']);
 assert.equal(manual.effects[0].turns,1);
 console.log('Campaign clock, extra turn, linked ally, manual round and local effects passed');
})().catch(e=>{console.error(e);process.exitCode=1});

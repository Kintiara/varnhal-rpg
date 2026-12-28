'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
const api=new Function('document','localStorage','window',scripts.join('\n')+'\nreturn {P:SpellPreparation,F:FieldMagic,M:MagicMaterials,K:Campaign,B:MixedCombat,S:SpellCombat,C:Completion,E:Encounter,SM:SupportMagic,CR:CombatRules,T:Tactics,AP:AllyParty,db:spellData};')({querySelector(){return {addEventListener(){}}},querySelectorAll(){return []},addEventListener(){}},{getItem(){return null},setItem(){}},{addEventListener(){}});
const {P,F,M,K,B,S,C,E,SM,CR,T,AP,db}=api;
(async()=>{
 const c={class:'Druid',level:5,scores:[12,12,12,12,18,10]},s=B.state(c,50),t=C.state(c,{},db,3,2),en=E.state({flameRounds:100},3,2);
 t.map=true;t.tokens.self.pos=[1,1,0];en.scene.light='dark';
 const at=x=>E.lightAt(t,en,[x,1,0],s);
 assert.equal(at(5),'bright');assert.equal(at(6),'dim');assert.equal(at(9),'dim');assert.equal(at(10),'dark');
 t.tokens.self.pos=[2,1,0];assert.equal(at(10),'dim');
 t.terrain['3,1']='wall';assert.equal(at(5),'dark');delete t.terrain['3,1'];
 assert.equal(E.burn(en,99),0);assert.equal(E.state(en,3,2).flameRounds,1);
 assert.equal(at(5),'bright');E.burn(en,1);assert.equal(at(5),'dark');
 en.flameRounds=100;assert(E.putLight(t,en,{carrier:'self',bright:20,outer:40,fuel:600}));
 E.burn(en,100);assert.equal(en.lights[0].fuel,500);assert.equal(at(5),'bright');
 const d=db['Produce Flame'];
 for(const [level,scale] of [[1,1],[4,1],[5,2],[10,2],[11,3],[16,3],[17,4],[20,4]]){
  for(const face of [1,15,20]){
   const out=await S.resolve(d,{level,hurlFlame:true,ac:12,attack:4},async(f,n)=>Array(n).fill(f===20?face:3));
   assert.equal(out.damage,face===1?0:3*scale*(face===20?2:1));
  }
 }
 assert.equal(await S.resolve(d,{level:5,hurlFlame:true,ac:10,attack:4},async()=>null),null);
 console.log('Flame lighting, motion, wall, expiry, fuel, level scaling, crit and cancellation passed');
})().catch(e=>{console.error(e);process.exitCode=1});

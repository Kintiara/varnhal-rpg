'use strict';
const fs=require('node:fs'),path=require('node:path');
const code=['multiclass-core.js','class-actions.js','spell-combat-v1214.js','paladin-oaths-v1210.js','multiclass-combat-v128.js','level-feature-data-v1215.js','level-features-v1215.js','tactics-v1216.js','combat-rules-v126.js','completion-v1218.js','reactions-v1222.js','encounter-v1223.js','multi-magic-v1227.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
const assert=require('node:assert/strict');
const [S,M]=new Function(code+'\nreturn [SpellCombat,MultiMagic]')();
const d={id:'Scorching Ray',tr:'Işın',level:2,attack:true,rays:3,raysUp:1,dice:[2,6],damage:'Ateş'};
const flags=extra=>M.attackFlags({mode:'normal',own:{invisible:false,attackDis:false},target:{attacksAgainstAdv:false,attacksAgainstDis:false},near:false,prone:false,melee:false,dodge:false,opening:false,breaksInvisibility:false,...extra});
async function run(split,options){
 const counts=[],attacks=[20,1,14],roll=async(f,n)=>{
  if(f===20){counts.push(n);return Array(n).fill(attacks.shift())}
  return Array(n).fill(3)
 };
 const ctx={slot:2,level:7,attack:6,ac:14,damageBonus:4,...options};
 const rows=split?(await M.resolveProjectiles(d,[0,0,0],{...ctx,forTarget:(_,j)=>({attackAdv:options.attackAdv||j===0&&options.firstAttackAdv})},roll)).map(row=>row.out):[await S.resolve(d,ctx,roll)];
 let damage=0,mark=0;
 for(const out of rows){
  damage+=out.damage;
  mark+=await M.markDamage(out,roll,'Av işareti');
 }
 return {counts,damage,mark}
}
(async()=>{
 for(const [input,counts] of [
  [{},[1,1,1]],[{dodge:true},[2,2,2]],[{opening:true},[2,1,1]],
  [{near:true,prone:true},[1,1,1]],[{prone:true},[2,2,2]],
  [{mode:'adv',prone:true},[1,1,1]],[{near:true,melee:true,prone:true},[2,2,2]],
  [{own:{invisible:true},breaksInvisibility:true},[2,1,1]],
  [{own:{invisible:true}},[2,2,2]],[{near:true,opening:true},[1,2,2]]
 ]){
   const single=await run(false,flags(input));
   assert.deepEqual(single,{counts,damage:22,mark:9});
   assert.deepEqual(await run(true,flags(input)),single);
 }
 assert.equal(await M.markDamage({hits:1,crits:1},async()=>null),null);
 assert.equal(await M.markDamage({hits:0},()=>assert.fail()),0);
 console.log('10 single/split ray comparisons, critical mark damage, cancellation and misses passed');
})().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
// Spell slot progression: D&D SRD 5.2.1, CC BY 4.0. Single-class characters.
const MagicProgression=(()=>{
const full=[[],[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
const level=c=>Math.max(1,Math.min(20,Number.isInteger(c.level)?c.level:1));
function capacity(c){const l=level(c),pact=c.class==='Warlock',caps=Array(9).fill(0);if(pact){caps[Math.min(5,Math.ceil(l/2))-1]=l>=17?4:l>=11?3:l>=2?2:1}else if(SubclassWorkshop.third(c)){SubclassWorkshop.thirdSlots(l).forEach((v,i)=>caps[i]=v)}else{const n=['Bard','Cleric','Druid','Sorcerer','Wizard'].includes(c.class)?l:['Paladin','Ranger'].includes(c.class)?Math.ceil(l/2):0;full[n].forEach((v,i)=>caps[i]=v)}return {caps,pact}}
function remaining(c,old){const {caps,pact}=capacity(c),previous=old?.pool,legacy=old?.slots;
let used=Array(9).fill(0);if(Array.isArray(previous?.used)){used=previous.used.map(v=>Number.isInteger(v)?Math.max(0,v):0).slice(0,9);while(used.length<9)used.push(0);if(pact){const idx=caps.findIndex(n=>n>0),sum=used.reduce((a,b)=>a+b,0);used.fill(0);if(idx>=0)used[idx]=sum}}else if(Number.isInteger(legacy)){const first=caps.findIndex(n=>n>0),initial=pact?1:2;if(first>=0)used[first]=Math.max(0,initial-legacy)}
used=used.map((n,i)=>Math.min(n,caps[i]));return {caps,used,pact}}
function options(pool,spellLevel){return pool.caps.flatMap((n,i)=>i+1>=spellLevel&&n>pool.used[i]?[i+1]:[])}
function spend(pool,l,base){if(!Number.isInteger(l)||!options(pool,base).includes(l))return false;pool.used[l-1]++;return true}
function rest(pool,long){if(long||pool.pact)pool.used.fill(0)}
return {capacity,remaining,options,spend,rest};
})();
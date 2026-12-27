'use strict';
// Non-concentration portable buffs. Seconds are authoritative, independent of scene or actor slot.
const CampaignEffects=(()=>{
 const specs={'Mage Armor':{label:'Büyü zırhı',seconds:28800,note:'Zırhsız hedef: 13 + Çeviklik'},'Longstrider':{label:'Uzun adım',seconds:3600,note:'+10 ft hareket hızı'}};
 const stamp=g=>g.clock*60+(g.seconds||0);
 function rows(c,at){return (Array.isArray(c.campEffects)?c.campEffects:[]).filter(r=>r&&Object.hasOwn(specs,r.id)&&Number.isSafeInteger(r.end)&&r.end>at&&r.end-at<=specs[r.id].seconds&&(r.id!=='Mage Armor'||!c.equipment?.armor)).filter((r,i,a)=>a.findIndex(x=>x.id===r.id)===i).map(r=>({id:r.id,end:r.end}))}
 function expire(g,c){if(c.campEffects)c.campEffects=rows(c,stamp(g));if(c.mixedCombat&&Array.isArray(c.mixedCombat.effects))c.mixedCombat.effects=[...c.mixedCombat.effects.filter(e=>!Object.hasOwn(specs,e.spell)),...effects(c,stamp(g))]}
 const mageBase=c=>13+Math.floor((c.scores[1]-10)/2)+(c.equipment?.shield?2:0);
 function validTarget(g,id,spell){const m=Campaign.getMember(g,id);return m&&Object.hasOwn(specs,spell)&&!m.character.mixedCombat?.death?.dead&&(spell!=='Mage Armor'||!m.character.equipment?.armor)}
 function apply(g,c,id){if(!Object.hasOwn(specs,id)||id==='Mage Armor'&&c.equipment?.armor)return false;const at=stamp(g);c.campEffects=[...rows(c,at).filter(r=>r.id!==id),{id,end:at+specs[id].seconds}];return true}
 function effects(c,at){return rows(c,at).filter(r=>r.id!=='Mage Armor'||!c.equipment?.armor).map(r=>({...specs[r.id],spell:r.id,source:'enemy',conc:false,turns:Math.ceil((r.end-at)/6),campEnd:r.end,...(r.id==='Mage Armor'?{value:mageBase(c)}:{})}))}
 function capture(c,list,support,key,at){
  const out=[];
  for(const e of Array.isArray(list)?list:[]){if(!Object.hasOwn(specs,e.spell)||e.conc||e.spell==='Mage Armor'&&c.equipment?.armor)continue;
   const r=(support?.rows||[]).find(x=>x.id===e.spell&&x.key===key),turns=Number.isInteger(r?.turns)?r.turns:e.turns;
   if(!Number.isInteger(turns)||turns<=0)continue;
   // Last round is counted in the campaign clock. Existing absolute expiry cannot be extended.
   const end=Number.isSafeInteger(e.campEnd)?Math.min(e.campEnd,at+specs[e.spell].seconds):at+Math.min(Math.max(0,turns-1)*6,specs[e.spell].seconds);
   if(end>at){const prior=out.find(x=>x.id===e.spell);if(prior)prior.end=Math.max(prior.end,end);else out.push({id:e.spell,end})}
  }
  c.campEffects=out;return out
 }
 function rounds(b){if(!b?.configured)return 0;const s=b.character.mixedCombat||{},r=s.mastery?.initiativeEnabled?s.mastery.initiativeRound:s.round;return Math.min(9999,Math.max(1,Number.isInteger(r)?r:1))}
 function timed(e){return Object.hasOwn(specs,e.spell)&&Number.isSafeInteger(e.campEnd)}
 function tick(s,t,start){
  if(!Number.isSafeInteger(start))return;
  const round=s.mastery?.initiativeEnabled?s.mastery.initiativeRound:s.round;
  const at=start+Math.max(0,(round||1)-1)*6;
  for(const actor of [s,...Object.entries(t.tokens).filter(([key])=>/^ally[1-4]$/.test(key)).map(x=>x[1])]){
   actor.effects=(actor.effects||[]).flatMap(e=>{
    if(!timed(e))return [e];
    if(e.campEnd<=at)return [];
    return [{...e,turns:Math.ceil((e.campEnd-at)/6)}]
   })
  }
 }
 return {specs,stamp,rows,expire,mageBase,validTarget,apply,effects,capture,rounds,timed,tick}
})();

'use strict';
// Original Varnhal projectile and linked-target resolver. SRD 5.2.1 mechanics.
const MultiMagic=(()=>{
 const C=Completion,S=SpellCombat,R=Reactions;
 const projectile=d=>['Magic Missile','Scorching Ray','Eldritch Blast'].includes(d?.id);
 const linked=d=>['Chain Lightning','Hold Person','Hold Monster','Blindness/Deafness'].includes(d?.id);
 const scale=l=>1+Number(l>=5)+Number(l>=11)+Number(l>=17);
 function count(d,slot,level){if(d.id==='Eldritch Blast')return scale(level);if(d.id==='Magic Missile')return 3+Math.max(0,slot-1);if(d.id==='Scorching Ray')return 3+Math.max(0,slot-2);if(d.id==='Chain Lightning')return 4+Math.max(0,slot-6);if(linked(d))return 1+Math.max(0,slot-d.level);return 1}
 const enemyKey=i=>'enemy'+i;
 const keys=(s,t)=>['self',...C.allyKeys(t),...s.targets.map((_,i)=>enemyKey(i))];
 function alive(s,t,k){
  if(k==='self')return s.hp>0&&!s.death?.dead;
  if(/^enemy[0-5]$/.test(k)){const a=s.targets[Number(k.slice(5))];return !!a&&a.hp>0&&!a.effects.some(e=>e.label==='Sürgünde')}
  const a=t.tokens[k];return /^ally[1-4]$/.test(k)&&!!a&&!a.death?.dead&&a.hp>0&&!a.effects.some(e=>e.label==='Sürgünde')
 }
 const indices=k=>k.startsWith('enemy')?Number(k.slice(5)):k;
 function validateProjectiles(s,t,d,slot,level,shots,approved=false,visible=true){
  if(!projectile(d)||!Array.isArray(shots)||shots.length!==count(d,slot,level)||shots.some(i=>!Number.isInteger(i)||!alive(s,t,enemyKey(i))))return 'Tüm ışınlar için yaşayan bir rakip seç.';
  if(!visible)return 'Görüş doğrulanmadı.';
  if(t.map&&shots.some(i=>C.dist(t.tokens.self.pos,t.tokens[enemyKey(i)].pos)>R.range(d)||!C.lineOfSight(t,t.tokens.self.pos,t.tokens[enemyKey(i)].pos)))return 'Işın hedeflerinden biri menzil veya görüş dışında.';
  if(!t.map&&(new Set(shots).size>1||shots[0]!==s.targetIndex)&&!approved)return 'ZE hedefleri, menzil ve görüşü doğrulamalı.';
  return null
 }
 function validateLinked(s,t,d,slot,level,primary,additional,approved=false,visible=true){
  if(!linked(d)||!Array.isArray(additional)||!primary||!keys(s,t).includes(primary)||additional.includes(primary)||new Set(additional).size!==additional.length||additional.length+1>count(d,slot,level))return {error:'Birincil hedef veya ek hedef sayısı uygun değil.'};
  const chosen=[primary,...additional];if(chosen.some(k=>!keys(s,t).includes(k)||!alive(s,t,k)))return {error:'Geçersiz, ölü veya başka düzlemde hedef.'};
  if(!visible)return {error:'Görüş doğrulanmadı.'};
  if(!t.map&&!approved)return {error:'ZE hedef türü, menzil ve görüşü doğrulamalı.'};
  if(t.map){
   const origin=t.tokens.self.pos,center=t.tokens[primary].pos;
   if(C.dist(origin,center)>R.range(d)||!C.lineOfSight(t,origin,center))return {error:'Birincil hedef menzil veya görüş dışında.'};
   for(const k of additional){const p=t.tokens[k].pos;if(d.id==='Chain Lightning'){if(C.dist(center,p)>30||!C.lineOfSight(t,center,p))return {error:'Zincir hedefi birincil hedeften 30 ft içinde ve erişilebilir olmalı.'}}else if(C.dist(origin,p)>R.range(d)||!C.lineOfSight(t,origin,p)||C.dist(center,p)>30)return {error:'Ek hedef menzil, görüş veya 30 ft grup sınırı dışında.'}}
  }
  return {keys:chosen,indices:chosen.map(indices)}
 }
 // Resolve each projectile independently. The caller commits the entire cast only after all dice succeed.
 function attackFlags({mode,own,target,near,prone,melee,dodge,opening,breaksInvisibility}){
  return {
   attackAdv:mode==='adv'||target.attacksAgainstAdv||near&&prone||own.invisible&&!breaksInvisibility,
   attackDis:mode==='dis'||own.attackDis||target.attacksAgainstDis||dodge||(!near&&prone)||(near&&!melee),
   firstAttackAdv:opening||own.invisible&&breaksInvisibility
  }
 }
 async function markDamage(out,roll,label){
  if(!out.hits)return 0;
  const dice=await C.roll(roll,6,out.hits+(out.crits||0),label);
  return dice?dice.reduce((total,v)=>total+v,0):null
 }
 async function resolveProjectiles(d,shots,ctx,roller){
  const rows=[],guideUsed=new Set();let bonus=ctx.damageBonus||0,affinity=ctx.affinityBonus||0;
  for(let j=0;j<shots.length;j++){
   const i=shots[j],target=ctx.forTarget(i,j),sub={...d,rays:1,raysUp:0,up:0,dice:d.id==='Magic Missile'?[1,4]:d.dice};
   if(d.id==='Magic Missile'&&target.shielded){rows.push({i,out:{damage:0,hits:0,crits:0,parts:[],logs:['Kalkan · füze engellendi'],effect:null},blocked:true});continue}
   const out=await S.resolve(sub,{...ctx,...target,slot:d.level,level:1,damageBonus:bonus,affinityBonus:affinity,firstAttackAdv:!guideUsed.has(i)&&!!target.firstAttackAdv,firstAttackBonus:guideUsed.has(i)?0:target.firstAttackBonus||0},(die,n,label)=>roller(die,n,'Işın '+(j+1)+' · Hedef '+(i+1)+' · '+label));
   if(!out||out.manual)return null;
   if(d.attack)guideUsed.add(i);
   if(out.damage>0||out.hits>0||d.auto){bonus=0;if(d.damage===ctx.affinityType)affinity=0}
   rows.push({i,out});
  }
  return rows
 }
 return {projectile,linked,count,keys,alive,indices,validateProjectiles,validateLinked,attackFlags,markDamage,resolveProjectiles};
})();

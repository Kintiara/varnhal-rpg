'use strict';
// Varnhal combat workspace. SRD 5.2.1 rules adapted under CC BY 4.0.
// A tabletop GM confirms geometry, creature visibility and voluntary movement.
const buildTactics=(M,B,S)=>{
 const has=(c,cl,sub,l)=>{const v=M.read(c)[cl];return v?.subclass===sub&&v.level>=l};
 const damageTypes=['Asit','Ateş','Soğuk','Yıldırım','Zehir','Nekrotik','Işınım','Psişik','Kuvvet','Gök gürültüsü','Ezici','Kesici','Delici'];
 const integer=(v,min,max,fallback)=>Number.isInteger(v)&&v>=min&&v<=max?v:fallback;
 const landTypes={arid:'Ateş',polar:'Soğuk',temperate:'Yıldırım',tropical:'Zehir'};
 const landData=c=>B.view(c,'Druid')?.progression?.subclassData?.land;
 const isLand=(c,l=3)=>has(c,'Druid','Circle of the Land',l);
 const state=(c,o={},count=3)=>({
   landType:landTypes[o?.landType]?o.landType:landTypes[landData(c)]?landData(c):'arid',
   landOpen:o?.landOpen!==false,landFreeUsed:o?.landFreeUsed===true,
   landRecoveryUsed:o?.landRecoveryUsed===true,landRecoveryOpen:o?.landRecoveryOpen===true,
   landRecoverySpent:integer(o?.landRecoverySpent,0,10,0),
   hunterStyle:o?.hunterStyle==='escape'?'escape':'multi',
   hunterResist:has(c,'Ranger','Hunter',15)&&damageTypes.includes(o?.hunterResist)?o.hunterResist:'',
   hitBy:Array.from({length:count},(_,i)=>o?.hitBy?.[i]===true),
   retaliate:has(c,'Barbarian','Berserker',10)?integer(o?.retaliate,0,count-1,-1):-1,
   preyUsed:o?.preyUsed===true,
   overchannel:has(c,'Wizard','Evoker',14)?integer(o?.overchannel,0,999,0):0
 });
 const capable=(s,ctx)=>s.hp>0&&!ctx?.incapacitated;
 const canReact=(s,ctx)=>capable(s,ctx)&&s.reaction!==false;
 function endTarget(t,i){t.hitBy[i]=false;t.hunterResist='';t.retaliate=-1}
 function next(t){t.hitBy.fill(false);t.hunterResist='';t.retaliate=-1;t.preyUsed=false}
 function rest(t,long){next(t);t.landRecoveryOpen=!long&&!t.landRecoveryUsed;if(long){t.overchannel=0;t.landOpen=true;t.landFreeUsed=false;t.landRecoveryUsed=false;t.landRecoverySpent=0}}
 function chooseLand(c,s,t,k){if(!isLand(c)||!t.landOpen||!s.styleOpen||!landTypes[k])return false;t.landType=k;t.landOpen=false;return true}
 const landResistance=(c,t,type)=>isLand(c,10)&&!!type&&landTypes[t.landType]===type;
 const canFreeLand=(c,t,spell,domain)=>isLand(c,6)&&!t.landFreeUsed&&spell.level>0&&domain.includes(spell.id);
 const recoveryBudget=(c,t)=>Math.max(0,Math.ceil(M.classLevel(c,'Druid')/2)-t.landRecoverySpent);
 function recoverLand(c,s,t,degree){if(!isLand(c,6)||!s.restOpen||!t.landRecoveryOpen||!Number.isInteger(degree)||degree<1||degree>5||degree>recoveryBudget(c,t)||!(s.regular[degree-1]>0))return false;if(!t.landRecoveryUsed&&!B.spend(c,s,"Druid:recovery"))return false;s.regular[degree-1]--;t.landRecoverySpent+=degree;t.landRecoveryUsed=true;return true}
 function selectStyle(c,s,t,style){if(!has(c,'Ranger','Hunter',7)||(!s.restOpen&&!s.styleOpen)||!['escape','multi'].includes(style))return false;t.hunterStyle=style;return true}
 function enemyDis(c,t,i,opportunity){return has(c,'Ranger','Hunter',7)&&(t.hunterStyle==='escape'?!!opportunity:t.hitBy[i])}
 function incomingHit(c,s,t,{damage,distance,attack,sourceIndex=s.targetIndex}){if(attack)t.hitBy[sourceIndex]=true;t.retaliate=has(c,'Barbarian','Berserker',10)&&damage>0&&distance<=5&&s.hp>0?sourceIndex:-1}
 const resist=(c,t,type)=>has(c,'Ranger','Hunter',15)&&!!type&&type===t.hunterResist;
 function canHunter(c,s,t,ctx){return has(c,'Ranger','Hunter',15)&&canReact(s,ctx)&&ctx.damage>0&&damageTypes.includes(ctx.type)&&!resist(c,t,ctx.type)}
 function hunter(c,s,t,ctx){if(!canHunter(c,s,t,ctx)||!B.useReaction(s))return false;t.hunterResist=ctx.type;return true}
 function reactionAttackAllowed(c,s,t,k,ctx){
   if(!canReact(s,ctx)||!ctx.melee||!ctx.visible||(s.target.hp<=0||s.target.effects.some(e=>e.label==='Sürgünde')))return false;
   return k==='retaliate'?has(c,'Barbarian','Berserker',10)&&t.retaliate===s.targetIndex&&ctx.distance<=5:
     k==='opportunity'&&!s.target.effects.some(e=>e.spell==='rogue-hidden')&&!s.effects?.some(e=>e.label==='Fırsat saldırısı yok')&&ctx.voluntary===true&&ctx.disengage!==true&&!s.target.effects.some(e=>e.spell==='ally-class-disengage')&&ctx.distance<=ctx.reach;
 }
 async function reactionAttack(c,s,t,k,ctx,attack){
   if(!reactionAttackAllowed(c,s,t,k,ctx))return null;
   const out=await attack();if(!out||typeof out.hit!=='boolean'||!Number.isInteger(out.damage)||out.damage<0)return null;
   if(!B.useReaction(s))return null;t.retaliate=-1;
   if(out.hit)s.target.hp=Math.max(0,s.target.hp-out.damage);
   return out;
 }
 const shielded=s=>s.effects.some(e=>e.spell==='Shield'&&e.source==='self');
 function shieldPlan(c,s,ctx){if(!ctx.shield||!canReact(s,ctx)||shielded(s)||!ctx.hit||!B.slots(c,s,1).some(o=>o.kind===ctx.kind&&o.degree===ctx.slot))return false;return true}
 function shield(c,s,ctx){if(!shieldPlan(c,s,ctx)||!B.spendSlot(c,s,ctx.kind,ctx.slot,1)||!B.useReaction(s))return false;s.effects=S.add(s.effects,{label:'Kalkan',spell:'Shield',source:'self',note:'Sonraki kendi turuna kadar +5 ZS; Magic Missile bağışıklığı.',turns:1,dc:10,conc:false,repeat:false,repeatSave:null});return true}
 function hitRoll(d,bonus,ac){return d===20||d!==1&&d+bonus>=ac}
 async function take(roll,d,n,name){const v=await roll(d,n,name);return Array.isArray(v)&&v.length===n&&v.every(x=>Number.isInteger(x)&&x>=1&&x<=d)?v:null}
 function inspiration(l){return l>=15?12:l>=10?10:l>=5?8:6}
 async function peerless(c,s,ctx,roll){if(!has(c,'Bard','College of Lore',14)||!capable(s,ctx)||!ctx.approved||!Number.isInteger(ctx.dc)||!Number.isInteger(ctx.bonus))return null;
 const a=await take(roll,20,1,'Eşsiz beceri · Kontrol');if(!a)return null;
 const base=a[0]+ctx.bonus;if(base>=ctx.dc||B.left(c,s,'Bard:inspiration')<=0)return {base,total:base,spent:false};
 const d=await take(roll,inspiration(M.classLevel(c,'Bard')),1,'Eşsiz beceri · İlham');if(!d)return null;
 const total=base+d[0];if(total>=ctx.dc){if(!B.spend(c,s,'Bard:inspiration'))return null;return {base,total,spent:true}}return {base,total,spent:false};
 }
 async function peerlessAttack(c,s,ctx,roll){
  if(!has(c,'Bard','College of Lore',14)||!capable(s,ctx)||!ctx.approved||ctx.d===1||ctx.hit||B.left(c,s,'Bard:inspiration')<=(ctx.reserved||0))return {bonus:0,spent:false};
  const a=await take(roll,inspiration(M.classLevel(c,'Bard')),1,'Eşsiz beceri · Saldırı ilhamı');if(!a)return null;
  return {bonus:a[0],spent:ctx.total+a[0]>=ctx.ac};
 }
 // Superior Hunter's Prey copies the extra mark damage, not the whole attack.
 function preyAllowed(c,s,t,i,approved){return has(c,'Ranger','Hunter',11)&&!t.preyUsed&&approved&&Number.isInteger(i)&&i!==s.targetIndex&&s.targets[i]?.hp>0&&!s.targets[i].effects.some(e=>e.label==='Sürgünde')}
 function spreadPrey(c,s,t,i,approved,damage){if(!preyAllowed(c,s,t,i,approved)||!Number.isInteger(damage)||damage<=0)return false;t.preyUsed=true;s.targets[i].hp=Math.max(0,s.targets[i].hp-damage);return true}
 // The explicitly classified spells below are the currently implemented damaging Evocations.
 const evocations=new Set(['Fire Bolt','Ray of Frost','Eldritch Blast','Sacred Flame','Acid Splash','Starry Wisp','Shocking Grasp','Magic Missile','Burning Hands','Thunderwave','Scorching Ray','Fireball','Lightning Bolt','Chain Lightning','Shatter','Wall of Fire','Cone of Cold','Ice Storm','Chromatic Orb','Guiding Bolt','Flame Strike','Sunburst','Meteor Swarm']);
 const evoker=(c,classId,l)=>classId==='Wizard'&&has(c,'Wizard','Evoker',l);
 const canOverchannel=(c,d,ctx)=>evoker(c,ctx.classId,14)&&ctx.slot>=1&&ctx.slot<=5&&!!d.dice&&!d.heal&&(d.attack||d.auto||Number.isInteger(d.save)||Number.isInteger(S.rules[d.id]?.save));
 function evocationOptions(c,d,ctx){return {maxDamage:!!ctx.overchannel&&canOverchannel(c,d,ctx),damageBonus:evoker(c,ctx.classId,10)&&evocations.has(d.id)?Math.floor((c.scores[3]-10)/2):0}}
 async function backlash(t,slot,roll){if(!t.overchannel)return 0;let remaining=(t.overchannel+1)*slot,total=0;while(remaining>0){const n=Math.min(remaining,10),a=await take(roll,12,n,'Aşırı güç · Nekrotik geri tepme');if(!a)return null;total+=a.reduce((x,y)=>x+y,0);remaining-=n}return total}
 async function resolveArea(c,s,d,indices,protectedIndices,ctx,roll){
   if(!d.area||!Array.isArray(indices)||!indices.length||indices.some(i=>typeof i==='string'?!(i==='self'||/^ally[1-4]$/.test(i))||ctx.friendValid?.(i)!==true:!Number.isInteger(i)||!s.targets[i]||s.targets[i].effects.some(e=>e.label==='Sürgünde')))return null;
   const selected=[...new Set(indices)],sculpt=evoker(c,ctx.classId,6)&&evocations.has(d.id)&&Number.isInteger(d.save??S.rules[d.id]?.save);
   const protectedSet=new Set(sculpt&&ctx.approved?[...new Set(protectedIndices)].filter(i=>i!=='self'&&selected.includes(i)&&ctx.protectValid?.(i)!==false).slice(0,1+d.level):[]);
   const cache=new Map(),results=[];
   const sharedRoll=async(die,n,label)=>{if(/ · (Hasar|Ek |İyileştirme|Yarım hasar)/.test(label)){const k=die+':'+n+':'+label.replace('Yarım hasar','Hasar');if(cache.has(k))return [...cache.get(k)];const val=await roll(die,n,label);if(val)cache.set(k,[...val]);return val}return roll(die,n,label)};
   for(const i of selected){
     if(protectedSet.has(i)){results.push({i,out:{damage:0,heal:0,temp:0,logs:['Büyü biçimlendirme · başarı ve hasar yok'],effect:null,cleanse:[],hits:0,parts:[]},protected:true});continue}
     const out=await S.resolve(d,{...ctx,...ctx.forTarget(i)},sharedRoll);if(!out||out.manual)return null;results.push({i,out,protected:false});
   }return results;
 }
 return {landTypes,isLand,landResistance,chooseLand,canFreeLand,recoveryBudget,recoverLand,has,state,next,rest,endTarget,selectStyle,enemyDis,incomingHit,resist,canHunter,hunter,reactionAttackAllowed,reactionAttack,shielded,shieldPlan,shield,hitRoll,peerless,peerlessAttack,preyAllowed,spreadPrey,evocations,evoker,canOverchannel,evocationOptions,backlash,resolveArea};
};
const Tactics=typeof Multiclass!=='undefined'?buildTactics(Multiclass,MixedCombat,SpellCombat):null;
if(typeof module!=='undefined')module.exports=buildTactics;

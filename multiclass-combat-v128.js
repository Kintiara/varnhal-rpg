'use strict';
// Dev.12.8: class-scoped ledgers, mixed spell pools and action economy.
const buildMixedCombat=function buildMixedCombat(M,A,S){
 const clamp=(v,max)=>Number.isInteger(v)?Math.max(0,Math.min(max,v)):0;
 const views=c=>Object.entries(M.read(c)).map(([cl,r])=>({...c,class:cl,level:r.level,progression:{subclass:r.subclass,subclassData:cl===c.class?c.progression?.subclassData:c.progression?.classData?.[cl]}}));
 const view=(c,cl)=>views(c).find(v=>v.class===cl);
 function resources(c){return views(c).flatMap(v=>A.resources(v).map(r=>({...r,class:v.class,key:v.class+':'+r.id})))}
 function state(c,maxHP){
  const old=c.mixedCombat,legacy=c.actionState||{},magic=M.casting(c),hd=M.hitDice(c),spent={},hit={},oldPool=c.sheetState?.spells?.pool;
  for(const r of resources(c))spent[r.key]=clamp(old?old.spent?.[r.key]:r.class===c.class?legacy.spent?.[r.id]:0,r.max);
  for(const [die,n] of Object.entries(hd))hit[die]=clamp(old?old.hit?.[die]:Number(die)===M.rules[c.class].die?legacy.hitDiceSpent:0,n);
  const regular=magic.regular.map((n,i)=>clamp(old?old.regular?.[i]:oldPool?.pact?0:oldPool?.used?.[i],n));
  const pact=clamp(old?old.pact:oldPool?.pact?oldPool.used?.reduce((a,b)=>a+(Number(b)||0),0):0,magic.pact.count);
  return {hp:clamp(old?.hp??legacy.hp??maxHP,maxHP),temp:clamp(old?.temp??legacy.temp,99999),spent,hit,regular,pact,round:Math.max(1,clamp(old?.round,9999)),action:old?.action!==false,bonus:old?.bonus!==false,extra:clamp(old?.extra,1),attackLeft:clamp(old?.attackLeft,M.attacks(c)),surged:old?.surged===true,restOpen:old?.restOpen===true,target:S.target(old?.target??c.sheetState?.targets?.[0]??c.sheetState?.spellTarget),effects:S.effects(old?.effects??c.sheetState?.spellEffects),conc:typeof (old?.conc??c.sheetState?.spells?.conc)==='string'?(old?.conc??c.sheetState?.spells?.conc):'',pending:clamp(old?.pending??c.sheetState?.spells?.pending,999),manual:Array.isArray(old?.manual??c.sheetState?.conditions)?(old?.manual??c.sheetState?.conditions).filter(x=>typeof x==='string').slice(0,30):[],log:Array.isArray(old?.log??legacy.log)?(old?.log??legacy.log).slice(0,40):[]};
 }
 const left=(c,s,key)=>Math.max(0,(resources(c).find(r=>r.key===key)?.max||0)-(s.spent[key]||0));
 function spend(c,s,key,n=1){if(!Number.isInteger(n)||n<1||left(c,s,key)<n)return false;s.spent[key]=(s.spent[key]||0)+n;return true}
 function slots(c,s,degree){const m=M.casting(c);return [...m.regular.flatMap((n,i)=>i+1>=degree&&n>s.regular[i]?[{kind:'regular',degree:i+1,left:n-s.regular[i]}]:[]),...(m.pact.level>=degree&&m.pact.count>s.pact?[{kind:'pact',degree:m.pact.level,left:m.pact.count-s.pact}]:[])]}
 function spendSlot(c,s,kind,degree,base){if(!Number.isInteger(base)||base<1||!slots(c,s,base).some(x=>x.kind===kind&&x.degree===degree))return false;if(kind==='pact')s.pact++;else s.regular[degree-1]++;return true}
 function heal(s,max,n){if(s.hp===0||!Number.isInteger(n)||n<0)return 0;const gain=Math.min(n,max-s.hp);s.hp+=gain;return gain}
 function dieHeal(c,s,max,die,raw){const n=M.hitDice(c)[die]||0;if(!s.restOpen||![6,8,10,12].includes(die)||!Number.isInteger(raw)||raw<1||raw>die||s.hp<=0||s.hp>=max||s.hit[die]>=n)return null;s.hit[die]++;return heal(s,max,Math.max(1,raw+Math.floor((c.scores[2]-10)/2)))}
 function damage(s,n){if(!Number.isInteger(n)||n<0)return false;const t=Math.min(n,s.temp);s.temp-=t;s.hp=Math.max(0,s.hp-(n-t));if(s.hp===0){drop(s);s.pending=0}else if(s.conc&&n>0)s.pending=Math.max(s.pending,Math.min(30,Math.max(10,Math.floor(n/2))));return true}
 function drop(s){s.conc='';s.pending=0;s.effects=S.clearConc(s.effects);s.target.effects=S.clearConc(s.target.effects)}
 function rest(c,s,max,long){if(s.hp===0)return false;for(const r of resources(c))s.spent[r.key]=long||r.short==='all'?0:Math.max(0,s.spent[r.key]-r.short);s.pact=0;if(long){s.regular.fill(0);Object.keys(s.hit).forEach(d=>s.hit[d]=0);s.hp=max;s.temp=0;drop(s);s.effects=[];s.target.effects=[]}s.action=true;s.bonus=true;s.extra=0;s.attackLeft=0;s.surged=false;s.restOpen=!long;return true}
 function useAction(s){s.restOpen=false;if(s.action){s.action=false;return true}if(s.extra){s.extra=0;return true}return false}
 function strike(c,s){if(s.hp===0||s.target.hp===0)return false;s.restOpen=false;if(!s.attackLeft){if(!useAction(s))return false;s.attackLeft=M.attacks(c)}s.attackLeft--;return true}
 function surge(c,s){if(s.hp===0||s.extra||s.surged||!spend(c,s,'Fighter:surge'))return false;s.extra=1;s.surged=true;s.restOpen=false;return true}
 function wind(c,s,max,raw){if(s.hp===0||s.hp>=max||!s.bonus||!Number.isInteger(raw)||raw<1||raw>10||!spend(c,s,'Fighter:wind'))return null;s.bonus=false;return heal(s,max,raw+M.classLevel(c,'Fighter'))}
 function hands(c,s,max,n){if(s.hp===0||!s.bonus||!Number.isInteger(n)||n<1||n>max-s.hp||!spend(c,s,'Paladin:hands',n))return null;s.bonus=false;return heal(s,max,n)}
 function next(s){s.round=Math.min(9999,s.round+1);s.action=true;s.bonus=true;s.extra=0;s.attackLeft=0;s.surged=false;s.restOpen=false}
 function expire(list){return list.flatMap(e=>e.turns===1?[]:[e.turns>1?{...e,turns:e.turns-1}:e])}
 return {views,view,resources,state,left,spend,slots,spendSlot,heal,dieHeal,damage,drop,rest,useAction,strike,surge,wind,hands,next,expire};
};
const MixedCombat=typeof Multiclass!=='undefined'?buildMixedCombat(Multiclass,ClassActions,SpellCombat):null;
if(typeof module!=='undefined')module.exports=buildMixedCombat;

'use strict';
// SRD 5.2.1 mechanics adapted into Varnhal's independent target workspace.
const buildAdvancedTriggers=(M,B,S)=>{
 const has=(c,cl,sub,l)=>{const v=M.read(c)[cl];return v?.subclass===sub&&v.level>=l};
 const fiend=c=>has(c,'Warlock','Fiend Patron',14),palm=c=>has(c,'Monk','Warrior of the Open Hand',17),fleet=c=>has(c,'Monk','Warrior of the Open Hand',11),thief=c=>has(c,'Rogue','Thief',17);
 const idx=v=>Number.isInteger(v)&&v>=0&&v<6?v:-1;
 const state=(c,o={},count=3)=>({fiendUsed:fiend(c)&&o?.fiendUsed===true,fiendTurn:o?.fiendTurn===true,exiles:Array.from({length:count},(_,i)=>Number.isInteger(o?.exiles?.[i])?Math.max(0,o.exiles[i]):0),palmTarget:palm(c)?idx(o?.palmTarget):-1,palmDays:Number.isInteger(o?.palmDays)?Math.max(0,o.palmDays):0,fleetOpen:fleet(c)&&o?.fleetOpen===true,wind:M.classLevel(c,'Monk')>=2&&o?.wind===true,windFocus:M.classLevel(c,'Monk')>=2&&o?.wind===true&&o?.windFocus===true,initiative:Number.isInteger(o?.initiative)?o.initiative:null,reflexUsed:o?.reflexUsed===true,reflexExtra:o?.reflexExtra===true});
 const targetable=(s,i=s.targetIndex)=>s.targets[i]?.hp>0&&!s.targets[i].effects.some(e=>e.label==='Sürgünde');
 const marker=(label,spell,note)=>({label,spell,note,source:'self',turns:0,dc:10});
 const clear=(s,i,spell)=>{if(s.targets[i])s.targets[i].effects=s.targets[i].effects.filter(e=>e.spell!==spell)};
 const add=(s,i,label,spell,note)=>{s.targets[i].effects=S.add(s.targets[i].effects,marker(label,spell,note))};
 async function dice(roll,die,n,title){const a=await roll(die,n,title);return Array.isArray(a)&&a.length===n&&a.every(x=>Number.isInteger(x)&&x>=1&&x<=die)?a:null}
 const dc=(c,score)=>8+M.proficiency(c)+Math.floor((c.scores[score]-10)/2);
 const canFiend=(c,s,u)=>fiend(c)&&!u.fiendUsed&&!u.fiendTurn&&targetable(s);
 async function prepareFiend(c,s,u,ctx,roll){
  if(!ctx.selected||!ctx.hit||!canFiend(c,s,u))return {used:false};
  const r=await dice(roll,20,1,'Cehenneme fırlat · Karizma kurtulması');if(!r)return null;
  const total=r[0]+ctx.saveBonus,failed=total<dc(c,5);let damage=0;
  if(failed&&!ctx.isFiend){const a=await dice(roll,10,8,'Cehenneme fırlat · Psişik hasar');if(!a)return null;damage=a.reduce((x,y)=>x+y,0)}
  return {used:true,failed,damage,total,dc:dc(c,5),i:s.targetIndex};
 }
 function commitFiend(s,u,r){if(!r?.used)return '';u.fiendUsed=true;u.fiendTurn=true;if(r.failed){const t=s.targets[r.i];t.hp=Math.max(0,t.hp-r.damage);if(t.hp>0){u.exiles[r.i]=2;add(s,r.i,'Sürgünde','hell-travel','Sonraki kendi turunun sonuna dek başka düzlemde; hedeflenemez.')}}return 'Cehenneme fırlat · Karizma '+r.total+'/'+r.dc+(r.failed?' · '+r.damage+' psişik; sürgün':' · kurtuldu')}
 function restoreFiend(c,s,u){const slot=B.slots(c,s,1).find(x=>x.kind==='pact');if(!fiend(c)||!u.fiendUsed||!slot||!B.spendSlot(c,s,'pact',slot.degree,1))return false;u.fiendUsed=false;return true}
 const canPalm=(c,s,u)=>palm(c)&&targetable(s)&&u.palmTarget===-1&&B.left(c,s,'Monk:focus')>=4;
 function markPalm(c,s,u){if(!canPalm(c,s,u)||!B.spend(c,s,'Monk:focus',4))return false;u.palmTarget=s.targetIndex;u.palmDays=M.classLevel(c,'Monk');add(s,s.targetIndex,'Titreşim','quivering-palm',u.palmDays+' gün; ayrı eylemle sonlandırılabilir.');return true}
 function endPalm(s,u){if(u.palmTarget<0)return false;clear(s,u.palmTarget,'quivering-palm');u.palmTarget=-1;u.palmDays=0;return true}
 const canResolvePalm=(c,s,u,ctx)=>palm(c)&&u.palmTarget===s.targetIndex&&targetable(s)&&ctx.samePlane&&(s.action||s.extra||s.attackLeft);
 async function resolvePalm(c,s,u,ctx,roll){if(!canResolvePalm(c,s,u,ctx))return null;
  const r=await dice(roll,20,1,'Titreşen Avuç · Dayanıklılık kurtulması');if(!r)return null;const d=await dice(roll,12,10,'Titreşen Avuç · Kuvvet hasarı');if(!d)return null;
  const total=r[0]+ctx.saveBonus,save=total>=dc(c,4),raw=d.reduce((a,b)=>a+b,0),damage=save?Math.floor(raw/2):raw;
  if(!(s.attackLeft||ctx.replaceAttack?B.strike(c,s):B.useAction(s)))return null;
  s.target.hp=Math.max(0,s.target.hp-damage);endPalm(s,u);return {damage,total,dc:dc(c,4),save}
 }
 function step(c,s,u,focus,extra=false){if(M.classLevel(c,'Monk')<2||s.hp<=0||(!extra&&!s.bonus)||(extra&&(!fleet(c)||!u.fleetOpen||s.bonus))||(focus&&B.left(c,s,'Monk:focus')<1))return false;
  if(focus&&!B.spend(c,s,'Monk:focus'))return false;if(!extra)s.bonus=false;s.restOpen=false;s.styleOpen=false;u.fleetOpen=false;u.wind=true;u.windFocus=u.windFocus||focus;return true}
 function encounter(u){u.initiative=null;u.reflexUsed=false;u.reflexExtra=false}
 function initiative(c,u,value){if(!thief(c)||u.initiative!==null||!Number.isInteger(value))return false;u.initiative=value;return true}
 const canReflex=(c,s,u,approved)=>thief(c)&&approved&&u.initiative!==null&&!u.reflexUsed&&s.round===1;
 function reflex(c,s,u,approved,advance){if(!canReflex(c,s,u,approved))return false;advance();s.round=1;u.reflexUsed=true;u.reflexExtra=true;return true}
 function sync(s,u){for(let i=0;i<s.targets.length;i++){if(u.exiles[i]>0&&s.targets[i].hp>0)add(s,i,'Sürgünde','hell-travel','Sonraki kendi turunun sonuna dek başka düzlemde; hedeflenemez.');else clear(s,i,'hell-travel')}if(u.palmTarget>=0&&s.targets[u.palmTarget]?.hp>0)add(s,u.palmTarget,'Titreşim','quivering-palm',u.palmDays+' gün; ayrı eylemle sonlandırılabilir.');else if(u.palmTarget>=0)endPalm(s,u)}
 function next(s,u){u.fiendTurn=false;u.fleetOpen=false;u.wind=false;u.windFocus=false;for(let i=0;i<s.targets.length;i++)if(u.exiles[i]&&--u.exiles[i]===0){clear(s,i,'hell-travel')}u.reflexExtra=false}
 function rest(s,u,long){u.fleetOpen=false;u.wind=false;u.windFocus=false;u.fiendTurn=false;u.exiles.fill(0);for(let i=0;i<s.targets.length;i++)clear(s,i,'hell-travel');if(long){u.fiendUsed=false;if(u.palmDays>0&&--u.palmDays===0)endPalm(s,u)}sync(s,u)}
 function reset(s,u,i){u.exiles[i]=0;if(u.palmTarget===i)endPalm(s,u)}
 return {has,fiend,palm,fleet,thief,state,targetable,canFiend,prepareFiend,commitFiend,restoreFiend,canPalm,markPalm,endPalm,canResolvePalm,resolvePalm,step,encounter,initiative,canReflex,reflex,sync,next,rest,reset};
};
const AdvancedTriggers=typeof Multiclass!=='undefined'?buildAdvancedTriggers(Multiclass,MixedCombat,SpellCombat):null;
if(typeof module!=='undefined')module.exports=buildAdvancedTriggers;

'use strict';
// Dev.12.8: class-scoped ledgers, mixed spell pools and action economy.
const buildMixedCombat=function buildMixedCombat(M,A,S){
 const clamp=(v,max)=>Number.isInteger(v)?Math.max(0,Math.min(max,v)):0;
 const views=c=>Object.entries(M.read(c)).map(([cl,r])=>({...c,class:cl,level:r.level,classChoices:M.classChoices(c,cl),progression:{subclass:r.subclass,subclassData:cl===c.class?c.progression?.subclassData:c.progression?.classData?.[cl]}}));
 const view=(c,cl)=>views(c).find(v=>v.class===cl);
 function resources(c){return views(c).flatMap(v=>A.resources(v).map(r=>({...r,class:v.class,key:v.class+':'+r.id})))}
 function state(c,maxHP){
  const old=c.mixedCombat,enemyCount=Math.max(3,Math.min(6,Math.trunc(Number(old?.roster?.enemies)||old?.targets?.length||3))),allyCount=Math.max(2,Math.min(4,Math.trunc(Number(old?.roster?.allies)||2))),legacy=c.actionState||{},magic=M.casting(c),hd=M.hitDice(c),spent={},hit={},oldPool=c.sheetState?.spells?.pool;
  for(const r of resources(c))spent[r.key]=clamp(old?old.spent?.[r.key]:r.class===c.class?legacy.spent?.[r.id]:0,r.max);
  for(const [die,n] of Object.entries(hd))hit[die]=clamp(old?old.hit?.[die]:Number(die)===M.rules[c.class].die?legacy.hitDiceSpent:0,n);
  const regular=magic.regular.map((n,i)=>clamp(old?old.regular?.[i]:oldPool?.pact?0:oldPool?.used?.[i],n));
  const pact=clamp(old?old.pact:oldPool?.pact?oldPool.used?.reduce((a,b)=>a+(Number(b)||0),0):0,magic.pact.count);
  const result={hp:clamp(old?.hp??legacy.hp??maxHP,maxHP),temp:clamp(old?.temp??legacy.temp,99999),spent,hit,regular,pact,round:Math.max(1,clamp(old?.round,9999)),action:old?.action!==false,bonus:old?.bonus!==false,reaction:old?.reaction!==false,styleOpen:old?.styleOpen===true||!old,extra:clamp(old?.extra,1),attackLeft:clamp(old?.attackLeft,M.attacks(c)),surged:old?.surged===true,restOpen:old?.restOpen===true,ward:clamp(old?.ward,2),warMark:clamp(old?.warMark,2),markTarget:clamp(old?.markTarget,enemyCount-1),markSource:typeof old?.markSource==='string'?old.markSource:'',claimed:old?.claimed===true,target:S.target(old?.target??c.sheetState?.targets?.[0]??c.sheetState?.spellTarget),effects:S.effects(old?.effects??c.sheetState?.spellEffects),conc:typeof (old?.conc??c.sheetState?.spells?.conc)==='string'?(old?.conc??c.sheetState?.spells?.conc):'',pending:clamp(old?.pending??c.sheetState?.spells?.pending,999),manual:Array.isArray(old?.manual??c.sheetState?.conditions)?(old?.manual??c.sheetState?.conditions).filter(x=>typeof x==='string').slice(0,30):[],log:Array.isArray(old?.log??legacy.log)?(old?.log??legacy.log).slice(0,40):[]};
  result.deathRolled=old?.deathRolled===true;result.death={success:clamp(old?.death?.success,3),fail:clamp(old?.death?.fail,3),stable:old?.death?.stable===true,dead:old?.death?.dead===true};
  if(result.hp>0)result.death={success:0,fail:0,stable:false,dead:false};
  // Derived character data; only the use count and pending trigger are saved.
  result.maxHP=maxHP;result.barbarianLevel=M.classLevel(c,'Barbarian');result.relentlessUses=result.barbarianLevel>=11?clamp(old?.relentlessUses,9999):0;result.rageRecoveryUsed=result.barbarianLevel>=15&&old?.rageRecoveryUsed===true;result.metabolismUsed=M.classLevel(c,'Monk')>=2&&(old?.metabolismUsed===true||result.spent['Monk:metabolism']>0);if(result.metabolismUsed)result.spent['Monk:metabolism']=1;
  result.flurryLeft=M.classLevel(c,'Monk')>=2&&!result.bonus?clamp(old?.flurryLeft,M.classLevel(c,'Monk')>=10?2:1):0;result.stunTurn=M.classLevel(c,'Monk')>=5&&typeof old?.stunTurn==='string'?old.stunTurn.slice(0,60):'';
  result.relentlessPending=result.hp===0&&!result.death.dead&&result.barbarianLevel>=11&&old?.relentlessPending===true&&old?.barbarian?.turns>0;
  const legacyTarget=result.target;
  result.roster={enemies:enemyCount,allies:allyCount};result.targetIndex=clamp(old?.targetIndex,enemyCount-1);
  result.targets=Array.from({length:enemyCount},(_,i)=>S.target(old?.targets?.[i]??(i===0?legacyTarget:null)));
  result.claims=Array.from({length:enemyCount},(_,i)=>old?.claims?.[i]===true||(i===0&&!old?.claims&&result.claimed));
  // Keep the existing rule API, but bind it to the selected independent target.
  Object.defineProperty(result,'target',{enumerable:true,configurable:true,get(){return this.targets[this.targetIndex]},set(v){this.targets[this.targetIndex]=v}});
  Object.defineProperty(result,'claimed',{enumerable:true,configurable:true,get(){return this.claims[this.targetIndex]},set(v){this.claims[this.targetIndex]=!!v}});
  return result;
 }
 const left=(c,s,key)=>key==='Paladin:channel'&&typeof OathRules!=='undefined'&&!OathRules.channelAllowed(c)?0:Math.max(0,(resources(c).find(r=>r.key===key)?.max||0)-(s.spent[key]||0));
 function spend(c,s,key,n=1){if(!Number.isInteger(n)||n<1||left(c,s,key)<n)return false;s.spent[key]=(s.spent[key]||0)+n;return true}
 function slots(c,s,degree){const m=M.casting(c);return [...m.regular.flatMap((n,i)=>i+1>=degree&&n>s.regular[i]?[{kind:'regular',degree:i+1,left:n-s.regular[i]}]:[]),...(m.pact.level>=degree&&m.pact.count>s.pact?[{kind:'pact',degree:m.pact.level,left:m.pact.count-s.pact}]:[])]}
 function spendSlot(c,s,kind,degree,base){if(!Number.isInteger(base)||base<1||!slots(c,s,base).some(x=>x.kind===kind&&x.degree===degree))return false;if(kind==='pact')s.pact++;else s.regular[degree-1]++;return true}
 function heal(s,max,n){if(s.relentlessPending||s.death?.dead||s.effects?.some(e=>e.label==='İyileşme engeli')||!Number.isInteger(n)||n<0)return 0;const gain=Math.min(n,max-s.hp);s.hp+=gain;if(s.hp>0&&s.death)s.death={success:0,fail:0,stable:false,dead:false};return gain}
 function recoveryOptions(c,s,cl){
  if(!s.restOpen||s.hp<=0||s.death?.dead||!['Wizard','Druid'].includes(cl)||!left(c,s,cl+':recovery'))return null;
  if(cl==='Druid'&&s.tactics?.landRecoveryUsed)return null;
  const budget=Math.ceil(M.classLevel(c,cl)/2),plans=[];
  // Each plan is a sorted list of slot levels, with repetitions for distinct slots.
  function add(prefix,min,remaining){
   for(let d=min;d<=Math.min(5,remaining);d++){
    if(!(s.regular[d-1]>prefix.filter(v=>v===d).length))continue;
    const levels=[...prefix,d];
    plans.push([levels.join(','),levels.map(x=>x+'. derece').join(' + ')]);
    add(levels,d,remaining-d)
   }
  }
  add([],1,budget);
  return plans.length?{budget,plans,name:cl==='Wizard'?'Büyü geri kazanımı':'Doğal yenilenme'}:null
 }
 function recoverSlots(c,s,cl,key){
  const choice=recoveryOptions(c,s,cl),row=choice?.plans.find(([id])=>id===key);
  if(!row||!spend(c,s,cl+':recovery'))return null;
  const levels=key.split(',').map(Number);
  for(const d of levels)s.regular[d-1]--;
  if(cl==='Druid'){
   s.tactics??={};s.tactics.landRecoveryOpen=false;s.tactics.landRecoveryUsed=true;
   s.tactics.landRecoverySpent=levels.reduce((a,b)=>a+b,0)
  }
  return choice.name+' · '+row[1]+' geri kazanıldı.'
 }
 function canRollHitDice(c,s,max,die,count){
  if(!s.restOpen||s.relentlessPending||s.death?.dead||s.effects?.some(e=>e.label==='İyileşme engeli'))return false;
  const spent=s.hit?.[die],limit=M.hitDice(c)[die]||0;
  return s.hp>0&&s.hp<max&&[6,8,10,12].includes(die)&&Number.isInteger(spent)&&spent>=0&&Number.isInteger(count)&&count>0&&spent+count<=limit
 }
 function healHitDice(c,s,max,die,count,values){
  if(!canRollHitDice(c,s,max,die,count)||!Array.isArray(values)||values.length!==count)return null;
  const mod=Math.floor((c.scores[2]-10)/2);
  if(!Number.isInteger(mod))return null;
  let total=0;
  for(const v of values){
   if(!Number.isInteger(v)||v<1||v>die)return null;
   total+=Math.max(1,v+mod)
  }
  s.hit[die]+=count;
  return heal(s,max,total)
 }
 function dieHeal(c,s,max,die,raw){return healHitDice(c,s,max,die,1,[raw])}

 // A successful initiative batch is the only caller that commits this voluntary benefit.
 const canRecoverRage=(ledger,level)=>level>=15&&ledger?.rageRecoveryUsed!==true&&Number.isInteger(ledger?.spent?.['Barbarian:rage'])&&ledger.spent['Barbarian:rage']>0;
 function recoverRage(ledger,level){if(!canRecoverRage(ledger,level))return 0;const n=ledger.spent['Barbarian:rage'];ledger.spent['Barbarian:rage']=0;ledger.rageRecoveryUsed=true;return n}
 // Uncanny Metabolism is planned for each eligible actor before any initiative benefit is committed.
 const martialDie=level=>level>=17?12:level>=11?10:level>=5?8:6;
 function canMetabolism(ledger,actor,level,max){
  const spent=ledger?.spent?.['Monk:focus'];
  return level>=2&&ledger?.metabolismUsed!==true&&!(ledger?.spent?.['Monk:metabolism']>0)&&Number.isInteger(spent)&&spent>=0&&Number.isInteger(actor?.hp)&&actor.hp>0&&!actor.death?.dead&&!actor.relentlessPending&&(spent>0||actor.hp<max&&!actor.manual?.includes('İyileşme engeli')&&!actor.effects?.some(e=>e.label==='İyileşme engeli'));
 }
 async function planMetabolism(ledger,actor,level,max,roll,name='Keşiş'){
  if(!canMetabolism(ledger,actor,level,max))return null;
  const snapshot={focus:ledger.spent['Monk:focus'],hp:actor.hp,level,max},die=martialDie(level),z=await roll(die,1,name+' · Olağanüstü Metabolizma');
  if(!Array.isArray(z)||z.length!==1||!Number.isInteger(z[0])||z[0]<1||z[0]>die)return null;
  return {...snapshot,die,raw:z[0]};
 }
 function commitMetabolism(ledger,actor,level,max,plan,heal){
  if(!plan||!canMetabolism(ledger,actor,level,max)||plan.focus!==ledger.spent['Monk:focus']||plan.hp!==actor.hp||plan.level!==level||plan.max!==max||plan.die!==martialDie(level)||!Number.isInteger(plan.raw)||plan.raw<1||plan.raw>plan.die||typeof heal!=='function')return null;
  const restored=plan.focus,healed=heal(level+plan.raw);
  ledger.spent['Monk:focus']=0;ledger.spent['Monk:metabolism']=1;ledger.metabolismUsed=true;return {focus:restored,healed,die:plan.die,raw:plan.raw};
 }
 // Perfect Focus is automatic on a completed initiative when Metabolism was not used in that batch.
 function perfectFocus(ledger,level,usedNow=false){
  const spent=ledger?.spent?.['Monk:focus'];
  if(level<15||usedNow||!Number.isInteger(spent)||spent<0||spent>level)return 0;
  const gain=Math.max(0,4-(level-spent));if(gain)ledger.spent['Monk:focus']=spent-gain;return gain;
 }
 // A save reroll is staged until the entire triggering event has resolved.
 function saveRetryBatch(ledger,level,enabled,strokeEnabled=false){
  const key='Monk:focus',initial=ledger?.spent?.[key],strokeKey='Rogue:stroke',strokeInitial=ledger?.spent?.[strokeKey];let pending=0,strokePending=false,closed=false;
  const ready=()=>enabled===true&&level>=14&&Number.isInteger(initial)&&initial>=0&&initial<=level;
  const rawFor=(dice,adv,dis)=>adv&&!dis?Math.max(...dice):dis&&!adv?Math.min(...dice):dice[0];
  const retry=async({dice,adv=false,dis=false,bonus=0,dc,floor,label=''},roll)=>{
   if(!Array.isArray(dice)||dice.length!==(adv!==dis?2:1)||dice.some(x=>!Number.isInteger(x)||x<1||x>20)||!Number.isFinite(bonus)||!Number.isFinite(dc))return null;
   const totalFor=raw=>Math.max(raw+bonus,Number.isFinite(floor)?floor:-Infinity),raw=rawFor(dice,adv,dis),total=totalFor(raw);
   if(!closed&&strokeEnabled===true&&strokeInitial===0&&!strokePending&&total<dc&&raw<20){strokePending=true;return {used:true,stroke:true,raw:20,total:totalFor(20),old:raw,rolled:20}}
   if(closed||!ready()||pending>=level-initial||total>=dc)return {used:false,raw,total};
   const z=await roll(20,1,'Disiplinli Hayatta Kalma · kurtulma'+(label?' · '+label:''));
   if(!Array.isArray(z)||z.length!==1||!Number.isInteger(z[0])||z[0]<1||z[0]>20)return null;
   const next=[...dice],i=next.indexOf(Math.min(...next)),old=next[i];next[i]=z[0];const nextRaw=rawFor(next,adv,dis);pending++;
   return {used:true,raw:nextRaw,total:totalFor(nextRaw),old,rolled:z[0]};
  };
  const commit=()=>{if(closed)return false;if(pending&&(!ready()||!Number.isInteger(ledger.spent[key])||ledger.spent[key]<0||ledger.spent[key]+pending>level))return false;if(strokePending&&ledger?.spent?.[strokeKey]!==0)return false;if(pending)ledger.spent[key]+=pending;if(strokePending)ledger.spent[strokeKey]=1;closed=true;return true};
  return {retry,commit};
 }
 const monkAble=s=>s.hp>0&&!s.relentlessPending&&!s.death?.dead&&![...s.manual||[],...(s.effects||[]).map(e=>e.label)].some(l=>['Bilinçsiz','Sersemlemiş','Felçli','Taşlaşmış','Etkisiz','Sürgünde'].includes(l));
 const superiorMarker='ally-class-superior-defense';
 const superiorActive=actor=>monkAble(actor)&&(actor.effects||[]).some(e=>e.spell===superiorMarker&&e.clock==='startTarget'&&Number.isInteger(e.ticks)&&e.ticks>=1&&e.ticks<=10);
 const superiorResist=(actor,type)=>superiorActive(actor)&&['Asit','Ateş','Soğuk','Yıldırım','Zehir','Nekrotik','Işınım','Psişik','Gök gürültüsü','Ezici','Kesici','Delici'].includes(type);
 function syncSuperior(actor,level){if(level<18||!monkAble(actor))actor.effects=(actor.effects||[]).filter(e=>e.spell!==superiorMarker)}
 function superiorStart(ledger,actor,level,enabled,key='self'){
  syncSuperior(actor,level);const n=ledger?.spent?.['Monk:focus'];if(enabled!==true||level<18||!monkAble(actor)||superiorActive(actor)||!Number.isInteger(n)||n<0||n+3>level)return false;
  ledger.spent['Monk:focus']=n+3;actor.effects=S.add(actor.effects||[],{spell:superiorMarker,label:'Üstün Savunma',source:key==='self'?'self':'ally',...(key==='self'?{}:{casterKey:key}),note:'Kuvvet dışında tüm hasar türlerine direnç; etkisizlikte biter.',clock:'startTarget',ticks:10,turns:0,dc:10});
  return true;
 }
 function canPatient(c,s,focus){return M.classLevel(c,'Monk')>=2&&monkAble(s)&&s.bonus&&(!focus||left(c,s,'Monk:focus')>=1)}
 async function patient(c,s,focus,roll){
  if(!canPatient(c,s,focus))return null;const level=M.classLevel(c,'Monk'),die=martialDie(level);let temp=0;
  if(focus&&level>=10){const z=await roll(die,2,'Sabırlı Savunma · geçici SP');if(!Array.isArray(z)||z.length!==2||z.some(v=>!Number.isInteger(v)||v<1||v>die))return null;temp=z[0]+z[1]}
  if(!canPatient(c,s,focus)||focus&&!spend(c,s,'Monk:focus'))return null;
  s.bonus=false;s.restOpen=false;s.styleOpen=false;const marker=(id,label,note,clock)=>({label,spell:'ally-class-'+id,source:'self',note,clock,ticks:1,turns:0,dc:10});
  s.effects=S.add(s.effects,marker('disengage','Güvenli çekilme','Bu tur gönüllü hareket fırsat saldırısı tetiklemez (ZE).','endCaster'));
  if(focus)s.effects=S.add(s.effects,marker('dodge','Sıyrılma','Sonraki kendi turuna kadar görülen saldırgan dezavantajlı; Çeviklik kurtulması avantajlı.','startTarget'));
  if(temp)s.temp=Math.max(s.temp,temp);return {focus,temp};
 }
 const monkRestoreOptions=(c,s)=>M.classLevel(c,'Monk')>=10&&s.hp>0&&!s.death?.dead?['Büyülenmiş','Korkmuş','Zehirlenmiş'].filter(l=>s.manual?.includes(l)||s.effects?.some(e=>e.label===l)):[];
 function monkRestore(c,s,label){if(!monkRestoreOptions(c,s).includes(label))return false;s.manual=(s.manual||[]).filter(l=>l!==label);s.effects=(s.effects||[]).filter(e=>e.label!==label);return true}
 function canWholeness(c,s,max){return M.read(c).Monk?.subclass==='Warrior of the Open Hand'&&M.classLevel(c,'Monk')>=6&&monkAble(s)&&s.bonus&&s.hp<max&&left(c,s,'Monk:wholeness')>0&&!s.manual?.includes('İyileşme engeli')&&!s.effects.some(e=>e.label==='İyileşme engeli')}
 async function wholeness(c,s,max,roll){
  if(!canWholeness(c,s,max))return null;const die=martialDie(M.classLevel(c,'Monk')),z=await roll(die,1,'Beden Bütünlüğü · şifa');
  if(!Array.isArray(z)||z.length!==1||!Number.isInteger(z[0])||z[0]<1||z[0]>die||!canWholeness(c,s,max))return null;
  const healed=heal(s,max,Math.max(1,z[0]+Math.floor((c.scores[4]-10)/2)));if(!healed||!spend(c,s,'Monk:wholeness'))return null;
  s.bonus=false;s.restOpen=false;s.styleOpen=false;return {healed,raw:z[0]};
 }
 // Martial Arts is conditional on actual equipment; Flurry remains a Focus feature.
 const monkWeapon=id=>{if(id==='unarmed')return true;const w=Equipment.item(id);return !!w&&w.kind==='weapon'&&!w.props.includes('r')&&(w.simple||w.props.includes('l'))};
 function martial(c){const e=c.equipment||{};return M.classLevel(c,'Monk')>=1&&!e.armor&&!e.shield&&(!e.weapon||monkWeapon(e.weapon))}
 function unarmed(c){const arts=martial(c),str=Math.floor((c.scores[0]-10)/2),dex=Math.floor((c.scores[1]-10)/2),ability=arts?Math.max(str,dex):str;return {id:'unarmed',name:'Silahsız vuruş',ability,abilityIndex:arts&&dex>str?1:0,bonus:ability+M.proficiency(c),count:arts?1:0,die:arts?martialDie(M.classLevel(c,'Monk')):1,disadv:!!Equipment.stats(c,{items:{},...c.equipment}).untrained}}
 const flurrySize=c=>M.classLevel(c,'Monk')>=10?3:2;
 function canMonkStrike(c,s,kind){if(!monkAble(s)||s.target.hp<=0||s.target.effects.some(e=>e.label==='Sürgünde'))return false;const l=M.classLevel(c,'Monk');return kind==='martial'?martial(c)&&s.bonus&&!s.flurryLeft:kind==='flurry'&&l>=2&&(s.flurryLeft>0||s.bonus&&left(c,s,'Monk:focus')>0)}
 function commitMonkStrike(c,s,kind){if(!canMonkStrike(c,s,kind))return false;if(kind==='flurry'){if(s.flurryLeft>0)s.flurryLeft--;else{if(!spend(c,s,'Monk:focus'))return false;s.flurryLeft=flurrySize(c)-1;s.bonus=false}}else s.bonus=false;s.restOpen=false;s.styleOpen=false;return true}
 const focusDC=c=>8+M.proficiency(c)+Math.floor((c.scores[4]-10)/2);
 function canStun(c,s,id,turnKey,kind='action'){return M.classLevel(c,'Monk')>=5&&monkAble(s)&&monkWeapon(id)&&typeof turnKey==='string'&&turnKey.length>0&&s.stunTurn!==turnKey&&left(c,s,'Monk:focus')>(kind==='flurry'&&!s.flurryLeft?1:0)}
 async function planStun(c,s,id,turnKey,kind,selected,hit,bonus,roll,skipStagger=false){if(!selected||!hit||!canStun(c,s,id,turnKey,kind))return {used:false};const check=await AllyParty.enemySave(s.target,2,focusDC(c),bonus,roll,'Sersemletici Vuruş · DAY kurtulması',skipStagger);return check?{used:true,turnKey,...check}:null}
 function commitStun(c,s,p){if(!p?.used||s.stunTurn===p.turnKey||!spend(c,s,'Monk:focus'))return false;s.stunTurn=p.turnKey;if(p.staggerUsed)S.consumeStagger(s.target);const e={clock:'startCaster',ticks:1,dc:p.dc};if(p.failed)AllyParty.classEffect(s.target,'self','stun','Sersemlemiş','Keşişin sonraki turuna kadar.',e);else{AllyParty.classEffect(s.target,'self','stun-speed','Hız yarıya indi','Keşişin sonraki turuna kadar.',e);AllyParty.classEffect(s.target,'self','stun-opening','Sersemletici açıklık','Sonraki saldırı avantajlı.',e)}return true}
 async function planOpen(c,s,kind,choice,hit,bonus,roll,skipStagger=false){if(!hit||kind!=='flurry'||M.read(c).Monk?.subclass!=='Warrior of the Open Hand'||M.classLevel(c,'Monk')<3||!['addle','push','topple'].includes(choice))return {used:false};if(choice==='addle')return {used:true,choice,failed:true};const check=await AllyParty.enemySave(s.target,choice==='push'?0:1,focusDC(c),bonus,roll,'Açık El · '+(choice==='push'?'KUV':'ÇEV')+' kurtulması',skipStagger);return check?{used:true,choice,...check}:null}
 function commitOpen(s,p,push){if(!p?.used)return '';if(p.staggerUsed)S.consumeStagger(s.target);if(!p.failed)return 'Açık El · kurtulma başarılı';if(p.choice==='push'){const moved=push(15);return 'Açık El · '+(moved===null?'15 ft itme · ZE konumu yönetir':moved+' ft itildi')}if(p.choice==='addle')AllyParty.classEffect(s.target,'self','open-addle','Fırsat saldırısı yok','Sonraki Keşiş turuna kadar.',{clock:'startCaster',ticks:1});else AllyParty.classEffect(s.target,'self','open-topple','Yere düşmüş','Kalkmak için hareket harca.');return 'Açık El · '+(p.choice==='addle'?'fırsat saldırısı yok':'yere düşmüş')}
 const physical=type=>['Ezici','Delici','Kesici'].includes(type);
 function canDeflect(c,s,ctx){return M.classLevel(c,'Monk')>=3&&monkAble(s)&&s.reaction===true&&ctx.attack===true&&!ctx.reserved&&!(ctx.hits>1)&&Number.isInteger(ctx.raw)&&ctx.raw>0&&(M.classLevel(c,'Monk')>=13||physical(ctx.type))}
 async function planDeflect(c,s,ctx,roll){if(!canDeflect(c,s,ctx))return {used:false,remaining:ctx.raw};const z=await roll(10,1,'Saldırı Saptırma · azaltma');if(!Array.isArray(z)||z.length!==1||!Number.isInteger(z[0])||z[0]<1||z[0]>10)return null;const cut=Math.min(ctx.raw,Math.max(0,z[0]+Math.floor((c.scores[1]-10)/2)+M.classLevel(c,'Monk'))),remaining=ctx.raw-cut;let redirected=null;
 if(!remaining&&cut>0&&left(c,s,'Monk:focus')>0&&Number.isInteger(ctx.redirect)&&ctx.redirect>=0&&s.targets[ctx.redirect]?.hp>0&&ctx.validRedirect===true){const t=s.targets[ctx.redirect],save=await AllyParty.enemySave(t,1,focusDC(c),ctx.enemySave,roll,'Saldırı Saptırma · yönlendirme ÇEV kurtulması');if(!save)return null;let n=0;if(save.failed){const d=martialDie(M.classLevel(c,'Monk')),v=await roll(d,2,'Saldırı Saptırma · yönlendirme hasarı');if(!Array.isArray(v)||v.length!==2||v.some(x=>!Number.isInteger(x)||x<1||x>d))return null;n=Math.max(0,v[0]+v[1]+Math.floor((c.scores[1]-10)/2))}redirected={target:ctx.redirect,type:ctx.type,damage:n,...save}}
 return {used:true,cut,remaining,redirected}}
 function commitDeflect(c,s,p,adjust=(i,n,type)=>n){if(!p?.used||!s.reaction||p.redirected&&left(c,s,'Monk:focus')<1||!useReaction(s))return false;if(p.redirected){spend(c,s,'Monk:focus');const r=p.redirected,t=s.targets[r.target];if(r.staggerUsed)S.consumeStagger(t);t.hp=Math.max(0,t.hp-adjust(r.target,r.damage,r.type))}return true}
 const strengthFloor=c=>M.classLevel(c,'Barbarian')>=18&&Number.isInteger(c.scores?.[0])?c.scores[0]:undefined;
 const relentlessDC=ledger=>10+5*(Number.isInteger(ledger?.relentlessUses)?Math.max(0,ledger.relentlessUses):0);
 // The damage is committed once. A pending survival save is not a death save; rage
 // and standing state are retained until the voluntary Constitution save resolves.
 function stageRelentless(actor,level,active,before,effective,max){if(!Number.isInteger(max)||max<=0||level<11||!active||actor.relentlessPending||actor.death?.dead||before<=0||actor.hp!==0||effective<before||effective-before>=max)return false;actor.relentlessPending=true;return true}
 async function resolveRelentless(actor,ledger,level,max,bonus,roll,title='Karakter',opts={}){
  if(!actor?.relentlessPending||actor.hp!==0||actor.death?.dead||level<11||!Number.isInteger(max)||max<1||!Number.isFinite(bonus))return null;
  const dc=relentlessDC(ledger),pending=actor.relentlessPending;
  if(opts.decline){actor.relentlessPending=false;return {dc,declined:true,success:false,hp:0}}
  const dis=S.staggered?S.staggered(actor):false,adv=opts.adv===true,count=adv!==dis?2:1,vals=await roll(20,count,title+' · Dirençli Öfke / Dayanıklılık · ZD '+dc);
  if(!Array.isArray(vals)||vals.length!==count||vals.some(v=>!Number.isInteger(v)||v<1||v>20))return null;
  const raw=adv&&!dis?Math.max(...vals):dis&&!adv?Math.min(...vals):vals[0];let bless=0;
  if(actor.effects?.some(e=>e.spell==='Bless')){const z=await roll(4,1,title+' · Dirençli Öfke / Kutsama');if(!Array.isArray(z)||z.length!==1||!Number.isInteger(z[0])||z[0]<1||z[0]>4)return null;bless=z[0]}
  if(actor.relentlessPending!==pending||actor.hp!==0||actor.death?.dead||relentlessDC(ledger)!==dc)return null;
  const total=raw+bonus+bless,success=total>=dc;ledger.relentlessUses=Math.min(9999,Math.max(0,(ledger.relentlessUses||0))+1);actor.relentlessPending=false;if(dis&&S.consumeStagger)S.consumeStagger(actor);
  if(success){actor.hp=Math.min(max,2*level);actor.death={success:0,fail:0,stable:false,dead:false}}
  return {dc,total,raw,bless,success,hp:actor.hp};
 }
 function damage(s,n,attack=false,critical=false){if(!Number.isInteger(n)||n<0||s.death?.dead||s.relentlessPending)return false;const before=s.hp;if(attack&&n>0&&s.ward){n=Math.floor(n/2);s.ward=0}if(n>0)s.effects=s.effects.filter(e=>!(e.spell==='Sleep'&&e.label==='Bilinçsiz'));const t=Math.min(n,s.temp);s.temp-=t;const effective=n-t;s.hp=Math.max(0,before-effective);if(s.hp===0){
  syncSuperior(s,0);
  if(effective>0&&Number.isInteger(s.maxHP)&&s.maxHP>0&&effective-before>=s.maxHP){s.death={success:0,fail:3,stable:false,dead:true}}
  else if(stageRelentless(s,s.barbarianLevel||0,s.barbarian?.turns>0,before,effective,s.maxHP))return true;
  else if(before===0&&effective>0&&s.death){s.death.stable=false;s.death.fail=Math.min(3,s.death.fail+(critical?2:1));s.death.dead=s.death.fail>=3}
  drop(s);s.pending=0;
 }else if(s.conc&&n>0)s.pending=Math.max(s.pending,Math.min(30,Math.max(10,Math.floor(n/2))));return true}
 async function planDeath(actor,ledger,level,proficiency,roll,opts={}){
  const champ=opts.champion===true,label=opts.label||'Ölüm kurtulması',a=await roll(20,champ?2:1,label);if(!Array.isArray(a)||a.length!==(champ?2:1)||a.some(x=>!Number.isInteger(x)||x<1||x>20))return null;
  const initial=Math.max(...a),trained=level>=14?proficiency:0;
  let bless=0;const hasBless=actor.effects?.some(e=>e.spell==='Bless'),blessRoll=async()=>{const z=await roll(4,1,'Kutsama · '+label);return Array.isArray(z)&&z.length===1&&Number.isInteger(z[0])&&z[0]>=1&&z[0]<=4?z[0]:null};
  if(initial!==1&&initial<(champ?18:20)&&hasBless){bless=await blessRoll();if(bless===null)return null}
  const batch=saveRetryBatch(ledger,level,opts.retry,opts.stroke),p=await batch.retry({dice:a,adv:champ,bonus:trained+bless,dc:10,label:'Ölüm kurtulması'},roll);if(!p)return null;
  const d=p.raw;if(p.used&&initial===1&&d!==1&&d!==20&&hasBless){bless=await blessRoll();if(bless===null)return null}
  if(!batch.commit())return null;
  const total=d+trained+bless;return {d,total,trained,bless,revived:d>=(champ?18:20),pass:d!==1&&total>=10,...(p.used?{retry:true,old:initial,stroke:!!p.stroke}:{})};
 }
 async function deathSave(c,s,roll,opts={}){if(s.relentlessPending||s.hp!==0||!s.death||s.death.dead||s.death.stable||s.deathRolled)return null;const champ=M.read(c).Fighter?.subclass==='Champion'&&M.classLevel(c,'Fighter')>=18,p=await planDeath(s,s,M.classLevel(c,'Monk'),M.proficiency(c),roll,{...opts,stroke:opts.stroke===true&&M.classLevel(c,'Rogue')>=20,champion:champ});if(!p)return null;s.deathRolled=true;if(p.revived){s.hp=1;s.death={success:0,fail:0,stable:false,dead:false};return p}if(p.pass)s.death.success=Math.min(3,s.death.success+1);else s.death.fail=Math.min(3,s.death.fail+(p.d===1?2:1));s.death.stable=s.death.success>=3;s.death.dead=s.death.fail>=3;if(s.death.stable){s.death.success=0;s.death.fail=0}return {...p,...s.death}}
 function drop(s){s.conc='';s.pending=0;s.effects=S.clearConc(s.effects);for(const t of s.targets||[s.target])t.effects=S.clearConc(t.effects);for(const k of Object.keys(s.completion?.tokens||{}).filter(k=>/^ally[1-4]$/.test(k)))if(s.completion?.tokens?.[k])s.completion.tokens[k].effects=S.clearConc(s.completion.tokens[k].effects||[])}
 function rest(c,s,max,long){if(s.hp===0||s.relentlessPending)return false;s.relentlessUses=0;if(long){s.rageRecoveryUsed=false;s.metabolismUsed=false;}for(const r of resources(c))s.spent[r.key]=long||r.short==='all'?0:Math.max(0,s.spent[r.key]-r.short);s.pact=0;if(long){s.regular.fill(0);Object.keys(s.hit).forEach(d=>s.hit[d]=0);s.hp=max;s.temp=0;drop(s);s.effects=[];for(const t of s.targets||[s.target])t.effects=[];s.ward=0;s.warMark=0}s.action=true;s.bonus=true;s.reaction=true;s.styleOpen=true;s.extra=0;s.attackLeft=0;s.flurryLeft=0;s.stunTurn='';s.surged=false;s.restOpen=!long;s.ward=0;s.warMark=0;return true}
 function useAction(s){if(s.relentlessPending)return false;s.restOpen=false;s.styleOpen=false;if(s.action){s.action=false;return true}if(s.extra){s.extra=0;return true}return false}
 function strike(c,s){if(s.hp===0||(s.target.hp===0||s.target.effects.some(e=>e.label==='Sürgünde')))return false;s.restOpen=false;s.styleOpen=false;if(!s.attackLeft){if(!useAction(s))return false;s.attackLeft=M.attacks(c)}s.attackLeft--;return true}
 function surge(c,s){if(s.hp===0||s.extra||s.surged||!spend(c,s,'Fighter:surge'))return false;s.extra=1;s.surged=true;s.restOpen=false;s.styleOpen=false;return true}
 function wind(c,s,max,raw){if(s.hp===0||s.hp>=max||!s.bonus||!Number.isInteger(raw)||raw<1||raw>10||!spend(c,s,'Fighter:wind'))return null;s.bonus=false;return heal(s,max,raw+M.classLevel(c,'Fighter'))}
 function hands(c,s,max,n){if(s.hp===0||!s.bonus||!Number.isInteger(n)||n<1||n>max-s.hp||!spend(c,s,'Paladin:hands',n))return null;s.bonus=false;return heal(s,max,n)}
 function next(s){if(s.relentlessPending)return false;s.deathRolled=false;s.round=Math.min(9999,s.round+1);s.action=true;s.bonus=true;s.reaction=true;s.extra=0;s.attackLeft=0;s.flurryLeft=0;s.stunTurn='';s.surged=false;s.restOpen=false;s.styleOpen=false;s.ward=Math.max(0,s.ward-1);s.warMark=Math.max(0,s.warMark-1)}
 function expire(list,campaignClock=false){return list.flatMap(e=>campaignClock&&CampaignEffects.timed(e)?[e]:e.turns===1?[]:[e.turns>1?{...e,turns:e.turns-1}:e])}
 const features=[
 {id:'dawn-flare',sub:'v-dawn',cl:'Cleric',level:2,name:'Şafak Parıltısı',resource:'Cleric:channel',save:4,die:6,type:'Işınım',effect:'Aydınlatılmış',note:'Bir sonraki hedef turuna kadar saldırılara avantaj.'},
 {id:'thunder-echo',sub:'v-thunder',cl:'Cleric',level:2,name:'Çan Yankısı',resource:'Cleric:channel',save:2,die:8,type:'Gök gürültüsü',effect:'İtildi',note:'Başarısız kurtulma: 10 ft itme; haritada engellere kadar otomatik.'},
 {id:'root-snare',sub:'v-root',cl:'Cleric',level:2,name:'Kök Kapanı',resource:'Cleric:channel',save:0,die:4,type:'Ezici',effect:'Kısıtlanmış',note:'Bir sonraki hedef turuna kadar kısıtlanmış.'},
 {id:'archive-recall',sub:'v-archive',cl:'Cleric',level:2,name:'Arşiv Yankısı',resource:'Cleric:channel',kind:'check',note:'Zekâ tabanlı bilgi kontrolü; ilk başarısız atışı ilahi kanal ile bir kez yeniden at.'},
 {id:'mirror-veil',sub:'v-mirror',cl:'Cleric',level:2,name:'Yansıma Perdesi',resource:'Cleric:channel',kind:'ward',note:'Eylem: bir sonraki isabetin hasarını yarıya indir; iki kendi turu içinde sona erer.'},
 {id:'iron-blessing',sub:'v-war',cl:'Cleric',level:2,name:'Demir Mihrap Mührü',resource:'Cleric:channel',kind:'mark',note:'Bonus eylem: sonraki silah saldırısına Z4 (6. seviyeden Z6, 17. seviyeden Z8); iki kendi turu içinde sona erer.'},
 {id:'last-lantern',sub:'v-death',cl:'Cleric',level:2,name:'Son Kandilin Yankısı',resource:'Cleric:channel',kind:'lantern',die:6,note:'Düşmüş deneme hedefinin yankısı: bir kez geçici SP kazan; eylem ve ilahi kanal tüketir.'},
 {id:'preserve-life',sub:'Life Domain',cl:'Cleric',level:3,name:'Yaşamı Koru',resource:'Cleric:channel',kind:'heal',note:'Eylem: 30 ft içindeki canlılara Ruhban seviyesi ×5 SP havuzu dağıt; hiçbir hedef yarı azami SP üzerine çıkamaz.'},
 {id:'devotion-ward',sub:'Oath of Devotion',cl:'Paladin',level:3,name:'Adanmışlık Mührü',resource:'Paladin:channel',kind:'mark',note:'Kutsal Silah ayrı saldırı panelinden etkinleştirilir; Karizma isabet ve 100 tur ışık.'},
 {id:'green-vow',sub:'v-ancients',cl:'Paladin',level:3,name:'Yeşil Ant Bağı',resource:'Paladin:channel',save:0,die:6,type:'Ezici',effect:'Kısıtlanmış',note:'Başarısız kurtulmada kökler hedefi bir tur kısıtlar.'},
 {id:'red-verdict',sub:'v-vengeance',cl:'Paladin',level:3,name:'Kızıl Hüküm İşareti',resource:'Paladin:channel',kind:'mark',note:'Bonus eylem: sıradaki silah saldırısına ilave isabet zarı.'},
 {id:'stone-bastion',sub:'v-crown',cl:'Paladin',level:3,name:'Taş Taç Siperliği',resource:'Paladin:channel',kind:'ward',note:'Eylem: sıradaki saldırı hasarını yarıya indirir; iki kendi turu içinde sona erer.'},
 {id:'ash-dread',sub:'v-oathbreaker',cl:'Paladin',level:3,name:'Külün Dehşeti',resource:'Paladin:channel',save:4,die:6,type:'Nekrotik',effect:'Korkmuş',note:'Başarısız kurtulmada nekrotik hasar ve bir hedef turu korku.'}
 ];
 function availableFeatures(c){return features.flatMap(f=>{const v=view(c,f.cl);return v&&v.level>=f.level&&v.progression.subclass===f.sub?[{...f,kind:f.kind||'hostile',classLevel:v.level,count:v.level>=17?4:v.level>=8?3:v.level>=6?2:1,dc:8+M.proficiency(c)+Math.floor((c.scores[f.cl==='Paladin'?5:4]-10)/2),...(f.kind==='mark'?{die:v.level>=17?8:v.level>=6?6:4}:{})}]:[]})}
 function canUse(c,s,f,maxHP){if(!f||s.hp<=0||left(c,s,f.resource)<1)return false;
  if(f.kind==='check')return true;
  if(f.kind==='mark')return s.bonus&&!s.warMark&&(f.id!=='red-verdict'||s.target.hp>0&&!s.target.effects.some(e=>e.label==='Sürgünde'));
  if(!s.action&&!s.extra)return false;
  if(f.kind==='ward')return !s.ward;
  if(f.kind==='lantern')return s.target.hp===0&&!s.claimed;
  if(f.kind==='heal')return s.hp<Math.floor(maxHP/2);
  return s.target.hp>0&&!s.target.effects.some(e=>e.label==='Sürgünde');
 }
 function selectTarget(s,i){if(!Number.isInteger(i)||i<0||i>=s.targets.length)return false;s.targetIndex=i;return true}
 function useReaction(s){if(s.hp<=0||s.reaction===false)return false;s.reaction=false;s.restOpen=false;s.styleOpen=false;return true}
 function resetTarget(s,maxHP=s.target.max||30){s.target=S.target({hp:maxHP,max:maxHP});s.claimed=false}
 async function markRoll(c,s,roll,weapon=true){if(!weapon||!s.warMark||s.markSource==='red-verdict'&&s.markTarget!==s.targetIndex)return 0;const f=availableFeatures(c).find(x=>x.kind==='mark'&&x.id===s.markSource)||availableFeatures(c).find(x=>x.kind==='mark');if(!f)return 0;
  const r=await roll(f.die,1,'Mühür · İsabet bonusu');return Array.isArray(r)&&r.length===1&&Number.isInteger(r[0])&&r[0]>=1&&r[0]<=f.die?r[0]:null}
 function afterStrike(s,weapon=true){if(!weapon||s.markSource==='red-verdict'&&s.markTarget!==s.targetIndex)return;s.warMark=0;s.markSource=''}
 function blessedHeal(c,s,maxHP,slot,otherHealed){const life=view(c,'Cleric');return life?.progression.subclass==='Life Domain'&&life.level>=6&&Number.isInteger(slot)&&slot>=1&&otherHealed>0?heal(s,maxHP,2+slot):0}
 async function invoke(c,s,id,saveBonus,roll,ctx={}){
  const f=availableFeatures(c).find(x=>x.id===id),maxHP=ctx.maxHP??s.hp;
  if(!canUse(c,s,f,maxHP)||!Number.isInteger(saveBonus))return null;
  if(f.kind==='check'){
   const dc=ctx.checkDC,bonus=ctx.checkBonus;
   if(!Number.isInteger(dc)||dc<1||dc>40||!Number.isInteger(bonus))return null;
   const take=async t=>{const a=await roll(20,1,t);return Array.isArray(a)&&a.length===1&&Number.isInteger(a[0])&&a[0]>=1&&a[0]<=20?a[0]:null};
   const first=await take(f.name+' · Bilgi kontrolü');if(first===null)return null;
   if(first+bonus>=dc)return {name:f.name,message:'İlk atış '+(first+bonus)+' / '+dc+' başarılı; kanal harcanmadı.'};
   const second=await take(f.name+' · Yeniden dene');if(second===null)return null;
   if(!spend(c,s,f.resource))return null;
   return {name:f.name,message:'İlk '+(first+bonus)+' · Yeni '+(second+bonus)+' / '+dc+' · '+(second+bonus>=dc?'Başarılı':'Başarısız')};
  }
  if(f.kind==='ward'){if(!spend(c,s,f.resource)||!useAction(s))return null;s.ward=2;return {name:f.name,message:'Yansıma perdesi etkin; sıradaki saldırı hasarı yarıya iner.'}}
  if(f.kind==='mark'){if(!spend(c,s,f.resource))return null;s.bonus=false;s.restOpen=false;s.styleOpen=false;s.warMark=2;s.markSource=f.id;s.markTarget=s.targetIndex;return {name:f.name,message:'Sonraki silah saldırısına Z'+f.die+' isabet bonusu.'}}
  if(f.kind==='heal'){if(!spend(c,s,f.resource)||!useAction(s))return null;const gain=heal(s,maxHP,Math.min(5*f.classLevel,Math.floor(maxHP/2)-s.hp));return {name:f.name,message:gain+' SP iyileştirildi.'}}
  if(f.kind==='lantern'){
   const dice=await roll(f.die,f.count,f.name+' · Geçici SP');if(!Array.isArray(dice)||dice.length!==f.count||dice.some(x=>!Number.isInteger(x)||x<1||x>f.die))return null;
   if(!spend(c,s,f.resource)||!useAction(s))return null;
   s.claimed=true;const n=Math.max(1,dice.reduce((a,b)=>a+b,0)+Math.floor((c.scores[4]-10)/2));s.temp=Math.max(s.temp,n);return {name:f.name,message:n+' geçici SP; mevcut daha yüksek geçici SP korunur.'};
  }
  const check=await roll(20,1,f.name+' · Kurtulma');
  if(!Array.isArray(check)||check.length!==1||!Number.isInteger(check[0])||check[0]<1||check[0]>20)return null;
  const failed=check[0]+saveBonus<f.dc;
  let damage=0;
  if(failed){const dice=await roll(f.die,f.count,f.name+' · Hasar');if(!Array.isArray(dice)||dice.length!==f.count||dice.some(x=>!Number.isInteger(x)||x<1||x>f.die))return null;damage=dice.reduce((n,v)=>n+v,0)}
  if(!spend(c,s,f.resource)||!useAction(s))return null;
  if(failed){s.target.hp=Math.max(0,s.target.hp-damage);s.target.effects=S.add(s.target.effects,{label:f.effect,spell:f.id,note:f.note,conc:false,repeat:false,repeatSave:null,dc:f.dc,source:'self',turns:1})}
  return {failed,damage,roll:check[0],dc:f.dc,name:f.name};
 }
 return {planDeath,superiorActive,superiorResist,superiorStart,syncSuperior,saveRetryBatch,canDeflect,planDeflect,commitDeflect,monkWeapon,martial,unarmed,flurrySize,canMonkStrike,commitMonkStrike,focusDC,canStun,planStun,commitStun,planOpen,commitOpen,perfectFocus,canPatient,patient,monkRestoreOptions,monkRestore,canWholeness,wholeness,martialDie,canMetabolism,planMetabolism,commitMetabolism,canRecoverRage,recoverRage,strengthFloor,stageRelentless,resolveRelentless,relentlessDC,deathSave,selectTarget,useReaction,views,view,resources,state,left,spend,slots,spendSlot,recoveryOptions,recoverSlots,heal,dieHeal,canRollHitDice,healHitDice,damage,drop,rest,useAction,strike,surge,wind,hands,next,expire,availableFeatures,canUse,invoke,resetTarget,markRoll,afterStrike,blessedHeal};
};
const MixedCombat=typeof Multiclass!=='undefined'?buildMixedCombat(Multiclass,ClassActions,SpellCombat):null;
if(typeof module!=='undefined')module.exports=buildMixedCombat;

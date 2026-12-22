'use strict';
// Shared mastery state for the final 53 subclass milestones.
// All geometry uses the existing 5-ft tactical grid. No effect spends a resource before its rolls/validation.
const buildMastery=(M,B,S,C,T,Q,F,W)=>{
 const has=C.has,mod=(c,i)=>Math.floor((c.scores[i]-10)/2),types=['Asit','Ateş','Soğuk','Yıldırım','Zehir','Nekrotik','Işınım','Psişik','Kuvvet','Gök gürültüsü','Ezici','Kesici','Delici'];
 const actors=['self','ally1','ally2','ally3','ally4','enemy0','enemy1','enemy2','enemy3','enemy4','enemy5'],idok=x=>actors.includes(x)||x==='self2';
 const num=(x,min,max,d=0)=>Number.isInteger(x)?Math.max(min,Math.min(max,x)):d;
 const validTypes=a=>[...new Set((Array.isArray(a)?a:[]).filter(x=>types.includes(x)))];
 function state(c,o={},db={},count=3,allyCount=2){
  const r=M.read(c),level=r.Wizard?.level||0,book=(Array.isArray(o?.book)?o.book:[]).filter(x=>x&&typeof x.id==='string'&&db[x.id]&&Number.isInteger(x.at)&&x.at<=level&&x.at>=3&&T.evocations.has(x.id)&&db[x.id].classes.includes('Wizard')&&db[x.id].level>0&&db[x.id].level<=Math.ceil(x.at/2));
  const orders=Array.isArray(o?.order)?o.order.filter((x,i)=>idok(x?.id)&&Number.isInteger(x?.initiative)&&(!x.id.startsWith('enemy')||Number(x.id.slice(5))<count)&&(!x.id.startsWith('ally')||Number(x.id.slice(4))<=allyCount)&&o.order.findIndex(v=>v?.id===x.id)===i).map(x=>({id:x.id,initiative:num(x.initiative,-30,60)})):[];
  return {prey:['colossus','horde'].includes(o?.prey)?o.prey:(B.view(c,'Ranger')?.progression?.subclassData?.prey==='horde'?'horde':'colossus'),hordeUsed:!!o?.hordeUsed,attacked:[...new Set((o?.attacked||[]).filter?.(i=>Number.isInteger(i)&&i>=0&&i<count)||[])],defenses:Array.from({length:count},(_,i)=>({immune:validTypes(o?.defenses?.[i]?.immune),resist:validTypes(o?.defenses?.[i]?.resist),weak:validTypes(o?.defenses?.[i]?.weak)})),
  book:has(c,'Wizard','Evoker',3)?book.filter((x,i)=>book.findIndex(y=>y.id===x.id)===i):[],prepared:(o?.prepared||[]).filter?.(k=>book.some(x=>x.id===k))||[],
  order:orders,orderIndex:orders.length?num(o?.orderIndex,0,orders.length-1):0,initiativeRound:num(o?.initiativeRound,1,9999,1),initiativeEnabled:!!o?.initiativeEnabled&&orders.length>0,
  lockCells:Object.fromEntries(Object.entries(o?.lockCells||{}).filter(([k,v])=>/^([0-9]|1[0-9]|2[0-4]),([0-9]|1[0-9]|2[0-4])$/.test(k)&&['lock','trap','object','open'].includes(v)).slice(0,100)),
  pactWeapon:typeof o?.pactWeapon==='string'?o.pactWeapon.slice(0,60):'',pactType:['normal','Nekrotik','Psişik'].includes(o?.pactType)?o.pactType:'normal',fiendNearby:Array.from({length:count},(_,i)=>o?.fiendNearby?.[i]===true),wildFlux:num(o?.wildFlux,0,6),mistUsed:!!o?.mistUsed};
 }
 const is=(c,cl,sub,l)=>has(c,cl,sub,l);
 const current=(m)=>m.order[m.orderIndex];
 const marked=(s,i=s.targetIndex)=>['Ranger:mark','Hunter’s Mark'].includes(s.conc)&&s.targets[i]?.effects.some(e=>['ranger-mark','Hunter’s Mark'].includes(e.spell));
 function choosePrey(c,s,m,k){if(!is(c,'Ranger','Hunter',3)||!['colossus','horde'].includes(k)||!s.styleOpen&&!s.restOpen)return false;m.prey=k;return true}
 function setDefense(m,i,type,kind){if(!m.defenses[i]||!types.includes(type)||!['immune','resist','weak','none'].includes(kind))return false;let d=m.defenses[i];for(const k of ['immune','resist','weak'])d[k]=d[k].filter(x=>x!==type);if(kind!=='none')d[kind].push(type);return true}
 function damage(m,i,n,type){const d=m.defenses[i];if(!d||!type)return n;return d.immune.includes(type)?0:d.resist.includes(type)?Math.floor(n/2):d.weak.includes(type)?n*2:n}
 const lore=(c,s,m,i)=>is(c,'Ranger','Hunter',3)&&marked(s,i)?m.defenses[i]:null;
 function canHorde(c,s,t,m,i,range,approved){return is(c,'Ranger','Hunter',3)&&m.prey==='horde'&&!m.hordeUsed&&i!==s.targetIndex&&!m.attacked.includes(i)&&s.targets[i]?.hp>0&&!s.targets[i].effects.some(e=>e.label==='Sürgünde')&&(t.map?C.dist(t.tokens['enemy'+i].pos,t.tokens['enemy'+s.targetIndex].pos)<=5&&C.dist(t.tokens.self.pos,t.tokens['enemy'+i].pos)<=range&&C.lineOfSight(t,t.tokens.self.pos,t.tokens['enemy'+i].pos):approved)}
 function canSpread(c,s,t,m,i,approved){return is(c,'Ranger','Hunter',11)&&i!==s.targetIndex&&marked(s)&&s.targets[i]?.hp>0&&!s.targets[i].effects.some(e=>e.label==='Sürgünde')&&(t.map?C.dist(t.tokens['enemy'+i].pos,t.tokens['enemy'+s.targetIndex].pos)<=30&&C.lineOfSight(t,t.tokens.self.pos,t.tokens['enemy'+i].pos):approved)}
 async function spread(c,s,t,m,tt,i,approved,markDamage,roll){if(tt.preyUsed||!canSpread(c,s,t,m,i,approved))return null;let n=markDamage;if(!n){const a=await C.roll(roll,6,1,'Üstün Av · İşaret hasarı');if(!a)return null;n=a[0]}return {i,damage:n}}
 function commitSpread(s,tt,p){if(!p)return 0;tt.preyUsed=true;s.targets[p.i].hp=Math.max(0,s.targets[p.i].hp-p.damage);return p.damage}
 function duel(c,s,t,approved){if(!is(c,'Rogue','v-duelist',3))return false;if(!t.map)return approved;return C.targetDistance(t,s)<=5&&s.targets.every((v,i)=>i===s.targetIndex||v.hp<=0||C.dist(t.tokens['enemy'+i].pos,t.tokens.self.pos)>5)&&C.allyKeys(t).every(k=>t.tokens[k].hp<=0||C.dist(t.tokens[k].pos,t.tokens.self.pos)>5)}
 function allyNear(t,s,approved){return t.map?C.allyKeys(t).some(k=>t.tokens[k].hp>0&&!t.tokens[k].death?.dead&&!CombatRules.flags(t.tokens[k].effects.map(e=>e.label)).incapacitated&&C.dist(t.tokens[k].pos,t.tokens['enemy'+s.targetIndex].pos)<=5):approved}
 function learnOptions(c,m,db){if(!is(c,'Wizard','Evoker',3))return [];let level=M.classLevel(c,'Wizard'),steps=[3,...[5,7,9,11,13,15,17].filter(x=>x<=level)],at=steps.find(x=>m.book.filter(y=>y.at===x).length<(x===3?2:1));if(!at)return [];return Object.values(db).filter(d=>d.classes.includes('Wizard')&&T.evocations.has(d.id)&&d.level>=1&&d.level<=Math.ceil(at/2)&&!m.book.some(x=>x.id===d.id)).map(d=>({id:d.id,at}));}
 function learn(c,m,db,id){const r=learnOptions(c,m,db).find(x=>x.id===id);if(!r)return false;m.book.push(r);return true}
 function prepare(c,s,m,id){if(!is(c,'Wizard','Evoker',3)||!s.styleOpen&&!s.restOpen||!m.book.some(x=>x.id===id))return false;if(m.prepared.includes(id))m.prepared=m.prepared.filter(x=>x!==id);else m.prepared.push(id);return true}
 async function initiative(c,s,t,m,bonuses,roll,advAllies=[]){if(m.initiativeEnabled||s.round!==1||!s.action||!s.bonus)return null;const ids=actors.filter(k=>k==='self'||k.startsWith('enemy')?k==='self'||s.targets[Number(k.slice(5))]?.hp>0:!!t.tokens[k]&&!t.tokens[k].death?.dead),a=[];for(const id of ids){const v=await C.roll(roll,20,(id==='self'&&(is(c,'Fighter','Champion',3)||M.classLevel(c,'Barbarian')>=7)||id.startsWith('ally')&&advAllies.includes(id))?2:1,'İnisiyatif · '+t.tokens[id].name);if(!v)return null;const n=Math.max(...v)+(id==='self'?mod(c,1):num(bonuses[id],-10,20));a.push({id,initiative:n})}if(is(c,'Rogue','Thief',17))a.push({id:'self2',initiative:a.find(x=>x.id==='self').initiative-10});a.sort((x,y)=>y.initiative-x.initiative||actors.indexOf(x.id)-actors.indexOf(y.id));return a}
 function setOrder(m,rows){m.order=rows;m.orderIndex=0;m.initiativeRound=1;m.initiativeEnabled=true;return current(m)}
 function nextOrder(m){if(!m.initiativeEnabled||!m.order.length)return null;let i=m.orderIndex+1;if(i>=m.order.length){i=0;m.initiativeRound++;m.order=m.order.filter(x=>x.id!=='self2')}m.orderIndex=i;return current(m)}
 function touchable(t,p){return t.map&&p[2]===0&&C.dist(t.tokens.self.pos,p)<=5}
 function setObject(t,m,p,kind){if(!t.map||!['lock','trap','object','open'].includes(kind)||p[2]!==0||p[0]<0||p[0]>24||p[1]<0||p[1]>24)return false;m.lockCells[C.key(p)]=kind;return true}
 async function fastHands(c,s,t,m,p,ctx,roll){const key=C.key(p),kind=m.lockCells[key]||t.terrain[key];if(!is(c,'Rogue','Thief',3)||s.hp<=0||!s.bonus||!touchable(t,p)||!['lock','trap','object'].includes(kind)||!Number.isInteger(ctx.dc)||!Number.isInteger(ctx.bonus))return null;const tool=kind!=='object'&&ctx.toolTrained,n=kind==='object'?1:tool&&ctx.skillTrained?2:1,v=kind==='object'?[20]:await C.roll(roll,20,n,'Hızlı Eller · El Çabukluğu');if(!v)return null;C.bonus(s);const raw=Math.max(...v),adjusted=M.reliableD20(c,raw,ctx.skillTrained===true||tool===true),total=adjusted+Math.max(ctx.bonus,tool&&Number.isFinite(ctx.toolBonus)?ctx.toolBonus:-Infinity),pass=kind==='object'||total>=ctx.dc;if(pass){m.lockCells[key]='open';delete t.terrain[key]}return {pass,total,kind,raw,adjusted}}
 function bindPact(c,s,m,a){if(!is(c,'Warlock','v-hex',1)||s.hp<=0||!s.bonus||!a?.id||a.id==='unarmed'||a.melee===false)return false;C.bonus(s);m.pactWeapon=a.id;return true}
 function pactAttack(c,m,a){if(!is(c,'Warlock','v-hex',1)||!a||a.id!==m.pactWeapon)return a;const ab=mod(c,5),old=a.ability;return {...a,ability:ab,bonus:a.bonus-old+ab,abilityIndex:5}}
 function validWeapon(c,m,a){return !!a&&m.pactWeapon===a.id&&is(c,'Warlock','v-hex',1)}
 function next(m){m.hordeUsed=false;m.attacked=[];m.wildFlux=0}
 function rest(m,long){next(m);m.initiativeEnabled=false;m.order=[];m.orderIndex=0;m.initiativeRound=1;if(long)m.fiendNearby.fill(false)}
 function nearbyFiend(c,s,t,m,i){if(!is(c,'Warlock','Fiend Patron',3)||!s.targets[i]||s.targets[i].hp!==0||m.fiendNearby[i]||!t.map||C.dist(t.tokens.self.pos,t.tokens['enemy'+i].pos)>10)return 0;m.fiendNearby[i]=true;const n=Math.max(1,M.classLevel(c,'Warlock')+mod(c,5));s.temp=Math.max(s.temp,n);return n}
 return {types,state,marked,choosePrey,setDefense,damage,lore,canHorde,canSpread,spread,commitSpread,duel,allyNear,learnOptions,learn,prepare,initiative,setOrder,nextOrder,current,setObject,fastHands,bindPact,pactAttack,validWeapon,next,rest,nearbyFiend};
};
const Mastery=typeof Multiclass!=='undefined'?buildMastery(Multiclass,MixedCombat,SpellCombat,Completion,Tactics,RemainingRules,FighterRules,WizardRules):null;
if(typeof module!=='undefined')module.exports=buildMastery;

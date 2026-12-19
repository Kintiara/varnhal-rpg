'use strict';
// Editable independent party sheets, spell resources, and concentration.
const AllyParty=(()=>{
 const M=Multiclass,C=Completion,S=SpellCombat,R=Reactions,CR=CombatRules;
 const supported=['Fire Bolt','Ray of Frost','Eldritch Blast','Sacred Flame','Vicious Mockery','Magic Missile','Scorching Ray','Guiding Bolt','Cure Wounds','Healing Word','Bless','Shield of Faith','Hold Person','Hold Monster','Blindness/Deafness','Blight','Heal','Lesser Restoration','Spare the Dying','Shocking Grasp','Starry Wisp','Ray of Sickness','Inflict Wounds'];
 const castAbility={Bard:5,Cleric:4,Druid:4,Paladin:5,Ranger:4,Sorcerer:5,Warlock:5,Wizard:3};
 const saves={Barbarian:[0,2],Bard:[1,5],Cleric:[4,5],Druid:[3,4],Fighter:[0,2],Monk:[0,1],Paladin:[4,5],Ranger:[0,1],Rogue:[1,3],Sorcerer:[2,5],Warlock:[4,5],Wizard:[3,4]};
 const weapons={staff:{name:'Asa',range:5,die:6,type:'Ezici',ability:0},sword:{name:'Kılıç',range:5,die:8,type:'Kesici',ability:0},dagger:{name:'Hançer',range:5,die:4,type:'Delici',ability:1},bow:{name:'Kısa yay',range:80,die:6,type:'Delici',ability:1}};
 const n=(v,a,b,d)=>Number.isInteger(v)?Math.max(a,Math.min(b,v)):d;
 const mod=v=>Math.floor((v-10)/2);
 function sheet(o={}){
  const cls=Object.hasOwn(M.rules,o.class)?o.class:'Wizard',level=n(o.level,1,20,5),scores=Array.from({length:6},(_,i)=>n(o.scores?.[i],1,30,[10,14,14,16,12,10][i]));
  return {class:cls,level,scores,max:n(o.max,1,500,28),ac:n(o.ac,1,40,13),speed:n(o.speed,5,120,30),weapon:Object.hasOwn(weapons,o.weapon)?o.weapon:'staff',spells:Array.isArray(o.spells)?[...new Set(o.spells.filter(x=>supported.includes(x)))]:['Fire Bolt','Magic Missile','Ray of Frost','Hold Person']};
 }
 const casting=x=>M.casting({class:x.class,level:x.level,scores:x.scores,progression:{}});
 const prof=x=>M.proficiency(x);
 const saving=(x,i)=>mod(x.scores[i])+(saves[x.class].includes(i)?prof(x):0);
 function permitted(x,d){return !!d&&supported.includes(d.id)&&Number.isInteger(castAbility[x.class])&&d.classes.includes(x.class)&&d.level<=(casting(x).knownMax[x.class]||0)&&(d.level>0||!['Paladin','Ranger'].includes(x.class))}
 const available=(x,db)=>supported.filter(id=>permitted(x,db[id]));
 function profile(x){const w=weapons[x.weapon];return {name:'Özel karakter',hp:x.max,ac:x.ac,speed:x.speed,attack:prof(x)+mod(x.scores[w.ability]),save:saving(x,2),initiative:mod(x.scores[1]),weapon:{...w,bonus:mod(x.scores[w.ability])},heals:0}}
 function state(o={}){const x=sheet(o.sheet),m=casting(x);return {sheet:x,regular:m.regular.map((v,i)=>n(o.regular?.[i],0,v,0)),pact:n(o.pact,0,m.pact.count,0),bonusUsed:o.bonusUsed===true,conc:supported.includes(o.conc)?o.conc:'',concTurns:n(o.concTurns,0,100,0),pending:n(o.pending,0,30,0)}}
 function options(a,d){if(!a?.sheet||!d||!permitted(a.sheet,d)||!a.sheet.spells.includes(d.id))return [];if(!d.level)return [{kind:'cantrip',degree:0,left:Infinity}];const m=casting(a.sheet);return [...m.regular.flatMap((v,i)=>i+1>=d.level&&v>(a.regular[i]||0)?[{kind:'regular',degree:i+1,left:v-a.regular[i]}]:[]),...(m.pact.level>=d.level&&m.pact.count>a.pact?[{kind:'pact',degree:m.pact.level,left:m.pact.count-a.pact}]:[])]}
 const isHeal=d=>!!(d.heal||d.fixedHeal||d.fullHeal);
 const beneficial=d=>isHeal(d)||['Bless','Shield of Faith','Lesser Restoration','Spare the Dying'].includes(d.id);
 const actors=(s,t)=>['self',...C.allyKeys(t),...s.targets.map((_,i)=>'enemy'+i)];
 const enemy=k=>/^enemy[0-5]$/.test(k);
 const token=(s,t,k)=>k==='self'?s:enemy(k)?s.targets[Number(k.slice(5))]:t.tokens[k];
 const live=(s,t,k,down=false)=>{const a=token(s,t,k);return !!a&&!a.death?.dead&&(down||a.hp>0)&&!a.effects?.some(e=>e.label==='Sürgünde')};
 function targets(s,t,d){return actors(s,t).filter(k=>beneficial(d)?!enemy(k)&&live(s,t,k,isHeal(d)||d.id==='Spare the Dying'):enemy(k)&&live(s,t,k))}
 const owns=(e,k)=>e.source==='ally'&&e.casterKey===k;
 function drop(s,t,en,k){const a=en.allies[k];if(a){a.conc='';a.concTurns=0;a.pending=0}for(const id of actors(s,t)){const x=token(s,t,id);x.effects=x.effects.filter(e=>!(e.conc&&owns(e,k)))}}
 function sync(s,t,en){
  for(const k of C.allyKeys(t)){const a=en.allies[k],o=t.tokens[k];if(a?.profile==='custom'&&a.conc&&(!a.concTurns||o.hp<=0||CR.flags(o.effects.map(e=>e.label)).incapacitated))drop(s,t,en,k)}
  for(const id of actors(s,t)){const o=token(s,t,id);o.effects=o.effects.filter(e=>!e.conc||e.source!=='ally'||!!en.allies[e.casterKey]?.conc&&en.allies[e.casterKey].conc===e.spell)}
 }
 function configure(s,t,en,k,draft,db){
  const a=en.allies[k],o=t.tokens[k];if(a?.profile!=='custom'||!o)return false;
  const x=sheet(draft);x.spells=x.spells.filter(id=>permitted(x,db[id]));if(typeof SpellPreparation!=='undefined'&&!SpellPreparation.allyLimit(x,db,x.spells))return false;const next=state({...a,sheet:x});drop(s,t,en,k);Object.assign(a,next,{conc:'',pending:0,concTurns:0});
  const lost=o.max-o.hp;o.max=x.max;o.hp=o.hp>0?Math.max(1,x.max-lost):0;o.ac=x.ac;o.speed=x.speed;C.syncAllyDeath(o);return true
 }
 function valid(s,t,en,k,d,o){
  const a=en.allies[k],source=t.tokens[k];if(a?.profile!=='custom'||!source||!o.turnOK||a.pending||en.falls[k]?.pending||source.hp<=0||CR.flags(source.effects.map(x=>x.label)).incapacitated)return 'Müttefikin eylemi uygun değil.';
  if(!d||!options(a,d).some(v=>v.kind===o.kind&&v.degree===o.slot))return 'Uygun hazırlanmış büyü ve bağımsız hak seç.';
  const bonus=/bonus/i.test(d.time);if(bonus?a.bonusUsed:a.acted)return 'Müttefik eylemini harcamış.';
  if(!targets(s,t,d).includes(o.target))return 'Geçersiz büyü hedefi.';
  const range=d.id==='Spare the Dying'?15*2**(a.sheet.level>=17?3:a.sheet.level>=11?2:a.sheet.level>=5?1:0):R.range(d);
  if(t.map&&(C.dist(source.pos,t.tokens[o.target].pos)>range||!C.lineOfSight(t,source.pos,t.tokens[o.target].pos)))return 'Müttefikin hedefi menzil veya görüş dışında.';
  if(!t.map&&!o.approved)return 'Haritasız hedefi ZE doğrulamalı.';
  if(d.id==='Hold Person'&&!o.approved)return 'İnsansı hedefi ZE doğrulamalı.';
  if(d.id==='Spare the Dying'&&(!C.dying(token(s,t,o.target))||o.target===k))return 'Ölüm kurtulması yapan canlı hedef gerekli.';
  if(d.id==='Lesser Restoration'){const to=token(s,t,o.target);if(!['Kör','Sağır','Felçli','Zehirlenmiş'].includes(o.cleanse)||!to.effects.some(e=>e.label===o.cleanse)&&!(o.target==='self'&&s.manual.includes(o.cleanse)))return 'Kaldırılacak uygun durum yok.'}
  return null
 }
 async function cast(c,s,t,en,k,d,o,roll){
  const error=valid(s,t,en,k,d,o);if(error)return {error};
  const a=en.allies[k],source=t.tokens[k],to=token(s,t,o.target),x=a.sheet,ability=mod(x.scores[castAbility[x.class]]),enemyIndex=enemy(o.target)?Number(o.target.slice(5)):-1;
  const fl=CR.flags(to.effects.map(e=>e.label)),own=CR.flags(source.effects.map(e=>e.label)),near=t.map&&C.dist(source.pos,t.tokens[o.target].pos)<=5;
  const ac=enemyIndex>=0?o.enemyAC(enemyIndex):o.target==='self'?o.selfAC:C.allyAC(t,o.target)+C.coverAt(c,s,t,o.target),targetSaves=enemyIndex>=0?Array(6).fill(o.enemySave(enemyIndex)):o.target==='self'?o.selfSaves:en.allies[o.target]?.profile==='custom'?Array.from({length:6},(_,i)=>saving(en.allies[o.target].sheet,i)):Array(6).fill(o.allySave(o.target));
  let out={damage:0,heal:0,effect:null,logs:[],parts:[],hits:0};
  if(d.id!=='Spare the Dying'&&d.id!=='Lesser Restoration'){
   const raw=await S.resolve(d,{slot:o.slot,level:x.level,mod:ability,attack:prof(x)+ability,dc:8+prof(x)+ability,ac,saves:targetSaves,...fl,attackAdv:fl.attacksAgainstAdv||own.invisible||near&&to.effects.some(e=>e.label==='Yere düşmüş'),attackDis:fl.attacksAgainstDis||own.attackDis||near&&!d.melee,firstAttackAdv:R.guide(to),attackExtra:()=>R.bless(source,roll),saveExtra:()=>R.bless(to,roll),source:'ally',maxTargetHP:o.target==='self'?o.maxHP:to.max},roll);
   if(!raw||raw.manual)return null;out=raw
  }
  S.reveal(s,t,k);if(o.kind==='regular')a.regular[o.slot-1]++;if(o.kind==='pact')a.pact++;if(/bonus/i.test(d.time))a.bonusUsed=true;else a.acted=true;
  if(d.conc){drop(s,t,en,k);if(out.effect){a.conc=d.id;a.concTurns=d.id==='Shield of Faith'?100:10}}
  if(out.damage&&enemyIndex>=0){const parts=out.parts.length?out.parts:[{type:d.damage,value:out.damage}];out.damage=parts.reduce((n,p)=>n+o.damage(enemyIndex,p.value,p.type),0);to.hp=Math.max(0,to.hp-out.damage)}
  if(d.attack)R.consumeGuide(to);
  if(out.heal)out.heal=C.healCreature(s,t,o.target,o.maxHP,out.heal);
  if(out.effect)to.effects=S.add(to.effects,{...out.effect,source:'ally',casterKey:k,turns:out.effect.conc?0:out.effect.turns});
  if(d.id==='Spare the Dying'){if(o.target==='self')s.death={...s.death,stable:true,success:0,fail:0};else{to.death={...C.freshDeath(),stable:true};C.syncAllyDeath(to)}}
  if(d.id==='Lesser Restoration'||out.cleanse?.length){const remove=d.id==='Lesser Restoration'?[o.cleanse]:out.cleanse;to.effects=to.effects.filter(e=>!remove.includes(e.label));if(o.target==='self')s.manual=s.manual.filter(v=>!remove.includes(v))}
  sync(s,t,en);return {out,log:source.name+' · '+d.tr+' → '+(o.target==='self'?'Karakter':t.tokens[o.target].name)+' · '+(out.damage?out.damage+' hasar':out.heal?out.heal+' SP şifa':d.id==='Spare the Dying'?'Dengelendi':out.effect?.label||d.id==='Lesser Restoration'&&o.cleanse||'Çözüldü')+' · '+out.logs.join(' · ')}
 }
 async function concentration(s,t,en,k,roll){const a=en.allies[k],o=t.tokens[k];if(!a?.conc||!a.pending||o.hp<=0)return null;const dc=a.pending,z=await C.roll(roll,20,1,o.name+' · Konsantrasyon');if(!z)return null;const b=await R.bless(o,roll);if(b===null)return null;const total=z[0]+saving(a.sheet,2)+b,pass=total>=dc;a.pending=0;if(!pass)drop(s,t,en,k);return {total,dc,pass}}
 function next(a){if(!a)return;a.bonusUsed=false;if(a.concTurns>0&&--a.concTurns===0){a.conc='';a.pending=0}}
 function rest(s,t,en,k,long){const a=en.allies[k];if(a?.profile!=='custom')return;drop(s,t,en,k);a.bonusUsed=false;a.acted=false;a.pact=0;if(long)a.regular.fill(0)}
 function auto(s,t,en,k,db,ctx){
  const a=en.allies[k];if(a?.profile!=='custom'||!t.map)return null;const choices=[];
  for(const id of a.sheet.spells){const d=db[id];if(!d)continue;const opt=options(a,d)[0];if(!opt)continue;
   for(const target of targets(s,t,d)){const cfg={...ctx,target,slot:opt.degree,kind:opt.kind};if(valid(s,t,en,k,d,cfg))continue;const to=token(s,t,target),max=target==='self'?ctx.maxHP:to.max,dist=C.dist(t.tokens[k].pos,t.tokens[target].pos);
    let rank=0;if(d.id==='Spare the Dying'&&C.dying(to))rank=120;else if(isHeal(d)&&to.hp<max/2)rank=100+(1-to.hp/max)*20;else if(enemy(target)&&d.id==='Magic Missile'&&to.hp<=12&&!to.effects.some(e=>e.spell==='Shield'))rank=85;else if(enemy(target)&&d.level===0)rank=60;else if(enemy(target)&&d.attack)rank=45;else if(enemy(target)&&d.save!==undefined&&!d.conc)rank=40;if(rank)choices.push({d,cfg,rank:rank-dist/100})}
  }return choices.sort((a,b)=>b.rank-a.rank)[0]||null
 }
 return {supported,castAbility,weapons,sheet,profile,casting,saving,permitted,available,state,options,targets,configure,valid,cast,drop,sync,concentration,next,rest,auto};
})();

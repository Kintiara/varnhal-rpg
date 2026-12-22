'use strict';
// Editable independent party sheets, spell resources, and concentration.
const AllyParty=(()=>{
 const M=Multiclass,C=Completion,S=SpellCombat,R=Reactions,CR=CombatRules;
 const supported=['Fire Bolt','Ray of Frost','Eldritch Blast','Sacred Flame','Vicious Mockery','Magic Missile','Scorching Ray','Guiding Bolt','Cure Wounds','Healing Word','Bless','Shield of Faith','Hold Person','Hold Monster','Blindness/Deafness','Blight','Heal','Lesser Restoration','Spare the Dying','Shocking Grasp','Starry Wisp','Ray of Sickness','Inflict Wounds','Chill Touch','Poison Spray','Mass Healing Word','Mage Armor','Longstrider','Shield'];
 const castAbility={Bard:5,Cleric:4,Druid:4,Paladin:5,Ranger:4,Sorcerer:5,Warlock:5,Wizard:3};
 const checkSkills=['Akrobasi','Hayvan İdaresi','Gizem','Atletizm','Aldatma','Tarih','Sezgi','Gözdağı','Araştırma','Tıp','Doğa','Algı','Performans','İkna','Din','El Çabukluğu','Gizlilik','Hayatta Kalma'],checkAbilities=[1,4,3,0,5,3,4,5,3,4,3,4,5,5,3,1,1,4];
 const saves={Barbarian:[0,2],Bard:[1,5],Cleric:[4,5],Druid:[3,4],Fighter:[0,2],Monk:[0,1],Paladin:[4,5],Ranger:[0,1],Rogue:[1,3],Sorcerer:[2,5],Warlock:[4,5],Wizard:[3,4]};
 const weapons={staff:{name:'Asa',range:5,die:6,type:'Ezici',ability:0},sword:{name:'Kılıç',range:5,die:8,type:'Kesici',ability:0},dagger:{name:'Hançer',range:5,die:4,type:'Delici',ability:1},bow:{name:'Kısa yay',range:80,die:6,type:'Delici',ability:1}};
 const n=(v,a,b,d)=>Number.isInteger(v)?Math.max(a,Math.min(b,v)):d;
 const mod=v=>Math.floor((v-10)/2);
 const rangeTable={Shortbow:[80,320,'Arrows'],Longbow:[150,600,'Arrows'],LightCrossbow:[80,320,'Bolts'],HeavyCrossbow:[100,400,'Bolts'],HandCrossbow:[30,120,'Bolts'],Sling:[30,120,'Sling Bullets'],Blowgun:[25,100,'Needles'],Musket:[40,120,'Firearm Bullets'],Pistol:[30,90,'Firearm Bullets'],Dart:[20,60,'Dart']};
 const masteryTypes=['Cleave','Graze','Nick','Push','Sap','Slow','Topple','Vex'];
 const rangedLoading=['Light Crossbow','Heavy Crossbow','Hand Crossbow','Blowgun','Musket','Pistol'];
 // A campaign member's derived equipment is a compact, validated snapshot. Generic workshop profiles remain editable.
 const weaponsMastery=id=>typeof weaponMasteryName==='function'?weaponMasteryName(id):'';
 const rangedInfo=id=>rangeTable[id]||rangeTable[id?.replaceAll(' ','')];
 function gearState(o){
  if(!o||typeof o.id!=='string'||typeof o.name!=='string')return null;
  const name=o.name.slice(0,80),type=['Ezici','Kesici','Delici'].includes(o.type)?o.type:'Ezici',range=n(o.range,5,600,5);
  return {id:o.id.slice(0,80),name,type,range,mastery:masteryTypes.includes(o.mastery)?o.mastery:'',ability:n(o.ability,-5,10,0),strength:o.strength===true,light:o.light===true,sameCopy:o.sameCopy===true,longRange:n(o.longRange,range,600,range),ranged:o.ranged===true,finesse:o.finesse===true,loading:o.loading===true,count:n(o.count,0,4,1),die:n(o.die,1,12,6),bonus:n(o.bonus,-5,15,0),attack:n(o.attack,-5,30,0),disadv:o.disadv===true,great:o.great===true,untrained:o.untrained===true,ammoKey:typeof o.ammoKey==='string'?o.ammoKey.slice(0,80):'',ammo:n(o.ammo,0,10000,0),grip:o.grip==='two'?'two':'one',armor:typeof o.armor==='string'?o.armor.slice(0,80):'',shield:typeof o.shield==='string'?o.shield.slice(0,80):''}
 }
 function cleanItems(rows){return (Array.isArray(rows)?rows:[]).filter(i=>i&&i.kind==='charged'&&typeof i.id==='string'&&/^item-[1-9][0-9]{0,9}$/.test(i.id)&&typeof i.name==='string'&&supported.includes(i.spell)&&i.spell!=='Shield'&&Number.isInteger(i.max)&&i.max>=1&&i.max<=99&&Number.isInteger(i.charges)&&i.charges>=0&&i.charges<=i.max&&Number.isInteger(i.cost)&&i.cost>=1&&i.cost<=i.max).slice(0,30).map(i=>({id:i.id,name:i.name.slice(0,80),spell:i.spell,kind:'charged',charges:i.charges,max:i.max,cost:i.cost,requires:i.requires===true,attuned:i.attuned===true,dc:n(i.dc,1,40,13),bonus:n(i.bonus,-10,30,5),mod:n(i.mod,-5,10,0)}))}
 function sheet(o={}){
  const cls=Object.hasOwn(M.rules,o.class)?o.class:'Wizard',level=n(o.level,1,20,5),scores=Array.from({length:6},(_,i)=>n(o.scores?.[i],1,30,[10,14,14,16,12,10][i]));
  const base={class:cls,level,scores,max:n(o.max,1,500,28),ac:n(o.ac,1,40,13),speed:n(o.speed,5,120,30),weapon:Object.hasOwn(weapons,o.weapon)?o.weapon:'staff',spells:Array.isArray(o.spells)?[...new Set(o.spells.filter(x=>supported.includes(x)))]:['Fire Bolt','Magic Missile','Ray of Frost','Hold Person']};
  if(o.linked!==true)return {...base,primalSkill:cls==='Barbarian'&&level>=3&&['Hayvan İdaresi','Atletizm','Gözdağı','Doğa','Algı','Hayatta Kalma'].includes(o.primalSkill)?o.primalSkill:''};
  let levels;try{levels=M.read({class:cls,level,progression:{classLevels:o.classLevels}})}catch{return base}
  const cleanMap=map=>Object.fromEntries(Object.keys(levels).map(cl=>[cl,[...new Set((Array.isArray(map?.[cl])?map[cl]:[]).filter(id=>supported.includes(id)))]]));
  const migrate=g=>{if(!g||typeof g.strength==='boolean')return g;const w=typeof Equipment!=='undefined'?Equipment.item(g.id):null,flex=g.finesse||!!levels.Monk&&!g.armor&&!g.shield&&(g.id==='unarmed'||w&&!g.ranged&&(w.simple||w.props.includes('l')));return {...g,strength:!g.ranged&&(!flex||mod(scores[0])>=mod(scores[1]))}};
  return {...base,linked:true,classLevels:levels,skills:[...new Set((Array.isArray(o.skills)?o.skills:[]).filter(k=>['Akrobasi','Hayvan İdaresi','Gizem','Atletizm','Aldatma','Tarih','Sezgi','Gözdağı','Araştırma','Tıp','Doğa','Algı','Performans','İkna','Din','El Çabukluğu','Gizlilik','Hayatta Kalma'].includes(k)))],expertise:[...new Set((Array.isArray(o.expertise)?o.expertise:[]).filter(k=>Array.isArray(o.skills)&&o.skills.includes(k)))],tools:[...new Set((Array.isArray(o.tools)?o.tools:[]).filter(k=>typeof k==='string'&&k.length<=80&&(typeof tools==='undefined'||tools.includes(k))))].slice(0,40),primalSkill:levels.Barbarian?.level>=3&&['Hayvan İdaresi','Atletizm','Gözdağı','Doğa','Algı','Hayatta Kalma'].includes(o.primalSkill)?o.primalSkill:'',spellSources:cleanMap(o.spellSources),always:cleanMap(o.always),gear:gearState(migrate(o.gear)),offhands:(Array.isArray(o.offhands)?o.offhands:[]).slice(0,16).map(v=>gearState(migrate(v))).filter(g=>g&&g.light&&!g.ranged&&(g.id!==o.gear?.id||g.sameCopy)),twoWeapon:o.twoWeapon===true,items:cleanItems(o.items)}
 }
 const character=x=>({class:x.class,level:x.level,scores:x.scores,progression:x.linked?{classLevels:x.classLevels}:{}});
 const casting=x=>M.casting(character(x));
 const prof=x=>M.proficiency(x);
 const saving=(x,i)=>mod(x.scores[i])+(saves[x.class].includes(i)||M.extraSaveProficiency(character(x),i)?prof(x):0);
 const level=(x,cl)=>x?.linked?x.classLevels?.[cl]?.level||0:x?.class===cl?x.level:0;
 const school=(x,cl)=>{const v=(x.linked?x.classLevels[cl]:cl===x.class?{level:x.level,subclass:''}:null);return v&&v.level>=3&&(cl==='Fighter'&&v.subclass==='Eldritch Knight'||cl==='Rogue'&&v.subclass==='Arcane Trickster')?'Wizard':cl};
 const abilityIndex=(x,cl)=>school(x,cl)==='Wizard'&&['Fighter','Rogue'].includes(cl)?3:castAbility[cl];
 function permitted(x,d,cl=x.class){return !!d&&supported.includes(d.id)&&Number.isInteger(abilityIndex(x,cl))&&(x.linked?!!x.classLevels[cl]:cl===x.class)&&(d.classes.includes(school(x,cl))||cl==='Bard'&&(x.linked?x.classLevels.Bard?.level:x.level)>=10&&d.level>0&&d.classes.some(k=>['Cleric','Druid','Wizard'].includes(k))||x.always?.[cl]?.includes(d.id))&&d.level<=(casting(x).knownMax[cl]||0)&&(d.level>0||!['Paladin','Ranger'].includes(cl))}
 function sources(x,d){return (x.linked?Object.keys(x.classLevels).filter(cl=>x.spellSources[cl]?.includes(d?.id)):x.spells.includes(d?.id)?[x.class]:[]).filter(cl=>permitted(x,d,cl))}
 function entries(x,db){return supported.flatMap(id=>sources(x,db[id]).map(cl=>({id,cl,key:x.linked?cl+':'+id:id,d:db[id]})))}
 const available=(x,db)=>supported.filter(id=>permitted(x,db[id]));
 function equipment(c,stats){
  const inv=c.equipment||{},w=typeof Equipment!=='undefined'?Equipment.item(inv.weapon):null,a=stats?.attack;const monk=M.classLevel(c,'Monk');
  if(!w||!a){const martial=monk&&!inv.armor&&!inv.shield,ability=Math.max(mod(c.scores[0]),martial?mod(c.scores[1]):-5);return gearState({id:'unarmed',name:'Silahsız vuruş',range:5,ability,strength:!martial||mod(c.scores[0])>=mod(c.scores[1]),count:martial?1:0,die:martial?(monk>=17?12:monk>=11?10:monk>=5?8:6):1,type:'Ezici',attack:M.proficiency(c)+ability,bonus:ability+(martial?0:1),disadv:!!stats?.untrained,untrained:!!stats?.untrained,armor:inv.armor||'',shield:inv.shield||''})}
  const info=rangedInfo(w.id),ranged=!!info&&w.props.includes('r'),reach=['Glaive','Halberd','Lance','Pike','Whip'].includes(w.id)?10:5;
  const key=ranged?info[2]:'';
  return gearState({id:w.id,name:a.name,type:a.type.charAt(0).toLocaleUpperCase('tr-TR')+a.type.slice(1),range:ranged?info[0]:reach,ability:a.ability,strength:a.abilityIndex===0,light:w.props.includes('l'),mastery:a.mastery&&a.prof?weaponsMastery(w.id):'',longRange:ranged?info[1]:reach,ranged,finesse:w.props.includes('f'),loading:rangedLoading.includes(w.id),die:a.die,count:a.count,bonus:a.ability+(a.count===0?1:0),attack:a.bonus,disadv:a.disadv,great:a.great,untrained:stats.untrained,ammoKey:key,ammo:key?inv.items?.[key]||0:0,grip:inv.grip,armor:inv.armor||'',shield:inv.shield||''})
 }
 function fromCharacter(c,db,max,ac,speed){
  const levels=M.read(c),spells={},always={},armor=Equipment.item(c.equipment?.armor),monk=levels.Monk?.level||0;speed+=C.monkSpeed(monk,armor,c.equipment?.shield);if((levels.Barbarian?.level||0)>=5&&armor?.kind!=='heavy')speed+=10;for(const [cl,v] of Object.entries(levels)){const view={...c,class:cl,level:v.level,classChoices:M.classChoices(c,cl),progression:{subclass:v.subclass,subclassData:cl===c.class?c.progression?.subclassData:c.progression?.classData?.[cl]}};
   always[cl]=[...(typeof Subclasses!=='undefined'?Subclasses.spells(view):[]),...(typeof Completion!=='undefined'?Completion.extraSpells(c,{lore:[],...(c.mixedCombat?.completion||{})},view,db):[]),...(cl==='Wizard'?c.mixedCombat?.mastery?.prepared||[]:[])].filter(id=>supported.includes(id));spells[cl]=[...new Set([...SpellPreparation.raw(c,view),...always[cl]])].filter(id=>supported.includes(id))}
  const gear=equipment(c,c.equipment?Equipment.stats(c,c.equipment):null),offhands=[];
  if(gear.light&&!gear.ranged&&!gear.shield&&gear.grip==='one')for(const [id,count] of Object.entries(c.equipment?.items||{})){
   const item=Equipment.item(id);if(count>(id===gear.id?1:0)&&item?.kind==='weapon'&&item.props.includes('l')&&!item.props.includes('r')&&!item.props.includes('2')){
    const alt={...c,equipment:{...c.equipment,weapon:id,grip:'one'}},g=equipment(alt,Equipment.stats(alt,alt.equipment));offhands.push({...g,sameCopy:id===gear.id})
   }
  }
  return sheet({class:c.class,level:c.level,scores:c.scores,max,ac,speed,linked:true,classLevels:levels,skills:typeof allSkills==='function'?allSkills(c):[],expertise:c.expertise||[],tools:typeof allTools==='function'?allTools(c):[],primalSkill:typeof BarbarianRules!=='undefined'?BarbarianRules.primalChosen(c):'',spellSources:spells,always,spells:Object.values(spells).flat(),gear,offhands,items:c.mixedCombat?.completion?.items,twoWeapon:Completion.knownStyles(c,c.mixedCombat?.completion||{}).includes('Two-Weapon Fighting')})
 }
 function profile(x){const w=x.linked&&x.gear?x.gear:weapons[x.weapon],actual=x.linked&&x.gear;return {name:'Özel karakter',hp:x.max,ac:x.ac,speed:x.speed+(!x.linked?(level(x,'Barbarian')>=5?10:0)+C.monkSpeed(level(x,'Monk'),false,false):0),attack:actual?w.attack:prof(x)+mod(x.scores[w.ability]),save:saving(x,2),initiative:mod(x.scores[1]),weapon:actual?{...w}:{...w,bonus:mod(x.scores[w.ability]),count:1,ranged:w.range>5,finesse:x.weapon==='dagger',strength:w.ability===0,longRange:w.range},heals:0}}
 function resources(x){return typeof MixedCombat!=='undefined'?MixedCombat.resources(character(x)):[]}
 function state(o={}){const x=sheet(o.sheet),m=casting(x),spent=Object.fromEntries(resources(x).map(r=>[r.key,n(o.spent?.[r.key],0,r.max,0)]));if(level(x,'Monk')>=2&&(o.metabolismUsed===true||spent['Monk:metabolism']>0))spent['Monk:metabolism']=1;return {sheet:x,regular:m.regular.map((v,i)=>n(o.regular?.[i],0,v,0)),pact:n(o.pact,0,m.pact.count,0),spent,relentlessUses:level(x,'Barbarian')>=11?n(o.relentlessUses,0,9999,0):0,rageRecoveryUsed:level(x,'Barbarian')>=15&&o.rageRecoveryUsed===true,metabolismUsed:level(x,'Monk')>=2&&spent['Monk:metabolism']===1,ammoUsed:n(o.ammoUsed,0,x.gear?.ammo||0,0),attackLeft:n(o.attackLeft,0,M.attacks(character(x))-1,0),extra:o.extra===true,surged:o.surged===true,sneakUsed:o.sneakUsed===true,sneakTurn:typeof o.sneakTurn==='string'?o.sneakTurn.slice(0,80):'',cleaveUsed:o.cleaveUsed===true,cleaveTurn:typeof o.cleaveTurn==='string'?o.cleaveTurn.slice(0,80):'',reactionUsed:o.reactionUsed===true,attacked:o.attacked===true,rageMaintained:o.rageMaintained===true,frenzyUsed:o.frenzyUsed===true,flurryLeft:n(o.flurryLeft,0,2,0),smiteFree:o.smiteFree===true,stunUsed:o.stunUsed===true,stunTurn:typeof o.stunTurn==='string'?o.stunTurn.slice(0,80):'',brutalUsed:o.brutalUsed===true,lightReady:o.lightReady===true,lightUsed:o.lightUsed===true,bonusUsed:o.bonusUsed===true,conc:supported.includes(o.conc)?o.conc:'',concTurns:n(o.concTurns,0,100,0),pending:n(o.pending,0,30,0)}}
 function sourceFor(a,d,cl){const ss=sources(a.sheet,d);return cl?ss.includes(cl)?cl:null:ss.length===1?ss[0]:null}
 function options(a,d,cl){if(!a?.sheet||!d||!sourceFor(a,d,cl)||a.sheet.gear?.untrained)return [];if(!d.level)return [{kind:'cantrip',degree:0,left:Infinity}];const m=casting(a.sheet);return [...m.regular.flatMap((v,i)=>i+1>=d.level&&v>(a.regular[i]||0)?[{kind:'regular',degree:i+1,left:v-a.regular[i]}]:[]),...(m.pact.level>=d.level&&m.pact.count>a.pact?[{kind:'pact',degree:m.pact.level,left:m.pact.count-a.pact}]:[])]}
 const left=(a,key)=>Math.max(0,(resources(a.sheet).find(r=>r.key===key)?.max||0)-(a.spent?.[key]||0));
 function spend(a,key,n=1){if(!Number.isInteger(n)||n<1||left(a,key)<n)return false;a.spent??={};a.spent[key]=(a.spent[key]||0)+n;return true}
 const ammoLeft=a=>a.sheet.gear?.ammoKey?Math.max(0,a.sheet.gear.ammo-(a.ammoUsed||0)):Infinity;
 const attacks=a=>{const w=profile(a.sheet).weapon;return w.loading?1:M.attacks(character(a.sheet))};
 // Mastery effects are scoped by their originating ally and expire on that ally's turn.
 const vex=(target,k)=>target.effects.some(e=>e.spell==='ally-mastery-vex'&&e.casterKey===k);
 const sap=target=>target.effects.some(e=>e.spell==='ally-mastery-sap');
 const consumeVex=(target,k)=>{target.effects=target.effects.filter(e=>e.spell!=='ally-mastery-vex'||e.casterKey!==k)};
 const consumeSap=target=>{target.effects=target.effects.filter(e=>e.spell!=='ally-mastery-sap')};
 const masteryEffect=(target,k,kind,dc=10,ownTurn=true)=>{const label={Vex:'Ustalık: Vex',Sap:'Ustalık: Sap',Slow:'Hız azaldı',Topple:'Yere düşmüş'}[kind];if(!label)return;
  target.effects=S.add(target.effects,{label,spell:'ally-mastery-'+kind.toLowerCase(),source:'ally',casterKey:k,note:{Vex:'Bu müttefikin sonraki saldırısı avantajlı.',Sap:'Sonraki saldırı dezavantajlı.',Slow:'−10 ft; aynı kaynak türü birikmez.',Topple:'Yere düştü; kalkmak için hareket harca.'}[kind],turns:0,dc,...(kind==='Topple'?{}:kind==='Vex'?{clock:'endCaster',ticks:ownTurn?2:1}:{clock:'startCaster',ticks:1})});
 };
 const offhands=a=>a?.sheet?.gear?.light&&!a.sheet.gear.ranged&&!a.sheet.gear.shield&&a.sheet.gear.grip==='one'?a.sheet.offhands||[]:[];
 const lightWeapon=(a,id)=>offhands(a).find(g=>g.id===id);
 const canLight=(a,id)=>{const w=lightWeapon(a,id);return !!w&&a.lightReady&&!a.lightUsed&&(w.mastery==='Nick'||!a.bonusUsed)};
 const reactionReady=(s,t,en,k)=>{const a=en.allies[k],o=t.tokens[k];return !!a&&a.profile==='custom'&&!!o&&o.hp>0&&!o.death?.dead&&!a.reactionUsed&&!a.pending&&!en.falls[k]?.pending&&!CR.flags(o.effects.map(e=>e.label)).incapacitated};
 function canDodge(s,t,en,k){return reactionReady(s,t,en,k)&&M.classLevel(character(en.allies[k].sheet),'Rogue')>=5}
 function defenseOptions(s,t,en,k,db){
  if(!reactionReady(s,t,en,k))return [];
  const a=en.allies[k],out=canDodge(s,t,en,k)?[{key:'dodge',label:'Tekinsiz sıyrılma · hasarı yarıya indir'}]:[];
  if(level(a.sheet,'Monk')>=3)out.push({key:'deflect',label:level(a.sheet,'Monk')>=13?'Enerjiyi saptır · tüm saldırı türleri':'Saldırıyı saptır · fiziksel hasar'});
  if(!raging(t.tokens[k])&&!t.tokens[k].effects.some(e=>e.spell==='Shield'))for(const cl of sources(a.sheet,db.Shield))for(const opt of options(a,db.Shield,cl))out.push({key:'shield|'+cl+'|'+opt.kind+'|'+opt.degree,label:'Kalkan · '+cl+' · '+(opt.kind==='pact'?'Antlaşma ':'')+opt.degree+'. derece ('+opt.left+')',class:cl,kind:opt.kind,degree:opt.degree});
  return out
 }
 function shieldChoice(s,t,en,k,key,db){return defenseOptions(s,t,en,k,db).find(o=>o.key===key&&o.kind)||null}
 function shield(s,t,en,k,choice,db){
  if(!choice)return false;const opt=shieldChoice(s,t,en,k,choice.key,db);if(!opt)return false;
  const a=en.allies[k],target=t.tokens[k];if(opt.kind==='regular')a.regular[opt.degree-1]++;else a.pact++;a.reactionUsed=true;S.reveal(s,t,k);
  target.effects=S.add(target.effects,{label:'Kalkan',spell:'Shield',source:'ally',casterKey:k,note:'+5 ZS ve Büyülü Füze bağışıklığı; sonraki kendi turunun başlangıcına kadar.',turns:0,dc:10,clock:'startTarget',ticks:1});
  return true
 }
  const itemChoice=(a,d,o)=>a?.sheet?.linked&&a.sheet.items?.find(i=>i.id===o.item&&i.spell===d?.id&&i.charges>=i.cost&&(!i.requires||i.attuned)&&o.slot===d.level&&o.approved===true&&!a.sheet.gear?.untrained&&!/reaction|tepki|reaksiyon/i.test(d.time));
 const itemBonus=(a,o)=>o.fastHands===true&&level(a.sheet,'Rogue')>=3&&a.sheet.classLevels?.Rogue?.subclass==='Thief';
 const multiLimit=(d,slot)=>d?.id==='Bless'?Math.max(3,(slot||1)+2):d?.id==='Mass Healing Word'?6:d?.id==='Longstrider'?Math.max(1,slot||1):1;
 const selected=(d,o)=>Array.isArray(o.targets)&&o.targets.length?o.targets:[o.target];
 const isHeal=d=>!!(d.heal||d.fixedHeal||d.fullHeal);
 const beneficial=d=>isHeal(d)||['Bless','Shield of Faith','Lesser Restoration','Spare the Dying','Mage Armor','Longstrider'].includes(d.id);
 const actors=(s,t)=>['self',...C.allyKeys(t),...s.targets.map((_,i)=>'enemy'+i)];
 const enemy=k=>/^enemy[0-5]$/.test(k);
 const token=(s,t,k)=>k==='self'?s:enemy(k)?s.targets[Number(k.slice(5))]:t.tokens[k];
 const live=(s,t,k,down=false)=>{const a=token(s,t,k);return !!a&&!a.death?.dead&&(down||a.hp>0)&&!a.effects?.some(e=>e.label==='Sürgünde')};
 function targets(s,t,d){return actors(s,t).filter(k=>beneficial(d)?!enemy(k)&&live(s,t,k,isHeal(d)||d.id==='Spare the Dying'):enemy(k)&&live(s,t,k))}
 const owns=(e,k)=>e.source==='ally'&&e.casterKey===k;
 function drop(s,t,en,k){const a=en.allies[k];if(a){a.conc='';a.concTurns=0;a.pending=0}for(const id of actors(s,t)){const x=token(s,t,id);x.effects=x.effects.filter(e=>!(e.conc&&owns(e,k)))}}
 function sync(s,t,en){
  for(const k of C.allyKeys(t)){const a=en.allies[k],o=t.tokens[k];if(a?.profile==='custom'){if(!a.sheet.linked)o.speed=profile(a.sheet).speed;syncClass(a,o);if(a.conc&&(!a.concTurns||o.hp<=0||CR.flags(o.effects.map(e=>e.label)).incapacitated))drop(s,t,en,k)}else{MixedCombat.syncSuperior(o,0);if(o.relentlessPending){o.relentlessPending=false;clearEffect(o,'rage');C.syncAllyDeath(o)}}}
  for(const id of actors(s,t)){const o=token(s,t,id);o.effects=o.effects.filter(e=>!e.conc||e.source!=='ally'||!!en.allies[e.casterKey]?.conc&&en.allies[e.casterKey].conc===e.spell)}
 }
 function configure(s,t,en,k,draft,db){
  const a=en.allies[k],o=t.tokens[k];if(a?.profile!=='custom'||!o||o.relentlessPending)return false;
  const x=sheet(draft);if(x.linked){for(const cl of Object.keys(x.classLevels))x.spellSources[cl]=x.spellSources[cl].filter(id=>permitted(x,db[id],cl));x.spells=[...new Set(Object.values(x.spellSources).flat())]}else{x.spells=x.spells.filter(id=>permitted(x,db[id]));if(typeof SpellPreparation!=='undefined'&&!SpellPreparation.allyLimit(x,db,x.spells))return false;}const next=state({...a,sheet:x});drop(s,t,en,k);Object.assign(a,next,{conc:'',pending:0,concTurns:0,rageMaintained:false,attacked:false,frenzyUsed:false,flurryLeft:0,stunUsed:false});o.effects=o.effects.filter(e=>!e.spell?.startsWith('ally-class-'));
  const lost=o.max-o.hp;o.max=x.max;o.hp=o.hp>0?Math.max(1,x.max-lost):0;o.ac=x.ac;o.speed=profile(x).speed;C.syncAllyDeath(o);return true
 }
 function valid(s,t,en,k,d,o){
  const a=en.allies[k],source=t.tokens[k];if(a?.profile!=='custom'||!source||!o.turnOK||a.pending||en.falls[k]?.pending||source.hp<=0||CR.flags(source.effects.map(x=>x.label)).incapacitated)return 'Müttefikin eylemi uygun değil.';
  if(raging(source))return 'Öfke sürerken büyü kullanılamaz.';
  if(!d||/tepki|reaction|reaksiyon/i.test(d.time)||!(o.item?itemChoice(a,d,o):options(a,d,o.source).some(v=>v.kind===o.kind&&v.degree===o.slot)))return 'Uygun hazırlanmış büyü ve bağımsız hak seç.';
  const bonus=o.item?itemBonus(a,o):/bonus/i.test(d.time);if(bonus?a.bonusUsed:a.acted)return 'Müttefik eylemini harcamış.';
  const keys=selected(d,o),legal=targets(s,t,d);if(!keys.length||keys.length>multiLimit(d,o.slot)||new Set(keys).size!==keys.length||keys.some(k=>!legal.includes(k))||keys[0]!==o.target)return 'Geçersiz büyü hedefi veya hedef sayısı.';
  const range=d.id==='Spare the Dying'?15*2**(a.sheet.level>=17?3:a.sheet.level>=11?2:a.sheet.level>=5?1:0):R.range(d);
  if(t.map&&keys.some(k=>C.dist(source.pos,t.tokens[k].pos)>range||!C.lineOfSight(t,source.pos,t.tokens[k].pos)))return 'Müttefikin hedefi menzil veya görüş dışında.';
  if(!t.map&&!o.approved)return 'Haritasız hedefi ZE doğrulamalı.';
  if(d.id==='Mage Armor'&&(o.target==='self'?o.selfArmor:!en.allies[o.target]?.sheet||en.allies[o.target].sheet.gear?.armor))return 'Büyü zırhı yalnız zırhsız ve karakter kâğıdı olan hedefte kullanılabilir.';
  if(d.id==='Hold Person'&&!o.approved)return 'İnsansı hedefi ZE doğrulamalı.';
  if(d.id==='Spare the Dying'&&(!C.dying(token(s,t,o.target))||o.target===k))return 'Ölüm kurtulması yapan canlı hedef gerekli.';
  if(d.id==='Lesser Restoration'){const to=token(s,t,o.target);if(!['Kör','Sağır','Felçli','Zehirlenmiş'].includes(o.cleanse)||!to.effects.some(e=>e.label===o.cleanse)&&!(o.target==='self'&&s.manual.includes(o.cleanse)))return 'Kaldırılacak uygun durum yok.'}
  return null
 }
 async function cast(c,s,t,en,k,d,o,roll){
  const error=valid(s,t,en,k,d,{...o,selfArmor:!!c.equipment?.armor});if(error)return {error};
  const a=en.allies[k],source=t.tokens[k],to=token(s,t,o.target),x=a.sheet,keys=selected(d,o),item=o.item?itemChoice(a,d,o):null,cl=item?null:sourceFor(a,d,o.source),ability=item?item.mod:mod(x.scores[abilityIndex(x,cl)]),life=!item&&x.linked&&x.classLevels.Cleric?.subclass==='Life Domain'?x.classLevels.Cleric.level:0,enemyIndex=enemy(o.target)?Number(o.target.slice(5)):-1;
  const fl=CR.flags(to.effects.filter(e=>e.spell!=='Guiding Bolt').map(e=>e.label)),own=CR.flags(source.effects.map(e=>e.label)),near=t.map&&C.dist(source.pos,t.tokens[o.target].pos)<=5,hostileNear=t.map&&s.targets.some((a,i)=>a.hp>0&&!CR.flags(a.effects.map(v=>v.label)).incapacitated&&C.dist(source.pos,t.tokens['enemy'+i].pos)<=5&&C.lineOfSight(t,source.pos,t.tokens['enemy'+i].pos));
  const ac=enemyIndex>=0?o.enemyAC(enemyIndex):o.target==='self'?o.selfAC:C.allyAC(t,o.target)+C.coverAt(c,s,t,o.target),targetSaves=enemyIndex>=0?Array(6).fill(o.enemySave(enemyIndex)):o.target==='self'?o.selfSaves:en.allies[o.target]?.profile==='custom'?Array.from({length:6},(_,i)=>saving(en.allies[o.target].sheet,i)):Array(6).fill(o.allySave(o.target));
  let strokeReserved=false,out={damage:0,heal:0,effect:null,logs:[],parts:[],hits:0};
  if(d.id!=='Spare the Dying'&&d.id!=='Lesser Restoration'){
   const raw=await S.resolve(d,{slot:o.slot,level:x.level,mod:ability,attack:item?item.bonus:prof(x)+ability,dc:item?item.dc:8+prof(x)+ability,lifeBonus:life>=3&&o.slot>0&&isHeal(d)?2+o.slot:0,maxHeal:life>=17,ac,saves:targetSaves,...fl,attackAdv:fl.attacksAgainstAdv||own.invisible||near&&to.effects.some(e=>e.label==='Yere düşmüş'),attackDis:fl.attacksAgainstDis||own.attackDis||enemyIndex>=0&&typeof Encounter!=='undefined'&&Encounter.dodgeAgainst(s,t,enemyIndex,k)||hostileNear&&!d.melee,attackStroke:()=>{if(strokeReserved||!strokeReady(a,o.stroke))return false;strokeReserved=true;return true},firstAttackAdv:R.guide(to)||vex(to,k)||S.aimReady(source),firstAttackBonus:S.sunderBonus(to,k),firstSaveDis:S.staggered(to),firstAttackDis:sap(source),saveAdvFor:i=>enemyIndex>=0?typeof Encounter!=='undefined'&&Encounter.dodgeSave(s,t,enemyIndex,i):(o.target==='self'?o.selfSaveAdv?.(i):saveAdv(en.allies[o.target],to,i)),evasion:enemyIndex<0&&(o.target==='self'?o.selfEvasion===true:evasion(en.allies[o.target])),strengthSaveFloor:enemyIndex<0?(o.target==='self'?o.selfStrengthFloor:strengthFloor(en.allies[o.target])):undefined,attackExtra:()=>R.bless(source,roll),saveExtra:()=>R.bless(to,roll),source:'ally',maxTargetHP:o.target==='self'?o.maxHP:to.max},roll);
   if(!raw||raw.manual)return null;out=raw
  }
  if(strokeReserved&&!spend(a,'Rogue:stroke'))return null;if(d.attack)S.consumeAim(source);S.reveal(s,t,k);if(item){item.charges-=item.cost;if(itemBonus(a,o))a.bonusUsed=true;else a.acted=true}else{if(o.kind==='regular')a.regular[o.slot-1]++;if(o.kind==='pact')a.pact++;if(/bonus/i.test(d.time))a.bonusUsed=true;else a.acted=true}
  if(d.conc){drop(s,t,en,k);if(out.effect){a.conc=d.id;a.concTurns=d.id==='Shield of Faith'?100:10}}
  if(out.damage&&enemyIndex>=0){const parts=out.parts.length?out.parts:[{type:d.damage,value:out.damage}];out.damage=parts.reduce((n,p)=>n+o.damage(enemyIndex,p.value,p.type),0);to.hp=Math.max(0,to.hp-out.damage)}
  if(out.savingThrow)S.consumeStagger(to);if(d.attack){a.attacked=true;S.consumeSunder(to,k);R.consumeGuide(to);consumeVex(to,k);consumeSap(source)}
  if(out.heal){const amount=out.heal;out.heals=keys.map(id=>({key:id,gain:C.healCreature(s,t,id,o.maxHP,amount)}));out.heal=out.heals.reduce((sum,h)=>sum+h.gain,0);if(life>=6&&o.slot>0&&out.heals.some(h=>h.key!==k&&h.gain>0)){out.blessedHeal=C.healCreature(s,t,k,o.maxHP,2+o.slot);if(out.blessedHeal)out.logs.push('Kutsal şifacı +'+out.blessedHeal+' SP')}}
  if(out.effect)for(const id of keys){const actor=token(s,t,id);const targetSheet=id==='self'?c:en.allies[id]?.sheet,value=d.id==='Mage Armor'?13+mod(targetSheet.scores[1])+(id==='self'?c.equipment?.shield?2:0:targetSheet.gear?.shield?2:0):undefined;actor.effects=S.add(actor.effects,{...out.effect,...(value!==undefined?{value}:{}),source:'ally',casterKey:k,turns:out.effect.conc?0:out.effect.turns})}
  if(d.id==='Spare the Dying'){if(o.target==='self')s.death={...s.death,stable:true,success:0,fail:0};else{to.death={...C.freshDeath(),stable:true};C.syncAllyDeath(to)}}
  if(d.id==='Lesser Restoration'||out.cleanse?.length){const remove=d.id==='Lesser Restoration'?[o.cleanse]:out.cleanse;to.effects=to.effects.filter(e=>!remove.includes(e.label));if(o.target==='self')s.manual=s.manual.filter(v=>!remove.includes(v))}
  sync(s,t,en);return {out,log:source.name+' · '+(item?item.name+' · ':'')+d.tr+' → '+keys.map(id=>id==='self'?'Karakter':t.tokens[id].name).join(', ')+' · '+(out.damage?out.damage+' hasar':out.heal?out.heal+' SP şifa':d.id==='Spare the Dying'?'Dengelendi':out.effect?.label||d.id==='Lesser Restoration'&&o.cleanse||'Çözüldü')+' · '+out.logs.join(' · ')}
 }
 async function concentration(s,t,en,k,roll,opts={}){const a=en.allies[k],o=t.tokens[k];if(!a?.conc||!a.pending||o.hp<=0)return null;const dc=a.pending,z=await C.roll(roll,20,1,o.name+' · Konsantrasyon');if(!z)return null;const b=await R.bless(o,roll);if(b===null)return null;const batch=MixedCombat.saveRetryBatch(a,level(a.sheet,'Monk'),opts.retry,opts.stroke===true&&level(a.sheet,'Rogue')>=20),p=await batch.retry({dice:z,bonus:saving(a.sheet,2)+b,dc,label:o.name+' · Konsantrasyon'},roll);if(!p||!batch.commit())return null;const total=p.total,pass=total>=dc;a.pending=0;if(!pass)drop(s,t,en,k);return {total,dc,pass,...(p.used?{retry:true,stroke:!!p.stroke}:{})}}
 function next(a){if(!a)return;a.reactionUsed=false;a.attacked=false;a.rageMaintained=false;a.frenzyUsed=false;a.flurryLeft=0;a.stunUsed=false;a.stunTurn='';a.brutalUsed=false;a.lightReady=false;a.lightUsed=false;a.bonusUsed=false;a.extra=false;a.surged=false;a.sneakUsed=false;a.sneakTurn='';a.cleaveTurn='';a.cleaveUsed=false;a.attackLeft=0;if(a.concTurns>0&&--a.concTurns===0){a.conc='';a.pending=0}}
 function rest(s,t,en,k,long){const a=en.allies[k];if(a?.profile!=='custom'||t.tokens[k].relentlessPending)return;a.relentlessUses=0;if(long){a.rageRecoveryUsed=false;a.metabolismUsed=false;}drop(s,t,en,k);t.tokens[k].effects=t.tokens[k].effects.filter(e=>!e.spell?.startsWith('ally-class-'));a.attacked=false;a.rageMaintained=false;a.frenzyUsed=false;a.flurryLeft=0;a.stunUsed=false;a.stunTurn='';a.brutalUsed=false;if(long)a.smiteFree=false;a.reactionUsed=false;a.lightReady=false;a.lightUsed=false;a.sneakTurn='';a.cleaveTurn='';a.cleaveUsed=false;a.bonusUsed=false;a.acted=false;a.extra=false;a.surged=false;a.sneakUsed=false;a.attackLeft=0;a.pact=0;for(const r of resources(a.sheet))a.spent[r.key]=long||r.short==='all'?0:Math.max(0,(a.spent[r.key]||0)-r.short);if(long)a.regular.fill(0)}
 function ready(s,t,en,k,o){const a=en.allies[k],token=t.tokens[k];return !!a&&a.profile==='custom'&&!!token&&token.hp>0&&!a.pending&&!en.falls[k]?.pending&&o.turnOK&&!CR.flags(token.effects.map(e=>e.label)).incapacitated}
 async function wind(s,t,en,k,o,roll){const a=en.allies[k],token=t.tokens[k];if(!ready(s,t,en,k,o)||a.bonusUsed||!left(a,'Fighter:wind')||token.hp>=token.max||token.effects.some(e=>e.label==='İyileşme engeli'))return null;const z=await C.roll(roll,10,1,token.name+' · İkinci nefes');if(!z)return null;const healed=C.healCreature(s,t,k,o.maxHP,z[0]+M.classLevel(character(a.sheet),'Fighter'));if(!healed)return null;spend(a,'Fighter:wind');a.bonusUsed=true;return {healed,raw:z[0]}}
 function hands(s,t,en,k,o){const a=en.allies[k],to=token(s,t,o.target),max=o.target==='self'?o.maxHP:to?.max;if(!ready(s,t,en,k,o)||a.bonusUsed||!['self',...C.allyKeys(t)].includes(o.target)||!to||to.death?.dead||to.effects.some(e=>e.label==='İyileşme engeli')||o.target==='self'&&s.manual.includes('İyileşme engeli')||!Number.isInteger(o.amount)||o.amount<1||o.amount>max-to.hp||left(a,'Paladin:hands')<o.amount||t.map&&(C.dist(t.tokens[k].pos,t.tokens[o.target].pos)>5||!C.lineOfSight(t,t.tokens[k].pos,t.tokens[o.target].pos))||!t.map&&!o.approved)return null;const healed=C.healCreature(s,t,o.target,o.maxHP,o.amount);if(!healed)return null;spend(a,'Paladin:hands',healed);a.bonusUsed=true;return {healed}}
 function preserve(s,t,en,k,o){
  const a=en.allies[k],lv=a?.sheet?.classLevels?.Cleric;if(!ready(s,t,en,k,o)||lv?.subclass!=='Life Domain'||lv.level<3||a.acted||left(a,'Cleric:channel')<1||!o.picks||!t.map&&!o.approved)return null;
  const rows=Object.entries(o.picks).filter(([,amount])=>amount!==0);if(!rows.length||rows.some(([id,amount])=>!['self',...C.allyKeys(t)].includes(id)||!Number.isInteger(amount)||amount<1)||rows.reduce((sum,[,amount])=>sum+amount,0)>5*lv.level)return null;
  for(const [id,amount] of rows){const v=token(s,t,id),max=id==='self'?o.maxHP:v.max;if(v.death?.dead||v.hp>=Math.floor(max/2)||amount>Math.floor(max/2)-v.hp||v.effects.some(e=>e.label==='İyileşme engeli')||id==='self'&&s.manual.includes('İyileşme engeli')||t.map&&C.dist(t.tokens[k].pos,t.tokens[id].pos)>30)return null}
  spend(a,'Cleric:channel');a.acted=true;return {healed:rows.reduce((sum,[id,amount])=>sum+C.healCreature(s,t,id,o.maxHP,amount),0)};
 }
 function surge(s,t,en,k,o){const a=en.allies[k];if(!ready(s,t,en,k,o)||!a.acted||a.extra||a.surged||!spend(a,'Fighter:surge'))return false;a.extra=true;a.surged=true;return true}

 // Independent class action state is carried by the actor, never by the main hero.
 const classEffect=(o,k,id,label,note,extra={})=>{o.effects=S.add(o.effects,{label,spell:'ally-class-'+id,note,source:k==='self'?'self':'ally',...(k==='self'?{}:{casterKey:k}),turns:0,dc:10,...extra})};
 const hasEffect=(o,id)=>!!o?.effects?.some(e=>e.spell==='ally-class-'+id);
 const clearEffect=(o,id)=>{o.effects=o.effects.filter(e=>e.spell!=='ally-class-'+id)};
 const raging=o=>hasEffect(o,'rage');
 const reckless=o=>hasEffect(o,'reckless');
 const rageBonus=a=>level(a.sheet,'Barbarian')>=16?4:level(a.sheet,'Barbarian')>=9?3:2;
 const berserker=a=>a.sheet.classLevels?.Barbarian?.subclass==='Berserker'?level(a.sheet,'Barbarian'):0;
 const heavy=a=>a.sheet.gear?.armor&&typeof Equipment!=='undefined'&&Equipment.item(a.sheet.gear.armor)?.kind==='heavy';
 function syncClass(a,o){
  if(!a||!o)return;MixedCombat.syncSuperior(o,level(a.sheet,'Monk'));const flags=CR.flags(o.effects.map(e=>e.label)),bl=level(a.sheet,'Barbarian');
  if(o.relentlessPending&&(bl<11||!raging(o)||o.hp!==0||o.death?.dead)){o.relentlessPending=false;C.syncAllyDeath(o)}if(!o.relentlessPending&&(!bl||o.hp<=0||heavy(a)||bl<15&&flags.incapacitated||o.effects.some(e=>e.label==='Bilinçsiz')))clearEffect(o,'rage');
  if(raging(o)&&berserker(a)>=6)o.effects=o.effects.filter(e=>!['Büyülenmiş','Korkmuş'].includes(e.label));
 }
 const trainedSkills=x=>x.linked?x.skills||[]:x.primalSkill?[x.primalSkill]:[];
 const trainedTools=x=>[...new Set([...(x.linked?x.tools||[]:[]),...(level(x,'Rogue')>0?['Hırsız aletleri']:[]),...(level(x,'Druid')>0?['Bitkicilik kiti']:[])])];
 function checkInfo(x,pick,ability=1){
  const [kind,...rest]=String(pick||'').split(':'),name=rest.join(':');if(kind==='skill'){const i=checkSkills.indexOf(name);if(i<0)return null;const trained=trainedSkills(x).includes(name),index=checkAbilities[i];return {name,index,trained,bonus:mod(x.scores[index])+(trained?prof(x)*(x.expertise?.includes(name)?2:1):level(x,'Bard')>=2?Math.floor(prof(x)/2):0)}}
  if(kind==='tool'&&trainedTools(x).includes(name)&&Number.isInteger(ability)&&ability>=0&&ability<6)return {name,index:ability,trained:true,bonus:mod(x.scores[ability])+prof(x)};return null;
 }
 function checkOptions(x){return [...checkSkills.map(k=>['skill:'+k,k]),...trainedTools(x).map(k=>['tool:'+k,k+' · Alet'])]}
 async function skillCheck(s,t,en,k,opt,roll){const a=en.allies[k],token=t.tokens[k],info=a?.sheet&&checkInfo(a.sheet,opt.pick,opt.ability);if(!info||!ready(s,t,en,k,opt))return null;const f=CR.flags(token.effects.map(e=>e.label)),dis=opt.dis||f.checkDis||token.effects.some(e=>e.label==='Korkmuş')||a.sheet.gear?.untrained&&[0,1].includes(info.index),result=await M.skillCheck(character(a.sheet),{...info,adv:opt.adv,dis},roll,token.name+' · '+info.name+' kontrolü'),v=allyStrokeCheck(a,result,opt.dc,opt.stroke);return v?{...v,info}:null}
 function primalBonus(a,k){const x=a?.sheet;if(!x||level(x,'Barbarian')<3||!['Akrobasi','Gözdağı','Algı','Gizlilik','Hayatta Kalma','Atletizm'].includes(k))return null;const trained=x.linked?(x.skills||[]):(x.primalSkill?[x.primalSkill]:[]);return mod(x.scores[0])+(trained.includes(k)?prof(x)*(x.expertise?.includes(k)?2:1):level(x,'Bard')>=2?Math.floor(prof(x)/2):0)}
 const strokeReady=(a,enabled)=>enabled===true&&level(a?.sheet,'Rogue')>=20&&left(a,'Rogue:stroke')>0;
 function allyStrokeCheck(a,r,dc,enabled){const v=RemainingRules.strokeResult(r,dc,strokeReady(a,enabled));if(v?.strokeUsed&&!spend(a,'Rogue:stroke'))return r;return v}
 function canAim(s,t,en,k,ctx){const a=en.allies[k],v=t.tokens[k];return ready(s,t,en,k,ctx)&&RemainingRules.canAim(character(a.sheet),v,v,{allowed:true,turnOK:ctx.turnOK,bonus:!a.bonusUsed,noMove:t.map||ctx.noMove===true})}
 function aim(s,t,en,k,ctx){if(!canAim(s,t,en,k,ctx))return false;en.allies[k].bonusUsed=true;return RemainingRules.commitAim(t.tokens[k],k)}
 async function rogueAction(s,t,en,k,mode,ctx,roll){const a=en.allies[k],v=t.tokens[k];if(!ready(s,t,en,k,ctx)||a.bonusUsed||level(a.sheet,'Rogue')<2||!RemainingRules.rogueModes.includes(mode))return null;const i=checkInfo(a.sheet,'skill:Gizlilik'),dis=CR.flags(v.effects.map(e=>e.label)).checkDis||v.effects.some(e=>e.label==='Korkmuş')||!!a.sheet.gear?.untrained||!!a.sheet.gear?.stealth,raw=mode==='hide'?await RemainingRules.planHide(character(a.sheet),{...i,dis,approved:ctx.approved},roll):null;if(mode==='hide'&&!raw)return null;const r=allyStrokeCheck(a,raw,15,ctx.stroke);a.bonusUsed=true;if(mode!=='hide'||r.total>=15)RemainingRules.rogueEffect(v,k,mode,r);else S.endHide(s,t,k);return {mode,...(r?{...r,pass:r.total>=15}:{pass:true})}}
 function basicReady(s,t,en,k,mode,ctx){const a=en.allies[k];return ready(s,t,en,k,ctx)&&(!a.acted||a.extra)&&RemainingRules.basicModes.includes(mode)&&(mode!=='hide'||ctx.approved===true)&&(mode!=='dash'||['ground','climb','fly'].includes(ctx.dashMode)&&(ctx.dashMode==='ground'||ctx.dashModes?.includes(ctx.dashMode)))}
 async function basicAction(s,t,en,k,mode,ctx,roll){if(!basicReady(s,t,en,k,mode,ctx))return null;const a=en.allies[k],v=t.tokens[k],i=checkInfo(a.sheet,'skill:Gizlilik'),dis=CR.flags(v.effects.map(e=>e.label)).checkDis||v.effects.some(e=>e.label==='Korkmuş')||!!a.sheet.gear?.untrained||!!a.sheet.gear?.stealth,raw=mode==='hide'?await RemainingRules.planHide(character(a.sheet),{...i,dis,approved:ctx.approved},roll):null;if(mode==='hide'&&!raw)return null;const r=allyStrokeCheck(a,raw,15,ctx.stroke);if(a.acted)a.extra=false;else a.acted=true;if(mode!=='hide'||r.total>=15)RemainingRules.basicEffect(v,k,mode,ctx,r);else S.endHide(s,t,k);return {mode,...(r?{...r,pass:r.total>=15}:{pass:true})}}
 function canRage(s,t,en,k,o,extend=false){const a=en.allies[k],v=t.tokens[k];return ready(s,t,en,k,o)&&!a.bonusUsed&&level(a.sheet,'Barbarian')>0&&!heavy(a)&&(extend?raging(v)&&level(a.sheet,'Barbarian')<15:!raging(v)&&left(a,'Barbarian:rage')>0)}
 function rage(s,t,en,k,o,extend=false){if(!canRage(s,t,en,k,o,extend))return false;const a=en.allies[k],v=t.tokens[k];if(!extend){const plan=o.pounce?C.pouncePlan(null,s,t,k,o.pounce,{...o,oaApproved:o.pounceApproved,fearImmune:berserker(a)>=6}):null;if(o.pounce&&(!plan||plan.threats.length&&!o.pounceApproved))return false;spend(a,'Barbarian:rage');drop(s,t,en,k);classEffect(v,k,'rage','Öfke','Fiziksel hasar direnci, Kuvvet saldırılarına ek hasar; büyü kullanılamaz.',{turns:100});if(plan)C.commitPounce(null,s,t,k,plan,{...o,oaApproved:o.pounceApproved,fearImmune:berserker(a)>=6});}a.bonusUsed=true;a.rageMaintained=true;syncClass(a,v);return true}
 function finishTurn(a,v,restore=''){if(!a||!v)return;syncClass(a,v);const cleaned=level(a.sheet,'Monk')>=10&&v.hp>0&&['Büyülenmiş','Korkmuş','Zehirlenmiş'].includes(restore)&&v.effects.some(e=>e.label===restore)?restore:'';if(cleaned)v.effects=v.effects.filter(e=>e.label!==cleaned);if(raging(v)&&level(a.sheet,'Barbarian')<15&&!a.rageMaintained)clearEffect(v,'rage');a.flurryLeft=0;return cleaned;}
 const recklessChoice=(a,o,ctx,mode)=>mode!=='reaction'&&ctx.reckless===true&&!a.attacked&&level(a.sheet,'Barbarian')>=2&&!reckless(o);
 function commitReckless(o,k){classEffect(o,k,'reckless','Pervasız saldırı','Kuvvet saldırıları avantajlı; gelen saldırılar avantajlı.',{clock:'startTarget',ticks:1})}
 const dodging=o=>hasEffect(o,'dodge')&&o.hp>0&&!CR.flags(o.effects.map(e=>e.label)).speedZero&&!CR.flags(o.effects.map(e=>e.label)).incapacitated;
 const strengthFloor=a=>level(a?.sheet,'Barbarian')>=18?a.sheet.scores[0]:undefined;
 const saveAdv=(a,o,i)=>i===1&&dodging(o)||!!a?.sheet&&(i===0&&raging(o)||i===1&&level(a.sheet,'Barbarian')>=2&&!CR.flags(o.effects.map(e=>e.label)).incapacitated);
 const evasion=a=>level(a?.sheet,'Monk')>=7||level(a?.sheet,'Rogue')>=7;
 const martial=a=>{if(level(a.sheet,'Monk')<1)return false;const g=a.sheet.gear;if(!a.sheet.linked)return ['staff','sword','dagger'].includes(a.sheet.weapon)&&a.sheet.weapon!=='sword';const w=g?.id==='unarmed'?null:Equipment.item(g?.id);return !g?.armor&&!g?.shield&&(!w||w.kind==='weapon'&&!w.props.includes('r')&&(w.simple||w.props.includes('l')))};
 function unarmed(a,force=false){const l=level(a.sheet,'Monk'),arts=martial(a),str=mod(a.sheet.scores[0]),dex=mod(a.sheet.scores[1]),ability=arts?Math.max(str,dex):str;return {id:'unarmed',name:'Silahsız vuruş',range:5,longRange:5,ability,strength:!arts||str>=dex,attack:prof(a.sheet)+ability,bonus:ability+(arts?0:1),count:arts?1:0,die:arts?(l>=17?12:l>=11?10:l>=5?8:6):1,type:force&&l>=6?'Kuvvet':'Ezici',ranged:false,light:false,finesse:false,disadv:!!a.sheet.gear?.untrained}}
 function monkWeapon(a,w){if(w.id==='unarmed')return true;if(!a.sheet.linked)return w.name===weapons.staff.name||w.name===weapons.dagger.name;const def=Equipment.item(w.id);return !!def&&def.kind==='weapon'&&!def.props.includes('r')&&(def.simple||def.props.includes('l'))}
 function stunReady(a,w,mode,ctx,turnKey){return level(a.sheet,'Monk')>=5&&ctx.stun===true&&a.stunTurn!==turnKey&&(!(mode!=='reaction'||ctx.ownTurn)||!a.stunUsed)&&monkWeapon(a,w)&&left(a,'Monk:focus')>(mode==='monk'&&ctx.monkStrike==='flurry'&&!a.flurryLeft?1:0)}
 const focusDC=a=>8+prof(a.sheet)+mod(a.sheet.scores[4]);
 function commitStun(a,target,k,turnKey,own,failed,dc){if(!spend(a,'Monk:focus'))return false;a.stunTurn=turnKey;if(own)a.stunUsed=true;const e={clock:'startCaster',ticks:1,dc};if(failed)classEffect(target,k,'stun','Sersemlemiş','Keşişin sonraki turuna kadar.',e);else{classEffect(target,k,'stun-speed','Hız yarıya indi','Keşişin sonraki turuna kadar hız yarı.',e);classEffect(target,k,'stun-opening','Sersemletici açıklık','Sonraki saldırı avantajlı.',e)}return true}
 const brutalNames={forceful:'İtici darbe · 15 ft',hamstring:'Sakatlayıcı darbe · −15 ft',staggering:'Sarsıcı darbe · kurtulma dezavantajı / fırsat saldırısı yok',sundering:'Yarıcı darbe · başka saldırgana +5'};
 function brutalOptions(l){const keys=l>=13?Object.keys(brutalNames):l>=9?['forceful','hamstring']:[],opts=[['','Kullanma'],...keys.map(x=>[x,brutalNames[x]])];if(l>=17)keys.forEach((x,i)=>keys.slice(i+1).forEach(y=>opts.push([x==='forceful'&&y==='hamstring'?'both':x+'+'+y,brutalNames[x].split(' · ')[0]+' + '+brutalNames[y].split(' · ')[0]])));return opts}
 function brutalEffects(l,choice){if(!brutalOptions(l).some(([id])=>id===choice)||!choice)return [];return choice==='both'?['forceful','hamstring']:choice.split('+')}
 function brutalReady(a,weapon,ctx,reckless,mode,dis){return reckless&&weapon.strength&&mode!=='reaction'&&!dis&&!a.brutalUsed&&brutalEffects(level(a.sheet,'Barbarian'),ctx.brutal).length>0}
 function staggering(target,k){classEffect(target,k,'stagger-save','Sarsılmış kurtulma','Bir sonraki kurtulma dezavantajlı.');classEffect(target,k,'stagger-oa','Fırsat saldırısı yok','Barbarın sonraki turuna kadar.',{clock:'startCaster',ticks:1})}
 function sundering(target,k){classEffect(target,k,'sundering','Açık savunma','Barbarın sonraki turuna kadar başka yaratığın ilk saldırı zarı +5.',{clock:'startCaster',ticks:1,value:5})}
 function hamstring(target,k){clearEffect(target,'hamstring');classEffect(target,k,'hamstring','Hız azaldı','−15 ft; yalnız en son uygulama geçerli.',{clock:'startCaster',ticks:1,value:15})}
 function canDeflect(s,t,en,k,type){return reactionReady(s,t,en,k)&&level(en.allies[k].sheet,'Monk')>=3&&(level(en.allies[k].sheet,'Monk')>=13||['Ezici','Delici','Kesici'].includes(type))}
 async function deflect(a,raw,roll,name){const z=await C.roll(roll,10,1,name+' · Saldırı saptırma');if(!z)return null;return Math.max(0,raw-Math.max(0,z[0]+mod(a.sheet.scores[1])+level(a.sheet,'Monk')))}
 const artsDie=a=>{const l=level(a.sheet,'Monk');return l>=17?12:l>=11?10:l>=5?8:6};
 const openHand=a=>a?.sheet.classLevels?.Monk?.subclass==='Warrior of the Open Hand'?level(a.sheet,'Monk'):0;
 function openHandChoice(a,ctx,mode){return openHand(a)>=3&&mode==='monk'&&ctx.monkStrike==='flurry'&&['addle','push','topple'].includes(ctx.openHand)?ctx.openHand:''}
 async function enemySave(target,ability,dc,bonus,roll,name,skipStagger=false){const f=CR.flags(target.effects.map(e=>e.label)),staggerUsed=!skipStagger&&S.staggered(target);if(f.autoStrDexFail&&[0,1].includes(ability))return {dc,total:null,failed:true,automatic:true,staggerUsed};const dis=staggerUsed||ability===1&&f.dexSaveDis,adv=ability===1&&dodging(target),z=await C.roll(roll,20,adv!==dis?2:1,name);if(!z)return null;const b=await R.bless(target,roll);if(b===null)return null;const total=(adv&&!dis?Math.max(...z):dis&&!adv?Math.min(...z):z[0])+(bonus||0)+b;return {dc,total,failed:total<dc,automatic:false,staggerUsed}}
 async function planRedirect(s,t,en,k,ctx,roll){const a=en.allies[k],o=t.tokens[k],i=ctx.redirectTarget;if(!Number.isInteger(i)||i<0||i>=s.targets.length||!t.map||!left(a,'Monk:focus')||!s.targets[i]?.hp||o.effects.some(e=>e.label==='Kör'))return {used:false};
  const target=s.targets[i],pos=ctx.sourceIndex===i&&ctx.sourcePos?ctx.sourcePos:t.tokens['enemy'+i]?.pos;if(!pos||CR.flags(target.effects.map(e=>e.label)).invisible||target.effects.some(e=>e.label==='Sürgünde')||C.dist(o.pos,pos)>(ctx.melee?5:60)||!C.lineOfSight(t,o.pos,pos))return {used:false};
  const dc=focusDC(a),save=await enemySave(target,1,dc,ctx.enemySave?.(i)||0,roll,o.name+' · Saptırma yönlendirme / Çeviklik');if(!save)return null;let raw=0;
  if(save.failed){const z=await C.roll(roll,artsDie(a),2,o.name+' · Saptırma yönlendirme hasarı');if(!z)return null;raw=Math.max(0,z[0]+z[1]+mod(a.sheet.scores[1]))}
  return {used:true,target:i,type:ctx.type,damage:ctx.damage?ctx.damage(i,raw,ctx.type):raw,...save}
 }
 function commitRedirect(s,a,plan){if(!plan?.used||!spend(a,'Monk:focus'))return false;const t=s.targets[plan.target];t.hp=Math.max(0,t.hp-plan.damage);if(plan.staggerUsed)S.consumeStagger(t);return true}
 function canWholeness(s,t,en,k,ctx){const a=en.allies[k],v=t.tokens[k];return ready(s,t,en,k,ctx)&&openHand(a)>=6&&!a.bonusUsed&&left(a,'Monk:wholeness')>0&&v.hp<v.max&&!v.effects.some(e=>e.label==='İyileşme engeli')}
 async function wholeness(s,t,en,k,ctx,roll){if(!canWholeness(s,t,en,k,ctx))return null;const a=en.allies[k],v=t.tokens[k],z=await C.roll(roll,artsDie(a),1,v.name+' · Beden bütünlüğü');if(!z)return null;const healed=C.healCreature(s,t,k,ctx.maxHP,Math.max(1,z[0]+mod(a.sheet.scores[4])));if(!healed)return null;spend(a,'Monk:wholeness');a.bonusUsed=true;return {healed,roll:z[0]}}
 function slowFallReady(s,t,en,k){const a=en.allies[k],o=t.tokens[k];return !!a&&a.profile==='custom'&&level(a.sheet,'Monk')>=4&&!a.reactionUsed&&o.hp>0&&!o.death?.dead&&!CR.flags(o.effects.map(e=>e.label)).incapacitated}
 function canMonkStrike(s,t,en,k,ctx){const a=en.allies[k];if(!ready(s,t,en,k,ctx))return false;const l=level(a.sheet,'Monk');if(ctx.monkStrike==='martial')return martial(a)&&!a.bonusUsed&&!a.flurryLeft;return ctx.monkStrike==='flurry'&&l>=2&&(a.flurryLeft>0||!a.bonusUsed&&left(a,'Monk:focus')>0)}
 function commitMonkStrike(a,kind){if(kind==='flurry'){if(a.flurryLeft>0)a.flurryLeft--;else{spend(a,'Monk:focus');a.flurryLeft=level(a.sheet,'Monk')>=10?2:1;a.bonusUsed=true}}else a.bonusUsed=true}
 function canMonkMove(s,t,en,k,ctx,kind,focus){const a=en.allies[k];return ready(s,t,en,k,ctx)&&level(a.sheet,'Monk')>=2&&!a.bonusUsed&&['patient','wind'].includes(kind)&&(!focus||left(a,'Monk:focus')>0)}
 async function monkMove(s,t,en,k,ctx,kind,focus,roll){if(!canMonkMove(s,t,en,k,ctx,kind,focus))return null;const a=en.allies[k],v=t.tokens[k],l=level(a.sheet,'Monk'),carry=kind==='wind'&&focus&&ctx.carry||'';if(carry&&!C.canWindCarry(null,s,t,k,carry,ctx.carryApproved))return null;let temp=0;if(kind==='patient'&&focus&&l>=10){const d=l>=17?12:l>=11?10:8,z=await C.roll(roll,d,2,v.name+' · Sabırlı savunma');if(!z)return null;temp=z.reduce((n,v)=>n+v,0)}
  if(focus)spend(a,'Monk:focus');a.bonusUsed=true;
  if(kind==='patient'||focus)classEffect(v,k,'disengage','Güvenli çekilme','Bu tur gönüllü hareket fırsat saldırısı tetiklemez (ZE).',{clock:'endCaster',ticks:1});
  if(kind==='patient'&&focus)classEffect(v,k,'dodge','Sıyrılma','Görülebilen saldırgan dezavantajlı; Çeviklik kurtulması avantajlı.',{clock:'startTarget',ticks:1});
  if(kind==='wind'){classEffect(v,k,'dash','Atılma','Bu tur ek hareket bütçesi.',{clock:'endCaster',ticks:1});if(focus)classEffect(v,k,'wind-jump','Rüzgâr sıçraması','Bu tur sıçrama mesafesi iki kat.',{clock:'endCaster',ticks:1})}if(carry)C.setWindCarry(null,s,t,k,carry,ctx.carryApproved);if(temp)v.temp=Math.max(v.temp,temp);return {temp,kind,focus,...(carry?{carry}:{})}
 }
 function smiteOptions(a,o){if(level(a.sheet,'Paladin')<2||a.bonusUsed||raging(o)||a.sheet.gear?.untrained)return [];const m=casting(a.sheet);return [...(!a.smiteFree?[{key:'free:1',kind:'free',degree:1}]:[]),...m.regular.flatMap((v,i)=>v>a.regular[i]?[{key:'regular:'+(i+1),kind:'regular',degree:i+1}]:[]),...(m.pact.count>a.pact?[{key:'pact:'+m.pact.level,kind:'pact',degree:m.pact.level}]:[])]}
 function commitSmite(a,v){if(!v)return;if(v.kind==='free')a.smiteFree=true;else if(v.kind==='regular')a.regular[v.degree-1]++;else a.pact++;a.bonusUsed=true}

 function auto(s,t,en,k,db,ctx){
  const a=en.allies[k];if(a?.profile!=='custom'||!t.map)return null;const choices=[];
  for(const entry of entries(a.sheet,db)){const {id,d,cl}=entry;const opt=options(a,d,cl)[0];if(!opt)continue;
   for(const target of targets(s,t,d)){const cfg={...ctx,target,slot:opt.degree,kind:opt.kind,source:cl};if(valid(s,t,en,k,d,cfg))continue;const to=token(s,t,target),max=target==='self'?ctx.maxHP:to.max,dist=C.dist(t.tokens[k].pos,t.tokens[target].pos);
    let rank=0;if(d.id==='Spare the Dying'&&C.dying(to))rank=120;else if(isHeal(d)&&to.hp<max/2)rank=100+(1-to.hp/max)*20;else if(enemy(target)&&d.id==='Magic Missile'&&to.hp<=12&&!to.effects.some(e=>e.spell==='Shield'))rank=85;else if(enemy(target)&&d.level===0)rank=60;else if(enemy(target)&&d.attack)rank=45;else if(enemy(target)&&d.save!==undefined&&!d.conc)rank=40;if(d.id==='Mass Healing Word'&&isHeal(d)&&rank){const others=targets(s,t,d).filter(id=>id!==target).filter(id=>{const v=token(s,t,id),max=id==='self'?ctx.maxHP:v.max;return v.hp<max/2&&!valid(s,t,en,k,d,{...cfg,target:id})});cfg.targets=[target,...others].slice(0,multiLimit(d,opt.degree));rank+=10*(cfg.targets.length-1)}if(rank)choices.push({d,cfg,rank:rank-dist/100})}
  }return choices.sort((a,b)=>b.rank-a.rank)[0]||null
 }
 return {basicReady,basicAction,spend,strokeReady,allyStrokeCheck,canAim,aim,rogueAction,checkOptions,checkInfo,skillCheck,trainedSkills,trainedTools,primalBonus,strengthFloor,brutalOptions,brutalEffects,staggering,sundering,artsDie,openHand,openHandChoice,enemySave,planRedirect,commitRedirect,canWholeness,wholeness,monkWeapon,stunReady,focusDC,commitStun,brutalReady,hamstring,canDeflect,deflect,slowFallReady,itemChoice,itemBonus,evasion,level,classEffect,hasEffect,clearEffect,raging,reckless,rageBonus,berserker,syncClass,canRage,rage,finishTurn,recklessChoice,commitReckless,dodging,saveAdv,martial,unarmed,canMonkStrike,commitMonkStrike,canMonkMove,monkMove,smiteOptions,commitSmite,supported,castAbility,weapons,sheet,fromCharacter,character,profile,casting,saving,permitted,sources,entries,available,state,options,multiLimit,targets,configure,valid,cast,drop,sync,concentration,next,rest,auto,left,ammoLeft,attacks,wind,hands,preserve,surge,ready,vex,sap,consumeVex,consumeSap,masteryEffect,offhands,lightWeapon,canLight,reactionReady,canDodge,defenseOptions,shieldChoice,shield};
})();

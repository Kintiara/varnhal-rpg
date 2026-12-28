'use strict';
// Costly material inventory and non-combat spell ledger. SRD 5.2.1 rules, original Turkish wording.
// Effects requiring a world/scene interpretation are recorded only after GM confirmation.
const MagicMaterials=(()=>{
 const items={incense:{name:'Yanan tütsü',gp:10,consumed:true},holyWater:{name:'Kutsal su',gp:25,consumed:true},dragonEngraving:{name:'Ejderha kabartmalı nesne',gp:500,consumed:false},pearl:{name:'İnci',gp:100,consumed:false},oracleTokens:{name:'Kehanet araçları',gp:25,consumed:false},clairFocus:{name:'Uzaktan algı odak nesnesi',gp:100,consumed:false},diamondDust:{name:'Elmas tozu',gp:25,consumed:true},divineIncense:{name:'İlahi danışma tütsüsü',gp:25,consumed:true},scryFocus:{name:'Gözetleme odak nesnesi',gp:1000,consumed:false},mushroomPowder:{name:'Mantar tozu',gp:25,consumed:true}};
 const bySpell={'Find Familiar':'incense','Protection from Evil and Good':'holyWater','Summon Dragon':'dragonEngraving','Identify':'pearl','Augury':'oracleTokens','Clairvoyance':'clairFocus','Nondetection':'diamondDust','Divination':'divineIncense','Scrying':'scryFocus','True Seeing':'mushroomPowder'};
 const state=c=>Object.fromEntries(Object.keys(items).map(k=>[k,Math.max(0,Math.min(999,Math.trunc(Number(c.magicComponents?.[k])||0)))]));
 function grant(c,key,n){if(!Object.hasOwn(items,key)||!Number.isInteger(n)||n===0)return false;const x=state(c);if(x[key]+n<0||x[key]+n>999)return false;x[key]+=n;c.magicComponents=x;return true}
 function ready(c,id,exempt=false){const k=bySpell[id];return exempt||!k||state(c)[k]>0}
 function consume(c,id,exempt=false){if(!ready(c,id,exempt))return false;const k=bySpell[id];return !k||exempt||!items[k].consumed||grant(c,k,-1)}
 return {items,bySpell,state,grant,ready,consume};
})();
const FieldMagic=(()=>{
 const specs={
 "Mage Armor":{minutes:480,cast:0,portable:true},"Longstrider":{minutes:60,cast:0,portable:true},
 "Animal Friendship":{minutes:1440,cast:0},"Charm Person":{minutes:60,cast:0},"Misty Step":{minutes:0,cast:0},"Expeditious Retreat":{minutes:10,cast:0},"Fly":{minutes:10,cast:0},
 "Alarm":{minutes:480,cast:1},
 "Comprehend Languages":{minutes:60,cast:0},
 "Identify":{minutes:0,cast:1},
 "Detect Poison and Disease":{minutes:10,cast:0},
 "Purify Food and Drink":{minutes:0,cast:0},
 "Augury":{minutes:0,cast:1},
 "Darkvision":{minutes:480,cast:0},
 "Locate Object":{minutes:10,cast:0},
 "See Invisibility":{minutes:60,cast:0},
 "Clairvoyance":{minutes:10,cast:10},
 "Nondetection":{minutes:480,cast:0},
 "Speak with Dead":{minutes:10,cast:0},
 "Speak with Plants":{minutes:10,cast:0},
 "Sending":{minutes:0,cast:0},
 "Tongues":{minutes:60,cast:0},
 "Water Breathing":{minutes:1440,cast:0},
 "Water Walk":{minutes:60,cast:0},
 "Divination":{minutes:0,cast:0},
 "Scrying":{minutes:10,cast:10},
 "True Seeing":{minutes:60,cast:0},
 "Invisibility":{minutes:60,cast:0},
 'Produce Flame':{minutes:10,cast:0},'Light':{minutes:60,cast:0},'Mage Hand':{minutes:1,cast:0},'Minor Illusion':{minutes:1,cast:0},'Prestidigitation':{minutes:60,cast:0},
 'Dancing Lights':{minutes:1,cast:0},'Thaumaturgy':{minutes:1,cast:0},'Druidcraft':{minutes:0,cast:0},'Mending':{minutes:0,cast:1},
 'Guidance':{minutes:1,cast:0},'Resistance':{minutes:1,cast:0},'Detect Magic':{minutes:10,cast:0},'Find Familiar':{minutes:0,cast:60},
 'Speak with Animals':{minutes:10,cast:0},'Disguise Self':{minutes:60,cast:0},'Teleport':{minutes:0,cast:0},
 'Protection from Evil and Good':{minutes:10,cast:0}
 };
 const supported=id=>Object.hasOwn(specs,id);
 const str=(x,n=500)=>typeof x==='string'?x.trim().slice(0,n):'';
 function entries(c,db,bonus){
  return MixedCombat.views(c).flatMap(v=>{
   const isW=v.class==='Wizard',cap=SpellPreparation.capacity(v),max=Multiclass.casting(c).knownMax[v.class]||0,extra=[...new Set([...(bonus?.(v)||[]),...(typeof CampaignPreparation!=='undefined'?CampaignPreparation.always(c,v,db):[]),...(isW&&Array.isArray(c.mixedCombat?.mastery?.prepared)?c.mixedCombat.mastery.prepared:[])])],ids=[...new Set([...SpellPreparation.raw(c,v),...extra,...(isW?SpellPreparation.books(c,v,db,(Array.isArray(c.mixedCombat?.mastery?.book)?c.mixedCombat.mastery.book:[]).filter(x=>x&&typeof x.id==='string').map(x=>x.id)):[])])];
   return ids.flatMap(id=>{const d=db[id],prepared=SpellPreparation.raw(c,v).includes(id)||extra.includes(id);return supported(id)&&d&&d.level<=max&&(SpellPreparation.schoolAllowed(v,d)||extra.includes(id))&&(prepared||isW&&d.ritual)?[{key:v.class+':'+id,id,cl:v.class,prepared,ritual:!!d.ritual&&(prepared||isW),d}]:[]})
  })
 }
 function modes(c,s,entry){if(!entry)return [];const d=entry.d;if(!d.level)return entry.prepared?[{key:'cantrip:0',label:'Basit büyü'}]:[];return [...(entry.prepared?MixedCombat.slots(c,s,d.level).map(x=>({key:x.kind+':'+x.degree,label:(x.kind==='pact'?'Antlaşma ':'Ortak ')+x.degree+'. derece · '+x.left})):[]),...(entry.ritual?[{key:'ritual:0',label:'Ritüel · +10 dk'}]:[])]}
 function remaining(row,clock,seconds=0){
  const offset=Number.isInteger(row.endSeconds)&&row.endSeconds>=0&&row.endSeconds<60?row.endSeconds:0;
  return Math.max(0,(row.end-clock)*60+offset-seconds)
 }
 function state(c,clock,seconds=0){const data=c.fieldMagic||{};return {rows:(Array.isArray(data.rows)?data.rows:[]).filter(r=>supported(r.id)&&Number.isSafeInteger(r.end)&&remaining(r,clock,seconds)>0&&typeof r.note==='string').slice(-30).map(r=>({...r})),familiar:str(data.familiar,100)}}
 function flameRounds(c,g){
  const row=state(c,g.clock,g.seconds).rows.find(r=>r.id==='Produce Flame');
  return row?Math.min(100,Math.ceil(remaining(row,g.clock,g.seconds)/6)):0
 }
 function captureFlame(c,en,at){
  // Keep the original absolute expiry unless the caster actually lit a new flame.
  if(!en?.flameRecast||!Number.isInteger(en.flameRounds)||en.flameRounds<0||en.flameRounds>100)return;
  const f=state(c,Math.floor(at/60),at%60),end=at+(en.flameRounds-1)*6;
  f.rows=f.rows.filter(r=>r.id!=='Produce Flame');
  if(end>at)f.rows.push({id:'Produce Flame',name:'Alev oluştur',note:'Savaşta yakıldı.',start:Math.floor((end-600)/60),end:Math.floor(end/60),endSeconds:end%60,conc:false});
  c.fieldMagic=f
 }
 function moveLight(g,c,carrier){
  if(g.archived||g.encounter||!g.party.some(m=>m.character===c)||carrier!==''&&!Campaign.getMember(g,carrier))return false;
  const f=state(c,g.clock,g.seconds),row=f.rows.find(r=>r.id==='Light');
  if(!row)return false;
  row.carrier=carrier;c.fieldMagic=f;
  Campaign.log(g,'büyü','Işık · '+(Campaign.getMember(g,carrier)?.character.name||'Eşya grupta taşınmıyor'),c.name);
  return true
 }
 function cast(g,c,entry,method,note,approved,maxHP,success=true,targetIds=null,carrier=''){
  if(g.archived||g.encounter||!g.party.some(m=>m.character===c)||!approved||!entry||!supported(entry.id)||!str(note))return {error:'ZE onayı, büyü ve sahne açıklaması gerekli.'};
  const d=entry.d,sp=specs[d.id],s=MixedCombat.state(c,maxHP),mode=modes(c,s,entry).find(x=>x.key===method),duration=sp.cast+(method==='ritual:0'?10:0);
  if(!mode||c.equipment&&typeof Equipment!=='undefined'&&Equipment.stats(c,c.equipment).untrained||s.hp<=0||s.death?.dead||CombatRules.flags([...s.manual,...s.effects.map(e=>e.label)]).incapacitated)return {error:'Hazırlanmış büyü, uygun hak ve bilinci açık büyücü gerekli.'};
  if(!MagicMaterials.ready(c,d.id))return {error:'Gerekli değerli malzeme yok: '+MagicMaterials.items[MagicMaterials.bySpell[d.id]].name};
  if(g.clock+duration>10_000_000)return {error:'Oyun saati sınırı aşıldı.'};
  const [kind,degree]=method.split(':');
  if(d.id==='Light'&&carrier!==''&&!Campaign.getMember(g,carrier))return {error:'Geçerli bir taşıyıcı seç.'};
  let portable=[];
  if(sp.portable){const own=g.party.find(m=>m.character===c),keys=Array.isArray(targetIds)?targetIds:own?[own.id]:[],limit=d.id==='Longstrider'?Number(degree):1;
   if(!keys.length||keys.length>limit||keys.length!==new Set(keys).size||keys.some(id=>!CampaignEffects.validTarget(g,id,d.id)))return {error:'Geçerli, istekli hedefler gerekli. Büyü zırhı zırh giyene uygulanamaz.'};
   portable=keys.map(id=>Campaign.getMember(g,id));
  }
  if(d.level&&kind!=='ritual'&&!MixedCombat.spendSlot(c,s,kind,Number(degree),d.level))return {error:'Büyü hakkı yok.'};
  // All checks complete: only this branch mutates the campaign's isolated hero.
  if(d.conc||duration>0){MixedCombat.drop(s);if(d.conc&&success)s.conc=d.id}
  const before=g.clock*60+(g.seconds||0);MagicMaterials.consume(c,d.id);g.clock+=duration;Campaign.expireTorches(g,before);if(c.campRest){c.campRest.prepAt=null;c.campRest.lastRestStamp=null;}
  const oldField=c.fieldMagic?.rows||[],f=state(c,g.clock,g.seconds);if(!d.conc&&oldField.some(r=>r.conc&&r.id===s.conc&&!f.rows.some(x=>x.id===r.id))){s.conc='';s.pending=0}if(d.conc||duration>0)f.rows=f.rows.filter(r=>!r.conc);if(sp.minutes&&success&&!sp.portable)f.rows=[...f.rows.filter(r=>r.id!==d.id),{id:d.id,name:d.tr,note:str(note),start:g.clock,end:g.clock+sp.minutes,endSeconds:g.seconds||0,conc:!!d.conc}];
  if(d.id==='Light'&&success)f.rows.at(-1).carrier=carrier;
  if(d.id==='Find Familiar'&&success)f.familiar=str(note,100);
  c.fieldMagic=f;c.mixedCombat={...(c.mixedCombat||{}),...s};if(success)for(const m of portable)CampaignEffects.apply(g,m.character,d.id);for(const m of g.party){expire(g,m.character);if(typeof CampaignEffects!=='undefined')CampaignEffects.expire(g,m.character);if(typeof CampaignRecharge!=='undefined')CampaignRecharge.advance(g,m.character,before)}
  Campaign.log(g,'büyü',d.tr+' · '+mode.label+(duration?' · '+duration+' dk':'')+(sp.minutes&&success?' · süre '+sp.minutes+' dk':'')+(!success?' · Etki oluşmadı; bedel harcandı':'')+(portable.length?' · Hedefler: '+portable.map(m=>m.character.name).join(', '):'')+' · ZE: '+str(note),c.name);
  return {ok:true,duration,ends:sp.minutes&&success?g.clock+sp.minutes:null}
 }
 function expire(g,c,endConc=false){if(!c.fieldMagic)return;const previous=Array.isArray(c.fieldMagic.rows)?c.fieldMagic.rows:[],f=state(c,g.clock,g.seconds);if(endConc)f.rows=f.rows.filter(r=>!r.conc);const lost=previous.find(r=>r.conc&&!f.rows.some(x=>x.id===r.id));if(lost&&c.mixedCombat?.conc===lost.id){c.mixedCombat.conc='';c.mixedCombat.pending=0}c.fieldMagic=f}
 function drop(g,c){const f=state(c,g.clock,g.seconds);if(!f.rows.some(r=>r.conc))return false;expire(g,c,true);Campaign.log(g,'büyü','Keşif konsantrasyonu sona erdi.',c.name);return true}
 return {moveLight,flameRounds,captureFlame,specs,supported,entries,modes,state,remaining,cast,drop,expire};
})();

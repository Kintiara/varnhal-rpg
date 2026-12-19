'use strict';
// Varnhal support spells: transactional casts and caster-clock duration tracking.
const SupportMagic=(()=>{
 const C=Completion,B=MixedCombat,S=SpellCombat,E=Encounter;
 const buffs={
  'Invisibility':{label:'Görünmez',note:'Saldırı, hasar verme veya büyü kullanımı ile sona erer',turns:600,range:5,conc:true,limit:n=>n-1},
  'Bless':{label:'Kutsanmış',note:'Saldırı ve kurtulmaya Z4',turns:10,range:30,conc:true,limit:n=>n+2},
  'Shield of Faith':{label:'İnanç kalkanı',note:'+2 ZS',turns:100,range:60,conc:true,limit:()=>1},
  'Longstrider':{label:'Uzun adım',note:'+10 ft hareket hızı',turns:600,range:5,limit:n=>n},
  'Fly':{label:'Uçuyor',note:'60 ft uçuş hızı',turns:100,range:5,conc:true,limit:n=>n-2},
  'Greater Invisibility':{label:'Görünmez',note:'Saldırıyla sona ermez',turns:10,range:5,conc:true,limit:()=>1}
 };
 const instant=['Spare the Dying','Lesser Restoration','Misty Step','Goodberry'],cleanse=['Kör','Sağır','Felçli','Zehirlenmiş'];
 const supported=d=>!!d&&(Object.hasOwn(buffs,d.id)||instant.includes(d.id));
 const limit=(id,n)=>buffs[id]?.limit(Math.max(1,n||1))||1;
 const effects=(s,t,k)=>k==='self'?s.effects:t.tokens[k]?.effects||[];
 const setEffects=(s,t,k,v)=>{if(k==='self')s.effects=v;else if(t.tokens[k])t.tokens[k].effects=v};
 const own=(e,id)=>e.spell===id&&e.source==='self';
 const has=(s,t,k,id)=>effects(s,t,k).some(e=>own(e,id));
 function state(o,s,t){
  const rows=[],keys=['self',...C.allyKeys(t)];
  for(const r of Array.isArray(o?.rows)?o.rows:[])if(Object.hasOwn(buffs,r?.id)&&keys.includes(r.key)&&Number.isInteger(r.turns)&&r.turns>0&&r.turns<=buffs[r.id].turns&&!rows.some(x=>x.id===r.id&&x.key===r.key))rows.push({...r});
  // Migrate previously cast support effects without extending their known durations.
  for(const k of keys)for(const e of effects(s,t,k))if(e.source==='self'&&buffs[e.spell]&&(!e.conc||s.conc===e.spell)&&!rows.some(r=>r.id===e.spell&&r.key===k)){rows.push({id:e.spell,key:k,turns:e.turns>0?Math.min(e.turns,buffs[e.spell].turns):buffs[e.spell].turns});e.turns=0}
  const berries=(Array.isArray(o?.berries)?o.berries:[]).filter(x=>Number.isInteger(x?.count)&&x.count>0&&x.count<=10&&Number.isInteger(x.turns)&&x.turns>0&&x.turns<=14400).map(x=>({...x}));
  return {rows,berries};
 }
 const count=st=>st.berries.reduce((n,b)=>n+b.count,0);
 const airborne=(s,t)=>['self',...C.allyKeys(t)].some(k=>t.tokens[k].pos[2]>0&&has(s,t,k,'Fly'));
 function sync(c,s,t,en,st,ctx={}){
  // Scroll and older spell paths can create an untracked support effect.
  for(const k of ['self',...C.allyKeys(t)])for(const e of effects(s,t,k))if(e.source==='self'&&Object.hasOwn(buffs,e.spell)&&(!e.conc||s.conc===e.spell)&&!st.rows.some(r=>r.id===e.spell&&r.key===k)){st.rows.push({id:e.spell,key:k,turns:e.turns>0?Math.min(e.turns,buffs[e.spell].turns):buffs[e.spell].turns});e.turns=0}
  st.rows=st.rows.filter(r=>{
   const b=buffs[r.id],valid=r.turns>0&&has(s,t,r.key,r.id)&&(!b.conc||s.conc===r.id);
   if(valid)return true;
   setEffects(s,t,r.key,effects(s,t,r.key).filter(e=>!own(e,r.id)));
   if(r.id==='Fly'&&t.tokens[r.key]?.pos[2]>0){
    if(r.key==='self'){if(!C.speed(c,t,'self',{...ctx,flight:false}).fly)t.fallPending=t.tokens.self.pos[2]*5}
    else if(!C.speed(c,t,r.key,ctx).fly)E.markFall(t,en,r.key);
   }return false;
  });
  for(const r of st.rows.filter(x=>x.id==='Fly')){
   const k=r.key,labels=[...effects(s,t,k).map(e=>e.label),...(k==='self'?s.manual:[])];
   if(t.tokens[k].pos[2]>0&&(CombatRules.flags(labels).speedZero||labels.includes('Yere düşmüş')||(k==='self'?s.hp:t.tokens[k].hp)<=0)){
    if(k==='self')t.fallPending=t.tokens.self.pos[2]*5;else E.markFall(t,en,k);
   }
  }
  if(Object.hasOwn(buffs,s.conc)&&buffs[s.conc].conc&&!st.rows.some(r=>r.id===s.conc))B.drop(s);
 }
 function advance(c,s,t,en,st,n=1,ctx={}){
  st.rows.forEach(r=>r.turns-=n);st.berries=st.berries.map(b=>({...b,turns:b.turns-n})).filter(b=>b.turns>0);sync(c,s,t,en,st,ctx);
 }
 function cast(c,s,t,en,st,d,o={}){
  if(!supported(d)||s.hp<=0)return {error:'Büyü kullanılamıyor.'};
  const bonus=/bonus/i.test(d.time),id=d.id,b=buffs[id],slot=o.slot||0,keys=[...new Set(o.keys||[])],legal=['self',...C.allyKeys(t)];
  if(bonus?!s.bonus:!s.action&&!s.extra)return {error:'Uygun eylem yok.'};
  if(d.level&&(!Number.isInteger(slot)||slot<d.level||!o.free&&!B.slots(c,s,d.level).some(x=>x.kind===o.kind&&x.degree===slot)))return {error:'Uygun büyü hakkı seç.'};
  if(id==='Misty Step'){
   if(!C.teleport(t,'self',o.position,30))return {error:'30 ft içinde görülen boş bir zemin karesi seç.'};
  }else if(id!=='Goodberry'){
   const range=b?.range??(id==='Spare the Dying'?15*2**(c.level>=17?3:c.level>=11?2:c.level>=5?1:0):5);
   if(!keys.length||keys.length>limit(id,slot)||keys.some(k=>!legal.includes(k)||!C.healable(t,k,range)||k!=='self'&&!t.map&&!o.approved))return {error:'Hedef sayısı, menzil veya görüş uygun değil; hak harcanmadı.'};
   if(id==='Spare the Dying'&&(keys[0]==='self'||!C.dying(t.tokens[keys[0]])))return {error:'Ölüm kurtulması yapan, 0 SP’de canlı bir müttefik seç.'};
   if(id==='Lesser Restoration'&&(!cleanse.includes(o.cleanse)||!effects(s,t,keys[0]).some(e=>e.label===o.cleanse)&&!(keys[0]==='self'&&s.manual.includes(o.cleanse))))return {error:'Hedefte kaldırılacak uygun bir durum seç.'};
   if(id==='Fly'&&(!t.map||keys.some(k=>k!=='self'&&t.tokens[k].hp<=0)))return {error:'Uçuş için harita ve bilinci açık hedef gerekir.'};
  }
  if(d.level&&!o.free&&!B.spendSlot(c,s,o.kind,slot,d.level))return {error:'Büyü hakkı yok.'};
  if(bonus)C.bonus(s);else B.useAction(s);S.reveal(s,t,'self');
  if(b?.conc){B.drop(s);s.conc=id}
  if(b){
   for(const k of keys){setEffects(s,t,k,S.add(effects(s,t,k),{label:b.label,spell:id,source:'self',note:b.note,turns:0,conc:!!b.conc,dc:10}));st.rows=st.rows.filter(r=>r.key!==k||r.id!==id);st.rows.push({id,key:k,turns:b.turns})}
  }else if(id==='Misty Step')C.relocate(t,'self',o.position,30);
  else if(id==='Goodberry')st.berries.push({count:10,turns:14400});
  else if(id==='Spare the Dying'){const a=t.tokens[keys[0]];a.death={...C.freshDeath(),stable:true};C.syncAllyDeath(a)}
  else if(id==='Lesser Restoration'){const k=keys[0];setEffects(s,t,k,effects(s,t,k).filter(e=>e.label!==o.cleanse));if(k==='self')s.manual=s.manual.filter(x=>x!==o.cleanse)}
  sync(c,s,t,en,st,o.ctx);
  const names=keys.map(k=>k==='self'?'Kendim':t.tokens[k]?.name).join(', ');
  return {log:d.tr+' · '+(b?names+' · '+b.note+' · '+b.turns+' tur':id==='Misty Step'?'Işınlanma tamamlandı':id==='Goodberry'?'10 yemiş oluşturuldu · 24 saat':id==='Spare the Dying'?names+' dengelendi; 0 SP':names+' · '+o.cleanse+' kaldırıldı')};
 }
 function eat(s,t,st,maxHP){
  if(!s.bonus||s.hp<=0||s.hp>=maxHP||!count(st)||s.manual.includes('İyileşme engeli')||s.effects.some(e=>e.label==='İyileşme engeli'))return false;
  const b=st.berries.reduce((a,v)=>!a||v.turns<a.turns?v:a,null);
  if(!C.healCreature(s,t,'self',maxHP,1))return false;
  C.bonus(s);b.count--;st.berries=st.berries.filter(x=>x.count>0);return true;
 }
 return {buffs,cleanse,supported,limit,state,count,airborne,sync,advance,cast,eat};
})();

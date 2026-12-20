'use strict';
// Campaign-only post-rest spell preparation and found Wizard spell transcription.
const CampaignPreparation=(()=>{
 const P=SpellPreparation,M=Multiclass,B=MixedCombat;
 const list=a=>Array.isArray(a)?a.filter(x=>typeof x==='string'):[];
 const unique=a=>[...new Set(a)];
 const stamp=g=>g.clock*60+(g.seconds||0);
 const member=(g,id)=>!g.archived&&!g.encounter?Campaign.getMember(g,id):null;
 const wizardBook=(c,v,db)=>P.books(c,v,db,(Array.isArray(c.mixedCombat?.mastery?.book)?c.mixedCombat.mastery.book:[]).map(x=>x.id));
 function always(c,v,db){
  const out=[...Subclasses.spells(v),...Completion.extraSpells(c,{...(c.mixedCombat?.completion||{}),lore:Array.isArray(c.mixedCombat?.completion?.lore)?c.mixedCombat.completion.lore:[]},v,db)];
  if(v.class==='Bard'&&v.level>=20)out.push('Power Word Heal','Power Word Kill');
  if(v.class==='Ranger')out.push('Hunter’s Mark');
  if(v.class==='Paladin'&&v.level>=2)out.push('Divine Smite');
  if(v.class==='Rogue'&&P.capacity(v).school==='Wizard')out.push('Mage Hand');
  if(v.class==='Warlock'&&v.progression?.subclass==='Celestial Patron'&&v.level>=3)out.push('Light','Sacred Flame');
  return unique(out.filter(id=>db[id]));
 }
 function eligible(g,c,cl){return !g.archived&&!g.encounter&&c.campRest?.prepAt===stamp(g)&&!c.campRest?.prepUsed?.[cl]}
 function describe(g,c,cl,db){
  const v=B.view(c,cl);if(!v)return null;
  const cap=P.capacity(v),free=always(c,v,db),max=M.casting(c).knownMax[cl]||0,book=cl==='Wizard'?wizardBook(c,v,db):[];
  const raw=unique([...P.raw(c,v),...(cl==='Wizard'?list(c.mixedCombat?.mastery?.prepared):[])]),
    current=raw.filter(id=>db[id]&&!free.includes(id)),
    can=current.filter(id=>db[id].level===0),prepared=current.filter(id=>db[id].level>0);
  const choices=Object.values(db).filter(d=>P.schoolAllowed(v,d)&&d.level<=max&&!free.includes(d.id)&&(d.level===0?cap.can>0:cap.prepared>0&&(cl!=='Wizard'||book.includes(d.id))));
  return {v,cap,free,max,book,can,prepared,choices,open:cap.prepared>0&&cap.timing!=='level'&&eligible(g,c,cl)}
 }
 const diff=(a,b)=>a.filter(x=>!b.includes(x));
 function prepare(g,id,cl,picks,db,approved){
  const m=member(g,id),c=m?.character,p=c&&describe(g,c,cl,db);
  if(!p?.open||!approved)return {error:'Yalnız uzun dinlenme biter bitmez, uygun sınıfta ve ZE onayıyla değiştirilebilir.'};
  const {can,prepared}=picks||{}, {cap,choices,free}=p;
  const valid=(a,z)=>Array.isArray(a)&&a.length===new Set(a).size&&a.every(id=>choices.some(d=>d.id===id&&(d.level===0)===z));
  if(!valid(can,true)||!valid(prepared,false)||can.length>cap.can||prepared.length>cap.prepared)return {error:'Hazırlama kotası, sınıf seviyesi veya büyü kitabı uygun değil.'};
  const oldCan=p.can,oldPrep=p.prepared,newCan=diff(can,oldCan),removedCan=diff(oldCan,can),newPrep=diff(prepared,oldPrep),removedPrep=diff(oldPrep,prepared);
  // Legacy under-filled lists may be completed during an eligible rest. Otherwise swaps
  // cannot shrink the list unnecessarily; a legacy over-cap list must be reduced to cap.
  const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
  if(cl!=='Wizard'&&!same(can,oldCan))return {error:'Bu sınıf basit büyülerini uzun dinlenmede değiştiremez.'};
  if(cl==='Wizard'&&(newCan.length>Math.max(1,cap.can-oldCan.length)||removedCan.length>Math.max(1,oldCan.length-cap.can)||can.length<Math.min(oldCan.length,cap.can)))return {error:'Büyücü bir basit büyüyü değiştirebilir.'};
  if(prepared.length<Math.min(oldPrep.length,cap.prepared))return {error:'Hazırlanan listeyi boşaltmak yerine geçerli büyülerle değiştir.'};
  if(cap.timing==='rest-one'&&(newPrep.length>Math.max(1,cap.prepared-oldPrep.length)||removedPrep.length>Math.max(1,oldPrep.length-cap.prepared)))return {error:'Bu sınıf uzun dinlenmede yalnız bir hazırlanmış büyüyü değiştirebilir.'};
  write(c,cl,p,can,prepared,db);
  c.campRest.prepUsed={...c.campRest.prepUsed,[cl]:true};Campaign.log(g,'hazırlık',cl+' · '+prepared.length+' hazırlanmış / '+can.length+' basit · '+[...newPrep,...newCan].map(id=>db[id].tr).join(', '),c.name);
  return {ok:true,added:[...newPrep,...newCan],removed:[...removedPrep,...removedCan]}
 }
 function write(c,cl,p,can,prepared,db){
  const free=p.free,oldPrep=p.prepared,keep=P.raw(c,p.v).filter(id=>free.includes(id)||!db[id]);
  if(cl==='Wizard'){
   c.progression??={};c.progression.mixedBooks??={};c.progression.mixedBooks.Wizard=unique([...p.book,...oldPrep]);
   if(c.class==='Wizard'){c.spellChoices??={};c.spellChoices.book=unique([...list(c.spellChoices.book),...p.book])}
   if(c.mixedCombat?.mastery)c.mixedCombat.mastery.prepared=[];
  }
  c.progression??={};c.progression.mixedSpells??={};
  if(c.class===cl){c.spellChoices??={};c.spellChoices.can=unique([...can,...keep.filter(id=>db[id]?.level===0)]);c.spellChoices.prepared=unique([...prepared,...keep.filter(id=>db[id]?.level>0)]);c.progression.mixedSpells[cl]=keep.filter(id=>!db[id]);}
  else c.progression.mixedSpells[cl]=unique([...can,...prepared,...keep]);
 }
 function memoryOptions(g,c,db){
  const p=describe(g,c,'Wizard',db);
  if(!p||p.v.level<5)return null;
  const open=!g.archived&&!g.encounter&&c.campRest?.restAt===g.clock&&c.campRest?.lastRestStamp===stamp(g)&&!c.campRest?.memorizeUsed,remove=p.prepared,add=p.choices.filter(d=>d.level>0&&!remove.includes(d.id)).map(d=>d.id);
  return {open,p,remove,add}
 }
 function memorize(g,id,remove,add,db,approved){
  const m=member(g,id),c=m?.character,o=c&&memoryOptions(g,c,db);
  if(!approved||!o?.open||!o.remove.includes(remove)||!o.add.includes(add))return {error:'5+ Büyücü, kısa dinlenme bitişi, ZE onayı ve bir geçerli kitap büyüsü değişimi gerekli.'};
  write(c,'Wizard',o.p,o.p.can,o.p.prepared.map(v=>v===remove?add:v),db);
  c.campRest.memorizeUsed=true;Campaign.log(g,'hazırlık','Büyü ezberleme · '+db[remove].tr+' → '+db[add].tr,c.name);return {ok:true}
 }
 // Separate campaign-found written spell inventory. A scroll is spell-specific, not blank parchment.
 function scrolls(c,db){return Object.fromEntries(Object.entries(c.magicScrolls||{}).filter(([id,n])=>Object.hasOwn(db,id)&&Number.isInteger(n)&&n>0&&n<=99))}
 function grant(g,id,spell,n,db,approved){
  const m=member(g,id);if(!m||!approved||!Object.hasOwn(db,spell)||!Number.isInteger(n)||!n||Math.abs(n)>99)return false;
  const row=scrolls(m.character,db),next=(row[spell]||0)+n;if(next<0||next>99)return false;if(next)row[spell]=next;else delete row[spell];
  m.character.magicScrolls=row;Campaign.log(g,'parşömen',db[spell].tr+' · '+(n>0?'+':'')+n,m.character.name);return true
 }
 function copyPlan(g,id,spell,source,db,maxHP){
  const m=member(g,id),c=m?.character,d=Object.hasOwn(db,spell)?db[spell]:null,v=c&&B.view(c,'Wizard');
  if(!v||!['book','scroll'].includes(source)||!d||d.level<1||!d.classes.includes('Wizard')||d.level>(M.casting(c).knownMax.Wizard||0)||wizardBook(c,v,db).includes(spell))return {error:'Hazırlayabileceğin, kitabında bulunmayan dereceli bir Büyücü büyüsü seç.'};
  if(source==='scroll'&&!scrolls(c,db)[spell])return {error:'Bu büyünün parşömeni envanterde yok.'};
  const s=B.state(c,maxHP(c)),cost=5000*d.level,minutes=120*d.level;
  if(s.hp<=0||s.death.dead||CombatRules.flags([...s.manual,...s.effects.map(e=>e.label)]).incapacitated)return {error:'Büyücü bilinci açık olmalı.'};
  if(!Number.isSafeInteger(c.equipment?.cp)||c.equipment.cp<cost)return {error:'Mürekkep ve malzeme için '+cost/100+' altın gerekli.'};
  if(g.clock+minutes>10_000_000)return {error:'Oyun saati sınırı aşıldı.'};
  return {c,d,cost,minutes,dc:10+d.level}
 }
 async function transcribe(g,id,spell,source,db,maxHP,arcana,approved,roll){
  if(!approved)return {error:'ZE yazılı kaynağı, güvenli süreyi ve maliyeti onaylamalı.'};
  const p=copyPlan(g,id,spell,source,db,maxHP);if(p.error)return p;
  const before=JSON.stringify([stamp(g),p.c.equipment.cp,p.c.magicScrolls,p.c.progression,p.c.spellChoices,p.c.mixedCombat?.mastery]);
  let raw=null,total=null,pass=true;
  if(source==='scroll'){const bonus=arcana(p.c);if(!Number.isInteger(bonus))return {error:'Gizem beceri bonusu okunamadı.'};
   const z=await roll(20,1,'Parşömeni çözümle · Gizem / ZD '+p.dc);if(!Array.isArray(z)||z.length!==1||!Number.isInteger(z[0])||z[0]<1||z[0]>20)return {cancelled:true};
   raw=z[0];total=raw+bonus;pass=total>=p.dc;
  }
  const q=copyPlan(g,id,spell,source,db,maxHP);
  if(q.error||q.c!==p.c||before!==JSON.stringify([stamp(g),p.c.equipment.cp,p.c.magicScrolls,p.c.progression,p.c.spellChoices,p.c.mixedCombat?.mastery]))return {error:'Kampanya değişti; işlemi yeniden başlat.'};
  // A complete attempt takes time and supplies even on a failed scroll check.
  p.c.equipment.cp-=p.cost;
  if(source==='scroll'){const rows=scrolls(p.c,db);if(--rows[spell]===0)delete rows[spell];p.c.magicScrolls=rows}
  if(pass){p.c.progression??={};p.c.progression.mixedBooks??={};p.c.progression.mixedBooks.Wizard=unique([...list(p.c.progression.mixedBooks.Wizard),spell]);if(p.c.class==='Wizard'){p.c.spellChoices??={};p.c.spellChoices.book=unique([...list(p.c.spellChoices.book),spell])}}
  if(p.c.campRest)p.c.campRest.prepAt=null;
  Campaign.time(g,p.minutes);
  Campaign.log(g,'büyü kitabı',p.d.tr+' · '+p.cost/100+' altın · '+p.minutes+' dk'+(raw!==null?' · Z20 '+raw+' → '+total+'/'+p.dc+' · Parşömen tüketildi':'')+' · '+(pass?'Kitaba yazıldı':'Başarısız; büyü öğrenilmedi'),p.c.name);
  return {ok:true,pass,raw,total,dc:p.dc,cost:p.cost,minutes:p.minutes}
 }
 function evokerOptions(c,db){const v=B.view(c,'Wizard');if(!v)return [];const book=wizardBook(c,v,db);return Mastery.learnOptions(c,{book:Array.isArray(c.mixedCombat?.mastery?.book)?c.mixedCombat.mastery.book:[]},db).filter(x=>!book.includes(x.id))}
 function evokerLearn(g,id,spell,db,approved){const m=member(g,id);if(!m||!approved)return false;const c=m.character,option=evokerOptions(c,db).find(r=>r.id===spell);if(!option)return false;c.mixedCombat??={};c.mixedCombat.mastery??={};c.mixedCombat.mastery.book=[...(c.mixedCombat.mastery.book||[]),option];Campaign.log(g,'büyü kitabı',db[spell].tr+' · Çağrışım Bilgini / seviye '+option.at,c.name);return true}
 return {stamp,always,describe,prepare,memoryOptions,memorize,scrolls,grant,copyPlan,transcribe,evokerOptions,evokerLearn}
})();

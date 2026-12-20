'use strict';
// SRD 5.2.1 class-level preparation limits (CC BY 4.0); independent multiclass spell lists.
const SpellPreparation=(()=>{
 const common=[4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22];
 const half=[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15];
 const tables={Bard:common,Cleric:common,Druid:common,Paladin:half,Ranger:half,Sorcerer:[2,4,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22],Warlock:[2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15],Wizard:[4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25]};
 const third=[0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13];
 const baseCan={Bard:2,Cleric:3,Druid:2,Sorcerer:4,Warlock:2,Wizard:3};
 const unique=a=>[...new Set(a.filter(v=>typeof v==='string'))];
 function capacity(v){
  const l=Math.min(20,Math.max(1,Math.trunc(v.level)||1)),cl=v.class,sub=v.progression?.subclass||v.subclass;
  const isThird=l>=3&&(cl==='Fighter'&&sub==='Eldritch Knight'||cl==='Rogue'&&sub==='Arcane Trickster');
  const extra=cl==='Cleric'&&v.classChoices?.order==='Thaumaturge'||cl==='Druid'&&v.classChoices?.order==='Magician'?1:0;
  const can=(isThird?2+Number(l>=10):baseCan[cl]===undefined?0:baseCan[cl]+Number(l>=4)+Number(l>=10))+extra;
  return {can,prepared:isThird?third[l-1]:tables[cl]?.[l-1]||0,book:cl==='Wizard'?6+2*(l-1):0,school:isThird?'Wizard':cl,timing:['Bard','Sorcerer','Warlock','Fighter','Rogue'].includes(cl)?'level':['Paladin','Ranger'].includes(cl)?'rest-one':'rest-any'}
 }
 const schoolAllowed=(v,d)=>!!d&&(d.classes.includes(capacity(v).school)||v.class==='Bard'&&v.level>=10&&d.level>0&&d.classes.some(cl=>['Cleric','Druid','Wizard'].includes(cl)));
 function raw(c,v){return unique([...(v.class===c.class?[...(c.spellChoices?.can||[]),...(c.spellChoices?.prepared||[])]:[]),...(c.progression?.mixedSpells?.[v.class]||[])])}
 function count(c,v,db,always=[]){
  const cap=capacity(v),exempt=new Set(always),ids=raw(c,v).filter(id=>db[id]&&!exempt.has(id)),can=ids.filter(id=>db[id].level===0),prepared=ids.filter(id=>db[id].level>0);
  return {...cap,ids,canIds:can,preparedIds:prepared,over:can.length>cap.can||prepared.length>cap.prepared}
 }
 function books(c,v,db,bonus=[]){if(v.class!=='Wizard')return [];return unique([...(v.class===c.class?c.spellChoices?.book||[]:[]),...(c.progression?.mixedBooks?.Wizard||[]),...raw(c,v).filter(id=>db[id]?.level>0),...bonus]).filter(id=>db[id]?.level>0)}
 function canAdd(c,v,d,db,always=[],bonus=[]){
  const x=count(c,v,db,always);
  if(!d||!db[d.id]||always.includes(d.id)||raw(c,v).includes(d.id)||!schoolAllowed(v,d))return false;
  const max=Multiclass.casting(c).knownMax[v.class]||0;if(d.level>max||d.level<0)return false;
  if(d.level===0)return x.canIds.length<x.can;
  return x.preparedIds.length<x.prepared&&(v.class!=='Wizard'||books(c,v,db,bonus).includes(d.id)||books(c,v,db,[]).length<x.book)
 }
 function add(c,v,d,db,always=[],bonus=[],relaxed=false){
  if(!d||raw(c,v).includes(d.id)||always.includes(d.id)||!relaxed&&!canAdd(c,v,d,db,always,bonus))return false;
  c.progression??={};c.progression.mixedSpells??={};c.progression.mixedSpells[v.class]=unique([...(c.progression.mixedSpells[v.class]||[]),d.id]);
  if(v.class==='Wizard'&&d.level>0){c.progression.mixedBooks??={};c.progression.mixedBooks.Wizard=unique([...(c.progression.mixedBooks.Wizard||[]),d.id]);if(c.class==='Wizard'){c.spellChoices??={can:[],prepared:[],book:[]};c.spellChoices.book=unique([...(c.spellChoices.book||[]),d.id])}}
  return true
 }
 function remove(c,v,id,db,always=[]){
  if(always.includes(id)||!raw(c,v).includes(id)||!db[id])return false;
  // Keep learned Wizard spells in the book when unpreparing.
  if(v.class==='Wizard'&&db[id].level>0){c.progression??={};c.progression.mixedBooks??={};c.progression.mixedBooks.Wizard=unique([...(c.progression.mixedBooks.Wizard||[]),id])}
  if(c.progression?.mixedSpells?.[v.class])c.progression.mixedSpells[v.class]=c.progression.mixedSpells[v.class].filter(x=>x!==id);
  if(v.class===c.class&&c.spellChoices){for(const key of ['prepared','can'])if(Array.isArray(c.spellChoices[key]))c.spellChoices[key]=c.spellChoices[key].filter(x=>x!==id)}
  return true
 }
 function allyLimit(x,db,ids){const cap=capacity(x);return unique(ids).filter(id=>db[id]?.level===0).length<=cap.can&&unique(ids).filter(id=>db[id]?.level>0).length<=cap.prepared}
 return {capacity,schoolAllowed,raw,count,books,canAdd,add,remove,allyLimit};
})();
if(typeof module!=='undefined')module.exports=SpellPreparation;

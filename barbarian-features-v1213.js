'use strict';
// Campaign-neutral Barbarian rage lifecycle and original specialization hooks.
const buildBarbarianRules=function buildBarbarianRules(M,B,S){
 const names={Berserker:'Çılgın Savaşçı','v-beast':'Bozkırın Dişi','v-chaos':'Kırık Rün','v-colossus':'Dağ Omuzu'},forms={wolf:'Kurt',bear:'Ayı',hawk:'Şahin'},runes=['Hız Rünü','Siper Rünü','İtme Rünü','Koruma Rünü','Kuvvet Rünü','Yenilenme Rünü'];
 const clamp=(n,max)=>Number.isInteger(n)?Math.max(0,Math.min(n,max)):0;
 const mod=n=>Math.floor((n-10)/2);
 const primalSkills=['Hayvan İdaresi','Atletizm','Gözdağı','Doğa','Algı','Hayatta Kalma'],primalChecks=['Akrobasi','Gözdağı','Algı','Gizlilik','Hayatta Kalma'];
 const primalChosen=c=>M.classLevel(c,'Barbarian')>=3?(Array.isArray(c.progression?.mixedSkills?.Barbarian)?c.progression.mixedSkills.Barbarian:[]).find(k=>primalSkills.includes(k))||'':'';
 const primalOptions=(c,trained=[])=>M.classLevel(c,'Barbarian')>=3&&!primalChosen(c)?primalSkills.filter(k=>!trained.includes(k)):[];
 function choosePrimal(c,skill,trained=[]){if(!primalOptions(c,trained).includes(skill))return false;c.progression??={};c.progression.mixedSkills??={};c.progression.mixedSkills.Barbarian=[skill];return true}
 function strengthSkill(c,skill,trained,expertise=[],half=false){if(M.classLevel(c,'Barbarian')<3||!primalChecks.includes(skill)&&skill!=='Atletizm')return null;return mod(c.scores[0])+(trained.includes(skill)?M.proficiency(c)*(expertise.includes(skill)?2:1):half?Math.floor(M.proficiency(c)/2):0)}
 async function skillRoll({bonus,strength=false,adv=false,dis=false,floor=0},label,roll){if(!Number.isFinite(bonus))return null;const a=await take(roll,20,adv!==dis?2:1,label);if(!a)return null;const raw=adv&&!dis?Math.max(...a):dis&&!adv?Math.min(...a):a[0],natural=raw+bonus,total=strength&&floor?Math.max(natural,floor):natural;return {dice:a,raw,bonus,natural,total}}
 function feature(c){const r=M.read(c).Barbarian;if(!r)return null;return {id:r.level>=3&&names[r.subclass]?r.subclass:'',name:names[r.subclass]||'Barbar',level:r.level,bonus:r.level>=16?4:r.level>=9?3:2,dc:8+M.proficiency(c)+mod(c.scores[0])}}
 function state(c,old){const f=feature(c),o=f&&old?.id===f.id?old:{};return {id:f?.id||'',turns:clamp(o?.turns,100),age:clamp(o?.age,100),maintained:o?.maintained===true,reckless:o?.reckless===true,recklessChosen:o?.recklessChosen===true,attacked:o?.attacked===true,frenzyUsed:o?.frenzyUsed===true,brutalUsed:o?.brutalUsed===true,subUsed:o?.subUsed===true,form:Object.hasOwn(forms,o?.form)?o.form:'',rune:clamp(o?.rune,6),guard:clamp(o?.guard,100),runeUsed:o?.runeUsed===true,frightUsed:o?.frightUsed===true}}
 function stop(t){t.turns=0;t.age=0;t.maintained=false;t.form='';t.rune=0;t.guard=0;t.runeUsed=false}
 const active=t=>t.turns>0;
 function canStart(c,s,t,ctx){const f=feature(c);return !!f&&s.hp>0&&s.bonus&&!active(t)&&ctx.heavy!==true&&B.left(c,s,'Barbarian:rage')>0&&(f.id!=='v-beast'||Object.hasOwn(forms,ctx.form))}
 async function take(roll,d,n,title){const a=await roll(d,n,title);return Array.isArray(a)&&a.length===n&&a.every(x=>Number.isInteger(x)&&x>=1&&x<=d)?a:null}
 async function start(c,s,t,ctx,roll){if(!canStart(c,s,t,ctx))return null;const f=feature(c);let rune=0;if(f.id==='v-chaos'){const a=await take(roll,6,1,'Kırık Rün · Öfke');if(!a)return null;rune=a[0]}
 if(!B.spend(c,s,'Barbarian:rage'))return null;B.drop(s);s.bonus=false;s.restOpen=false;t.turns=100;t.age=0;t.maintained=true;t.subUsed=false;t.frenzyUsed=false;t.runeUsed=false;t.rune=rune;t.guard=0;t.form=f.id==='v-beast'?ctx.form:'';
 if(t.form==='bear')s.temp=Math.max(s.temp,f.level+mod(c.scores[2]));
 if(rune===2)t.guard=f.bonus+M.proficiency(c);
 if(rune===4)s.temp=Math.max(s.temp,M.proficiency(c)+f.bonus);
 if(rune===6)s.hp=Math.min(ctx.maxHP??s.hp,s.hp+f.bonus);
 return 'Öfke etkin'+(t.form?' · '+forms[t.form]:'')+(rune?' · '+runes[rune-1]:'')}
 function extend(s,t){if(!active(t)||!s.bonus||s.hp<=0)return false;s.bonus=false;t.maintained=true;s.restOpen=false;return true}
 function next(c,s,t,incapacitated=false){if(s.relentlessPending)return;const f=feature(c);if(active(t)){t.age++;t.turns--;if(s.hp<=0||rageEnded(c,s,incapacitated)||(f.level<15&&t.age>1&&!t.maintained)||!t.turns)stop(t);else t.maintained=false}t.reckless=false;t.recklessChosen=false;t.attacked=false;t.frenzyUsed=false;t.brutalUsed=false;t.subUsed=false}
 function rest(t,long=false){if(long)t.frightUsed=false;stop(t);t.reckless=false;t.recklessChosen=false;t.attacked=false;t.frenzyUsed=false;t.brutalUsed=false;t.subUsed=false}
 const canReckless=(c,t)=>!!feature(c)&&feature(c).level>=2&&!t.attacked&&!t.recklessChosen;
 function setReckless(c,t){if(!canReckless(c,t))return false;t.reckless=true;t.recklessChosen=true;return true}
 function resistance(t,n,type){return active(t)&&['ezici','kesici','delici'].includes(String(type||'').toLocaleLowerCase('tr'))?Math.floor(n/2):n}
 function incoming(t,n,type,attack){let value=resistance(t,n,type);if(active(t)&&attack&&value>0&&t.guard){value=Math.max(0,value-t.guard);t.guard=0}return value}
 const mindless=(c,t)=>feature(c)?.id==='Berserker'&&feature(c).level>=6&&active(t);
 function conditionList(c,t,list){return mindless(c,t)?list.filter(x=>!['Büyülenmiş','Korkmuş'].includes(x)):list}
 function rageEnded(c,s,incapacitated=false){const f=feature(c),labels=[...(s.manual||[]),...(s.effects||[]).map(e=>e.label)];return !f||labels.includes('Bilinçsiz')||f.level<15&&(incapacitated||labels.some(x=>['Sürgünde','Etkisiz','Felçli','Taşlaşmış','Sersemlemiş'].includes(x)))||typeof Equipment!=='undefined'&&Equipment.item(c.equipment?.armor)?.kind==='heavy'}
 function status(c,s,t){if(!s.relentlessPending&&(s.hp<=0||rageEnded(c,s)))stop(t);if(mindless(c,t)){s.effects=s.effects.filter(e=>!['Büyülenmiş','Korkmuş'].includes(e.label));s.manual=s.manual.filter(x=>!['Büyülenmiş','Korkmuş'].includes(x))}}
 function attackOptions(c,t,strength){return {adv:t.reckless&&strength}}
 async function prepare(c,s,t,ctx,out,roll){const f=feature(c);if(!f||!out.hit||!active(t))return {damage:0};let damage=ctx.strength?f.bonus:0,effect=null,used=false,frenzy=false,rune=false,note=[];
 if(ctx.strength&&f.id==='Berserker'&&f.level>=3&&t.reckless&&!t.frenzyUsed){const a=await take(roll,6,f.bonus*(out.critical?2:1),'Çılgın saldırı · Hasar');if(!a)return null;damage+=a.reduce((n,x)=>n+x,0);frenzy=true;note.push('Çılgın saldırı')}
 if(ctx.strength&&f.id==='v-beast'&&t.form==='wolf'&&!t.subUsed){const a=await take(roll,4,out.critical?2:1,'Kurt dişi');if(!a)return null;damage+=a.reduce((n,x)=>n+x,0);used=true;note.push('Kurt dişi')}
 if(f.id==='v-chaos'&&!t.runeUsed&&[3,5].includes(t.rune)){if(t.rune===5){const a=await take(roll,6,out.critical?2:1,'Kuvvet rünü');if(!a)return null;damage+=a.reduce((n,x)=>n+x,0);note.push('Kuvvet rünü')}else {const a=await take(roll,20,1,'İtme rünü · Kuvvet kurtulması');if(!a)return null;if(a[0]+ctx.saveBonus<f.dc)effect='İtildi'}rune=true}
 if(ctx.strength&&f.id==='v-colossus'&&ctx.pushApproved&&!t.subUsed){const a=await take(roll,20,1,'Dağ Omuzu · Kuvvet kurtulması');if(!a)return null;if(a[0]+ctx.saveBonus<f.dc)effect='İtildi';used=true;note.push('Dağ Omuzu')}
 return {damage,effect,used,frenzy,rune,note:note.join(' · '),dc:f.dc}}
 function commit(s,t,p,attack=true){if(attack){t.attacked=true;if(active(t))t.maintained=true}if(p.frenzy)t.frenzyUsed=true;if(p.used)t.subUsed=true;if(p.rune)t.runeUsed=true;if(p.effect)s.target.effects=S.add(s.target.effects,{label:p.effect,spell:'barbarian-push',note:'10 ft itme; konumu ZE yönetir.',source:'self',turns:1,dc:p.dc})}
 const carrying=(c,t)=>feature(c)?.id==='v-colossus'&&active(t)?c.scores[0]*30:c.scores[0]*15;
 function move(t){return active(t)?(t.form==='hawk'?10:0)+(t.rune===1?10:0):0}
 async function frighten(c,s,t,saveBonus,roll){const r=await frightenArea(c,s,t,[{index:s.targetIndex,distance:0,bonus:saveBonus}],roll);return r?r[0].failed?'Hedef korktu':'Hedef kurtuldu':null}
 // Resolve all selected targets first. Cancellation never spends a use.
 const canFright=(c,s,t)=>feature(c)?.id==='Berserker'&&feature(c).level>=14&&s.hp>0&&s.bonus&&(!t.frightUsed||B.left(c,s,'Barbarian:rage')>0);
 async function frightenArea(c,s,t,rows,roll){
  if(!canFright(c,s,t)||!Array.isArray(rows))return null;const f=feature(c),picked=[...new Map(rows.filter(r=>Number.isInteger(r.index)&&s.targets[r.index]?.hp>0&&!s.targets[r.index].effects.some(e=>e.label==='Sürgünde')&&r.distance<=30&&r.distance>=0&&Number.isInteger(r.bonus)).map(r=>[r.index,r])).values()];if(!picked.length)return null;
  const results=[];for(const r of picked){const a=await take(roll,20,1,'Yıldırıcı Varlık · Hedef '+(r.index+1)+' Bilgelik');if(!a)return null;const total=a[0]+r.bonus;results.push({index:r.index,total,failed:total<f.dc})}
  if(t.frightUsed&&!B.spend(c,s,'Barbarian:rage'))return null;t.frightUsed=true;s.bonus=false;s.restOpen=false;s.styleOpen=false;
  for(const r of results)if(r.failed)s.targets[r.index].effects=S.add(s.targets[r.index].effects,{label:'Korkmuş',spell:'berserker-fright',note:'1 dakika; her hedef turunun sonunda Bilgelik kurtulması.',source:'self',turns:10,repeat:true,repeatSave:4,dc:f.dc});
  return results;
 }
 return {skillRoll,primalSkills,primalChecks,primalChosen,primalOptions,choosePrimal,strengthSkill,carrying,canFright,frightenArea,feature,state,start,canStart,stop,active,extend,next,rest,canReckless,setReckless,resistance,incoming,mindless,conditionList,status,attackOptions,prepare,commit,move,frighten,forms,runes};
};
const BarbarianRules=typeof Multiclass!=='undefined'?buildBarbarianRules(Multiclass,MixedCombat,SpellCombat):null;
if(typeof module!=='undefined')module.exports=buildBarbarianRules;

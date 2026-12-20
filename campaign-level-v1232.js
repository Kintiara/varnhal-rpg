'use strict';
// Transactional campaign level advancement. No encounter reset, source template edit or free rest.
const CampaignLevel=(()=>{
 const M=Multiclass,P=Progression,B=MixedCombat,S=SpellPreparation;
 const copy=x=>JSON.parse(JSON.stringify(x)),list=x=>Array.isArray(x)?x.filter(v=>typeof v==='string'):[],unique=x=>[...new Set(x)],diff=(a,b)=>a.filter(v=>!b.includes(v));
 const allowed=(g,id)=>!g.archived&&!g.encounter?Campaign.getMember(g,id):null;
 const fail=error=>({error});
 const catalog=cl=>VarnhalSubclassCatalog.filter(v=>v.cl===cl&&!v.locked);
 const bonus=c=>c.speciesChoices&&validSpecies(c.species,c.background,c.speciesChoices)?speciesProfile(c.species,c.speciesChoices).hp:0;
 const missing=c=>Object.entries(M.read(c)).filter(([cl,r])=>r.level>=M.rules[cl].pick&&!r.subclass).map(([cl])=>cl);
 const signed=n=>(n>=0?'+':'')+n;
 function xp(g,id,n,approved){const m=allowed(g,id);if(!m||!approved||m.character.level>=20||!Number.isSafeInteger(n)||n<1||n>355000||P.xp(m.character)>=355000)return false;
  const c=m.character,before=P.xp(c);if(!P.addXP(c,n))return false;Campaign.log(g,'gelişim',signed(P.xp(c)-before)+' XP · toplam '+P.xp(c),c.name);return true}
 function mode(g,id,v,approved){const m=allowed(g,id);if(!m||!approved||!['xp','milestone'].includes(v)||P.mode(m.character)===v)return false;P.setMode(m.character,v);Campaign.log(g,'gelişim','Gelişim yöntemi: '+(v==='xp'?'Deneyim puanı':'Kilometre taşı'),m.character.name);return true}
 // A legacy blank subclass can be repaired, without changing level or granting a rest.
 function assign(g,id,cl,sub,approved,maxHP){const m=allowed(g,id),c=m?.character;if(!c||!approved||!missing(c).includes(cl)||!catalog(cl).some(x=>x.id===sub))return false;
  const oldMax=maxHP(c),old=B.state(c,oldMax);if(old.hp<=0||old.death.dead)return false;const levels=M.read(c);levels[cl].subclass=sub;c.progression??={};c.progression.classLevels=levels;c.progression.subclass=levels[c.class].subclass;
  c.mixedCombat??={};c.mixedCombat.hp=Math.min(maxHP(c),old.hp+Math.max(0,maxHP(c)-oldMax));if(c.campRest)c.campRest={...c.campRest,prepAt:null,restAt:null,lastRestStamp:null};Campaign.log(g,'gelişim',cl+' · eksik uzmanlık kaydedildi: '+catalog(cl).find(x=>x.id===sub).name,c.name);return true
 }
 function repairPrimal(g,id,skill,approved){const m=allowed(g,id),c=m?.character;if(!c||!approved||!BarbarianRules.choosePrimal(c,skill,allSkills(c)))return false;Campaign.log(g,'gelişim','İlkel Bilgi · '+skill+' yeterliliği',c.name);return true}
 const masteryMax=(cl,l)=>!l?0:cl==='Fighter'?3+Number(l>=4)+Number(l>=10)+Number(l>=16):cl==='Barbarian'?2+Number(l>=4)+Number(l>=10):['Paladin','Ranger','Rogue'].includes(cl)?2:0;
 function setChoices(c,cl,x){if(c.class===cl)c.classChoices=x;else{c.progression.mixedClassChoices??={};c.progression.mixedClassChoices[cl]=x}}
 function addTraining(c,k,cl,rows){if(!rows.length)return;c.progression[k]??={};c.progression[k][cl]=unique([...list(c.progression[k][cl]),...rows])}
 const count=(opts,n)=>Math.min(opts.length,n);
 const choicesValid=(ids,opts,n)=>Array.isArray(ids)&&ids.length===n&&new Set(ids).size===n&&ids.every(x=>opts.includes(x));
 function training(c,next,p,draft={}){
  const cl=p.class,l=p.next,existing=M.classChoices(c,cl),x={...existing},errors=[],base=allSkills(c),usedTools=allTools(c),usedLanguages=knownLanguages(c);
  const orderDue=p.newClass&&!!orders[cl],orderOpts=orderDue?Object.keys(orders[cl]):[];
  if(orderDue){if(orderOpts.includes(draft.order))x.order=draft.order;else errors.push('Sınıf düzeni seç.')}
  // Style feats already implemented by the combat engine; martial-caster style alternatives remain ZE.
  const styleDue=cl==='Fighter'&&l===1||['Paladin','Ranger'].includes(cl)&&l===2;
  const styleOpts=styleDue?Object.keys(fightingStyles).filter(k=>!Completion.knownStyles(c,c.mixedCombat?.completion||{}).includes(k)):[];
  if(styleDue&&styleOpts.length){if(styleOpts.includes(draft.style))x.style=draft.style;else errors.push('Dövüş stili seç.')}
  const invocationDue=p.newClass&&cl==='Warlock',invocationOpts=invocationDue?Object.keys(invocations):[];
  if(invocationDue){if(invocationOpts.includes(draft.invocation))x.invocation=draft.invocation;else errors.push('İlk gizemli çağrıyı seç.')}
  setChoices(next,cl,x);
  const skillOpts=p.newClass&&['Bard','Ranger','Rogue'].includes(cl)||cl==='Barbarian'&&l===3?(cl==='Bard'?skillNames:classes[cl].skills.map(i=>skillNames[i])).filter(s=>!base.includes(s)):[];
  const skill=skillOpts.includes(draft.skill)?draft.skill:'';
  if(skillOpts.length&&!skill)errors.push('Yeni sınıf becerisini seç.');
  if(skill)addTraining(next,'mixedSkills',cl,[skill]);
  const toolOpts=p.newClass&&cl==='Bard'?instruments.filter(t=>!usedTools.includes(t)):[];
  const tool=toolOpts.includes(draft.tool)?draft.tool:'';
  if(toolOpts.length&&!tool)errors.push('Müzik aletini seç.');
  if(tool)addTraining(next,'mixedTools',cl,[tool]);
  if(p.newClass&&cl==='Rogue')addTraining(next,'mixedTools',cl,['Hırsız aletleri']);
  if(p.newClass&&cl==='Druid')addTraining(next,'mixedLanguages',cl,['Druid dili']);
  const langOpts=p.newClass&&cl==='Rogue'?[...standardLanguages,...rareLanguages].filter(x=>x!=='Hırsız dili'&&!usedLanguages.includes(x)):[];
  const lang=langOpts.includes(draft.language)?draft.language:'';
  if(langOpts.length&&!lang)errors.push('Haydut için ek dil seç.');
  if(p.newClass&&cl==='Rogue')addTraining(next,'mixedLanguages',cl,['Hırsız dili',...(lang?[lang]:[])]);
  const rangerLangOpts=cl==='Ranger'&&l===2?[...standardLanguages,...rareLanguages].filter(x=>!usedLanguages.includes(x)):[],rangerLangN=count(rangerLangOpts,2),rangerLang=Array.isArray(draft.languages)?draft.languages:[];
  if(rangerLangOpts.length){if(!choicesValid(rangerLang,rangerLangOpts,rangerLangN))errors.push('Korucu için '+rangerLangN+' yeni dil seç.');else addTraining(next,'mixedLanguages',cl,rangerLang)}
  const masterDue=masteryMax(cl,l)>masteryMax(cl,p.level),masterOpts=masterDue?masteryWeapons(next,cl):[];
  const masterN=masterDue?count(masterOpts,masteryMax(cl,l)):0,masterOld=list(existing.masteries).filter(v=>masterOpts.includes(v)),master=Array.isArray(draft.masteries)?draft.masteries:masterOld;
  if(masterDue){if(!choicesValid(master,masterOpts,masterN)||diff(masterOld,master).length>Math.max(0,masterOld.length-masterN))errors.push('Silah ustalığı: '+masterN+' uygun silah seç; mevcut geçerli ustalıkları koru.');else x.masteries=master}
  // Lore bonus: use the same class-specific data already consumed by the character sheet.
  const loreDue=p.subclassDue&&cl==='Bard'&&next.progression.classLevels.Bard.subclass==='College of Lore';
  const loreOpts=loreDue?skillNames.filter(s=>!allSkills(next).includes(s)):[],loreN=count(loreOpts,3),lore=Array.isArray(draft.loreSkills)?draft.loreSkills:[];
  if(loreDue){if(!choicesValid(lore,loreOpts,loreN))errors.push('Bilgi koleji: '+loreN+' yeni beceri seç.');else if(cl===next.class){next.progression.subclassData={...(next.progression.subclassData||{}),loreSkills:lore}}else{next.progression.classData??={};next.progression.classData[cl]={...(next.progression.classData[cl]||{}),loreSkills:lore}}}
  const eN=cl==='Rogue'&&[1,6].includes(l)||cl==='Bard'&&[2,9].includes(l)||cl==='Ranger'&&l===9?2:cl==='Ranger'&&l===2?1:0,expertOpts=eN?allSkills(next).filter(v=>!list(c.expertise).includes(v)):[],expertN=count(expertOpts,eN),expert=Array.isArray(draft.expertise)?draft.expertise:[];
  if(eN){if(!choicesValid(expert,expertOpts,expertN))errors.push('Uzman beceri: '+expertN+' farklı eğitimli beceri seç.');else next.expertise=unique([...list(c.expertise),...expert])}
  return {errors,orderOpts,styleOpts,invocationOpts,skillOpts,toolOpts,langOpts,rangerLangOpts,rangerLangN,masterOpts,masterN,masterOld,loreOpts,loreN,expertOpts,expertN}
 }
 function draftCharacter(c,p,sub){const next=copy(c),levels=M.read(c);levels[p.class]={level:p.next,subclass:p.subclassDue?sub:levels[p.class]?.subclass||''};next.level=p.total;next.progression={...(next.progression||{}),classLevels:levels,subclass:levels[next.class].subclass};return next}
 function spellPlan(c,next,p,db,bookAdds=[]){
  const cl=p.class,old=B.view(c,cl),v=B.view(next,cl),cap=S.capacity(v),max=M.casting(next).knownMax[cl]||0,free=CampaignPreparation.always(next,v,db);
  const allOld=old?unique([...S.raw(c,old),...(cl==='Wizard'?list(c.mixedCombat?.mastery?.prepared):[])]):[];
  // Newly granted subclass spells no longer count toward the optional preparation list.
  const legal=d=>d&&S.schoolAllowed(v,d)&&d.level<=max&&!free.includes(d.id);
  const opts=Object.values(db).filter(legal),canOptions=opts.filter(d=>d.level===0&&cap.can>0).map(d=>d.id),preOptions=opts.filter(d=>d.level>0&&cap.prepared>0).map(d=>d.id);
  const oldCan=allOld.filter(id=>canOptions.includes(id)),oldPrep=allOld.filter(id=>preOptions.includes(id));
  const oldBook=cl==='Wizard'&&old?S.books(c,old,db,(Array.isArray(c.mixedCombat?.mastery?.book)?c.mixedCombat.mastery.book:[]).filter(x=>x&&typeof x.id==='string').map(x=>x.id)):[];
  const bookOptions=cl==='Wizard'?Object.values(db).filter(d=>d.level>0&&d.level<=max&&d.classes.includes('Wizard')&&!oldBook.includes(d.id)).map(d=>d.id):[],bookN=cl==='Wizard'?count(bookOptions,p.newClass?6:2):0;
  const book=unique([...oldBook,...list(bookAdds).filter(x=>bookOptions.includes(x))]),prepOptions=cl==='Wizard'?preOptions.filter(id=>book.includes(id)):preOptions;
  const canN=count(canOptions,cap.can),prepN=count(prepOptions,cap.prepared);
  return {cl,v,cap,max,free,allOld,oldCan,oldPrep,oldBook,bookOptions,bookN,book,canOptions,preOptions,prepOptions,canN,prepN,canSwap:cl==='Wizard'?0:1,prepSwap:cap.timing==='level'?1:0}
 }
 function preview(c,cl,draft={},db){
  const p=M.preview(c,cl,true);if(!p)return null;
  const fixedSub=p.subclassDue&&M.read(c)[cl]?.subclass||'',sub=p.subclassDue&&catalog(cl).some(x=>x.id===(fixedSub||draft?.subclass))?fixedSub||draft.subclass:'';
  const next=draftCharacter(c,p,sub),tr=training(c,next,p,draft),sp=spellPlan(c,next,p,db,draft?.book);
  return {p,next,tr,sp,sub,fixedSub,missing:missing(c)}
 }
 function suggest(c,cl,draft,db){
  // Deterministic suggested selections are only a draft; user must confirm the plan.
  let d=copy(draft||{}),v=preview(c,cl,d,db);if(!v)return d;
  const choose=(k,opts)=>{if(opts.length&&!opts.includes(d[k]))d[k]=opts[0]};
  for(const [k,opts] of [['order',v.tr.orderOpts],['style',v.tr.styleOpts],['invocation',v.tr.invocationOpts],['skill',v.tr.skillOpts],['tool',v.tr.toolOpts],['language',v.tr.langOpts]])choose(k,opts);
  v=preview(c,cl,d,db);const fill=(old,opts,n)=>unique([...list(old).filter(v=>opts.includes(v)),...opts]).slice(0,n);
  d.masteries=fill([...v.tr.masterOld,...list(d.masteries)],v.tr.masterOpts,v.tr.masterN);d.languages=fill(d.languages,v.tr.rangerLangOpts,v.tr.rangerLangN);d.loreSkills=fill(d.loreSkills,v.tr.loreOpts,v.tr.loreN);
  v=preview(c,cl,d,db);d.expertise=fill(d.expertise,v.tr.expertOpts,v.tr.expertN);d.book=fill(d.book,v.sp.bookOptions,v.sp.bookN);
  v=preview(c,cl,d,db);d.can=fill(d.can||v.sp.oldCan,v.sp.canOptions,v.sp.canN);d.prepared=fill(d.prepared||v.sp.oldPrep,v.sp.prepOptions,v.sp.prepN);
  return d
 }
 const masteryWeapons=(c,cl)=>weapons.filter(w=>{const item=Equipment.item(w.id);return item&&Equipment.allowed(c,item)&&(cl!=='Barbarian'||!item.props.includes('r'))}).map(w=>w.id);
 function masteryRestOptions(g,c,cl){
  const l=M.classLevel(c,cl),cap=masteryMax(cl,l);if(!cap)return null;
  const opts=masteryWeapons(c,cl),old=list(M.classChoices(c,cl).masteries).filter(id=>opts.includes(id));
  const open=!g.archived&&!g.encounter&&c.campRest?.prepAt===CampaignPreparation.stamp(g)&&!c.campRest?.masteryUsed?.[cl];
  return {cl,open,opts,old:unique(old),n:Math.min(cap,opts.length),swap:['Barbarian','Fighter'].includes(cl)?1:cap}
 }
 function masteryRest(g,id,cl,picks,approved){
  const m=allowed(g,id),c=m?.character,o=c&&masteryRestOptions(g,c,cl);if(!approved||!o?.open||!choicesValid(picks,o.opts,o.n)||diff(o.old,picks).length>Math.max(o.swap,o.old.length-o.n))return fail('Uzun dinlenme, ZE onayı, doğru ustalık sayısı ve sınıf değiştirme sınırı gerekli.');
  const choice={...M.classChoices(c,cl),masteries:picks.slice()};setChoices(c,cl,choice);c.campRest.masteryUsed={...c.campRest.masteryUsed,[cl]:true};
  Campaign.log(g,'hazırlık',cl+' · Silah ustalığı: '+picks.map(id=>Equipment.item(id).name).join(', '),c.name);return {ok:true}
 }
 const maxRemoved=(old,n,swap)=>Math.max(swap,old.length-n);
 function validateSpells(sp,draft){
  if(!choicesValid(draft.book||[],sp.bookOptions,sp.bookN))return 'Büyü kitabına '+sp.bookN+' yeni ve uygun büyü seç.';
  if(!choicesValid(draft.can||[],sp.canOptions,sp.canN)||!choicesValid(draft.prepared||[],sp.prepOptions,sp.prepN))return 'Geçerli sınıf kotasına kadar '+sp.canN+' basit / '+sp.prepN+' hazırlanmış büyü seç.';
  if(diff(sp.oldCan,draft.can||[]).length>maxRemoved(sp.oldCan,sp.canN,sp.canSwap))return 'Basit büyü değiştirme sınırı aşıldı.';
  if(diff(sp.oldPrep,draft.prepared||[]).length>maxRemoved(sp.oldPrep,sp.prepN,sp.prepSwap))return 'Hazırlanmış büyü değiştirme sınırı aşıldı. Dinlenmede değiştirilebilen sınıflar bu aşamada yalnız yeni büyü ekler.';
  return null
 }
 function applySpells(next,sp,draft,db){
  const cl=sp.cl;if(!sp.cap.prepared&&!sp.cap.can)return;
  const keep=sp.allOld.filter(id=>sp.free.includes(id)||!Object.hasOwn(db,id));next.progression.mixedSpells??={};
  if(next.class===cl){next.spellChoices??={};next.spellChoices.can=unique([...(draft.can||[]),...keep.filter(id=>db[id]?.level===0)]);next.spellChoices.prepared=unique([...(draft.prepared||[]),...keep.filter(id=>db[id]?.level>0)]);next.progression.mixedSpells[cl]=keep.filter(id=>!db[id])}
  else next.progression.mixedSpells[cl]=unique([...(draft.can||[]),...(draft.prepared||[]),...keep]);
  if(cl==='Wizard'){next.progression.mixedBooks??={};next.progression.mixedBooks.Wizard=sp.book;if(next.class==='Wizard'){next.spellChoices??={};next.spellChoices.book=sp.book.slice()}if(next.mixedCombat?.mastery)next.mixedCombat.mastery.prepared=[]}
 }
 function plan(g,id,cl,draft,db,maxHP,approved){const m=allowed(g,id),c=m?.character;if(!c||!draft||typeof draft!=='object'||!approved)return fail('Savaş dışında ZE onayı gerekli.');if(!P.eligible(c,approved))return fail('XP eşiği veya seviye sınırı uygun değil.');
  const state=B.state(c,maxHP(c));if(state.hp<=0||state.death.dead)return fail('Karakter hayatta ve en az 1 SP olmalı.');
  if(missing(c).length)return fail('Önce eksik alt sınıf seçimini kaydet.');
  const v=preview(c,cl,draft,db);if(!v)return fail('Çoklu sınıf kabiliyet şartı veya seviye sınırı uygun değil.');
  const {p,tr,sp,sub}=v;if(p.subclassDue&&!sub)return fail('Uygun alt sınıf seç.');
  if(!['fixed','roll'].includes(draft.hpMode))return fail('Can puanı yöntemi seç.');
  const manual=p.epic||p.asi&&draft.benefit==='feat',kind=p.epic&&draft.featType==='epic'?'epic':'general',feat=manual?{name:typeof draft.featName==='string'?draft.featName.trim():'',kind,increase:draft.featIncrease}:null;
  if(manual&&(!feat.name||feat.name.length>80||!Number.isInteger(feat.increase)||feat.increase< -1||feat.increase>5||feat.increase>=0&&c.scores[feat.increase]>=(kind==='epic'?30:20)))return fail('ZE onaylı yetenek adı ve uygun isteğe bağlı +1 kabiliyet seçimi gerekli.');
  if(p.asi&&!manual&&(!Array.isArray(draft.asi)||draft.asi.length!==2||draft.asi.some(i=>!Number.isInteger(i)||i<0||i>5)||c.scores.some((n,i)=>draft.asi.includes(i)&&n+draft.asi.filter(x=>x===i).length>20)))return fail('İki geçerli kabiliyet artışı, azami 20.');
  if(tr.errors.length)return fail(tr.errors[0]);
  const err=validateSpells(sp,draft);if(err)return fail(err);
  return {...v,c,m,state,feat,oldMax:maxHP(c)}
 }
 async function advance(g,id,cl,draft,db,maxHP,approved,roll){
  let d;try{d=copy(draft)}catch{return fail('Geçersiz gelişim planı.')}
  let q=plan(g,id,cl,d,db,maxHP,approved);if(q.error)return q;const before=JSON.stringify([g.clock,g.seconds,q.c]),c=q.c;
  let raw;
  if(d.hpMode==='roll'){const r=await roll(q.p.die,1,'Seviye '+q.p.total+' · Can puanı');if(!Array.isArray(r)||r.length!==1||!Number.isInteger(r[0])||r[0]<1||r[0]>q.p.die)return {cancelled:true};raw=r[0]}
  q=plan(g,id,cl,d,db,maxHP,approved);if(q.error||q.c!==c||JSON.stringify([g.clock,g.seconds,c])!==before)return fail('Kampanya değişti; planı yeniden onayla.');
  const result=M.advance(copy(c),cl,{strict:true,subclass:q.sub,catalog:VarnhalSubclassCatalog,hpMode:d.hpMode,raw,speciesBonus:bonus(c),asiPicks:q.p.asi&&!q.feat?d.asi:[],manualFeat:q.feat});if(!result)return fail('Seviye planı doğrulanamadı.');
  // Carry all class-local training data from the validated draft, not the proposed level counters.
  const next=q.next;result.progression={...next.progression,...result.progression};
  for(const key of ['mixedClassChoices','mixedSkills','mixedTools','mixedLanguages','classData','subclassData'])if(next.progression[key]!==undefined)result.progression[key]=next.progression[key];
  if(next.classChoices)result.classChoices=next.classChoices;if(next.expertise)result.expertise=next.expertise;
  result.progression.mode=P.mode(c);result.progression.xp=P.mode(c)==='milestone'?Math.max(P.xp(c),P.thresholds[result.level-1]):P.xp(c);
  applySpells(result,q.sp,d,db);
  const newMax=maxHP(result),gain=newMax-q.oldMax;
  if(!Number.isSafeInteger(newMax)||newMax<1||gain<1)return fail('Azami SP hesabı geçersiz.');
  const old=q.state,st=B.state(result,newMax);result.mixedCombat={...(result.mixedCombat||{}),hp:Math.min(newMax,old.hp+gain),temp:old.temp,spent:st.spent,regular:st.regular,pact:st.pact,hit:st.hit,death:old.death,manual:old.manual,restOpen:false};
  if(result.campRest)result.campRest={...result.campRest,prepAt:null,restAt:null,lastRestStamp:null};
  // XP, level, spells, HP, and resources are committed together.
  q.m.character=result;CampaignEffects.expire(g,result);const h=result.progression.history.at(-1);h.hpGain=gain;h.spells={canAdded:diff(d.can||[],q.sp.oldCan),preparedAdded:diff(d.prepared||[],q.sp.oldPrep),bookAdded:d.book||[]};h.epicPending=q.p.epic&&!q.feat;
  Campaign.log(g,'gelişim','Seviye '+result.level+' · '+cl+' '+q.p.next+' · '+(d.hpMode==='fixed'?'Sabit '+h.raw:'Z'+q.p.die+' ['+h.raw+']')+' · azami SP '+signed(gain)+' · '+(q.sub?catalog(cl).find(x=>x.id===q.sub).name+' · ':'')+(h.feat?'ZE yeteneği: '+h.feat.name+' · ':'')+h.spells.preparedAdded.length+' yeni hazır / '+h.spells.bookAdded.length+' kitap büyüsü',result.name);
  return {ok:true,level:result.level,hpGain:gain,raw:h.raw,character:result}
 }
 return {xp,mode,assign,repairPrimal,catalog,missing,preview,suggest,plan,advance,masteryMax,masteryRestOptions,masteryRest,validateSpells}
})();

'use strict';
// Local, portable campaign ledger. Character templates remain separate from campaign copies.
const Campaign=(()=>{
 const VERSION=1,MAX_PARTY=5,MAX_ROWS=300,MAX_BYTES=7_000_000;
 const statuses=['Açık','Sürüyor','Tamamlandı','Başarısız','Beklemede'],npcStates=['Dost','Tarafsız','Şüpheli','Düşman','Bilinmiyor'];
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),str=(x,n=4000)=>typeof x==='string'?x.trim().slice(0,n):'';
 const integer=(x,min,max,d=min)=>Number.isSafeInteger(x)?Math.max(min,Math.min(max,x)):d;
 const copy=x=>JSON.parse(JSON.stringify(x)),now=()=>new Date().toISOString();
 let counter=0;const id=()=>typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():'camp-'+Date.now().toString(36)+'-'+(++counter).toString(36);
 const isCustom=g=>g?.kind==='custom'&&g.version===VERSION;
 const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_.:-]{1,100}$/.test(x);
 const date=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))?x:now();
 // Only plain JSON is accepted from backups; no executable or prototype-changing fields.
 function safeJson(x,depth=0){
  if(depth>40)return false;if(x===null||typeof x==='boolean'||typeof x==='string')return true;if(typeof x==='number')return Number.isFinite(x);
  if(Array.isArray(x))return x.length<=10000&&x.every(v=>safeJson(v,depth+1));
  return obj(x)&&Object.keys(x).length<=10000&&Object.entries(x).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&safeJson(v,depth+1))
 }
 function characterValid(c){if(!obj(c)||!str(c.name,80)||!Array.isArray(c.scores)||c.scores.length!==6||!c.scores.every(x=>Number.isInteger(x)&&x>=1&&x<=30)||!str(c.class,30)||!str(c.species,80)||!str(c.background,80)||!Number.isInteger(c.level)||c.level<1||c.level>20)return false;
  const inv=c.equipment;
  if(inv!=null&&(!obj(inv)||!obj(inv.items)||Object.values(inv.items).some(n=>!Number.isSafeInteger(n)||n<0)||inv.cp!=null&&(!Number.isSafeInteger(inv.cp)||inv.cp<0)))return false;
  try{return !!Multiclass.read(c)[c.class]}catch{return false}
 }
 function create(o={}){
  const name=str(o.name,100);if(!name)return null;
  const g={kind:'custom',version:VERSION,id:id(),name,setting:str(o.setting,100)||'Varnhal',description:str(o.description),created:now(),updated:now(),archived:false,clock:0,seconds:0,party:[],active:'',scene:'',scenes:[],quests:[],npcs:[],journal:[],sessions:[],session:'',encounters:[],encounter:null};
  addScene(g,{title:'Başlangıç',location:g.setting,text:'Zindan Efendisi sahneyi belirler.'});return g
 }
 const getMember=(g,k)=>g.party.find(x=>x.id===k);
 const getScene=(g,k)=>g.scenes.find(x=>x.id===k);
 const getSession=g=>g.sessions.find(x=>x.id===g.session);
 const touch=g=>g.updated=now();
 function log(g,type,text,who=''){
  text=str(text,4000);if(!text)return false;
  g.journal.push({id:id(),at:now(),clock:g.clock,seconds:g.seconds||0,session:g.session||'',scene:g.scene||'',type:str(type,30)||'not',who:str(who,80),text});if(g.journal.length>MAX_ROWS)g.journal.shift();touch(g);return true
 }
 function addMember(g,c){if(g.archived||g.encounter||g.party.length>=MAX_PARTY||!characterValid(c)||!safeJson(c)||g.party.some(x=>x.templateId===c.id&&c.id))return null;
  const m={id:id(),templateId:validId(c.id)?c.id:'',character:copy(c)};delete m.character.campTorchUntil;delete m.character.mixedCombat;delete m.character.sheetState;delete m.character.actionState;delete m.character.campRest;delete m.character.campEffects;delete m.character.fieldMagic;delete m.character.campRecharge;
  const perm=carry(c.mixedCombat||{}),fresh={};if(perm.mastery){const x=pick(perm.mastery,['book','prepared','pactWeapon','pactType']);if(Object.keys(x).length)fresh.mastery=x}if(perm.completion){const x=pick(perm.completion,['lore','loreEdit','style','primaryStyle','blessed','items','itemSeq','archive','rites','pledges','records','companionKnown']);if(Object.keys(x).length)fresh.completion=x}if(Object.keys(fresh).length)m.character.mixedCombat=fresh;g.party.push(m);if(!g.active)g.active=m.id;log(g,'grup',m.character.name+' gruba katıldı.');return m
 }
 function removeMember(g,k){if(g.archived||g.encounter||!getMember(g,k))return false;const m=getMember(g,k);g.party=g.party.filter(x=>x.id!==k);if(g.active===k)g.active=g.party[0]?.id||'';log(g,'grup',m.character.name+' gruptan ayrıldı.');return true}
 function selectMember(g,k){if(g.archived||!getMember(g,k))return false;g.active=k;touch(g);return true}
 function addScene(g,o){if(g.archived||g.encounter||g.scenes.length>=MAX_ROWS||!str(o.title,100))return null;const s={id:id(),title:str(o.title,100),location:str(o.location,100),text:str(o.text),visited:false};g.scenes.push(s);if(!g.scene){g.scene=s.id;s.visited=true}log(g,'sahne','Sahne eklendi: '+s.title);return s}
 function editScene(g,k,o){const s=getScene(g,k);if(g.archived||g.encounter||!s||!str(o.title,100))return false;Object.assign(s,{title:str(o.title,100),location:str(o.location,100),text:str(o.text)});touch(g);return true}
 function visit(g,k){const s=getScene(g,k);if(g.archived||g.encounter||!s)return false;g.scene=k;s.visited=true;log(g,'sahne','Sahne: '+s.title+(s.location?' · '+s.location:''));return true}
 function addQuest(g,o){if(g.archived||g.quests.length>=MAX_ROWS||!str(o.title,100))return null;const q={id:id(),title:str(o.title,100),text:str(o.text),status:'Açık'};g.quests.push(q);log(g,'görev','Yeni görev: '+q.title);return q}
 function quest(g,k,status){const q=g.quests.find(x=>x.id===k);if(g.archived||!q||!statuses.includes(status)||status===q.status)return false;q.status=status;log(g,'görev',q.title+' → '+status);return true}
 function addNPC(g,o){if(g.archived||g.npcs.length>=MAX_ROWS||!str(o.name,100)||!npcStates.includes(o.relation))return null;const n={id:id(),name:str(o.name,100),location:str(o.location,100),relation:o.relation,notes:str(o.notes)};g.npcs.push(n);log(g,'kişi','Kaydedilen kişi: '+n.name);return n}
 function editNPC(g,k,o){const n=g.npcs.find(x=>x.id===k);if(g.archived||!n||!str(o.name,100)||!npcStates.includes(o.relation))return false;Object.assign(n,{name:str(o.name,100),location:str(o.location,100),relation:o.relation,notes:str(o.notes)});touch(g);return true}
 function startSession(g,title){if(g.archived||g.session||g.sessions.length>=MAX_ROWS)return null;const s={id:id(),title:str(title,100)||'Oturum '+(g.sessions.length+1),started:now(),ended:'',summary:'',startClock:g.clock,endClock:null};g.sessions.push(s);g.session=s.id;log(g,'oturum',s.title+' başladı.');return s}
 function endSession(g,summary){const s=getSession(g);if(g.archived||!s||g.encounter)return false;s.ended=now();s.summary=str(summary);s.endClock=g.clock;log(g,'oturum',s.title+' bitti.'+(s.summary?' '+s.summary:''));g.session='';return true}
 function torchStatus(g,c){
  const now=g.clock*60+(g.seconds||0),left=Number.isSafeInteger(c.campTorchUntil)?c.campTorchUntil-now:0,stock=c.equipment?.items?.Torch;
  const ms=c.mixedCombat||{},labels=Array.isArray(ms.manual)?ms.manual.slice():[];
  if(typeof CampaignEffects!=='undefined')labels.push(...CampaignEffects.effects(c,now).map(x=>x.label));
  const ready=(ms.hp??1)>0&&!ms.death?.dead&&!ms.relentlessPending&&
   !(typeof CombatRules!=='undefined'?CombatRules.flags(labels).incapacitated:labels.some(x=>['Sürgünde','Etkisiz','Felçli','Taşlaşmış','Sersemlemiş','Bilinçsiz'].includes(x)));
  return {stock:Number.isSafeInteger(stock)&&stock>0?stock:0,seconds:Number.isSafeInteger(c.campTorchUntil)&&left>0&&left<=3600?left:0,ready}
 }
 function torch(g,id,action,to){
  const c=getMember(g,id)?.character;
  if(!c||g.archived||g.encounter)return false;
  const {stock,seconds,ready}=torchStatus(g,c);
  if(!ready)return false;
  if(action==='ignite'){
   if(seconds||!stock)return false;
   if(stock===1)delete c.equipment.items.Torch;else c.equipment.items.Torch=stock-1;
   c.campTorchUntil=g.clock*60+(g.seconds||0)+3600;
   return log(g,'ışık',c.name+' meşale yaktı. Stokta '+(stock-1)+' adet kaldı.',c.name)
  }
  if(!seconds)return false;
  if(action==='pass'){
   const recipient=getMember(g,to)?.character;
   if(!recipient||recipient===c)return false;
   const status=torchStatus(g,recipient);
   if(!status.ready||status.seconds)return false;
   recipient.campTorchUntil=c.campTorchUntil;delete c.campTorchUntil;
   return log(g,'ışık',c.name+' meşaleyi '+recipient.name+' adlı grup üyesine verdi.',c.name)
  }
  if(action!=='extinguish')return false;
  delete c.campTorchUntil;
  return log(g,'ışık',c.name+' meşaleyi söndürdü.',c.name)
 }
 function expireTorches(g,before){
  for(const {character:c} of g.party){
   if(!Number.isSafeInteger(c.campTorchUntil)||c.campTorchUntil>g.clock*60+(g.seconds||0))continue;
   if(c.campTorchUntil>before)log(g,'ışık',c.name+' tarafından taşınan meşalenin süresi doldu.',c.name);
   delete c.campTorchUntil
  }
 }
 function time(g,minutes){if(g.archived||g.encounter||!Number.isInteger(minutes)||minutes<1||minutes>14400||g.clock+minutes>10_000_000)return false;const before=g.clock*60+(g.seconds||0);g.clock+=minutes;expireTorches(g,before);for(const m of g.party){if(typeof FieldMagic!=='undefined')FieldMagic.expire(g,m.character);if(typeof CampaignEffects!=='undefined')CampaignEffects.expire(g,m.character);if(typeof CampaignRecharge!=='undefined')CampaignRecharge.advance(g,m.character,before)}log(g,'zaman','Oyun zamanı +'+minutes+' dk.');return true}
 function clockText(v,seconds=0){seconds=integer(seconds,0,59);v=integer(v,0,10_000_000);const h=Math.floor((v%1440)/60),m=v%60;return 'Gün '+(Math.floor(v/1440)+1)+' · '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+(seconds?':'+String(seconds).padStart(2,'0'):'')}
 function recordRoll(g,m,die,values,mode='normal',bonus=0,dc=null,label='Serbest zar'){
  if(g.archived||!getMember(g,m)||![4,6,8,10,12,20,100].includes(die)||!['normal','adv','dis'].includes(mode)||mode!=='normal'&&die!==20||!Array.isArray(values)||values.length!==(mode==='normal'?1:2)||values.some(v=>!Number.isInteger(v)||v<1||v>die)||!Number.isInteger(bonus)||bonus< -20||bonus>50||dc!==null&&(!Number.isInteger(dc)||dc<1||dc>50))return null;
  const raw=mode==='adv'?Math.max(...values):mode==='dis'?Math.min(...values):values[0],total=raw+bonus,who=getMember(g,m).character.name,pass=dc===null?null:total>=dc;
  log(g,'zar',str(label,120)+' · Z'+die+' ['+values.join(', ')+']'+(mode==='normal'?'':' → '+raw)+' '+(bonus>=0?'+':'−')+Math.abs(bonus)+' = '+total+(dc===null?'':' / ZD '+dc+' · '+(pass?'Başarılı':'Başarısız')),who);return {raw,total,pass}
 }
 function note(g,text){return !g.archived&&log(g,'not',text,getMember(g,g.active)?.character.name||'ZE')}
 function rename(g,o){if(g.archived||!str(o.name,100))return false;g.name=str(o.name,100);g.setting=str(o.setting,100)||'Varnhal';g.description=str(o.description);touch(g);return true}
 function archive(g,on=true){if(g.encounter||g.session)return false;g.archived=!!on;touch(g);return true}
 // Persist limited non-encounter ledgers; never carry target indices or map state.
 const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>o?.[k]!==undefined).map(k=>[k,copy(o[k])]));
 function carry(old={}){
  const out=pick(old,['hp','temp','spent','hit','regular','pact','death','manual','relentlessUses','rageRecoveryUsed','metabolismUsed']);
  const groups={wizard:['id','used','barrier','resist'],fighter:['id','used','bound','heroic'],barbarian:['id','form','frightUsed'],tactics:['landType','landOpen','landFreeUsed','landRecoveryUsed','landRecoverySpent','overchannel','hunterStyle'],mastery:['book','prepared','prey','pactWeapon','pactType'],completion:['lore','loreEdit','style','primaryStyle','blessed','smiteFree','nimbusUsed','wingUsed','items','itemSeq','archive','rites','pledges','records','stealUsed','companionKnown'],triggers:['fiendUsed']};
  for(const [k,keys] of Object.entries(groups)){const v=pick(old[k],keys);if(Object.keys(v).length)out[k]=v}
  if(old.completion?.dragon?.freeUsed!==undefined){out.completion??={};out.completion.dragon={freeUsed:!!old.completion.dragon.freeUsed}}
  if(old.remaining?.paths){out.remaining={paths:{}};for(const [k,v] of Object.entries(old.remaining.paths))out.remaining.paths[k]=pick(v,k==='gloom'?['element']:['used','element'])}
  if(old.advanced){out.advanced={};for(const [k,v] of Object.entries(old.advanced))out.advanced[k]=pick(v,['used','element'])}
  return out
 }
 function longRestWait(g,c){
  const r=c.campRest;
  if(!Number.isSafeInteger(r?.lastLong))return 0;
  const seconds=integer(r.lastLongSeconds,0,59);
  return Math.max(0,(r.lastLong+960-g.clock)*60+seconds-(g.seconds||0))
 }
 function rest(g,ids,long,maxHP,approved){
  if(g.archived||g.encounter||!approved||typeof long!=='boolean'||!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length)return {error:'ZE onayı ve savaş dışında geçerli grup gerekli.'};
  const before=g.clock*60+(g.seconds||0),end=g.clock+(long?480:60);if(end>10_000_000)return {error:'Oyun saati sınırı aşıldı.'};
  const plans=[];for(const id of ids){const m=getMember(g,id);if(!m)return {error:'Karakter bulunamadı.'};const c=m.character,max=maxHP(c),s=MixedCombat.state(c,max);
   if(s.hp<=0||s.death.dead)return {error:c.name+' dinlenmek için en az 1 SP ile hayatta olmalı.'};
   if(long&&longRestWait(g,c)>0)return {error:c.name+' için önceki uzun dinlenmenin bitişinden sonra 16 saat geçmeli.'};
   const old=carry(c.mixedCombat);if(!MixedCombat.rest(c,s,max,long))return {error:'Dinlenme uygulanamadı.'};
   // A campaign rest occurs outside encounter tracking. Keep progression and inventory only.
   const cv={...c,level:c.level};
   if(old.wizard)WizardRules.rest(cv,old.wizard,long);
   if(old.fighter)FighterRules.rest(cv,old.fighter,long);
   if(old.barbarian&&long)old.barbarian.frightUsed=false;
   if(old.tactics){const t=Tactics.state(cv,old.tactics);Tactics.rest(t,long);old.tactics=t}
   if(old.remaining){const q=RemainingRules.state(cv,old.remaining);RemainingRules.rest(cv,q,long);old.remaining=q;old.effects=(old.effects||[]).filter(e=>e.spell!=='rogue-hidden')}
   if(old.advanced){const l=LevelFeatures.state(cv,old.advanced);LevelFeatures.rest(cv,l,long);old.advanced=l}
   if(long&&old.triggers)old.triggers.fiendUsed=false;
   if(long&&old.completion){for(const k of ['smiteFree','nimbusUsed','wingUsed','stealUsed'])old.completion[k]=false;if(old.completion.dragon)old.completion.dragon.freeUsed=false}
   const persistent=carry(old);const field=!long&&typeof FieldMagic!=='undefined'?FieldMagic.state(c,end,g.seconds).rows.find(r=>r.conc):null;
   plans.push({c,next:{...persistent,...pick(s,['hp','temp','spent','hit','regular','pact','death','manual','relentlessUses','rageRecoveryUsed','metabolismUsed']),conc:field?.id||'',restOpen:!long},max})
  }
  g.clock=end;expireTorches(g,before);
  for(const {c,next} of plans){c.mixedCombat=next;c.campRest={...c.campRest,restAt:long?null:end,prepAt:long?end*60+(g.seconds||0):null,prepUsed:{},masteryUsed:{},memorizeUsed:false,lastRestStamp:end*60+(g.seconds||0)};if(long){c.campRest.lastLong=end;c.campRest.lastLongSeconds=g.seconds||0}if(typeof FieldMagic!=='undefined')FieldMagic.expire(g,c,long)}
  for(const m of g.party){if(typeof FieldMagic!=='undefined')FieldMagic.expire(g,m.character);if(typeof CampaignEffects!=='undefined')CampaignEffects.expire(g,m.character);if(typeof CampaignRecharge!=='undefined')CampaignRecharge.advance(g,m.character,before,ids.includes(m.id)?long?'long':'short':null)}
  log(g,'dinlenme',(long?'Uzun (8 saat)':'Kısa (1 saat)')+' · '+plans.map(p=>p.c.name).join(', '));return {ok:true}
 }
 function restRecovery(g,id,cl,maxHP,key){
  const c=getMember(g,id)?.character;
  if(!c||g.archived||g.encounter||c.campRest?.restAt!==g.clock||c.campRest?.lastRestStamp!==g.clock*60+(g.seconds||0))return null;
  const s=MixedCombat.state(c,maxHP(c));
  s.restOpen=true;s.tactics={...c.mixedCombat?.tactics};
  if(key===undefined)return MixedCombat.recoveryOptions(c,s,cl);
  const result=MixedCombat.recoverSlots(c,s,cl,key);
  if(!result)return null;
  Object.assign(c.mixedCombat,{regular:s.regular,spent:s.spent,tactics:s.tactics});
  log(g,'dinlenme',result,c.name);
  return result
 }
 function canUseHitDice(g,id,die,count,maxHP){
  const m=getMember(g,id),stamp=g.clock*60+(g.seconds||0);
  if(g.archived||g.encounter||!m||m.character.campRest?.restAt!==g.clock||m.character.campRest?.lastRestStamp!==stamp)return false;
  const c=m.character,max=maxHP(c),s=MixedCombat.state(c,max);
  s.restOpen=true;
  return MixedCombat.canRollHitDice(c,s,max,die,count)
 }
 function hitDice(g,id,die,count,rolls,maxHP){
  if(!canUseHitDice(g,id,die,count,maxHP))return null;
  const c=getMember(g,id).character,max=maxHP(c),s=MixedCombat.state(c,max);
  s.restOpen=true;
  const gain=MixedCombat.healHitDice(c,s,max,die,count,rolls);
  if(gain===null)return null;
  c.mixedCombat={...c.mixedCombat,hp:s.hp,hit:s.hit,death:s.death};
  log(g,'dinlenme',count+'Z'+die+' ['+rolls.join(', ')+'] · +'+gain+' SP',c.name);
  return {gain}
 }
 function hitDie(g,id,die,raw,maxHP){return hitDice(g,id,die,1,[raw],maxHP)}
 // One battle per campaign; its full state is stored on an isolated combat copy.
 // A party of up to five uses one full hero and up to four independent ally sheets.
 function startEncounter(g,title,leader){
  if(g.archived||g.encounter||!getMember(g,leader)||g.encounters.length>=MAX_ROWS||!str(title,100))return null;
  const m=getMember(g,leader),c=copy(m.character),prev=c.mixedCombat||{},others=g.party.filter(x=>x.id!==leader);
  // Preserve use counters, HP, death, manual conditions, non-encounter equipment; reset only encounter state.
  const carried=carry(prev);if(c.campRest){c.campRest.restAt=null;c.campRest.prepAt=null}
  c.mixedCombat={...carried,...(typeof CampaignEffects!=='undefined'?{effects:CampaignEffects.effects(c,CampaignEffects.stamp(g))}:{}),styleOpen:true,roster:{enemies:3,allies:Math.max(2,others.length)}};
  const e={id:id(),title:str(title,100),scene:g.scene,leader,started:now(),startStamp:g.clock*60+(g.seconds||0),character:c,allies:others.map((x,i)=>({id:x.id,key:'ally'+(i+1),startRegular:null,startPact:null})),configured:false};g.encounter=e;log(g,'savaş','Karşılaşma başladı: '+e.title,m.character.name);return e
 }
 function endEncounter(g,summary,result='Tamamlandı'){
  const e=g.encounter,m=e&&getMember(g,e.leader);if(g.archived||!e||!m||!['Tamamlandı','Geri çekilme','İptal edildi'].includes(result))return false;const battle=e.character.mixedCombat;if(result!=='İptal edildi'&&(battle?.relentlessPending||Object.values(battle?.completion?.tokens||{}).some(t=>t.relentlessPending)))return false;
  // A canceled encounter before commitment preserves every party member. Otherwise copy back the combat record.
  const before=g.clock*60+(g.seconds||0);
  if(result!=='İptal edildi'){
   m.character=copy(e.character);
   const ms=e.character.mixedCombat,portable=typeof CampaignEffects!=='undefined'&&e.configured,elapsed=portable?CampaignEffects.rounds(e)*6:0,at=Math.min(600000000+59,g.clock*60+(g.seconds||0)+elapsed);
   if(portable){
    // The unfinished current round is charged once when combat closes.
    const saveTorch=(ch,key)=>{
     const fuel=ms?.encounter?.lights?.find(l=>l.carrier===key)?.fuel;
     if(Number.isInteger(fuel)&&fuel>1&&fuel<=600)ch.campTorchUntil=at+(fuel-1)*6;
     else delete ch.campTorchUntil
    };
    // Each caster owns a separate field record, even when two items share a carrier.
    const memberFor=key=>getMember(g,key==='self'?e.leader:e.allies.find(a=>a.key===key)?.id);
    for(const light of Array.isArray(ms?.encounter?.objectLights)?ms.encounter.objectLights:[]){
     const caster=memberFor(light?.caster),owner=memberFor(light?.carrier);
     const grounded=!light?.carrier&&Array.isArray(light?.pos)&&light.pos.length===3&&light.pos[2]===0&&[...light.pos].every(v=>Number.isInteger(v)&&v>=0&&v<=24);
     if(!caster||(!owner&&!grounded))continue;
     const rows=caster.character.fieldMagic?.rows;
     const row=Array.isArray(rows)&&rows.find(r=>r?.id==='Light');
     if(row&&row.carrier)row.carrier=grounded?'':owner.id
    }
    saveTorch(m.character,'self');
    if(typeof FieldMagic!=='undefined')FieldMagic.captureFlame(m.character,ms?.encounter,at);
    for(const a of e.allies){const member=getMember(g,a.id);if(member)saveTorch(member.character,a.key)}
    CampaignEffects.capture(m.character,ms?.effects,ms?.supportMagic,'self',at);g.clock=Math.floor(at/60);g.seconds=at%60}
   if(ms?.completion?.tokens&&ms?.encounter?.allies)for(const a of e.allies){
    const member=getMember(g,a.id),t=ms.completion.tokens[a.key],p=ms.encounter.allies[a.key];if(!member||!t||p?.profile!=='custom'||!p.sheet)continue;
    const x=member.character,old=x.mixedCombat||{},pool=Multiclass.casting(x),regular=pool.regular.map((cap,i)=>Math.max(0,Math.min(cap,(old.regular?.[i]||0)+(p.regular?.[i]||0)-(a.startRegular?.[i]||0)))),pact=Math.max(0,Math.min(pool.pact.count,(old.pact||0)+(p.pact||0)-(a.startPact||0)));const spent={...(old.spent||{})};if(p.sheet.linked&&p.spent&&typeof MixedCombat!=='undefined')for(const r of MixedCombat.resources(x))if(Number.isInteger(p.spent[r.key]))spent[r.key]=Math.max(0,Math.min(r.max,p.spent[r.key]));
    // Only ammunition actually used by the linked campaign member is committed.
    const ammo=p.sheet.linked?p.sheet.gear?.ammoKey:null;if(ammo&&x.equipment?.items&&Number.isInteger(p.ammoUsed)&&p.ammoUsed>0&&Number.isInteger(x.equipment.items[ammo])){x.equipment.items[ammo]=Math.max(0,x.equipment.items[ammo]-Math.min(p.ammoUsed,p.sheet.gear.ammo));if(ammo===x.equipment.weapon&&x.equipment.items[ammo]===0)x.equipment.weapon=''}
    if(portable)CampaignEffects.capture(x,t.effects,ms.supportMagic,a.key,at);
    if(p.sheet.linked){
     old.completion??={};if(typeof p.smiteFree==='boolean'&&Multiclass.classLevel(x,'Paladin')>=2)old.completion.smiteFree=p.smiteFree;
     for(const item of old.completion.items||[]){const used=(p.sheet.items||[]).find(i=>i.id===item.id&&i.spell===item.spell&&i.max===item.max&&i.cost===item.cost);if(used&&Number.isInteger(used.charges)&&used.charges>=0&&used.charges<=item.charges)item.charges=used.charges}
    }
    const manual=p.sheet.linked&&typeof SpellCombat!=='undefined'?[...new Set([...(Array.isArray(old.manual)?old.manual:[]).filter(label=>!SpellCombat.effects([{label,spell:'test'}]).length),...(t.effects||[]).filter(v=>v.spell==='Kampanya durumu:'+v.label).map(v=>v.label)])]:(Array.isArray(old.manual)?old.manual:[]).slice();x.mixedCombat={...carry(old),hp:t.hp,temp:t.temp,death:copy(t.death||{}),regular,pact,spent,manual,...(Multiclass.classLevel(x,'Barbarian')>=11?{relentlessUses:Math.max(0,Math.min(9999,p.relentlessUses||0))}:{}),...(Multiclass.classLevel(x,'Barbarian')>=15?{rageRecoveryUsed:p.rageRecoveryUsed===true}:{}),...(Multiclass.classLevel(x,'Monk')>=2?{metabolismUsed:p.metabolismUsed===true}:{})};
   }
   if(ms)m.character.mixedCombat={...carry(ms),...(portable?{effects:CampaignEffects.effects(m.character,at)}:{})};
  }
  if(result!=='İptal edildi')for(const member of g.party){if(member.character.campRest){member.character.campRest.restAt=null;member.character.campRest.prepAt=null;member.character.campRest.lastRestStamp=null}if(typeof FieldMagic!=='undefined')FieldMagic.expire(g,member.character,true);if(typeof CampaignEffects!=='undefined')CampaignEffects.expire(g,member.character);if(typeof CampaignRecharge!=='undefined')CampaignRecharge.advance(g,member.character,before)}
  g.encounters.push({id:e.id,title:e.title,scene:e.scene,leader:e.leader,started:e.started,ended:now(),result,summary:str(summary),round:integer(e.character.mixedCombat?.round,1,9999),log:(e.character.mixedCombat?.log||[]).slice(0,40)});
  g.encounter=null;log(g,'savaş',e.title+' · '+result+(str(summary)?' · '+str(summary):''));return true
 }
 function validate(g){
  if(!isCustom(g)||!safeJson(g)||!validId(g.id)||!str(g.name,100)||!Array.isArray(g.party)||g.party.length>MAX_PARTY||!Array.isArray(g.scenes)||!g.scenes.length||!Array.isArray(g.quests)||!Array.isArray(g.npcs)||!Array.isArray(g.journal)||!Array.isArray(g.sessions)||!Array.isArray(g.encounters)||![g.scenes,g.quests,g.npcs,g.journal,g.sessions,g.encounters].every(a=>a.length<=MAX_ROWS)||!Number.isSafeInteger(g.clock)||g.clock<0||g.clock>10_000_000||g.seconds!==undefined&&(!Number.isInteger(g.seconds)||g.seconds<0||g.seconds>59))return false;
  const unique=(rows,check)=>rows.every(x=>obj(x)&&validId(x.id)&&check(x))&&new Set(rows.map(x=>x.id)).size===rows.length;
  if(!unique(g.party,x=>characterValid(x.character))||g.party.length&&!getMember(g,g.active)||!unique(g.scenes,x=>!!str(x.title,100))||!getScene(g,g.scene)||!unique(g.quests,x=>!!str(x.title,100)&&statuses.includes(x.status))||!unique(g.npcs,x=>!!str(x.name,100)&&npcStates.includes(x.relation))||!unique(g.journal,x=>typeof x.text==='string'&&x.text.length<=4000)||!unique(g.sessions,x=>!!str(x.title,100))||g.session&&!getSession(g)||!unique(g.encounters,x=>!!str(x.title,100)))return false;
  if(g.encounter){
   const b=g.encounter,r=b.character?.mixedCombat?.roster;
   if(!Number.isInteger(r?.allies)||r.allies<2||r.allies>4||!Number.isInteger(r.enemies)||r.enemies<3||r.enemies>6||
      !Array.isArray(b.allies)||b.allies.length!==g.party.length-1||new Set(b.allies.map(a=>a?.id)).size!==b.allies.length||
      b.allies.some(a=>Number(a?.key?.[4])>r.allies))return false
  }
  if(g.encounter&&(!obj(g.encounter)||!validId(g.encounter.id)||!getMember(g,g.encounter.leader)||!characterValid(g.encounter.character)||!Array.isArray(g.encounter.allies)||g.encounter.allies.length>4||!g.encounter.allies.every(x=>getMember(g,x.id)&&x.id!==g.encounter.leader&&/^ally[1-4]$/.test(x.key))||new Set(g.encounter.allies.map(x=>x.key)).size!==g.encounter.allies.length))return false;
  return true
 }
 function backupFits(raw){
  if(typeof raw!=='string'||raw.length>MAX_BYTES)return false;
  if(typeof TextEncoder!=='undefined')return new TextEncoder().encode(raw).length<=MAX_BYTES;
  return encodeURI(raw).replace(/%[0-9a-f]{2}/gi,'x').length<=MAX_BYTES
 }
 function serialize(g){if(!validate(g))return null;const data={format:'varnhal-campaign',version:VERSION,campaign:g},pretty=JSON.stringify(data,null,2);if(backupFits(pretty))return pretty;const compact=JSON.stringify(data);return backupFits(compact)?compact:null}
 function importText(raw){if(!backupFits(raw))return {error:'Yedek dosyası çok büyük.'};let data;try{data=JSON.parse(raw)}catch{return {error:'JSON dosyası okunamadı.'}}
  if(data?.format!=='varnhal-campaign'||data.version!==VERSION||!validate(data.campaign))return {error:'Geçerli Varnhal kampanya yedeği değil.'};
  const g=copy(data.campaign);g.id=id();g.name=str(g.name,100);g.setting=str(g.setting,100);g.created=date(g.created);g.updated=now();log(g,'yedek','Kampanya ayrı kopya olarak içe aktarıldı.');return {campaign:g}
 }
 return {expireTorches,torchStatus,torch,log,VERSION,MAX_PARTY,MAX_BYTES,statuses,npcStates,isCustom,create,validate,getMember,getScene,getSession,addMember,removeMember,selectMember,addScene,editScene,visit,addQuest,quest,addNPC,editNPC,startSession,endSession,time,clockText,longRestWait,rest,restRecovery,hitDie,hitDice,canUseHitDice,recordRoll,note,rename,archive,startEncounter,endEncounter,serialize,importText};
})();
if(typeof module!=='undefined')module.exports=Campaign;

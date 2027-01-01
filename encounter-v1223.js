'use strict';
// Original Varnhal training opponents, not official monster stat blocks.
// Enemy action ledger, optional scripted tactics, and deterministic grid geometry.
const buildEncounter=(C,RX,S,CR)=>{
 const profiles={
  raider:{name:'Kül Akıncısı',ac:13,save:1,attack:4,dc:12,con:2,level:3,speed:30,weapon:{name:'Paslı kılıç',range:5,die:8,bonus:2,type:'Kesici'},spells:[],slots:[]},
  archer:{name:'Sis Okçusu',ac:14,save:2,attack:5,dc:13,con:1,level:4,speed:30,weapon:{name:'Kısa yay',range:80,die:6,bonus:3,type:'Delici'},spells:[],slots:[]},
  ember:{name:'Köz Büyücüsü',ac:12,save:1,attack:5,dc:13,con:2,level:5,speed:30,weapon:{name:'Asa',range:5,die:6,bonus:1,type:'Ezici'},spells:['Fire Bolt','Ray of Frost','Magic Missile','Fireball'],slots:[4,3,2]},
  binder:{name:'Gölge Bağlayıcı',ac:13,save:2,attack:5,dc:14,con:2,level:5,speed:30,weapon:{name:'Hançer',range:5,die:4,bonus:2,type:'Delici'},spells:['Ray of Frost','Hold Person','Magic Missile'],slots:[4,3,2]},
  skirmisher:{name:'Pas Kargası',hp:18,ac:14,save:3,attack:5,dc:12,con:1,level:3,speed:40,weapon:{name:'Eğri bıçak',range:5,die:6,bonus:3,type:'Kesici'},spells:[],slots:[]},
  sentinel:{name:'Demir Nöbetçi',hp:48,ac:17,save:1,attack:6,dc:12,con:4,level:5,speed:25,weapon:{name:'Çelik topuz',range:5,die:10,bonus:4,type:'Ezici'},spells:[],slots:[]},
  brute:{name:'Taşboynuz',hp:68,ac:13,save:0,attack:7,dc:13,con:5,level:7,speed:30,weapon:{name:'Dev balta',range:10,die:12,bonus:5,type:'Kesici'},spells:[],slots:[]},
  hunter:{name:'Gece İz sürücüsü',hp:26,ac:15,save:4,attack:6,dc:13,con:2,level:5,speed:35,weapon:{name:'Av yayı',range:120,die:8,bonus:3,type:'Delici'},spells:[],slots:[]},
  frost:{name:'Kırağı Kâhini',hp:34,ac:12,save:2,attack:6,dc:14,con:2,level:6,speed:30,weapon:{name:'Buz asası',range:5,die:6,bonus:2,type:'Ezici'},spells:['Ray of Frost','Magic Missile'],slots:[4,3,0]},
  hexer:{name:'Solgun Mühürcü',hp:38,ac:14,save:2,attack:6,dc:15,con:3,level:7,speed:30,weapon:{name:'Dikenli asa',range:5,die:6,bonus:2,type:'Ezici'},spells:['Hold Person','Fire Bolt','Magic Missile'],slots:[4,3,0]},
  wisp:{name:'Köz Sureti',hp:22,ac:16,save:4,attack:7,dc:14,con:1,level:5,speed:40,weapon:{name:'Köz teması',range:5,die:8,bonus:2,type:'Ateş'},spells:['Fire Bolt'],slots:[]},
  storm:{name:'Gök Mührü Dokuyucusu',hp:54,ac:15,save:4,attack:7,dc:16,con:3,level:9,speed:30,weapon:{name:'Fırtına asası',range:5,die:8,bonus:3,type:'Ezici'},spells:['Ice Storm','Shatter','Ray of Frost','Magic Missile'],slots:[4,3,3,2]},
  juggernaut:{name:'Obsidyen Bekçisi',hp:90,ac:18,save:2,attack:8,dc:15,con:6,level:9,speed:20,weapon:{name:'Obsidyen tokmak',range:10,die:12,bonus:6,type:'Ezici'},spells:[],slots:[]}
 };
 const n=(v,a,b,d=a)=>Number.isInteger(v)?Math.max(a,Math.min(b,v)):d;
 const allyProfiles={
  guard:{name:'Öncü muhafız',hp:38,ac:16,speed:30,attack:5,save:2,initiative:1,weapon:{name:'Kılıç',range:5,die:8,bonus:3,type:'Kesici'},heals:0},
  scout:{name:'Uzak menzil izcisi',hp:26,ac:14,speed:35,attack:6,save:3,initiative:3,weapon:{name:'Yay',range:80,die:6,bonus:3,type:'Delici'},heals:0},
  medic:{name:'Saha şifacısı',hp:30,ac:14,speed:30,attack:4,save:3,initiative:1,weapon:{name:'Asa',range:5,die:6,bonus:2,type:'Ezici'},heals:3}
 };
 const allyState=(o)=>({profile:o?.profile==='custom'&&typeof AllyParty!=='undefined'?'custom':Object.hasOwn(allyProfiles,o?.profile)?o.profile:'manual',...(o?.profile==='custom'&&typeof AllyParty!=='undefined'?AllyParty.state(o):{}),acted:o?.acted===true,deathRolled:o?.deathRolled===true,turn:n(o?.turn,1,9999,1),heals:n(o?.heals,0,3,0)});
 const watchKeys=['self','ally1','ally2','ally3','ally4'];

 // Lights are encounter props. A carrier's current position is resolved on every check.
 const validRadius=x=>Number.isInteger(x)&&x>=0&&x<=120;
 const levelNames=['dark','dim','bright'];
 const lightKey=l=>l.carrier||l.pos.join(',');
 function lightState(list,enemyCount,allyCount){
  const out=[],keys=new Set(['self',...Array.from({length:enemyCount},(_,i)=>'enemy'+i),...watchKeys.slice(1,allyCount+1)]);
  if(!Array.isArray(list))return out;
  for(const l of list){
   if(!l||!validRadius(l.bright)||!validRadius(l.outer)||l.outer<l.bright||!l.outer)continue;
   const place=keys.has(l.carrier)?{carrier:l.carrier}:!l.carrier&&coord(l.pos)&&[...l.pos].every(Number.isInteger)?{pos:[...l.pos]}:null;
   // A forced drop can land on another light. Keep each timer independent.
   const fallen=l.fallen===true&&place?.pos?.[2]===0&&Object.hasOwn(l,'fuel');
   if(!place||!fallen&&out.some(v=>!v.fallen&&lightKey(v)===lightKey(place)))continue;
   if(Object.hasOwn(l,'fuel')){
    if(!(place.carrier?.match(/^(self|ally[1-4])$/)||place.pos?.[2]===0)||!Number.isInteger(l.fuel)||l.fuel<1||l.fuel>600)continue;
    out.push({...place,bright:20,outer:40,fuel:l.fuel,...(fallen?{fallen:true}:{})})
   }else out.push({...place,bright:l.bright,outer:l.outer});if(out.length===24)break
  }
  return out
 }
 function torchCount(c){
  const count=c?.equipment?.items?.Torch;
  return Number.isSafeInteger(count)&&count>0?count:0
 }
 function ignite(t,e,c){
  const stock=torchCount(c);
  if(!stock||!putLight(t,e,{carrier:'self',bright:20,outer:40,fuel:600}))return false;
  if(stock===1)delete c.equipment.items.Torch;else c.equipment.items.Torch=stock-1;
  return true
 }
 function torchReady(s,t,k){
   if(k!=='self'&&!C.allyKeys(t).includes(k))return false;
   const a=actor(s,t,k),labels=[...(a.effects||[]).map(x=>x.label),...(k==='self'?s.manual||[]:[])];
   return a.hp>0&&!a.death?.dead&&!a.relentlessPending&&!labels.includes('Sürgünde')&&!CR.flags(labels).incapacitated
 }
 function dropTorches(s,t,e){
  const drops=[];
  for(const l of e.lights){
   if(!l.fuel||!l.carrier)continue;
   const k=l.carrier,a=actor(s,t,k),p=t.tokens[k]?.pos;
   if(!a||!p||a.relentlessPending)continue;
   const labels=[...(a.effects||[]).map(x=>x.label),...(k==='self'?s.manual||[]:[])];
   if(labels.includes('Sürgünde')||!(a.hp<=0||a.death?.dead||labels.includes('Bilinçsiz')))continue;
   l.pos=[p[0],p[1],0];l.fallen=true;delete l.carrier;
   drops.push({k,pos:l.pos})
  }
  return drops
 }
 function passLight(s,t,e,l,to,apply=false){
  if(!t.map||!l?.caster||!e.objectLights.includes(l)||l.rounds<=0||l.carrier===to)return false;
  return moveLight(s,t,l,to,apply)
 }
 function torchMove(s,t,e,l,to,apply=false){
  if(!t.map||!e.lights.includes(l)||!l.fuel||to===l.carrier)return false;
  return moveLight(s,t,l,to,apply,e.lights)
 }
 function moveLight(s,t,l,to,apply,exclusive=[]){
  const ready=k=>torchReady(s,t,k);
  if(l.carrier&&!ready(l.carrier))return false;
  const from=l.carrier?t.tokens[l.carrier].pos:l.pos;
  if(!coord(from)||opaque(t,from))return false;
  let dest;
  if(to==='ground'){
   if(!l.carrier||from[2]!==0)return false;
   dest={pos:[...from]}
  }else{
   if(!ready(to))return false;
   const p=t.tokens[to].pos;
   if(C.dist(from,p)>5||opaque(t,p)||!C.lineOfSight(t,from,p))return false;
   dest={carrier:to}
  }
  if(exclusive.some(a=>lightKey(a)===lightKey(dest)))return false;
  if(apply){delete l.fallen;delete l.pos;delete l.carrier;Object.assign(l,dest)}
  return true
 }
 function burn(e,rounds=1){
  if(!Number.isInteger(rounds)||rounds<1)return 0;
  if(e.flameRounds)e.flameRounds=Math.max(0,e.flameRounds-rounds);
  for(const key of Object.keys(e.flameAllies||{})){
   if((e.flameAllies[key]-=rounds)<=0)delete e.flameAllies[key]
  }
  if(e.objectLights?.length)e.objectLights=e.objectLights.filter(l=>(l.rounds-=rounds)>0);
  const before=e.lights.length;
  e.lights=e.lights.filter(l=>!l.fuel||(l.fuel-=rounds)>0);
  return before-e.lights.length
 }
 function putLight(t,e,l){
  if(!t.map)return false;
  const [v]=lightState([l],e.rows.length,Object.keys(e.allies).length);
  if(!v||v.carrier&&!t.tokens[v.carrier]||v.pos&&opaque(t,v.pos))return false;
  const i=e.lights.findIndex(a=>lightKey(a)===lightKey(v));
  if(i>=0&&(e.lights[i].fuel||v.fuel))return false;
  if(i>=0)e.lights[i]=v;else if(e.lights.length<24)e.lights.push(v);else return false;
  return true
 }
 const opaque=(t,p)=>p[2]===0&&['wall','object'].includes(t.terrain[p[0]+','+p[1]]);
 // Resolve moving origins once for a board render. Rebuild after movement or expiry.
 function lightView(t,e,s){
  const sources=[],markers=new Map();
  function add(l,label){
   const origin=l.carrier?t.tokens[l.carrier]?.pos:l.pos;
   if(!origin||opaque(t,origin))return;
   if(l.carrier&&s&&actor(s,t,l.carrier)?.effects?.some(x=>x.label==='Sürgünde'))return;
   const key=origin[0]+','+origin[1];
   if(!markers.has(key))markers.set(key,[]);
   markers.get(key).push(label+(origin[2]?' ↑'+origin[2]*5+' ft':''));
   sources.push({origin,bright:l.bright,outer:l.outer})
  }
  if(t?.map){
   for(const l of e.lights)add(l,l.fuel?'Meşale':'Yerel ışık');
   for(const l of e.objectLights||[])add({...l,bright:20,outer:40},l.pos?'Işık büyüsü (yerde)':'Işık büyüsü');
   const flames=Object.keys(e.flameAllies||{});
   if(e.flameRounds>0)flames.push('self');
   for(const carrier of flames)add({carrier,bright:20,outer:40},'Alev oluştur')
  }
  const base=e.scene.light;
  function at(p){
   if(!t?.map||!p||base==='bright'||!sources.length||opaque(t,p))return base;
   let level=base;
   for(const l of sources){
    const d=C.dist(l.origin,p);
    if(d>l.outer||!C.lineOfSight(t,l.origin,p))continue;
    if(l.bright>0&&d<=l.bright)return 'bright';
    level='dim'
   }
   return level
  }
  return {at,markers}
 }
 function lightAt(t,e,p,s){
  if(!t?.map||!p||e.scene.light==='bright')return e.scene.light;
  return lightView(t,e,s).at(p)
 }
 function perceived(light,distance,radius){
  return radius>0&&distance<=radius?levelNames[Math.min(2,levelNames.indexOf(light)+1)]:light
 }
 // A ground preview only. No checks, hidden targets or combat state are changed.
 function sightView(t,e,s,key,view){
  const enemy=/^enemy[0-5]$/.test(key),w=enemy?e.rows[Number(key.slice(5))]?.watch:watchKeys.includes(key)?e.team[key]:null;
  if(!t?.map||!w||!t.tokens[key])return null;
  const unit=actor(s,t,key),origin=t.tokens[key].pos;
  const labels=[...(unit?.effects||[]).map(x=>x.label),...(key==='self'?s.manual||[]:[])];
  const unavailable=!unit||unit.hp<=0||labels.includes('Sürgünde')||CR.flags(labels).incapacitated;
  const reason=unavailable?'inactive':labels.includes('Kör')?'blind':null;
  const light=view||lightView(t,e,s);
  function at(p){
   if(reason)return reason;
   const distance=C.dist(origin,p);
   if(distance>w.range)return 'far';
   if(opaque(t,p)||opaque(t,origin)||!C.lineOfSight(t,origin,p))return 'blocked';
   return perceived(light.at(p),distance,w.darkvision)
  }
  return {at,range:w.range,darkvision:w.darkvision,origin}
 }
 function sensedScene(s,t,e,w,from,to){
  if(!t?.map||!to||w?.sense!=='sight')return e.scene;
  const a=t.tokens[from]?.pos,b=t.tokens[to]?.pos;
  if(!a||!b)return e.scene;
  return {...e.scene,light:perceived(lightAt(t,e,b,s),C.dist(a,b),w.darkvision)}
 }
 function watchState(o){return {darkvision:validRadius(o?.darkvision)?o.darkvision:0,bonus:n(o?.bonus,-10,30,0),mode:['normal','adv','dis'].includes(o?.mode)?o.mode:'normal',sense:o?.sense==='hearing'?'hearing':'sight',range:n(o?.range,5,120,60),targets:[...new Set(Array.isArray(o?.targets)?o.targets.filter(k=>watchKeys.includes(k)):[])]}}
 function setWatch(e,i,o){if(!e.rows[i]||!o||!validRadius(o.darkvision??0)||!Number.isInteger(o.bonus)||o.bonus< -10||o.bonus>30||!Number.isInteger(o.range)||o.range<5||o.range>120||!['normal','adv','dis'].includes(o.mode)||!['sight','hearing'].includes(o.sense)||!Array.isArray(o.targets)||o.targets.some(k=>!watchKeys.includes(k)))return false;e.rows[i].watch=watchState(o);return true}

 // Only approved opponents are watched. Read skill bonuses from current sheets on every check.
 const sceneState=o=>({light:['bright','dim','dark'].includes(o?.light)?o.light:'bright',sound:['normal','noisy','silent'].includes(o?.sound)?o.sound:'normal'});
 function teamState(o,count){
  const targets=Array.isArray(o?.targets)?o.targets.filter(i=>Number.isInteger(i)&&i>=0&&i<count):[];
  return {...watchState(o),targets:[...new Set(targets)]};
 }
 function setTeamWatch(e,k,w){
  if(!Object.hasOwn(e.team,k)||!w||!validRadius(w.darkvision??0)||!validBonus(w.bonus)||!Number.isInteger(w.range)||w.range<5||w.range>120||
     !['normal','adv','dis'].includes(w.mode)||!['sight','hearing'].includes(w.sense)||!Array.isArray(w.targets)||
     w.targets.some(i=>!Number.isInteger(i)||i<0||i>=e.rows.length))return false;
  e.team[k]=teamState(w,e.rows.length);return true
 }
 function senseScore(o,w,scene,bonus,manual=[]){
  if(!o||o.hp<=0||!w||!Number.isFinite(bonus))return null;
  const labels=[...o.effects.map(x=>x.label),...manual],flags=CR.flags(labels),sight=w.sense==='sight';
  if(flags.incapacitated||(sight?labels.includes('Kör')||scene.light==='dark':labels.includes('Sağır')||scene.sound==='silent'))return null;
  const adv=w.mode==='adv',dis=w.mode==='dis'||flags.checkDis||labels.includes('Korkmuş')||(sight?scene.light==='dim':scene.sound==='noisy');
  return 10+bonus+(adv&&!dis?5:dis&&!adv?-5:0)
 }
 function reachable(t,from,to,w){
  const a=t.tokens[from]?.pos,b=t.tokens[to]?.pos;
  return !!a&&!!b&&(!t.map||C.dist(a,b)<=w.range&&(w.sense==='hearing'||C.lineOfSight(t,a,b)))
 }
 function teamScore(s,t,e,k,heroBonus,w=e.team[k],target=null){
  if(!w||!finderReady(s,t,e,k))return null;
  const a=e.allies[k],bonus=k==='self'?heroBonus:a.profile==='custom'?AllyParty.checkInfo(a.sheet,'skill:Algı')?.bonus:w.bonus;
  return senseScore(actor(s,t,k),w,sensedScene(s,t,e,w,k,target),bonus,k==='self'?s.manual||[]:[])
 }
 function teamDetect(s,t,e,heroBonus){
  const found=[];
  if(s.reactions?.event)return found;
  for(let i=0;i<e.rows.length;i++){
   const key='enemy'+i,dc=S.hiddenDC(s,t,key);
   if(dc===null||!(s.targets[i]?.hp>0)||s.targets[i].effects.some(x=>x.label==='Sürgünde'))continue;
   let best=null;
   for(const [k,w] of Object.entries(e.team)){
    if(!w.targets.includes(i)||!reachable(t,k,key,w))continue;
    const score=teamScore(s,t,e,k,heroBonus,w,key);
    if(score!==null&&score>=dc&&(!best||score>best.score))best={k,i,dc,score};
   }
   if(best&&S.endHide(s,t,key))found.push(best)
  }
  return found
 }
 function objectLightState(rows,allyCount){
  const keys=watchKeys.slice(0,allyCount+1);
  return (Array.isArray(rows)?rows:[]).flatMap(l=>{
   if(!Number.isInteger(l?.rounds)||l.rounds<1||l.rounds>600)return [];
   const {caster,carrier,pos,rounds}=l;
   if(keys.includes(carrier))return [keys.includes(caster)?{caster,carrier,rounds}:{carrier,rounds}];
   if(!carrier&&keys.includes(caster)&&coord(pos)&&pos[2]===0&&[...pos].every(Number.isInteger))
    return [{caster,pos:[...pos],rounds}];
   return []
  }).slice(0,5)
 }
 const state=(o,enemyCount=3,allyCount=2)=>({
  objectLights:objectLightState(o?.objectLights,allyCount),
  flameRecast:o?.flameRecast===true,
  flameAllies:Object.fromEntries(watchKeys.slice(1,allyCount+1).flatMap(key=>{
   const n=o?.flameAllies?.[key];return Number.isInteger(n)&&n>0&&n<=100?[[key,n]]:[]
  })),
  flameRounds:Number.isInteger(o?.flameRounds)&&o.flameRounds>0&&o.flameRounds<=100?o.flameRounds:0,lights:lightState(o?.lights,enemyCount,allyCount),scene:sceneState(o?.scene),team:Object.fromEntries(watchKeys.slice(0,allyCount+1).map(k=>[k,teamState(o?.team?.[k],enemyCount)])),allies:Object.fromEntries(Array.from({length:allyCount},(_,i)=>'ally'+(i+1)).map(k=>[k,allyState(o?.allies?.[k])])),falls:Object.fromEntries(Array.from({length:allyCount},(_,i)=>'ally'+(i+1)).map(k=>[k,{pending:o?.falls?.[k]?.pending===true,feather:n(o?.falls?.[k]?.feather,0,10,0)}])),rows:Array.from({length:enemyCount},(_,i)=>{const x=o?.rows?.[i];return {profile:Object.hasOwn(profiles,x?.profile)?x.profile:'manual',acted:x?.acted===true,reactionUsed:x?.reactionUsed===true,turn:n(x?.turn,1,9999,1),watch:watchState(x?.watch)}})});
 const profile=(e,i)=>profiles[e.rows[i]?.profile]||null;
 function assign(e,i,id){if(!e.rows[i]||id!=='manual'&&!Object.hasOwn(profiles,id))return false;e.lights=e.lights.filter(l=>l.carrier!=='enemy'+i);for(const w of Object.values(e.team))w.targets=w.targets.filter(x=>x!==i);e.rows[i]={profile:id,acted:false,reactionUsed:false,turn:1,watch:watchState(null)};return true}
 const remaining=(e,rx,i,degree)=>degree===0?Infinity:Math.max(0,(profile(e,i)?.slots[degree-1]||0)-(rx.castCounts[i]?.[degree]||0));
 const canAct=(s,e,i,turnOK=true,allowDown=false)=>!!s.targets[i]&&s.targets[i].hp>0&&(s.hp>0||allowDown)&&turnOK&&!e.rows[i]?.acted&&(!S.dazed(s.targets[i])||!(s.completion?.tokens?.['enemy'+i]?.moved>0))&&!CR.flags(s.targets[i].effects.map(x=>x.label)).incapacitated&&!s.targets[i].effects.some(x=>x.label==='Büyülenmiş'&&x.source==='self');
 // Preset actors own exactly one regular action; manual ZE and custom sheets retain their own controllers.
 function canBasic(s,t,e,k,turnOK=true){if(!turnOK)return false;const hostile=k.startsWith('enemy'),i=hostile?Number(k.slice(5)):-1,o=hostile?s.targets[i]:t.tokens[k],st=hostile?e.rows[i]:e.allies[k];if(!o||!st||o.hp<=0||st.acted||CR.flags(o.effects.map(v=>v.label)).incapacitated)return false;if(hostile)return !!profile(e,i)&&!(S.dazed(o)&&t.tokens[k]?.moved>0);return C.allyKeys(t).includes(k)&&!!allyProfile(e,k)&&st.profile!=='custom'&&!st.pending&&!e.falls[k]?.pending}
 function basicAction(s,t,e,k,mode,turnOK=true){if(!['dash','disengage','dodge'].includes(mode)||!canBasic(s,t,e,k,turnOK))return null;const hostile=k.startsWith('enemy'),i=hostile?Number(k.slice(5)):-1,o=hostile?s.targets[i]:t.tokens[k],st=hostile?e.rows[i]:e.allies[k];RemainingRules.basicEffect(o,k,mode,{dashMode:'ground'},{mode});st.acted=true;return {mode}}
 const actor=(s,t,k)=>k==='self'?s:k.startsWith('enemy')?s.targets[Number(k.slice(5))]:t.tokens[k];
 const checkDis=(o,k)=>{const labels=[...o.effects.map(v=>v.label),...(k==='self'?o.manual||[]:[])];return CR.flags(labels).checkDis||labels.includes('Korkmuş')};
 const validBonus=v=>Number.isInteger(v)&&v>=-10&&v<=30;
 function canHide(s,t,e,k,ctx){return ctx.approved===true&&validBonus(ctx.bonus)&&canBasic(s,t,e,k,ctx.turnOK===true)}
 async function npcHide(s,t,e,k,ctx,roll){if(!canHide(s,t,e,k,ctx))return null;const o=actor(s,t,k),adv=ctx.adv===true,dis=ctx.dis===true||checkDis(o,k),dice=await C.roll(roll,20,adv!==dis?2:1,t.tokens[k].name+' · Gizlenme · Çeviklik (Gizlilik)');if(!dice||!canHide(s,t,e,k,ctx))return null;const raw=adv&&!dis?Math.max(...dice):dis&&!adv?Math.min(...dice):dice[0],total=raw+ctx.bonus,pass=total>=15;const st=k.startsWith('enemy')?e.rows[Number(k.slice(5))]:e.allies[k];st.acted=true;if(pass)RemainingRules.basicEffect(o,k,'hide',ctx,{total});else S.endHide(s,t,k);return {mode:'hide',raw,adjusted:raw,dice,bonus:ctx.bonus,total,pass}}
 function finderReady(s,t,e,k){const o=actor(s,t,k);return !!o&&o.hp>0&&!CR.flags([...o.effects.map(x=>x.label),...(k==='self'?s.manual||[]:[])]).incapacitated&&(k==='self'||C.allyKeys(t).includes(k)&&!!allyProfile(e,k)&&!e.allies[k].pending&&!e.falls[k]?.pending)}
 function canFind(s,t,e,k,i,ctx,passive=false){if(!ctx.approved||!validBonus(ctx.bonus)||!(s.targets[i]?.hp>0)||S.hiddenDC(s,t,'enemy'+i)===null||!finderReady(s,t,e,k))return false;if(passive)return true;if(!ctx.turnOK)return false;if(k==='self')return !t.fallPending&&!s.relentlessPending&&!!(s.action||s.extra);const a=e.allies[k];return a.profile==='custom'?(!a.acted||!!a.extra)&&AllyParty.ready(s,t,e,k,ctx):canBasic(s,t,e,k,true)}
 function passiveFind(s,t,e,k,i,ctx){if(!canFind(s,t,e,k,i,ctx,true))return null;const dc=S.hiddenDC(s,t,'enemy'+i),adv=ctx.adv===true,dis=ctx.dis===true||checkDis(actor(s,t,k),k),total=10+ctx.bonus+(adv&&!dis?5:dis&&!adv?-5:0),found=total>=dc;if(found)S.endHide(s,t,'enemy'+i);return {k,total,dc,found}}
 async function findEnemy(c,s,t,e,k,i,ctx,roll){if(!canFind(s,t,e,k,i,ctx))return null;const dc=S.hiddenDC(s,t,'enemy'+i),a=actor(s,t,k),adv=ctx.adv===true,dis=ctx.dis===true||checkDis(a,k);let r;if(k==='self')r=await Multiclass.skillCheck(c,{bonus:ctx.bonus,trained:ctx.trained===true,adv,dis},roll,'Algı · Gizli rakibi ara');else if(e.allies[k].profile==='custom')r=await AllyParty.skillCheck(s,t,e,k,{pick:'skill:Algı',turnOK:true,adv,dis,dc,stroke:false},roll);else{const dice=await C.roll(roll,20,adv!==dis?2:1,a.name+' · Algı (Gizli rakibi ara)');if(dice){const raw=adv&&!dis?Math.max(...dice):dis&&!adv?Math.min(...dice):dice[0];r={raw,adjusted:raw,dice,bonus:ctx.bonus,total:raw+ctx.bonus}}}if(!r||!canFind(s,t,e,k,i,ctx)||S.hiddenDC(s,t,'enemy'+i)!==dc)return null;if(k==='self'){if(!MixedCombat.useAction(s))return null;r=RemainingRules.strokeCheck(c,s,r,dc,ctx.stroke)}else{const st=e.allies[k];if(!st.acted)st.acted=true;else st.extra=false;if(st.profile==='custom')r=AllyParty.allyStrokeCheck(st,r,dc,ctx.stroke)}const found=r.total>=dc;if(found)S.endHide(s,t,'enemy'+i);return {...r,k,dc,found}}
 function dodgeSave(s,t,i,ability){const o=s.targets[i];return ability===1&&!!o&&o.hp>0&&o.effects.some(x=>x.spell==='ally-class-dodge')&&!CR.flags(o.effects.map(x=>x.label)).speedZero&&!CR.flags(o.effects.map(x=>x.label)).incapacitated&&(!t||C.basicDashModes.some(mode=>C.movementCap(null,s,t,'enemy'+i,{ignoreDash:true},mode)>0))}
 function dodgeAgainst(s,t,i,k='self',visible=true,at=null){const o=s.targets[i],a=k==='self'?s:k.startsWith('enemy')?s.targets[Number(k.slice(5))]:t.tokens[k];if(!visible||!a||!dodgeSave(s,t,i,1)||o.effects.some(x=>x.label==='Kör')||CR.flags([...(a.effects||[]).map(x=>x.label),...(k==='self'?s.manual||[]:[])]).invisible)return false;return !t.map||C.lineOfSight(t,t.tokens['enemy'+i].pos,at||t.tokens[k].pos)}
 function canCast(s,e,rx,i,d,degree,turnOK=true,allowDown=false){const p=profile(e,i);return p?canAct(s,e,i,turnOK,allowDown)&&p.spells.includes(d?.id)&&RX.supported(d)&&Number.isInteger(degree)&&degree>=d.level&&(d.level===0?degree===0:remaining(e,rx,i,degree)>0):!S.dazed(s.targets[i])&&!e.rows[i]?.acted||canAct(s,e,i,turnOK,allowDown)}
 const canReact=(s,e,i)=>!!e.rows[i]&&!e.rows[i].reactionUsed&&s.targets[i]?.hp>0&&!CR.flags(s.targets[i].effects.map(x=>x.label)).incapacitated;
 function commitReaction(e,i){if(!e.rows[i]||e.rows[i].reactionUsed)return false;e.rows[i].reactionUsed=true;return true}
 function commit(e,i,force=false){if(profile(e,i)||force&&e.rows[i])e.rows[i].acted=true}
 function passiveScore(s,e,i,t=null,k=null){const w=e.rows[i]?.watch;return senseScore(s.targets[i],w,sensedScene(s,t,e,w,'enemy'+i,k),w?.bonus)}
 function canNotice(s,t,e,i,k){const w=e.rows[i]?.watch;return !!w?.targets.includes(k)&&passiveScore(s,e,i,t,k)!==null&&S.hiddenDC(s,t,k)!==null&&reachable(t,'enemy'+i,k,w)}
 function passiveDetect(s,t,e){const found=[];for(const {k,dc} of hiddenActors(s,t)){const choices=e.rows.map((_,i)=>({i,score:passiveScore(s,e,i,t,k)})).filter(x=>x.score!==null&&x.score>=dc&&canNotice(s,t,e,x.i,k)).sort((a,b)=>b.score-a.score||a.i-b.i);if(choices.length&&S.endHide(s,t,k))found.push({k,dc,...choices[0]})}return found}
 const hiddenActors=(s,t)=>['self',...C.allyKeys(t)].map(k=>({k,dc:S.hiddenDC(s,t,k)})).filter(v=>v.dc!==null);
 function canSearch(s,t,e,i,k,ctx){return !!e.rows[i]&&canAct(s,e,i,ctx.turnOK===true,true)&&ctx.approved===true&&S.hiddenDC(s,t,k)!==null&&Number.isInteger(ctx.bonus)&&ctx.bonus>=-10&&ctx.bonus<=30}
 async function searchHidden(s,t,e,i,k,ctx,roll){if(!canSearch(s,t,e,i,k,ctx))return null;const dc=S.hiddenDC(s,t,k),flags=CR.flags(s.targets[i].effects.map(x=>x.label)),adv=ctx.adv===true,dis=ctx.dis===true||flags.checkDis,values=await C.roll(roll,20,adv!==dis?2:1,'Düşman · Algı (Gizli hedefi ara)');if(!values||!canSearch(s,t,e,i,k,ctx)||S.hiddenDC(s,t,k)!==dc)return null;const raw=adv&&!dis?Math.max(...values):dis&&!adv?Math.min(...values):values[0],total=raw+ctx.bonus,found=total>=dc;commit(e,i,true);if(found)S.endHide(s,t,k);return {k,dc,raw,dice:values,total,found}}
 function next(e,i){if(e.rows[i]){e.rows[i].acted=false;e.rows[i].reactionUsed=false;e.rows[i].turn=Math.min(9999,e.rows[i].turn+1)}}
 function reset(e,i){if(e.rows[i]){e.rows[i].acted=false;e.rows[i].reactionUsed=false;e.rows[i].turn=1}}
 const coord=p=>Array.isArray(p)&&p.length===3&&p.every(v=>Number.isInteger(v)&&v>=0&&v<=24);
 function areaSpec(d){if(!d?.area||d.area.startsWith('Birincil'))return null;if(d.area.startsWith('4 ×'))return {shape:'Çoklu küre',size:40,count:4,self:false};const m=d.area.match(/(Küre|Küp|Kare|Koni|Hat|Silindir) · (\d+)(?: × (\d+))? ft/);if(!m)return null;return {shape:m[1],size:Number(m[2]),width:Number(m[3]||0),height:m[1]==='Silindir'?40:0,self:/Kendin|Self/i.test(d.range)}}
 function areaGeometry(t,d,caster,aim){const spec=areaSpec(d),origin=t.tokens[caster]?.pos;if(!t.map||!spec||!coord(origin))return null;if(spec.shape==='Çoklu küre'){if(!Array.isArray(aim)||aim.length!==4||!aim.every(coord)||new Set(aim.map(p=>p.join(','))).size!==4)return null;const parts=aim.map(p=>areaGeometry(t,{...d,area:'Küre · 40 ft yarıçap'},caster,p));if(parts.some(x=>!x))return null;return {spec,contains:p=>parts.some(x=>x.contains(p)),aim:aim.map(p=>[...p]),origin:[...origin]}}if(!coord(aim))return null;const {shape,size,width,self}=spec,dir=aim.map((v,i)=>(v-origin[i])*5);const length=Math.hypot(...dir);if((self||shape==='Koni'||shape==='Hat')&&!length)return null;if(!self&&(C.dist(origin,aim)>RX.range(d)||!C.lineOfSight(t,origin,aim)||t.terrain[aim[0]+','+aim[1]]==='wall'&&aim[2]===0))return null;const unit=length?dir.map(v=>v/length):[1,0,0],contains=p=>{
   if(!coord(p))return false;const q=p.map((v,i)=>(v-(self?origin[i]:aim[i]))*5);
   if(!C.lineOfSight(t,self?origin:aim,p))return false;
   if(shape==='Küre')return Math.hypot(...q)<=size+1e-8;
   if(shape==='Silindir')return Math.hypot(q[0],q[1])<=size+1e-8&&q[2]>=0&&q[2]<=spec.height;
   if(shape==='Kare')return p[2]===aim[2]&&q.slice(0,2).every(v=>v>=-size/2&&v<size/2);
   if(shape==='Küp'&&!self)return q.every(v=>v>=-size/2&&v<size/2);
   const forward=q.reduce((a,v,i)=>a+v*unit[i],0),side=Math.sqrt(Math.max(0,q.reduce((a,v)=>a+v*v,0)-forward*forward));
   if(forward<=0||forward>size+1e-8)return false;
   if(shape==='Koni')return side<=forward/2+1e-8;
   if(shape==='Hat')return side<=width/2+1e-8;
   if(shape==='Küp'){const l=Math.hypot(unit[0],unit[1]),u=l?[-unit[1]/l,unit[0]/l,0]:[1,0,0],v=[unit[1]*u[2]-unit[2]*u[1],unit[2]*u[0]-unit[0]*u[2],unit[0]*u[1]-unit[1]*u[0]];return [u,v].every(b=>Math.abs(q.reduce((a,x,i)=>a+x*b[i],0))<=size/2+1e-8)}
   return false;
  };return {spec,contains,aim:[...aim],origin:[...origin]};
 }
 function areaTargets(s,t,d,caster,aim){const g=areaGeometry(t,d,caster,aim);if(!g)return null;const keys=['self',...C.allyKeys(t),...s.targets.map((_,i)=>'enemy'+i)];return keys.filter(k=>{const i=k.startsWith('enemy')?Number(k.slice(5)):-1;return (i>=0?s.targets[i]?.hp>0&&!s.targets[i].effects.some(e=>e.label==='Sürgünde'):k==='self'?!s.death?.dead:!!t.tokens[k]&&!t.tokens[k].death?.dead)&&g.contains(t.tokens[k].pos)});}
 function markFall(t,e,k){if(!t.map||!e.falls[k]||t.tokens[k].death?.dead||t.tokens[k].pos[2]<=0||e.falls[k].pending)return false;e.falls[k]={pending:true,feather:0};return true}
 function falling(t,e,ctSelf){return [...(ctSelf?['self']:[]),...C.allyKeys(t).filter(k=>e.falls[k].pending&&!e.falls[k].feather&&!t.tokens[k].death?.dead&&t.tokens[k].pos[2]>0&&C.dist(t.tokens.self.pos,t.tokens[k].pos)<=60)]}
 function landPos(t,k,alt){const p=[...t.tokens[k].pos];p[2]=Math.max(0,p[2]-alt);if(p[2]||C.placeable(t,p,[k]))return p;const options=[];for(let x=0;x<=24;x++)for(let y=0;y<=24;y++)if(C.placeable(t,[x,y,0],[k]))options.push([x,y,0]);options.sort((a,b)=>C.dist(a,p)-C.dist(b,p));return options[0]||null}
 function descendAlly(t,e,k){const f=e.falls[k];if(!f?.pending||!f.feather)return false;const p=landPos(t,k,12);if(!p)return false;t.tokens[k].pos=p;if(!p[2])e.falls[k]={pending:false,feather:0};else f.feather--;return true}
 function commitFeather(t,e,keys){for(const k of keys.filter(k=>k!=='self')){e.falls[k].feather=10;descendAlly(t,e,k)}}
 async function fallAlly(c,s,t,e,k,roller,slow=false){const f=e.falls[k];if(!f?.pending||f.feather)return null;const pos=landPos(t,k,25),dice=Math.min(20,Math.floor(t.tokens[k].pos[2]/2));if(!pos)return null;const rolls=dice?await C.roll(roller,6,dice,t.tokens[k].name+' · Düşme hasarı'):[];if(!rolls)return null;let raw=rolls.reduce((n,v)=>n+v,0);if(slow&&typeof AllyParty!=='undefined'&&AllyParty.slowFallReady(s,t,e,k)){raw=Math.max(0,raw-5*AllyParty.level(e.allies[k].sheet,'Monk'));e.allies[k].reactionUsed=true}t.tokens[k].pos=pos;e.falls[k]={pending:false,feather:0};const amount=C.hurtAlly(c,s,t,k,raw,'Ezici','');if(amount>0)t.tokens[k].effects=S.add(t.tokens[k].effects||[],{label:'Yere düşmüş',spell:'falling',source:'enemy',note:'Düşme sonrası yerde',turns:0,dc:10});return amount}
 function approach(t,k,target,maxRange,budget,fearOrigin=null,waterWalk=false){const from=t.tokens[k]?.pos;if(!from||from[2]!==0||target[2]!==0||budget<5)return null;
  const todo=[{pos:[...from],cost:0}],seen=new Map([[from.join(','),0]]);let best=null;
  const score=x=>{const dist=C.dist(x.pos,target),los=C.lineOfSight(t,x.pos,target);return [dist<=maxRange&&los?0:1,dist<=maxRange&&los?x.cost:dist,los?0:1,x.cost]};
  const cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
  while(todo.length){todo.sort((a,b)=>a.cost-b.cost);const x=todo.shift();if(x.cost!==seen.get(x.pos.join(',')))continue;if(x.cost&&(!best||cmp(score(x),score(best))<0))best=x;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const pos=[x.pos[0]+dx,x.pos[1]+dy,0];if(!coord(pos)||!C.placeable(t,pos,[k])||fearOrigin&&C.dist(pos,fearOrigin)<C.dist(x.pos,fearOrigin))continue;const cost=x.cost+(C.terrainAt(t,pos)==='rough'||C.terrainAt(t,pos)==='water'&&!waterWalk?10:5),key=pos.join(',');if(cost<=budget&&cost<(seen.get(key)??Infinity)){seen.set(key,cost);todo.push({pos,cost})}}}
  return best&&cmp(score(best),score({pos:from,cost:0}))<0?best:null;
 }
 function movement(c,s,t,e,i,maxRange,targetKey='self'){const p=profile(e,i),k='enemy'+i,from=t.tokens[k]?.pos,target=t.tokens[targetKey]?.pos;if(!p||!t.map||!from||!target||S.dazed(s.targets[i])&&e.rows[i]?.acted)return null;const labels=s.targets[i].effects.map(x=>x.label),flags=CR.flags(labels);if(flags.speedZero||flags.incapacitated)return null;const budget=Math.max(0,C.movementCap(c,s,t,k,{enemyBaseSpeed:p.speed})-t.tokens[k].moved-(labels.includes('Yere düşmüş')?Math.ceil(C.movementCap(c,s,t,k,{enemyBaseSpeed:p.speed,ignoreDash:true})/10)*5:0));const fear=labels.includes('Korkmuş')&&C.lineOfSight(t,from,t.tokens.self.pos)?t.tokens.self.pos:null;return approach(t,k,target,maxRange,budget,fear);}
 // Independent ally profiles use their own actions, movement budget and dice. No player resources spent.
 function assignAlly(t,e,k,id,name=''){if(!C.allyKeys(t).includes(k)||!e.allies[k]||id!=='manual'&&id!=='custom'&&!Object.hasOwn(allyProfiles,id))return false;const p=id==='custom'&&typeof AllyParty!=='undefined'?AllyParty.profile(AllyParty.sheet()):allyProfiles[id],a=t.tokens[k];if(a.relentlessPending||e.lights.some(l=>l.carrier===k&&l.fuel))return false;e.lights=e.lights.filter(l=>l.carrier!==k);e.team[k]=teamState(null,e.rows.length);for(const row of e.rows)row.watch.targets=row.watch.targets.filter(x=>x!==k);e.allies[k]=allyState({profile:id,heals:p?.heals});if(p){a.max=p.hp;a.hp=p.hp;a.ac=p.ac;a.speed=p.speed;a.temp=0;a.effects=[];a.death=C.freshDeath();a.moved=0}if(typeof name==='string'&&name.trim())a.name=name.trim().slice(0,60);return true}
 const allyProfile=(e,k)=>e.allies[k]?.profile==='custom'&&typeof AllyParty!=='undefined'?AllyParty.profile(e.allies[k].sheet):allyProfiles[e.allies[k]?.profile]||null;
 function nextAlly(t,e,k){const a=e.allies[k];if(!a||!t.tokens[k]||t.tokens[k].relentlessPending)return false;a.acted=false;a.deathRolled=false;if(a.profile==='custom'&&typeof AllyParty!=='undefined')AllyParty.next(a);a.turn=Math.min(9999,a.turn+1);t.tokens[k].moved=0;t.tokens[k].freeMoved=false;return true}
 async function deathRoll(t,e,k,turnOK,roller,opts={}){const st=e.allies[k];if(!st||st.deathRolled||!turnOK||!C.dying(t.tokens[k]))return null;const custom=st.profile==='custom'&&typeof AllyParty!=='undefined',level=custom?AllyParty.level(st.sheet,'Monk'):0,champion=custom&&AllyParty.level(st.sheet,'Fighter')>=18&&Multiclass.read(AllyParty.character(st.sheet)).Fighter?.subclass==='Champion',result=await C.allyDeathSave(t,k,roller,{ledger:st,level,proficiency:custom?Multiclass.proficiency(st.sheet):0,retry:opts.retry,stroke:opts.stroke===true&&custom&&AllyParty.level(st.sheet,'Rogue')>=20,champion});if(result)st.deathRolled=true;return result}
 function standAlly(t,e,k,turnOK=true){const a=t.tokens[k];if(!a||!e.allies[k]||!turnOK||a.hp<=0||!a.effects.some(x=>x.label==='Yere düşmüş'))return false;const flags=CR.flags(a.effects.map(x=>x.label)),cap=S.effectiveSpeed(C.allySpeed(t,k),a.effects),cost=Math.ceil(cap/10)*5;if(flags.speedZero||flags.incapacitated||cap<=0||a.moved+cost>C.allyMoveCap(t,k))return false;a.moved+=cost;a.effects=a.effects.filter(x=>x.label!=='Yere düşmüş');return true}
 function canAllyAct(s,t,e,k,turnOK=true){const a=t.tokens[k],st=e.allies[k];return !!a&&!!st&&!!allyProfile(e,k)&&t.map&&turnOK&&a.hp>0&&(!st.acted||st.profile==='custom'&&(st.attackLeft>0||st.extra))&&!st.pending&&!e.falls[k]?.pending&&!CR.flags(a.effects.map(x=>x.label)).incapacitated;}
 function allyPlan(s,t,e,k,ctx={}){if(!canAllyAct(s,t,e,k,ctx.turnOK!==false))return null;const a=t.tokens[k],p=allyProfile(e,k),labels=a.effects.map(x=>x.label),flags=CR.flags(labels),origin=a.pos;const budget=flags.speedZero||C.windPassenger(s,t,k)?0:Math.max(0,C.allyMoveCap(t,k)-a.moved-(labels.includes('Yere düşmüş')?Math.ceil(S.effectiveSpeed(C.allySpeed(t,k),a.effects)/10)*5:0));
  const fear=a.effects.find(x=>x.label==='Korkmuş'&&Number.isInteger(x.caster)),fearOrigin=fear&&t.tokens['enemy'+fear.caster]?.pos;const avoid=fearOrigin&&C.lineOfSight(t,origin,fearOrigin)?fearOrigin:null;
  const goals=(!ctx.weaponOnly&&e.allies[k].heals>0&&p.heals?['self',...C.allyKeys(t)].filter(id=>id==='self'?!s.death?.dead:!t.tokens[id].death?.dead).map(id=>({id,pos:t.tokens[id].pos,hp:id==='self'?s.hp:t.tokens[id].hp,max:id==='self'?ctx.maxHP:t.tokens[id].max})).filter(o=>o.max>0&&o.hp<o.max/2&&!((o.id==='self'?s.effects:t.tokens[o.id].effects)||[]).some(x=>x.label==='İyileşme engeli')).sort((a,b)=>a.hp/a.max-b.hp/b.max):[]);
  for(const o of goals){const reach=30,plan=C.dist(origin,o.pos)<=reach&&C.lineOfSight(t,origin,o.pos)?null:approach(t,k,o.pos,reach,budget,avoid,C.acrobat(null,s,k)),at=plan?.pos||origin;if(C.dist(at,o.pos)<=reach&&C.lineOfSight(t,at,o.pos))return {kind:'heal',target:o.id,move:plan};}
  const st=e.allies[k],ammo=st.profile==='custom'?AllyParty.ammoLeft(st):Infinity;if(ammo<=0)return null;const reach=ctx.weaponOnly?p.weapon.longRange||p.weapon.range:p.weapon.range;const candidates=s.targets.map((o,i)=>({o,i,pos:t.tokens['enemy'+i].pos})).filter(x=>(!Number.isInteger(ctx.targetIndex)||ctx.targetIndex===x.i)&&x.o.hp>0&&!x.o.effects.some(y=>y.label==='Sürgünde')&&!a.effects.some(y=>y.label==='Büyülenmiş'&&y.source==='enemy'&&y.caster===x.i)).sort((x,y)=>C.dist(origin,x.pos)-C.dist(origin,y.pos)||x.i-y.i);let best=null;
  for(const x of candidates){const plan=C.dist(origin,x.pos)<=reach&&C.lineOfSight(t,origin,x.pos)?null:approach(t,k,x.pos,reach,budget,avoid,C.acrobat(null,s,k)),at=plan?.pos||origin;if(C.dist(at,x.pos)<=reach&&C.lineOfSight(t,at,x.pos)){if(!best|| (plan?.cost||0)<(best.move?.cost||0))best={kind:'attack',target:x.i,move:plan};}}
  if(best)return best;if(ctx.weaponOnly)return null;const x=candidates[0],move=x?approach(t,k,x.pos,p.weapon.range,budget,avoid,C.acrobat(null,s,k)):null;return {kind:'wait',move};
 }
 // Optional ally reaction/Light attack must occur at the current position; no automatic movement.
 function allyTargetable(s,t,k,i){return Number.isInteger(i)&&i>=0&&i<s.targets.length&&s.targets[i].hp>0&&!s.targets[i].effects.some(e=>e.label==='Sürgünde')&&!t.tokens[k].effects.some(e=>e.label==='Büyülenmiş'&&e.source==='enemy'&&e.caster===i)}
 const inReach=(s,t,k,i,w,at=t.tokens[k].pos)=>allyTargetable(s,t,k,i)&&C.dist(at,t.tokens['enemy'+i].pos)<=(w.longRange||w.range)&&C.lineOfSight(t,at,t.tokens['enemy'+i].pos);
 function reactionPlan(s,t,e,k,ctx){
  const st=e.allies[k],a=t.tokens[k],i=ctx.targetIndex;
  if(!t.map||!AllyParty.reactionReady(s,t,e,k)||!ctx.voluntary||ctx.disengage||ctx.visible!==true||!allyTargetable(s,t,k,i)||s.targets[i].effects.some(x=>x.spell==='ally-class-disengage')||a.effects.some(x=>['Fırsat saldırısı yok','Kör'].includes(x.label)))return null;
  const p=allyProfile(e,k),w=p.weapon,flags=CR.flags(s.targets[i].effects.map(x=>x.label));
  if(w.ranged||flags.invisible||flags.incapacitated||flags.speedZero||!inReach(s,t,k,i,w))return null;
  return {kind:'attack',target:i,move:null,mode:'reaction',weapon:w};
 }
 function lightPlan(s,t,e,k,ctx){
  const st=e.allies[k],w=st?.profile==='custom'&&AllyParty.lightWeapon(st,ctx.offhand);
  if(!t.map||!w||!AllyParty.ready(s,t,e,k,ctx)||!AllyParty.canLight(st,w.id)||!inReach(s,t,k,ctx.targetIndex,w))return null;
  return {kind:'attack',target:ctx.targetIndex,move:null,mode:'light',weapon:w}
 }
 function monkPlan(s,t,e,k,ctx){
  const st=e.allies[k];if(!t.map||!AllyParty.canMonkStrike(s,t,e,k,ctx))return null;
  const w=AllyParty.unarmed(st,ctx.force===true);if(!inReach(s,t,k,ctx.targetIndex,w))return null;
  return {kind:'attack',target:ctx.targetIndex,move:null,mode:'monk',weapon:w}
 }
 function cleaveEligible(s,t,k,first,second,w,at){
  return w.mastery==='Cleave'&&!w.ranged&&first!==second&&inReach(s,t,k,second,w,at)&&C.dist(t.tokens['enemy'+first].pos,t.tokens['enemy'+second].pos)<=5;
 }
 // No transaction is committed until the attack, damage, mastery saves, and optional Cleave have all rolled.
 async function allyAct(c,s,t,e,k,ctx,roll){
  const plan=ctx.reaction?reactionPlan(s,t,e,k,ctx):ctx.offhand?lightPlan(s,t,e,k,ctx):ctx.monkStrike?monkPlan(s,t,e,k,ctx):allyPlan(s,t,e,k,ctx);if(!plan)return null;
  const a=t.tokens[k],p=allyProfile(e,k),st=e.allies[k],custom=st.profile==='custom',move=()=>{if(plan.move){a.pos=[...plan.move.pos];a.moved+=plan.move.cost;}};
  if(plan.kind==='heal'){const z=await C.roll(roll,8,1,a.name+' · Şifa');if(!z)return null;const healed=C.healCreature(s,t,plan.target,ctx.maxHP,z[0]+3);move();st.acted=true;st.heals--;return {...plan,healed};}
  if(plan.kind==='wait'){move();if(!st.acted)st.acted=true;return plan}
  const at=plan.move?.pos||a.pos,w=plan.weapon||p.weapon,mode=plan.mode||'normal',isMastered=custom&&ctx.mastery!==false;
  const turnKey=String(ctx.turnKey|| (mode==='reaction'?'enemy'+plan.target+':'+e.rows[plan.target].turn:k+':'+st.turn)).slice(0,80);
  // The bookkeeping snapshot lets Cleave share the same Sneak Attack and one-use conditions without mutating the board on cancellation.
  const rage=custom&&AllyParty.raging(a),chooseReckless=custom&&AllyParty.recklessChoice(st,a,ctx,mode),reckless=custom&&(chooseReckless||AllyParty.reckless(a));
  let frenzyTaken=custom&&st.frenzyUsed,smiteTaken=false,stunTaken=false,brutalTaken=false;
  let sneakTaken=custom&&(st.sneakTurn===turnKey||mode!=='reaction'&&st.sneakUsed),usedSap=false,strokeReserved=false;
  async function resolve(i,weapon,secondary=false){
   const target=s.targets[i],labels=target.effects.map(x=>x.label),f=CR.flags(a.effects.map(x=>x.label)),tf=CR.flags(labels),distance=C.dist(at,t.tokens['enemy'+i].pos),near=distance<=5,ranged=weapon.ranged??weapon.range>10;
   const hostileNear=s.targets.some((x,j)=>x.hp>0&&!CR.flags(x.effects.map(z=>z.label)).incapacitated&&C.dist(at,t.tokens['enemy'+j].pos)<=5&&C.lineOfSight(t,at,t.tokens['enemy'+j].pos));
   const advantaged=custom&&AllyParty.vex(target,k),sapped=custom&&!usedSap&&AllyParty.sap(a);
   let adv=!secondary&&S.aimReady(a)&&(mode!=='reaction'||ctx.ownTurn===true)||f.invisible||tf.attacksAgainstAdv||near&&labels.includes('Yere düşmüş')||Reactions.guide(target)||advantaged||reckless&&weapon.strength,dis=f.attackDis||tf.attacksAgainstDis||dodgeAgainst(s,t,i,k,true,at)||!near&&labels.includes('Yere düşmüş')||!!weapon.disadv||ranged&&(hostileNear||distance>weapon.range)||sapped;
   const brutal=custom&&!secondary&&!brutalTaken&&AllyParty.brutalReady(st,weapon,ctx,reckless,mode,dis)?ctx.brutal:'';if(brutal){adv=false;brutalTaken=true}
   const rolls=await C.roll(roll,20,adv!==dis?2:1,a.name+(secondary?' · Cleave saldırısı':' · Saldırı'));if(!rolls)return null;let raw=adv&&!dis?Math.max(...rolls):dis&&!adv?Math.min(...rolls):rolls[0];const extra=await Reactions.bless(a,roll);if(extra===null)return null;if(sapped)usedSap=true;
   const champ=custom&&st.sheet.linked&&st.sheet.classLevels.Fighter?.subclass==='Champion'?st.sheet.classLevels.Fighter.level:0,opening=S.sunderBonus(target,k),ac=(ctx.ac||ctx.enemyAC||(()=>13))(i),threshold=champ>=15?18:champ>=3?19:20;let critical=raw>=threshold,total=raw+(weapon.attack??p.attack)+extra+opening,hit=critical||raw!==1&&total>=ac;if(!hit&&raw<20&&custom&&!strokeReserved&&AllyParty.strokeReady(st,ctx.stroke)){strokeReserved=true;raw=20;critical=true;total=raw+(weapon.attack??p.attack)+extra+opening;hit=true}const crit=hit&&(critical||near&&labels.some(x=>['Felçli','Bilinçsiz'].includes(x)));
   let damage=0,sneak=0,sneakUsed=false,cunning=null,topple=null,frenzy=0,smite=null,smiteDamage=0,radiant=0,brutalDamage=0,stun=null,openHand=null,staggerUsed=false,mastery=isMastered?weapon.mastery:'';
   if(hit){const count=(weapon.count??1)*(crit?2:1),z=count?await C.roll(roll,weapon.die,count,a.name+' · Hasar'):[];if(!z)return null;
    const rogue=custom?Multiclass.classLevel(AllyParty.character(st.sheet),'Rogue'):0,other=['self',...C.allyKeys(t)].some(id=>{if(id===k)return false;const actor=id==='self'?s:t.tokens[id];return actor.hp>0&&!actor.death?.dead&&!CR.flags([...(id==='self'?s.manual||[]:[]),...actor.effects.map(v=>v.label)]).incapacitated&&C.dist(t.tokens[id].pos,t.tokens['enemy'+i].pos)<=5});
    if(rogue&&!sneakTaken&&(ranged||weapon.finesse)&&((adv&&!dis)||!dis&&other||adv&&dis&&other)){
      const rc=AllyParty.character(st.sheet),opt=ctx.cunning||{},virtual=plan.move?{...t,tokens:{...t.tokens,[k]:{...a,pos:at}}}:t,withdrawPlan=opt.picks?.includes('withdraw')&&opt.dest?C.withdrawPlan(c,s,virtual,k,opt.dest):null;
      const chosen=RemainingRules.cunningSelection(rc,{cunning:{...opt,withdrawPlan},turnKey:ctx.turnKey,targetKey:'enemy'+i});if(!chosen)return null;const n=(Math.ceil(rogue/2)-chosen.cost)*(crit?2:1),dz=n?await C.roll(roll,6,n,a.name+' · Gizli saldırı'):[];if(!dz)return null;sneak=dz.reduce((a,b)=>a+b,0);sneakTaken=true;sneakUsed=true;
      if(chosen.cost){cunning=await RemainingRules.rollCunning(rc,target,chosen,ctx.enemySave?.(i)||0,roll);if(!cunning)return null;staggerUsed=cunning.staggerUsed;}
    }
    const baseBonus=secondary||mode==='light'&&!st.sheet.twoWeapon?weapon.bonus-Math.max(0,weapon.ability):weapon.bonus;
    const rageDamage=rage&&weapon.strength?AllyParty.rageBonus(st):0;
    if(rage&&reckless&&weapon.strength&&mode!=='reaction'&&!frenzyTaken&&AllyParty.berserker(st)>=3){const fz=await C.roll(roll,6,AllyParty.rageBonus(st)*(crit?2:1),a.name+' · Çılgın saldırı');if(!fz)return null;frenzy=fz.reduce((n,v)=>n+v,0);frenzyTaken=true}
    if(brutal){const bz=await C.roll(roll,10,(AllyParty.level(st.sheet,'Barbarian')>=17?2:1)*(crit?2:1),a.name+' · Acımasız darbe');if(!bz)return null;brutalDamage=bz.reduce((n,v)=>n+v,0)}
    damage=ctx.damage(i,Math.max(0,z.reduce((n,v)=>n+(weapon.great?Math.max(3,v):v),0)+baseBonus+sneak+rageDamage+frenzy+brutalDamage),weapon.type);
    if(custom&&!ranged&&AllyParty.level(st.sheet,'Paladin')>=11){const z=await C.roll(roll,8,crit?2:1,a.name+' · Işınımlı vuruş');if(!z)return null;radiant=ctx.damage(i,z.reduce((n,v)=>n+v,0),'Işınım');damage+=radiant}
    if(custom&&!ranged&&mode==='normal'&&!secondary&&!smiteTaken){smite=AllyParty.smiteOptions(st,a).find(x=>x.key===ctx.smite)||null;if(smite){const dz=await C.roll(roll,8,(smite.degree+1+(ctx.fiendUndead===true?1:0))*(crit?2:1),a.name+' · İlahi darbe');if(!dz)return null;smiteDamage=ctx.damage(i,dz.reduce((n,v)=>n+v,0),'Işınım');damage+=smiteDamage;smiteTaken=true}}


    if(custom&&!stunTaken&&target.hp>damage&&AllyParty.stunReady(st,weapon,mode,ctx,turnKey)){const sv=await AllyParty.enemySave(target,2,AllyParty.focusDC(st),ctx.enemySave?.(i)||0,roll,a.name+' · Sersemletici vuruş / Dayanıklılık',staggerUsed);if(!sv)return null;stun={...sv,save:sv.total};staggerUsed||=sv.staggerUsed;stunTaken=true}
    const technique=custom&&target.hp>damage?AllyParty.openHandChoice(st,ctx,mode):'';if(technique){if(technique==='addle')openHand={kind:technique,failed:true};else{const sv=await AllyParty.enemySave(stun?.failed?{...target,effects:[...target.effects,{label:'Sersemlemiş'}]}:target,technique==='push'?0:1,AllyParty.focusDC(st),ctx.enemySave?.(i)||0,roll,a.name+' · Açık el / '+(technique==='push'?'Kuvvet':'Çeviklik'),staggerUsed);if(!sv)return null;staggerUsed||=sv.staggerUsed;openHand={kind:technique,...sv}}}
    if(mastery==='Topple'&&target.hp>damage&&!labels.includes('Yere düşmüş')){
     const sv=await AllyParty.enemySave(target,2,8+Multiclass.proficiency(st.sheet)+(weapon.ability||0),ctx.enemySave?.(i)||0,roll,a.name+' · Topple / Hedef Dayanıklılık kurtulması',staggerUsed);if(!sv)return null;staggerUsed||=sv.staggerUsed;topple={...sv,save:sv.total}
    }
   }else if(mastery==='Graze')damage=ctx.damage(i,Math.max(0,weapon.ability||0),weapon.type);
   return {target:i,raw,total,hit,crit,damage,sneak,sneakUsed,cunning,mastery,topple,frenzy,smite,smiteDamage,radiant,stun,openHand,brutal,brutalDamage,opening,staggerUsed,adv:adv&&!dis,dis:dis&&!adv,advantaged,sapped};
  }
  const primary=await resolve(plan.target,w);if(!primary)return null;
  let cleave=null;
  if(primary.hit&&isMastered&&st.cleaveTurn!==turnKey&&(!(mode!=='reaction'||ctx.ownTurn===true)||!st.cleaveUsed)&&cleaveEligible(s,t,k,plan.target,ctx.cleaveIndex,w,at)){
   cleave=await resolve(ctx.cleaveIndex,w,true);if(!cleave)return null;
  }
  // Movement and all effect/resource changes happen only here, after successful rolls.
  if(strokeReserved&&!AllyParty.spend(st,'Rogue:stroke'))return null;move();
  const masteryNotes=[];if(strokeReserved)masteryNotes.push('Şans Vuruşu · Z20 → 20');if(custom&&chooseReckless)AllyParty.commitReckless(a,k);if(custom&&mode!=='reaction'){st.attacked=true;if(rage)st.rageMaintained=true}if(custom&&frenzyTaken)st.frenzyUsed=true;if(custom&&brutalTaken)st.brutalUsed=true;
  for(const out of [primary,...(cleave?[cleave]:[])]){
   const target=s.targets[out.target];target.hp=Math.max(0,target.hp-out.damage);if(out.damage>0)S.wakeOnDamage(target);Reactions.consumeGuide(target);S.consumeSunder(target,k);if(out.staggerUsed)S.consumeStagger(target);if(out.opening)masteryNotes.push('Açık savunma +'+out.opening);if(custom)AllyParty.consumeVex(target,k);
   if(out.sapped)AllyParty.consumeSap(a);if(out.frenzy)masteryNotes.push('Çılgın saldırı +'+out.frenzy);if(out.radiant)masteryNotes.push('Işınımlı vuruş +'+out.radiant);if(out.smite){AllyParty.commitSmite(st,out.smite);masteryNotes.push('İlahi darbe +'+out.smiteDamage+' ışınım')}
   if(out.mastery==='Graze'&&!out.hit&&out.damage)masteryNotes.push('Graze · '+out.damage+' hasar');
   if(out.brutal)masteryNotes.push(out.hit?'Acımasız darbe +'+out.brutalDamage:'Acımasız darbe · ıska');
   if(out.cunning){RemainingRules.commitCunning(target,out.cunning,k,p=>C.commitWithdraw(c,s,t,k,p));masteryNotes.push(...out.cunning.notes)}
   if(out.hit&&target.hp>0){
    if(out.stun){AllyParty.commitStun(st,target,k,turnKey,mode!=='reaction'||ctx.ownTurn===true,out.stun.failed,out.stun.dc);masteryNotes.push('Sersemletici vuruş · '+out.stun.save+'/'+out.stun.dc+(out.stun.failed?' · Sersemlemiş':' · Hız yarı, sonraki saldırı avantajlı'))}
    if(out.openHand){const o=out.openHand;let msg='Açık el · '+(o.kind==='addle'?'Fırsat saldırısı yok':o.automatic?'Otomatik başarısız':o.total+'/'+o.dc);if(o.failed){if(o.kind==='addle')AllyParty.classEffect(target,k,'open-addle','Fırsat saldırısı yok','Hedefin sonraki turuna kadar.',{clock:'startTarget',ticks:1});else if(o.kind==='topple'){AllyParty.classEffect(target,k,'open-topple','Yere düşmüş','Ayağa kalkmak için hareket harca.');msg+=' · yere düştü'}else{const pushed=C.pushFrom(t,out.target,k,15);msg+=' · '+pushed+' ft itildi'}}else msg+=' · kurtuldu';masteryNotes.push(msg)}
    const blows=out.brutal?AllyParty.brutalEffects(AllyParty.level(st.sheet,'Barbarian'),out.brutal):[];if(blows.includes('staggering')){AllyParty.staggering(target,k);masteryNotes.push('Sarsıcı darbe · kurtulma dezavantajı, fırsat saldırısı yok')}if(blows.includes('sundering')){AllyParty.sundering(target,k);masteryNotes.push('Yarıcı darbe · başka saldırgana +5')}if(blows.includes('hamstring')){AllyParty.hamstring(target,k);masteryNotes.push('Acımasız darbe · −15 ft')}
    if(blows.includes('forceful')){const pushed=C.pushFrom(t,out.target,k,15);masteryNotes.push('Acımasız darbe · '+pushed+' ft itildi');if(ctx.follow===true){const moved=C.followPush(t,out.target,k,Math.floor(S.effectiveSpeed(C.allySpeed(t,k),a.effects)/2));masteryNotes.push('Güvenli takip · '+moved+' ft')}}
    if(out.mastery==='Vex'&&out.damage||out.mastery==='Slow'&&out.damage||out.mastery==='Sap'){AllyParty.masteryEffect(target,k,out.mastery,10,mode!=='reaction'||ctx.ownTurn===true);masteryNotes.push(out.mastery)}
    if(out.mastery==='Topple'&&out.topple){if(out.topple.failed)AllyParty.masteryEffect(target,k,'Topple',out.topple.dc);masteryNotes.push('Topple · '+out.topple.save+'/'+out.topple.dc+(out.topple.failed?' · yere düştü':' · kurtuldu'))}
    if(out.mastery==='Push'&&ctx.pushApproved===true){const pushed=C.pushFrom(t,out.target,k,10);masteryNotes.push('Push · '+pushed+' ft')}
   }
  }
  if(custom){
   if(primary.sneakUsed||cleave?.sneakUsed){st.sneakTurn=turnKey;if(mode!=='reaction'||ctx.ownTurn===true)st.sneakUsed=true}
   if(cleave){st.cleaveTurn=turnKey;if(mode!=='reaction'||ctx.ownTurn===true)st.cleaveUsed=true;masteryNotes.push('Cleave · Hedef '+(cleave.target+1)+' · '+(cleave.hit?cleave.damage+' hasar':'Iska'))}
   if(mode==='reaction')st.reactionUsed=true;
   else if(mode==='monk'){AllyParty.commitMonkStrike(st,ctx.monkStrike);masteryNotes.push(ctx.monkStrike==='flurry'?'Seri vuruş · '+st.flurryLeft+' ek vuruş kaldı':'Silahsız bonus vuruş')}
   else if(mode==='light'){st.lightUsed=true;st.lightReady=false;if(w.mastery!=='Nick')st.bonusUsed=true;masteryNotes.push(w.mastery==='Nick'?'Nick · bonus eylem korunur':'Hafif silah · bonus eylem')}
   else{if(st.attackLeft>0)st.attackLeft--;else{if(st.acted)st.extra=false;else st.acted=true;st.attackLeft=AllyParty.attacks(st)-1}if(w.light&&AllyParty.offhands(st).length&&!st.lightUsed)st.lightReady=true;if(st.sheet.gear?.ammoKey)st.ammoUsed++;if(AllyParty.ammoLeft(st)<=0)st.attackLeft=0}
  }else st.acted=true;
  if(mode!=='reaction'||ctx.ownTurn===true)S.consumeAim(a);SpellCombat.reveal(s,t,k);return {...plan,...primary,cleave,masteryNotes,attackLeft:st.attackLeft||0};
 }
 function weaponTarget(s,t,e,i,ctx={}){const p=profile(e,i),k='enemy'+i,a=t.tokens[k];if(!p||p.spells.length&&!ctx.allowCaster||!t.map||!canAct(s,e,i,ctx.turnOK!==false,true))return null;const ef=s.targets[i].effects.map(x=>x.label),flags=CR.flags(ef),budget=flags.speedZero?0:Math.max(0,C.movementCap(null,s,t,k,{enemyBaseSpeed:p.speed})-a.moved-(ef.includes('Yere düşmüş')?Math.ceil(C.movementCap(null,s,t,k,{enemyBaseSpeed:p.speed,ignoreDash:true})/10)*5:0)),fear=ef.includes('Korkmuş')&&C.lineOfSight(t,a.pos,t.tokens.self.pos)?t.tokens.self.pos:null;
  const candidates=['self',...C.allyKeys(t)].filter(k=>k==='self'?s.hp>0:t.tokens[k].hp>0).map(k=>({k,pos:t.tokens[k].pos})).sort((a,b)=>C.dist(t.tokens['enemy'+i].pos,a.pos)-C.dist(t.tokens['enemy'+i].pos,b.pos));let best=null;for(const v of candidates){const plan=C.dist(a.pos,v.pos)<=p.weapon.range&&C.lineOfSight(t,a.pos,v.pos)?null:approach(t,k,v.pos,p.weapon.range,budget,fear),at=plan?.pos||a.pos;if(C.dist(at,v.pos)<=p.weapon.range&&C.lineOfSight(t,at,v.pos)){if(!best||(plan?.cost||0)<(best.move?.cost||0))best={target:v.k,move:plan}}}return best;}
 async function hitAlly(c,s,t,e,i,pick,ctx,roll){
  if(!pick||pick.target==='self'||!canAct(s,e,i,ctx.turnOK!==false,true)||!C.allyKeys(t).includes(pick.target))return null;
  const p=profile(e,i),a=t.tokens[pick.target],foe=t.tokens['enemy'+i],at=pick.move?.pos||foe.pos;
  if(!p||a.hp<=0||S.dazed(s.targets[i])&&pick.move?.cost>0||C.dist(at,a.pos)>p.weapon.range||!C.lineOfSight(t,at,a.pos))return null;
  const labels=a.effects.map(x=>x.label),f=CR.flags(s.targets[i].effects.map(x=>x.label)),tf=CR.flags(labels),near=C.dist(at,a.pos)<=5,elusive=e.allies[pick.target]?.profile==='custom'&&Multiclass.elusive(AllyParty.character(e.allies[pick.target].sheet),tf.incapacitated),adv=!elusive&&(f.invisible||tf.attacksAgainstAdv||near&&labels.includes('Yere düşmüş')||typeof AllyParty!=='undefined'&&AllyParty.reckless(a)),dis=f.attackDis||tf.attacksAgainstDis||!near&&labels.includes('Yere düşmüş')||near&&p.weapon.range>10||typeof AllyParty!=='undefined'&&AllyParty.dodging(a)&&!f.invisible&&!labels.includes('Kör')||typeof AllyParty!=='undefined'&&AllyParty.sap(s.targets[i]);
  const z=await C.roll(roll,20,adv!==dis?2:1,p.name+' · '+a.name+' saldırısı');if(!z)return null;
  const raw=adv&&!dis?Math.max(...z):dis&&!adv?Math.min(...z):z[0],total=raw+p.attack,ac=C.allyAC(t,pick.target)+C.coverAt(c,s,t,pick.target);
  let hit=raw===20||raw!==1&&total>=ac,damage=0,dodged=false,shielded=false,shield=null,amount=0,crit=false,deflected=null,redirect=null;
  if(hit&&typeof AllyParty!=='undefined'&&ctx.db){shield=AllyParty.shieldChoice(s,t,e,pick.target,ctx.defense,ctx.db);if(shield){shielded=true;hit=raw===20||raw!==1&&total>=ac+5}}
  if(hit){crit=raw===20||near&&labels.some(x=>['Felçli','Bilinçsiz'].includes(x));const r=await C.roll(roll,p.weapon.die,crit?2:1,p.name+' · Hasar');if(!r)return null;amount=Math.max(0,r.reduce((x,y)=>x+y,0)+p.weapon.bonus);
   dodged=!shielded&&typeof AllyParty!=='undefined'&&(ctx.defense==='dodge'||ctx.dodge===true)&&AllyParty.canDodge(s,t,e,pick.target)&&!f.invisible&&!labels.includes('Kör')&&C.lineOfSight(t,a.pos,at);
   if(dodged)amount=Math.floor(amount/2);
   if(!dodged&&!shielded&&ctx.defense==='deflect'&&typeof AllyParty!=='undefined'&&AllyParty.canDeflect(s,t,e,pick.target,p.weapon.type)){const reduced=await AllyParty.deflect(e.allies[pick.target],amount,roll,a.name);if(reduced===null)return null;deflected=amount-reduced;amount=reduced;if(!amount){redirect=await AllyParty.planRedirect(s,t,e,pick.target,{...ctx,sourceIndex:i,sourcePos:at,melee:p.weapon.range<=10,type:p.weapon.type},roll);if(redirect===null)return null}}
  }
  // Spend the ally reaction only after the complete attack plan succeeds.
  if(shielded&&!AllyParty.shield(s,t,e,pick.target,shield,ctx.db))return null;
  if(dodged||deflected!==null)e.allies[pick.target].reactionUsed=true;if(redirect?.used)AllyParty.commitRedirect(s,e.allies[pick.target],redirect);
  if(hit)damage=C.hurtAlly(c,s,t,pick.target,amount,p.weapon.type,ctx.landType,crit);
  if(pick.move){foe.pos=[...pick.move.pos];foe.moved+=pick.move.cost}
  if(typeof AllyParty!=='undefined')AllyParty.consumeSap(s.targets[i]);S.reveal(s,t,'enemy'+i);commit(e,i);return {target:pick.target,hit,total,damage,dodged,shielded,deflected,redirect};
 }
 function decision(s,t,e,rx,db,i,ctx={}){
  const p=profile(e,i),multi=ctx.targetAllies===true&&t.map;
  if(!p||!canAct(s,e,i,ctx.turnOK!==false,multi))return {kind:'none',reason:'Eylem yok'};
  const from=t.tokens['enemy'+i].pos,keys=(multi?['self',...C.allyKeys(t)]:['self']).filter(k=>k==='self'?s.hp>0:t.tokens[k].hp>0&&!t.tokens[k].death?.dead);
  const candidates=keys.map(k=>({k,o:k==='self'?s:t.tokens[k],pos:t.tokens[k].pos,distance:t.map?C.dist(from,t.tokens[k].pos):ctx.distance,visible:t.map?C.lineOfSight(t,from,t.tokens[k].pos):ctx.visible!==false})).sort((a,b)=>a.distance-b.distance||a.o.hp-b.o.hp);
  if(!candidates.length)return {kind:'none',reason:'Ayakta hedef yok'};
  const usable=(v,id,degree)=>v.visible&&(v.k!=='self'||ctx.visible!==false||multi)&&db[id]&&v.distance<=RX.range(db[id])&&canCast(s,e,rx,i,db[id],degree,ctx.turnOK!==false,multi);
  const pot=(v,id,degree,aim)=>({kind:'spell',id,degree,...(v.k!=='self'?{target:v.k}:{}),...(aim?{aim}:{} )});
  // A safe area spell may center on a companion, but never on a friendly enemy token.
  const areas=t.map?['Fireball','Ice Storm','Shatter'].flatMap(id=>candidates.filter(v=>db[id]&&usable(v,id,db[id].level)).map(v=>({id,v,hits:areaTargets(s,t,db[id],'enemy'+i,v.pos)}))).filter(x=>x.hits?.includes(x.v.k)&&!x.hits.some(k=>k.startsWith('enemy'))).sort((a,b)=>b.hits.length-a.hits.length||db[b.id].level-db[a.id].level):[];
  const nearest=candidates[0];
  for(const v of candidates)if(usable(v,'Hold Person',2)&&!rx.enemyConc[i]&&!v.o.effects.some(x=>x.label==='Felçli')&&(v.k==='self'?ctx.humanoid===true:true))return pot(v,'Hold Person',2);
  if(areas.length)return pot(areas[0].v,areas[0].id,db[areas[0].id].level,[...areas[0].v.pos]);
  for(const v of candidates){
   if(usable(v,'Magic Missile',1)&&v.o.hp<=18&&!v.o.effects.some(x=>x.spell==='Shield'))return pot(v,'Magic Missile',1);
   if(usable(v,'Ray of Frost',0)&&v.distance>5&&!v.o.effects.some(x=>x.spell==='Ray of Frost'))return pot(v,'Ray of Frost',0);
   if(usable(v,'Fire Bolt',0))return pot(v,'Fire Bolt',0);
   if(usable(v,'Ray of Frost',0))return pot(v,'Ray of Frost',0);
   if(v.visible&&(v.k!=='self'||ctx.visible!==false||multi)&&v.distance<=p.weapon.range)return {kind:'weapon',...(v.k!=='self'?{target:v.k}:{})};
  }
  if(t.map)return {kind:'move',range:p.spells.length?60:p.weapon.range,...(nearest.k!=='self'?{target:nearest.k}:{})};
  return {kind:'wait',reason:'Görüş veya menzil yok'};
 }

 return {sightView,lightView,passLight,dropTorches,torchReady,torchMove,torchCount,ignite,burn,lightState,lightAt,putLight,sensedScene,teamState,sceneState,setTeamWatch,teamScore,teamDetect,canBasic,basicAction,canHide,npcHide,canFind,passiveFind,findEnemy,dodgeSave,dodgeAgainst,watchState,setWatch,passiveScore,canNotice,passiveDetect,hiddenActors,canSearch,searchHidden,profiles,standAlly,deathRoll,weaponTarget,hitAlly,allyProfiles,allyProfile,assignAlly,canAllyAct,allyPlan,allyAct,reactionPlan,lightPlan,monkPlan,cleaveEligible,nextAlly,state,profile,assign,remaining,canAct,canCast,canReact,commitReaction,commit,next,reset,coord,areaSpec,areaGeometry,areaTargets,markFall,falling,descendAlly,commitFeather,fallAlly,movement,decision};
};
const Encounter=typeof Completion!=='undefined'?buildEncounter(Completion,Reactions,SpellCombat,CombatRules):null;
if(typeof module!=='undefined')module.exports=buildEncounter;

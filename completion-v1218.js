'use strict';
// Varnhal advanced systems. SRD 5.2.1 numerical mechanics and original Varnhal paths.
// Coordinates are 5-ft squares, horizontal and vertical distances use grid distance.
const buildCompletion=(M,B,S)=>{
 const has=(c,cl,sub,l)=>{try{const v=M.read(c)[cl];return v?.subclass===sub&&v.level>=l}catch{return false}},level=(c,cl)=>M.classLevel(c,cl),mod=(c,i)=>Math.floor((c.scores[i]-10)/2),prof=c=>M.proficiency(c);
 const num=(x,min,max,d=min)=>Number.isInteger(x)?Math.max(min,Math.min(max,x)):d;
 const str=(x,n=140)=>typeof x==='string'?x.trim().slice(0,n):'';
 const unique=a=>[...new Set(a)];
 const dc=(c,i)=>8+prof(c)+mod(c,i);
 const styles=['Archery','Defense','Great Weapon Fighting','Two-Weapon Fighting'];
 const doctrines={
  'v-dawn':{name:'Şafak Öğretisi',spells:['Light','Sacred Flame','Protection from Evil and Good','Guiding Bolt'],skill:'Din',rite:'Kutsal ışıkla koruma'},
  'v-root':{name:'Kök Öğretisi',spells:['Druidcraft','Entangle','Goodberry','Speak with Animals'],skill:'Doğa',rite:'Bitki ve doğa incelemesi'},
  'v-thunder':{name:'Gök Öğretisi',spells:['Thaumaturgy','Thunderwave','Longstrider','Fog Cloud'],skill:'Hayatta Kalma',rite:'Fırtına ve yolculuk bilgisi'},
  'v-war':{name:'Demir Öğretisi',spells:['Sacred Flame','Bless','Shield of Faith','Guiding Bolt'],skill:'Atletizm',rite:'Silah ve zırh eğitimi'},
  'v-death':{name:'Son Kandil Öğretisi',spells:['Spare the Dying','Chill Touch','Ray of Sickness','Cure Wounds'],skill:'Din',rite:'Cenaze ve anma ayini'}
 };
 const early={'Draconic Sorcery':'Ejderha Yolu','Fiend Patron':'İblis Antlaşması','Evoker':'Çağrışım Yolu','Life Domain':'Yaşam Yolu','Circle of the Land':'Toprak Yolu','Oath of Devotion':'Adanmışlık Yolu'};
 const oathIds=['Oath of Devotion','v-ancients','v-vengeance','v-crown','v-oathbreaker'];
 const active=(c)=>Object.values(M.read(c)).some(v=>['v-colossus','College of Lore','v-glamour','Life Domain','v-dawn','v-archive','v-root','v-thunder','v-war','v-death','Circle of the Land','v-moon','Champion','Eldritch Knight',...oathIds,'v-companion','Thief','Arcane Trickster','Draconic Sorcery','v-conj'].includes(v.subclass));
 const doctrine=c=>doctrines[M.read(c).Cleric?.subclass]||null;
 const spellOptions=(c,db)=>Object.values(db).filter(d=>d.classes.some(x=>['Cleric','Druid','Wizard'].includes(x))&&d.level<=(M.casting(c).knownMax.Bard||0));
 function extraSpells(c,t,v,db){const out=[];if(v.class==='Bard'&&has(c,'Bard','College of Lore',6))out.push(...t.lore);if(v.class==='Cleric'&&doctrine(c))out.push(...doctrine(c).spells);if(v.class==='Rogue'&&has(c,'Rogue','Arcane Trickster',17)&&t.stolen&&t.stolen.turns>0)out.push(t.stolen.id);return unique(out.filter(id=>db[id]&&db[id].level<=(M.casting(c).knownMax[v.class]||0)))}
 const coord=(v,d=[0,0,0])=>Array.isArray(v)?[num(v[0],0,24,d[0]),num(v[1],0,24,d[1]),num(v[2],0,24,d[2])]:[...d];
 const dist=(a,b)=>Math.max(...a.map((x,i)=>Math.abs(x-b[i])))*5;
 const key=p=>p[0]+','+p[1];
 const terrainAt=(t,p)=>t.terrain[key(p)]||((t.iceZones||[]).some(x=>x.cells.includes(key(p)))?'rough':'');
 function iceZone(t,caster,geometry){if(!t.map||!geometry)return false;const cells=[];for(let x=0;x<25;x++)for(let y=0;y<25;y++)if(geometry.contains([x,y,0]))cells.push(key([x,y,0]));if(!cells.length)return false;t.iceZones??=[];t.iceZones.push({caster,turns:2,cells});t.iceZones=t.iceZones.slice(-24);return true}
 function tickIce(t,caster){t.iceZones=(t.iceZones||[]).map(z=>z.caster===caster?{...z,turns:z.turns-1}:z).filter(z=>z.turns>0)}
 const freshDeath=()=>({success:0,fail:0,stable:false,dead:false});
 function allyDeathState(o,hp){if(hp>0)return freshDeath();const dead=o?.dead===true||num(o?.fail,0,3,0)>=3,stable=!dead&&(o?.stable===true||num(o?.success,0,3,0)>=3);return {success:stable?0:num(o?.success,0,2,0),fail:dead?3:stable?0:num(o?.fail,0,2,0),stable,dead}}
 const downed=a=>!!a&&a.hp===0&&!a.death?.dead;
 const dying=a=>downed(a)&&!a.death?.stable&&!a.relentlessPending;
 function syncAllyDeath(a){a.death=allyDeathState(a.death,a.hp);a.effects=(a.effects||[]).filter(x=>x.spell!=='ally-down');if(a.hp===0&&!a.death.dead&&!a.relentlessPending){a.effects=S.add(a.effects,{label:'Bilinçsiz',spell:'ally-down',source:'enemy',note:'0 SP · ölüm kurtulmaları',turns:0,dc:10});if(!a.effects.some(x=>x.label==='Yere düşmüş'))a.effects=S.add(a.effects,{label:'Yere düşmüş',spell:'ally-down-prone',source:'enemy',note:'Yerde',turns:0,dc:10})}return a.death}
 async function allyDeathSave(t,k,roller,opts={}){const a=t.tokens[k];if(!allyKeys(t).includes(k)||!dying(a))return null;const p=await B.planDeath(a,opts.ledger,opts.level||0,opts.proficiency||0,roller,{retry:opts.retry,stroke:opts.stroke,champion:opts.champion,label:a.name+' · Ölüm kurtulması'});if(!p)return null;a.death??=freshDeath();if(p.revived){a.hp=1;syncAllyDeath(a);return {...p,...a.death}}if(p.pass)a.death.success++;else a.death.fail+=p.d===1?2:1;syncAllyDeath(a);return {...p,...a.death}}
 function healToken(a,n){if(!a||a.relentlessPending||a.death?.dead||!Number.isInteger(n)||n<=0||a.effects?.some(e=>e.label==='İyileşme engeli'))return 0;const before=a.hp;a.hp=Math.min(a.max,a.hp+n);if(a.death)syncAllyDeath(a);return a.hp-before}
 const token=(o,d)=>{const custom=/^Müttefik /u.test(d.name),max=custom?num(o?.max,1,500,d.max):d.max;return {pos:coord(o?.pos,d.pos),hp:num(o?.hp,0,max,d.hp??max),max,ac:custom?num(o?.ac,1,40,d.ac):d.ac,moved:num(o?.moved,0,300,0),freeMoved:!!o?.freeMoved,temp:num(o?.temp,0,500,0),name:custom&&str(o?.name,60)?str(o.name,60):d.name,speed:num(o?.speed,5,120,30),effects:S.effects(o?.effects)}};
 const allyKeys=t=>Object.keys(t.tokens).filter(k=>/^ally[1-4]$/.test(k));
 const defaults={self:{pos:[3,3,0],max:1,name:'Karakter',ac:10},ally1:{pos:[3,4,0],max:30,name:'Müttefik 1',ac:13},ally2:{pos:[4,3,0],max:30,name:'Müttefik 2',ac:13},enemy0:{pos:[5,3,0],max:30,name:'Hedef 1',ac:13},enemy1:{pos:[6,3,0],max:30,name:'Hedef 2',ac:13},enemy2:{pos:[7,4,0],max:30,name:'Hedef 3',ac:13},companion:{pos:[2,3,0],max:1,name:'Yoldaş',ac:13},dragon:{pos:[2,4,0],max:1,name:'Ejderha',ac:19}};
 const spiritTypes=['Asit','Soğuk','Ateş','Yıldırım','Zehir'];
 const companionMax=c=>5+5*level(c,'Ranger'),companionAC=c=>13+prof(c);
 const statDragon=d=>({max:50+10*(d-5),ac:14+d});
 function dragonKnown(c){if(has(c,'Sorcerer','Draconic Sorcery',9))return true;for(const cl of ['Wizard','Sorcerer'])if(M.classLevel(c,cl)>=9){const learned=[...(c.progression?.mixedSpells?.[cl]||[]),...(c.class===cl?c.spellChoices?.prepared||[]:[])];if(learned.includes('Summon Dragon'))return true}return false}
 function state(c,o={},db={},enemyCount=3,allyCount=2){
  const loreAllowed=new Set(spellOptions(c,db).map(d=>d.id)),lore=has(c,'Bard','College of Lore',6)?unique((Array.isArray(o?.lore)?o.lore:[]).filter(k=>loreAllowed.has(k))).slice(0,2):[];
  const dl=num(o?.dragon?.degree,5,9,5),dt=statDragon(dl);
  const dragon={degree:dl,active:dragonKnown(c)&&!!o?.dragon?.active,freeUsed:!!o?.dragon?.freeUsed,turns:num(o?.dragon?.turns,0,600),conc:!!o?.dragon?.conc,type:spiritTypes.includes(o?.dragon?.type)?o.dragon.type:'Ateş',acted:!!o?.dragon?.acted};
  const roster={...defaults};for(let i=3;i<enemyCount;i++)roster['enemy'+i]={pos:[5+i,4,0],max:30,name:'Hedef '+(i+1),ac:13};for(let i=3;i<=allyCount;i++)roster['ally'+i]={pos:[2+i%2,5+Math.floor(i/2),0],max:30,name:'Müttefik '+i,ac:13};const tokens={};for(const [k,d] of Object.entries(roster)){const override=k==='companion'?{max:companionMax(c),ac:companionAC(c)}:k==='dragon'?dt:{};tokens[k]=token(o?.tokens?.[k],{...d,...override});if(k.startsWith('ally')){tokens[k].death=allyDeathState(o?.tokens?.[k]?.death,tokens[k].hp);tokens[k].relentlessPending=tokens[k].hp===0&&!tokens[k].death.dead&&o?.tokens?.[k]?.relentlessPending===true&&tokens[k].effects.some(e=>e.spell==='ally-class-rage');syncAllyDeath(tokens[k])}}
  // Newly added actors must not appear inside an occupied square or blocking terrain.
  const used=new Set(Object.entries(tokens).filter(([k])=>o?.tokens?.[k]||k==='self'||k==='companion'||k==='dragon').map(([,v])=>v.pos.join(',')));for(const [k,a] of Object.entries(tokens)){if(o?.tokens?.[k]||!/^ally[1-4]$|^enemy[0-5]$/.test(k))continue;const free=p=>!used.has(p.join(','))&&!['wall','low','object'].includes(o?.terrain?.[key(p)]);if(!free(a.pos)){const choices=[];for(let x=0;x<25;x++)for(let y=0;y<25;y++)if(free([x,y,0]))choices.push([x,y,0]);choices.sort((x,y)=>dist(a.pos,x)-dist(a.pos,y));if(choices.length)a.pos=choices[0]}used.add(a.pos.join(','))}
  const itemList=(Array.isArray(o?.items)?o.items:[]).slice(0,30).filter(i=>i&&typeof i.id==='string'&&db[i.spell]).map(i=>({id:str(i.id,40),name:str(i.name,80),spell:i.spell,kind:i.kind==='scroll'?'scroll':'charged',requires:!!i.requires,attuned:!!i.attuned,charges:num(i.charges,0,99),max:num(i.max,1,99,1),cost:num(i.cost,1,99,1),dc:num(i.dc,1,40,13),bonus:num(i.bonus,-10,30,5),...(Number.isInteger(i.mod)&&i.mod>=-5&&i.mod<=10?{mod:i.mod}:{})}));
  return {map:!!o?.map,tokens,iceZones:(Array.isArray(o?.iceZones)?o.iceZones:[]).filter(z=>z?.caster==='self'||/^enemy[0-5]$/.test(z?.caster)).slice(0,24).map(z=>({caster:z.caster,turns:num(z.turns,1,2,1),cells:[...new Set((Array.isArray(z.cells)?z.cells:[]).filter(k=>/^([0-9]|1[0-9]|2[0-4]),([0-9]|1[0-9]|2[0-4])$/.test(k)))].slice(0,625)})),sacred:str(o?.sacred,60),sacredType:o?.sacredType==='Işınım'?'Işınım':'normal',sacredTurns:num(o?.sacredTurns,0,100),safeMove:num(o?.safeMove,0,120),terrain:Object.fromEntries(Object.entries(o?.terrain||{}).filter(([k,v])=>/^([0-9]|1[0-9]|2[0-4]),([0-9]|1[0-9]|2[0-4])$/.test(k)&&['wall','rough','low','object','water'].includes(v)).slice(0,625)),lore,loreEdit:num(o?.loreEdit,0,20),style:styles.includes(o?.style)?o.style:'',primaryStyle:styles.includes(o?.primaryStyle)?o.primaryStyle:'',blessed:['strike','spell'].includes(o?.blessed)?o.blessed:'',blessedUsed:!!o?.blessedUsed,smiteFree:!!o?.smiteFree,cover:!!o?.cover,nimbus:num(o?.nimbus,0,100),nimbusUsed:!!o?.nimbusUsed,wings:num(o?.wings,0,600),fallPending:num(o?.fallPending,0,120),wingUsed:!!o?.wingUsed,sanctuary:o?.sanctuary?.turns>0?{pos:coord(o.sanctuary.pos),turns:num(o.sanctuary.turns,1,10,1)}:null,dragon,companionActive:has(c,'Ranger','v-companion',15)&&!!o?.companionActive,companionKnown:!!o?.companionKnown||!!o?.companionActive,companionLeft:num(o?.companionLeft,0,2),bladeStep:num(o?.bladeStep,0,10),glamourLeft:num(o?.glamourLeft,0,2),glamourMoved:Array.isArray(o?.glamourMoved)?o.glamourMoved.filter(k=>/^ally[1-4]$/.test(k)&&!!tokens[k]).slice(0,2):[],veilLeft:num(o?.veilLeft,0,2),veilMoved:Array.isArray(o?.veilMoved)?o.veilMoved.filter(x=>/^ally[1-4]$/.test(x)&&!!tokens[x]).slice(0,2):[],moon:['bear','wolf','hawk','hunter','guard','scout'].includes(o?.moon)?o.moon:'bear',moonOn:!!o?.moonOn,moonTemp:!!o?.moonTemp,moonSP:num(o?.moonSP,0,100),offhand:!!o?.offhand,offhandUsed:!!o?.offhandUsed,runeUsed:!!o?.runeUsed,items:itemList,itemSeq:num(o?.itemSeq,0,9999),stolen:o?.stolen&&db[o.stolen.id]?{id:o.stolen.id,turns:num(o.stolen.turns,1,4800)}:null,stealUsed:!!o?.stealUsed,archive:(Array.isArray(o?.archive)?o.archive:[]).slice(0,50).map(a=>({title:str(a.title,100),text:str(a.text,2000),dc:num(a.dc,5,30,15),found:!!a.found})),rites:(Array.isArray(o?.rites)?o.rites:[]).slice(0,15).map(a=>str(a,240)),pledges:Object.fromEntries(Object.entries(o?.pledges||{}).filter(([k])=>oathIds.includes(k)).map(([k,v])=>[k,str(v,500)])),records:(Array.isArray(o?.records)?o.records:[]).slice(0,20).map(a=>str(a,300))};
 }
 function chooseLore(c,t,db,id,replace=''){if(!has(c,'Bard','College of Lore',6)||!spellOptions(c,db).some(d=>d.id===id)||t.lore.includes(id))return false;
  if(t.lore.length<2&&!replace){t.lore.push(id);t.loreEdit=level(c,'Bard');return true}
  const i=t.lore.indexOf(replace);if(i<0||t.loreEdit>=level(c,'Bard'))return false;t.lore[i]=id;t.loreEdit=level(c,'Bard');return true}
 function chooseStyle(c,t,style,base){if(!has(c,'Fighter','Champion',7)||!styles.includes(style)||t.style||knownStyles(c,t).includes(style)||style===(Multiclass.classChoices(c,'Fighter').style||t.primaryStyle||base))return false;if(!Multiclass.classChoices(c,'Fighter').style&&!t.primaryStyle){if(!styles.includes(base))return false;t.primaryStyle=base}t.style=style;return true}
 const knownStyles=(c,t)=>unique([...Multiclass.choiceRows(c).map(x=>x.style).filter(v=>styles.includes(v)),Multiclass.classChoices(c,'Fighter').style?'':t.primaryStyle,has(c,'Fighter','Champion',7)?t.style:''].filter(Boolean));
 const styleHas=(c,t,style)=>knownStyles(c,t).includes(style);
 function chooseBlessed(c,t,type){if(level(c,'Cleric')<7||t.blessed||!['strike','spell'].includes(type))return false;t.blessed=type;return true}
 async function roll(roller,d,n,title){let a=[];while(n>0){const k=Math.min(10,n),v=await roller(d,k,title);if(!Array.isArray(v)||v.length!==k||v.some(x=>!Number.isInteger(x)||x<1||x>d))return null;a.push(...v);n-=k}return a}
 const sum=a=>a.reduce((x,y)=>x+y,0);
 function bonus(s){if(!s.bonus)return false;s.bonus=false;s.styleOpen=false;s.restOpen=false;return true}
 const canAct=s=>s.hp>0&&(s.action||s.extra);
 function currentToken(t,k){return t.tokens[k]}
 const enabledToken=(t,k)=>k.startsWith('enemy')?t.tokens[k]?.hp>0:k==='dragon'?t.dragon.active&&t.tokens[k].hp>0:k==='companion'?t.companionActive&&t.tokens[k].hp>0:k.startsWith('ally')?!!t.tokens[k]&&!t.tokens[k].death?.dead:!!t.tokens[k];
 const occupied=(t,p,except=[])=>Object.keys(t.tokens).some(k=>!except.includes(k)&&enabledToken(t,k)&&dist(t.tokens[k].pos,p)===0);
 const placeable=(t,p,except=[])=>!occupied(t,p,except)&&!(p[2]===0&&['wall','low','object'].includes(t.terrain[key(p)]));
 function lineOfSight(t,a,b){const n=Math.max(1,...a.map((x,i)=>Math.abs(x-b[i])));for(let i=1;i<n;i++){const p=a.map((x,j)=>Math.round(x+(b[j]-x)*i/n));if(p[2]===0&&['wall','object'].includes(t.terrain[key(p)]))return false}return true}
 const targetDistance=(t,s)=>dist(t.tokens.self.pos,t.tokens['enemy'+s.targetIndex].pos);
 const mapDistance=(t,s,fallback)=>t.map?targetDistance(t,s):fallback;
 const colossus=(c,ctx)=>has(c,'Barbarian','v-colossus',10)&&ctx.rage;
 const moonForms={hunter:{ac:13,speed:40,fly:0,die:8,count:1,reach:5,bonus:2},guard:{ac:15,speed:25,fly:0,die:6,count:1,reach:5,bonus:2},scout:{ac:12,speed:50,fly:0,die:4,count:1,reach:5,bonus:2},bear:{ac:15,speed:40,fly:0,die:10,count:2,reach:10,bonus:4},wolf:{ac:15,speed:60,fly:0,die:8,count:2,reach:5,bonus:4},hawk:{ac:14,speed:20,fly:60,die:8,count:2,reach:5,bonus:4}};
 const moonForm=(c,t,ctx)=>has(c,'Druid','v-moon',['bear','wolf','hawk'].includes(t.moon)?14:2)&&t.moonOn&&ctx.moon?moonForms[t.moon]:null;
 const reach=(c,t,normal,ctx)=>Math.max(normal+(has(c,'Barbarian','v-colossus',3)&&ctx.rage?5:0),moonForm(c,t,ctx)?.reach||0);
 function teleport(t,k,p,maxDistance,opts={}){if(!t.map||!t.tokens[k]||!Array.isArray(p)||p.length!==3||p.some(x=>!Number.isInteger(x)||x<0||x>24)||p[2]!==0||dist(t.tokens[k].pos,p)>maxDistance||dist(t.tokens[k].pos,p)===0||!placeable(t,p,[k])||opts.visible!==false&&!lineOfSight(t,t.tokens[k].pos,p))return false;return true}
 function relocate(t,k,p,maxDistance,opts){if(!teleport(t,k,p,maxDistance,opts))return false;t.tokens[k].pos=coord(p);return true}
 function sacredAllowed(c,s,t,a){return has(c,'Paladin','Oath of Devotion',3)&&s.hp>0&&a?.id&&a.id!=='unarmed'&&a.melee!==false&&B.left(c,s,'Paladin:channel')>0&&(s.action||s.extra||s.attackLeft)}
 function activateSacred(c,s,t,a){if(!sacredAllowed(c,s,t,a)||!B.spend(c,s,'Paladin:channel'))return false;t.sacred=a.id;t.sacredTurns=100;return true}
 const sacredBonus=(c,t,a)=>has(c,'Paladin','Oath of Devotion',3)&&t.sacredTurns&&a?.id===t.sacred?Math.max(1,mod(c,5)):0;
 function safeStep(c,s,t,p,ctx){if(!t.map||!t.safeMove||s.hp<=0||ctx.speedZero||ctx.incapacitated||p[2]!==0)return false;const n=pathCost(t,t.tokens.self.pos,p,'self');if(!(n>0&&n<=t.safeMove))return false;t.tokens.self.pos=coord(p);t.tokens.self.freeMoved=true;t.safeMove-=n;return true}
 const allyAC=(t,k)=>Math.max(t.tokens[k].ac,...t.tokens[k].effects.filter(e=>e.spell==='Mage Armor').map(e=>e.value||0))+(t.tokens[k].effects.some(e=>e.spell==='Shield of Faith')?2:0)+(t.tokens[k].effects.some(e=>e.spell==='Shield')?5:0);
 const allySpeed=(t,k)=>(t.tokens[k]?.speed||30)+(t.tokens[k]?.effects.some(e=>e.spell==='Longstrider')?10:0);
 const basicDashModes=['ground','climb','fly'];
 const basicDashBonus=(speeds,effects)=>basicDashModes.reduce((n,mode)=>n+S.effectiveSpeed(speeds[mode]||0,effects)*(effects.find(e=>e.spell==='ally-class-basic-dash-'+mode)?.value||0),0);
 const allyMoveCap=(t,k)=>{const o=t.tokens[k],base=S.aimLocked(o)?0:S.effectiveSpeed(allySpeed(t,k),o.effects);return movementBlocked(o.effects.map(e=>e.label))?0:base*(o.effects.some(e=>e.spell==='ally-class-dash')?2:1)+basicDashBonus(speed(null,t,k),o.effects)};
 // The base speed is distinct from additional movement granted by the Dash action.
 const monkSpeed=(l,armor,shield)=>l<2||armor||shield?0:l>=18?30:l>=14?25:l>=10?20:l>=6?15:10;
 function speed(c,t,k,ctx={}){if(k==='dragon')return {ground:30,fly:60};if(k==='companion')return {ground:40,fly:0};if(k!=='self')return {ground:allySpeed(t,k),fly:t.tokens[k]?.effects.some(e=>e.spell==='Fly')?60+(t.tokens[k].effects.some(e=>e.spell==='Longstrider')?10:0):0};let f=moonForm(c,t,ctx),fast=M.classLevel(c,'Barbarian')>=5&&(typeof Equipment==='undefined'||Equipment.item(c.equipment?.armor)?.kind!=='heavy')?10:0,monk=monkSpeed(M.classLevel(c,'Monk'),c.equipment?.armor,c.equipment?.shield),ground=(f?.speed??ctx.baseSpeed??30)+(ctx.longstrider?10:0)+fast+monk;return {ground:ground+(colossus(c,ctx)?10:0)+(ctx.rageMove||0)+(ctx.bonusMove||0),climb:has(c,'Rogue','Thief',3)?ground:0,fly:Math.max(t.wings?60:0,f?.fly||0,ctx.flight?60:0)+(ctx.longstrider&&(t.wings||f?.fly||ctx.flight)?10:0)}}
 const movementBlocked=labels=>labels.some(x=>['Sabit Nişan','Sürgünde','Etkisiz','Felçli','Taşlaşmış','Sersemlemiş','Bilinçsiz','Yakalanmış','Kısıtlanmış'].includes(x));
 const actorEffects=(s,t,k)=>k==='self'?s.effects||[]:k.startsWith('enemy')?s.targets[Number(k.slice(5))]?.effects||[]:t.tokens[k]?.effects||[];
 function movementCap(c,s,t,k,ctx={},mode='ground'){
   const effects=actorEffects(s,t,k),labels=[...effects.map(e=>e.label),...(k==='self'?s.manual||[]:[])];
   if(movementBlocked(labels)||k==='self'&&(ctx.speedZero||ctx.overburdened))return 0;
   const long=effects.some(e=>e.spell==='Longstrider')?10:0,speeds=k.startsWith('enemy')?{ground:(ctx.enemyBaseSpeed??t.tokens[k]?.speed??30)+long,fly:effects.some(e=>e.spell==='Fly')?60+long:0}:speed(c,t,k,{...ctx,bonusMove:0}),raw=speeds[mode]||0,base=S.effectiveSpeed(raw,effects);
   if(base<=0)return 0;
   const dash=ctx.ignoreDash?0:Number(k==='self'&&ctx.windDash===true)+Number(effects.some(e=>e.spell==='ally-class-dash'));
   return base*(1+dash)+(ctx.ignoreDash?0:basicDashBonus(speeds,effects))+(k==='self'&&mode==='ground'?ctx.bonusMove||0:0);
 }
 const acrobatLevel=(c,s,k)=>k==='self'?M.classLevel(c,'Monk'):k.startsWith('ally')&&s.encounter?.allies?.[k]?.profile==='custom'&&typeof AllyParty!=='undefined'?AllyParty.level(s.encounter.allies[k].sheet,'Monk'):0;
 function acrobat(c,s,k){if(acrobatLevel(c,s,k)<9)return false;const gear=k==='self'?c.equipment:s.encounter.allies[k].sheet.gear;return !gear?.armor&&!gear?.shield}
 const carryMarker='ally-class-wind-carry',carryActors=t=>['self',...allyKeys(t)],carryActor=(s,t,k)=>k==='self'?s:t.tokens[k],carryCaster=e=>e.source==='self'?'self':e.casterKey;
 const windFocused=(s,t,k)=>k==='self'?s.triggers?.windFocus===true:carryActor(s,t,k)?.effects.some(e=>e.spell==='ally-class-wind-jump');
 const carryNear=(s,t,k,target)=>t.map&&k!==target&&carryActors(t).includes(k)&&carryActors(t).includes(target)&&carryActor(s,t,k)?.hp>0&&carryActor(s,t,target)?.hp>0&&t.tokens[k].pos[2]===t.tokens[target].pos[2]&&!(k==='self'?t.fallPending:s.encounter?.falls?.[k]?.pending)&&!(target==='self'?t.fallPending:s.encounter?.falls?.[target]?.pending)&&dist(t.tokens[k].pos,t.tokens[target].pos)<=5&&!movementBlocked([...(carryActor(s,t,k).manual||[]),...carryActor(s,t,k).effects.map(e=>e.label)])&&!movementBlocked([...(carryActor(s,t,target).manual||[]),...carryActor(s,t,target).effects.map(e=>e.label)]);
 function windPassenger(s,t,k){return windFocused(s,t,k)?carryActors(t).find(target=>carryNear(s,t,k,target)&&carryActor(s,t,target).effects.some(e=>e.spell===carryMarker&&carryCaster(e)===k))||'':''}
 function canWindCarry(c,s,t,k,target,approved){return acrobatLevel(c,s,k)>=10&&approved===true&&carryNear(s,t,k,target)&&!windPassenger(s,t,target)&&!carryActor(s,t,k).effects.some(e=>e.spell===carryMarker)&&!carryActor(s,t,target).effects.some(e=>e.spell===carryMarker&&carryCaster(e)!==k)}
 function passengerFall(s,t,target){const token=t.tokens[target],actor=carryActor(s,t,target);if(!t.map||!token?.pos[2]||actor.death?.dead||actor.effects.some(e=>e.spell==='Fly')||target==='self'&&(t.wings||t.moonOn&&t.moon==='hawk'))return false;if(target==='self'){if(!t.fallPending)t.fallPending=token.pos[2]*5;return true}const f=s.encounter?.falls?.[target];if(!f||f.pending)return false;s.encounter.falls[target]={pending:true,feather:0};return true}
 function clearWindCarry(s,t,k,retain=''){for(const target of carryActors(t)){const actor=carryActor(s,t,target);actor.effects=(actor.effects||[]).filter(e=>{if(e.spell!==carryMarker||carryCaster(e)!==k)return true;if(target!==retain)passengerFall(s,t,target);return false})}}
 function setWindCarry(c,s,t,k,target,approved){if(!target||!windFocused(s,t,k)||!canWindCarry(c,s,t,k,target,approved))return false;clearWindCarry(s,t,k,target);const o=carryActor(s,t,target);o.effects=S.add(o.effects,{spell:carryMarker,label:'Rüzgârla taşınıyor',source:k==='self'?'self':'ally',...(k==='self'?{}:{casterKey:k}),note:'Keşiş ile birlikte taşınır; taşınma fırsat saldırısı tetiklemez.',clock:'endCaster',ticks:1,turns:0,dc:10});return true}
 function syncWindCarry(s,t){for(const target of carryActors(t)){const actor=carryActor(s,t,target);actor.effects=(actor.effects||[]).filter(e=>{if(e.spell!==carryMarker||carryNear(s,t,carryCaster(e),target)&&windFocused(s,t,carryCaster(e)))return true;passengerFall(s,t,target);return false})}}
 function pairedPosition(t,k,target,p,wallRun=false){const from=t.tokens[k].pos,other=t.tokens[target].pos,q=p.map((v,i)=>v+other[i]-from[i]);if(p[2]!==q[2]||q.some(x=>x<0||x>24)||!placeable(t,p,[k,target])||!placeable(t,q,[k,target])||wallRun&&p[2]>0&&(!wallAdjacent(t,p)||['wall','object','low'].includes(t.terrain[key(q)])))return null;return q}
 function pairedCost(t,k,target,to,budget,away,crawl,waterWalk,wallRun=false,route=null){
  if((to&&!pairedPosition(t,k,target,to,wallRun))||wallRun&&crawl)return Infinity;
  const parents=route?new Map():null;
  const from=t.tokens[k].pos,id=wallRun?p=>p.join(','):key,costs=new Map([[id(from),0]]),queue=[{p:from,cost:0}];
  while(queue.length){queue.sort((a,b)=>a.cost-b.cost);const {p,cost}=queue.shift();if(cost!==costs.get(id(p)))continue;if(to&&id(p)===id(to)){
    if(route)for(let step=p;step;step=parents.get(id(step)))route.unshift([...step]);
    return cost
   }
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=wallRun?-1:0;dz<=(wallRun?1:0);dz++){if(!dx&&!dy&&!dz)continue;const q=[p[0]+dx,p[1]+dy,p[2]+dz];if(q.some(x=>x<0||x>24)||!pairedPosition(t,k,target,q,wallRun)||wallRun&&p[2]>0&&!wallAdjacent(t,p)||away&&dist(q,away)<dist(p,away))continue;const tr=q[2]?'':terrainAt(t,q),n=cost+(tr==='rough'||tr==='water'&&!waterWalk?10:5)+(crawl?5:0);if(n<=budget&&n<(costs.get(id(q))??Infinity)){parents?.set(id(q),p);costs.set(id(q),n);queue.push({p:q,cost:n})}}
  }
  if(to)return Infinity;
  costs.delete(id(from));
  return costs
 }
 const wallAdjacent=(t,p)=>!['wall','object','low'].includes(t.terrain[key(p)])&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>t.terrain[key([p[0]+dx,p[1]+dy])]==='wall');
 // The map has five-foot coordinates; walls support only neighboring cells, never open air.
 function acrobatCost(t,from,to,k,cap,away,crawl){
  const valid=p=>p.every(x=>Number.isInteger(x)&&x>=0&&x<=24)&&placeable(t,p,[k])&&(!p[2]||wallAdjacent(t,p));
  if(!valid(to)||!Number.isFinite(cap)||cap<0||crawl&&(from[2]||to[2]))return Infinity;
  const id=p=>p.join(','),costs=new Map([[id(from),0]]),queue=[{p:from,cost:0}];
  while(queue.length){queue.sort((a,b)=>a.cost-b.cost);const {p,cost}=queue.shift();if(cost!==costs.get(id(p)))continue;if(id(p)===id(to))return cost;
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dy&&!dz)continue;const q=[p[0]+dx,p[1]+dy,p[2]+dz];if(!valid(q)||away&&dist(q,away)<dist(p,away))continue;
    if(q[2]>0&&!wallAdjacent(t,q)||p[2]>0&&!wallAdjacent(t,p)||dz&&crawl)continue;
    const costNext=cost+5+(!q[2]&&terrainAt(t,q)==='rough'?5:0)+(crawl?5:0);if(costNext<=cap&&costNext<(costs.get(id(q))??Infinity)){costs.set(id(q),costNext);queue.push({p:q,cost:costNext})}
   }
  }return Infinity;
 }
 function finishAcrobat(c,s,t,k,ctx={}){clearWindCarry(s,t,k);const o=t.tokens[k];if(!t.map||!o||!o.pos[2]||acrobatLevel(c,s,k)<9||speed(c,t,k,ctx).fly)return false;if(k==='self'){if(!t.fallPending)t.fallPending=o.pos[2]*5;return true}const f=s.encounter?.falls?.[k];if(!f||f.pending)return false;s.encounter.falls[k]={pending:true,feather:0};return true}
 function pathCost(t,from,to,k,ignore=false,fly=false,awayFrom=null,crawl=false,waterWalk=false,route=null){
   if(!placeable(t,to,[k]))return Infinity;
   // Shortest path on 5-ft board, respecting blocking terrain, creatures and difficult ground.
   if(fly){return dist(from,to)}
   if(from[2]!==0||to[2]!==0)return Infinity;
   return groundSearch(t,from,to,k,ignore,awayFrom,crawl,waterWalk,route)
 }
 // With no destination, settle every reachable ground cell in one bounded search.
 function groundSearch(t,from,to,k,ignore,awayFrom,crawl,waterWalk,route,budget=Infinity){
   const previous=route?new Map():null,start=key(from),end=to&&key(to),costs=new Map([[start,0]]),todo=[[...from,0]];
   // A 5 ft step can reduce the maximum axis gap by at most one square.
   const priority=p=>p[3]+5*Math.max(Math.abs(p[0]-to[0]),Math.abs(p[1]-to[1]));
   const offset=p=>Math.abs((p[0]-from[0])*(to[1]-from[1])-(p[1]-from[1])*(to[0]-from[0]));
   while(todo.length){
    todo.sort(to?(a,b)=>priority(a)-priority(b)||offset(a)-offset(b)||b[3]-a[3]:(a,b)=>a[3]-b[3]);
    const [x,y,z,cost]=todo.shift(),p=[x,y,z];if(cost!==costs.get(key(p)))continue;if(key(p)===end){
     if(route)for(let step=p;step;step=previous.get(key(step)))route.unshift(step);
     return cost
   }
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const q=[x+dx,y+dy,0];if(q[0]<0||q[0]>24||q[1]<0||q[1]>24||awayFrom&&dist(q,awayFrom)<dist(p,awayFrom))continue;const terrain=terrainAt(t,q);if(terrain==='wall'||terrain==='object'||terrain==='low'&&!ignore||occupied(t,q,[k]))continue;const nxt=cost+(terrain==='rough'&&!ignore||terrain==='water'&&!waterWalk?10:5)+(crawl?5:0);if(nxt<=budget&&nxt<(costs.get(key(q))??Infinity)){previous?.set(key(q),p);costs.set(key(q),nxt);todo.push([...q,nxt])}}}
   if(to)return Infinity;
   costs.delete(start);
   for(const id of costs.keys())if(t.terrain[id]==='low')costs.delete(id);
   return costs
 }
 function movementRules(c,s,t,k,ctx){
  const o=t.tokens[k];
  const hostile=k.startsWith('enemy'),gmActor=hostile||k.startsWith('ally');if(gmActor){if(!ctx.gmMove)return null}else if(!['self','companion','dragon'].includes(k)||s.hp<=0||ctx.incapacitated||k==='self'&&(t.fallPending||ctx.speedZero||ctx.overburdened))return null;
  if(k.startsWith('ally')&&(o.hp<=0||s.encounter?.falls?.[k]?.pending))return null;const effects=hostile?s.targets[Number(k.slice(5))]?.effects||[]:k==='self'?s.effects||[]:o.effects||[],labels=effects.map(e=>e.label);
  if(hostile&&S.dazed(s.targets[Number(k.slice(5))])&&s.encounter?.rows?.[Number(k.slice(5))]?.acted)return null;
  if(gmActor&&labels.some(l=>['Yakalanmış','Kısıtlanmış','Felçli','Taşlaşmış','Bilinçsiz','Sersemlemiş','Sürgünde'].includes(l)))return null;
  const away=effects.some(e=>e.label==='Korkmuş'&&e.source==='self')&&lineOfSight(t,o.pos,t.tokens.self.pos)?t.tokens.self.pos:null;
  const sp=speed(c,t,k,ctx);
  const passenger=windPassenger(s,t,k),acro=acrobat(c,s,k),prone=[...labels,...(k==='self'?s.manual||[]:[])].includes('Yere düşmüş');
  return {away,sp,passenger,acro,prone}
 }
 function groundRange(c,s,t,k,ctx={}){
  const o=t.tokens[k];
  if(!t.map||!o||!enabledToken(t,k)||ctx.setup||o.pos[2]!==0)return null;
  const rules=movementRules(c,s,t,k,ctx);
  if(!rules)return new Map();
  const budget=movementCap(c,s,t,k,ctx)-o.moved;
  if(budget<5)return new Map();
  if(rules.passenger)return pairedCost(t,k,rules.passenger,null,budget,rules.away,rules.prone,rules.acro);
  return groundSearch(t,o.pos,null,k,k==='self'&&colossus(c,ctx),rules.away,rules.prone,rules.acro,null,budget)
 }
 function move(c,s,t,k,dest,ctx={},preview=null){if(!t.map||!t.tokens[k]||!enabledToken(t,k)||!Array.isArray(dest)||dest.length!==3||dest.some((x,i)=>!Number.isInteger(x)||x<0||x>24))return null;const p=coord(dest),o=t.tokens[k];if(ctx.setup){if(!placeable(t,p,[k]))return null;if(!preview)o.pos=p;return {cost:0}}
  const rules=movementRules(c,s,t,k,ctx);
  if(!rules)return null;
  const {away,sp,passenger,acro,prone}=rules,flying=p[2]>0||o.pos[2]>0,wallRun=flying&&!sp.fly&&acro&&ctx.climb;
  if(flying&&!sp.fly&&!wallRun&&!(sp.climb&&ctx.climb&&key(p)===key(o.pos)&&t.terrain[key(p)]==='wall'))return null;
  const cap=movementCap(c,s,t,k,ctx,flying&&!wallRun?(sp.fly?'fly':'climb'):'ground'),budget=cap-o.moved,paired=passenger?pairedPosition(t,k,passenger,p,wallRun):null;if(passenger&&(!paired||flying&&!sp.fly&&!wallRun))return null;const cost=passenger?(flying&&sp.fly?dist(o.pos,p):pairedCost(t,k,passenger,p,budget,away,prone,acro,wallRun,wallRun?null:preview?.route)):wallRun?acrobatCost(t,o.pos,p,k,budget,away,prone):flying&&sp.climb&&!sp.fly?dist(o.pos,p):pathCost(t,o.pos,p,k,k==='self'&&colossus(c,ctx),flying,away,prone&&!flying,acro,preview?.route);
  if(preview){
   if(passenger&&paired){preview.passenger=passenger;preview.paired=paired}
   preview.budget=Math.max(0,budget);
   if(Number.isFinite(cost))preview.cost=cost;
  }
  if(!Number.isFinite(cost)||cost>budget)return null;
  if(preview)return {cost};
  o.pos=p;o.moved+=cost;if(passenger)t.tokens[passenger].pos=paired;return {cost,...(passenger?{carried:passenger}:{})}
 }
 function movePreview(c,s,t,k,dest,ctx={}){
  if(!t.map||!t.tokens[k]||!enabledToken(t,k))return null;
  const plan={route:[],distance:dist(t.tokens[k].pos,dest)};
  const result=move(c,s,t,k,dest,ctx,plan);
  if(result)return {...plan,ok:true,cost:result.cost};
  let reason='Hareket koşulları sağlanmıyor';
  if(!ctx.setup&&!ctx.gmMove&&(k.startsWith('enemy')||k.startsWith('ally')))reason='ZE hareket izni gerekli';
  else if(occupied(t,dest,[k]))reason='Kare dolu';
  else if(!placeable(t,dest,[k]))reason='Kareye girilemiyor';
  else if(plan.cost!=null&&plan.cost>plan.budget)reason='Hareket yetersiz';
  else if(plan.budget!=null)reason='Geçilebilir rota yok';
  return {...plan,ok:false,reason}
 }
 // Instinctive Pounce is voluntary, additional ground movement granted by the Rage bonus action.
 // Return the actual traversed route so the GM can decide which opportunity attacks to resolve.
 function pouncePlan(c,s,t,k,dest,ctx={}){
   if(!t.map||!Array.isArray(dest)||dest.length!==3||dest.some(n=>!Number.isInteger(n)||n<0||n>24)||dest[2]!==0||!t.tokens[k]||!placeable(t,dest,[k]))return null;
   const o=t.tokens[k],actor=k==='self'?s:o,level=k==='self'?M.classLevel(c,'Barbarian'):(s.encounter?.allies?.[k]?.sheet?.linked?s.encounter.allies[k].sheet.classLevels?.Barbarian?.level:s.encounter?.allies?.[k]?.sheet?.class==='Barbarian'?s.encounter.allies[k].sheet.level:0);
   if(!ctx.withdraw&&(level||0)<7||actor.hp<=0||actor.relentlessPending||o.pos[2]!==0||key(o.pos)===key(dest)||k==='self'&&(t.fallPending||ctx.overburdened)||k!=='self'&&s.encounter?.falls?.[k]?.pending)return null;
   const effects=actor.effects||[],labels=[...(actor.manual||[]),...effects.map(e=>e.label)],f=CombatRules.flags(labels);if(f.speedZero||f.incapacitated||ctx.speedZero||ctx.incapacitated)return null;
   const ground=k==='self'?speed(c,t,k,{...ctx,bonusMove:0}).ground:allySpeed(t,k),cap=Math.floor(S.effectiveSpeed(ground,effects)/2);
   const fears=(ctx.fearImmune?[]:effects).filter(e=>e.label==='Korkmuş').map(e=>e.casterKey|| (e.source==='self'?'self':e.source==='enemy'?'enemy'+(e.caster??0):null)).map(id=>t.tokens[id]?.pos).filter(Boolean);
   if(!ctx.fearImmune&&labels.includes('Korkmuş')&&!fears.length)return null;
   const start=o.pos.slice(),walk=[{p:start,cost:0,path:[start]}],costs=new Map([[key(start),0]]),ignore=k==='self'&&colossus(c,ctx),crawl=labels.includes('Yere düşmüş');
   while(walk.length){walk.sort((a,b)=>a.cost-b.cost);const row=walk.shift(),p=row.p;if(row.cost!==costs.get(key(p)))continue;if(key(p)===key(dest)){
     const ids=Object.keys(t.tokens).filter(id=>id.startsWith('enemy')&&s.targets[Number(id.slice(5))]?.hp>0&&!CombatRules.flags(s.targets[Number(id.slice(5))].effects.map(e=>e.label)).incapacitated);
     const threats=effects.some(e=>e.spell==='ally-class-disengage')||ctx.disengage?[]:ids.filter(id=>{const at=t.tokens[id].pos,reach=ctx.enemyReach?.(Number(id.slice(5)))||5;return row.path.slice(1).some((q,j)=>dist(row.path[j],at)<=reach&&dist(q,at)>reach&&lineOfSight(t,at,row.path[j]))});
     return {from:start,to:dest.slice(),cost:row.cost,cap,path:row.path,threats};
   }
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const q=[p[0]+dx,p[1]+dy,0];if(q[0]<0||q[0]>24||q[1]<0||q[1]>24||fears.some(at=>lineOfSight(t,p,at)&&dist(q,at)<dist(p,at)))continue;const tr=terrainAt(t,q);if(['wall','object'].includes(tr)||tr==='low'&&!ignore||occupied(t,q,[k]))continue;const cost=row.cost+5+(tr==='rough'&&!ignore||tr==='water'&&!acrobat(c,s,k)?5:0)+(crawl?5:0);if(cost<=cap&&cost<(costs.get(key(q))??Infinity)){costs.set(key(q),cost);walk.push({p:q,cost,path:[...row.path,q]})}}
   }return null
 }
 function withdrawPlan(c,s,t,k,dest,ctx={}){
   const actor=k==='self'?s:t.tokens[k];if(!actor||windPassenger(s,t,k)||actor.effects?.some(e=>e.spell==='ally-class-wind-carry'))return null;
   return pouncePlan(c,s,t,k,dest,{...ctx,withdraw:true,disengage:true,oaApproved:true});
 }
 function commitWithdraw(c,s,t,k,plan,ctx={}){
   if(!plan||!withdrawPlan(c,s,t,k,plan.to,ctx))return false;return commitPounce(c,s,t,k,plan,{...ctx,withdraw:true,disengage:true,oaApproved:true});
 }
 function commitPounce(c,s,t,k,plan,ctx={}){if(!plan||t.tokens[k]?.pos.some((v,i)=>v!==plan.from[i]))return false;const current=pouncePlan(c,s,t,k,plan.to,ctx);if(!current||current.cost!==plan.cost||current.threats.some(id=>!plan.threats.includes(id))||current.threats.length&&!ctx.oaApproved)return false;t.tokens[k].pos=current.to;t.tokens[k].freeMoved=true;return current}
 // Forced movement follows the direction away from source, stopping at barriers or edge.
 function pushFrom(t,i,source='self',distance=10){if(!t.map||!Number.isInteger(i)||i<0||i>=6)return 0;const k='enemy'+i,o=t.tokens[k],a=t.tokens[source]?.pos;if(!o||!a)return 0;const step=o.pos.map((v,j)=>Math.sign(v-a[j]));if(!step.some(Boolean))return 0;let n=0;while(n<distance){const p=o.pos.map((v,j)=>v+step[j]);if(p.some(v=>v<0||v>24)||!placeable(t,p,[k]))break;o.pos=p;n+=5}return n}
 // Extra movement granted by Forceful Blow follows the target directly, rather than using normal movement or creating opportunity attacks.
 function followPush(t,i,k,limit,selfActor=null,selfSpeed=0){if(!t.map||!t.tokens[k]||!t.tokens['enemy'+i])return 0;const a=t.tokens[k],actor=k==='self'?selfActor:a,b=t.tokens['enemy'+i].pos;if(!actor)return 0;const flags=CombatRules.flags([...(actor.manual||[]),...actor.effects.map(x=>x.label)]);if(a.pos[2]!==0||b[2]!==0||actor.hp<=0||flags.speedZero||flags.incapacitated||actor.effects.some(x=>x.label==='Yere düşmüş'||x.label==='Korkmuş'&&x.source==='enemy'&&(x.caster??0)===i&&lineOfSight(t,a.pos,b)))return 0;let remaining=Math.max(0,Math.min(Number(limit)||0,Math.floor(S.effectiveSpeed(k==='self'?selfSpeed:allySpeed(t,k),actor.effects)/2))),moved=0;while(remaining>=5&&dist(a.pos,b)>5){const step=a.pos.map((v,j)=>v+Math.sign(b[j]-v));if(!placeable(t,step,[k]))break;const cost=['rough','water'].includes(terrainAt(t,step))?10:5;if(cost>remaining)break;a.pos=step;remaining-=cost;moved+=5}if(moved)a.freeMoved=true;return moved}
 function push(t,i,distance=10){return pushFrom(t,i,'self',distance)}
 function healable(t,k,range=60){return k==='self'||/^ally[1-4]$/.test(k)&&!!t.tokens[k]&&!t.tokens[k].death?.dead&&(!t.map||dist(t.tokens.self.pos,t.tokens[k].pos)<=range&&lineOfSight(t,t.tokens.self.pos,t.tokens[k].pos))}
 function creatureHP(s,t,k,maxHP){return k==='self'?{hp:s.hp,max:maxHP}:t.tokens[k]}
 function healCreature(s,t,k,maxHP,n){if(!Number.isInteger(n)||n<=0||!(k==='self'||allyKeys(t).includes(k)))return 0;if(k==='self'){if(s.manual?.includes('İyileşme engeli')||s.effects.some(e=>e.label==='İyileşme engeli'))return 0;return B.heal(s,maxHP,n)}return healToken(t.tokens[k],n)}
 function preserveLife(c,s,t,maxHP,picks,approved){if(!has(c,'Cleric','Life Domain',3)||!canAct(s)||!B.left(c,s,'Cleric:channel')||(!t.map&&!approved))return null;const pool=5*level(c,'Cleric'),rows=Object.entries(picks).filter(([,n])=>n!==0);if(!rows.length||rows.some(([k,n])=>!healable(t,k,30)||!Number.isInteger(n)||n<1||n>Math.max(0,Math.floor(creatureHP(s,t,k,maxHP).max/2)-creatureHP(s,t,k,maxHP).hp))||rows.reduce((n,[,v])=>n+v,0)>pool)return null;if(rows.some(([k])=>k==='self'&&(s.manual?.includes('İyileşme engeli')||s.effects.some(e=>e.label==='İyileşme engeli'))))return null;if(!B.spend(c,s,'Cleric:channel')||!B.useAction(s))return null;return rows.map(([k,n])=>({k,healed:healCreature(s,t,k,maxHP,n)}))}
 function channelTarget(t,s,id,visible,distance){if(!['dawn-flare','root-snare','thunder-echo','last-lantern','green-vow','red-verdict','ash-dread'].includes(id))return true;return visible&&mapDistance(t,s,distance)<=30&&(!t.map||lineOfSight(t,t.tokens.self.pos,t.tokens['enemy'+s.targetIndex].pos))}
 function syncForms(s,t,q){if(!t.moonOn&&q.paths.moon?.turns&&['hunter','guard','scout'].includes(q.paths.moon.mode)){t.moonOn=true;t.moon=q.paths.moon.mode;t.moonTemp=!!q.paths.moon.temp&&s.temp<=q.paths.moon.temp;t.moonSP=t.moonTemp?s.temp:0}if(t.moonOn&&!q.paths.moon?.turns)endMoon(s,t,q);if(t.moonTemp){if(s.temp===0||s.temp>t.moonSP){t.moonTemp=false;t.moonSP=0}else t.moonSP=s.temp}const p=q.paths.spore;if(p?.turns){if(!p.temp||!s.temp||s.temp>p.temp){p.turns=0;p.temp=0}else p.temp=s.temp}if(s.hp<=0&&!s.relentlessPending){if(t.moonOn)endMoon(s,t,q);for(const k of ['spore','stars'])if(q.paths[k])q.paths[k].turns=0}}
 function supportTargets(t,keys){return [...new Set(keys)].filter(k=>/^ally[1-4]$/.test(k)&&!!t.tokens[k]&&t.tokens[k].hp>0&&(!t.map||dist(t.tokens[k].pos,t.tokens.self.pos)<=60&&lineOfSight(t,t.tokens.self.pos,t.tokens[k].pos)))}
 function grantSupport(t,keys,n){const picked=supportTargets(t,keys);for(const k of picked)t.tokens[k].temp=Math.max(t.tokens[k].temp,n);return picked}
 function startGlamour(c,s,t){if(!has(c,'Bard','v-glamour',3)||!t.map||t.glamourLeft||!canAct(s)||!supportTargets(t,allyKeys(t)).length||B.left(c,s,'Bard:inspiration')<1)return false;if(!B.spend(c,s,'Bard:inspiration')||!B.useAction(s))return false;t.glamourLeft=2;t.glamourMoved=[];return true}
 function glamourMove(c,s,t,k,p){if(!has(c,'Bard','v-glamour',3)||!t.map||!t.glamourLeft||t.glamourMoved.includes(k)||!supportTargets(t,[k]).length||p[2]!==0)return false;const from=t.tokens[k].pos;if(S.aimLocked(k==='self'?s:t.tokens[k])||!placeable(t,p,[k])||pathCost(t,from,p,k)>15)return false;t.tokens[k].pos=coord(p);t.tokens[k].freeMoved=true;t.glamourLeft--;t.glamourMoved.push(k);return true}
 function terrain(t,p,type){if(!t.map||!Array.isArray(p)||p[0]<0||p[0]>24||p[1]<0||p[1]>24||!['wall','rough','low','object','water','clear'].includes(type)||occupied(t,[p[0],p[1],0]))return false;if(type==='clear')delete t.terrain[key(p)];else t.terrain[key(p)]=type;return true}
 function coverAt(c,s,t,k){if(k.startsWith('enemy'))return 0;if(!t.map)return k==='self'&&t.cover?2:0;const p=t.tokens[k]?.pos;if(!p)return 0;const inSan=t.sanctuary&&p[2]===0&&p[0]>=t.sanctuary.pos[0]&&p[0]<t.sanctuary.pos[0]+3&&p[1]>=t.sanctuary.pos[1]&&p[1]<t.sanctuary.pos[1]+3;
  const inAura=t.cover&&dist(p,t.tokens.self.pos)<=(level(c,'Paladin')>=18?30:10);return inSan||inAura?2:0
 }
 const inSanctuary=(t,p)=>!!(t.sanctuary&&p[2]===0&&p[0]>=t.sanctuary.pos[0]&&p[0]<t.sanctuary.pos[0]+3&&p[1]>=t.sanctuary.pos[1]&&p[1]<t.sanctuary.pos[1]+3);
 const inAura=(c,t,p)=>dist(t.tokens.self.pos,p)<=(level(c,'Paladin')>=18?30:10);
 function sanctuary(c,s,t,p,moveOnly=false){if(!has(c,'Druid','Circle of the Land',14)||!t.map||p[2]!==0||p[0]>22||p[1]>22||dist(t.tokens.self.pos,p)>120||!lineOfSight(t,t.tokens.self.pos,p))return false;
  if(moveOnly){if(!t.sanctuary||dist(t.sanctuary.pos,p)>60||!bonus(s))return false;t.sanctuary.pos=coord(p);return true}
  if(!canAct(s)||B.left(c,s,'Druid:shape')<1)return false;if(!B.spend(c,s,'Druid:shape')||!B.useAction(s))return false;t.sanctuary={pos:coord(p),turns:10};return true}
 const wingAllowed=(c,s,t)=>has(c,'Sorcerer','Draconic Sorcery',14)&&s.hp>0&&s.bonus&&!t.wingUsed;
 function wings(c,s,t){if(!wingAllowed(c,s,t)||!bonus(s))return false;t.wingUsed=true;t.wings=600;return true}
 function restoreWings(c,s,t){if(!has(c,'Sorcerer','Draconic Sorcery',14)||!t.wingUsed||!B.spend(c,s,'Sorcerer:sorcery',3))return false;t.wingUsed=false;return true}
 function stopWings(t){if(!t.wings)return false;t.wings=0;if(t.tokens.self.pos[2]>0)t.fallPending=t.tokens.self.pos[2]*5;return true}
 const canSlowFall=(c,s,t)=>level(c,'Monk')>=4&&t.fallPending>=10&&s.hp>0&&s.reaction&&!s.relentlessPending&&!s.death?.dead&&!s.reactions?.feather&&!CombatRules.flags([...(s.manual||[]),...(s.effects||[]).map(e=>e.label)]).incapacitated;
 async function fall(s,t,roller,opts={}){if(!t.fallPending||s.reactions?.feather||opts.slow&&!canSlowFall(opts.c,s,t))return null;const count=Math.min(20,Math.floor(t.fallPending/10)),r=count?await roll(roller,6,count,'Düşme · Hasar'):[];if(!r)return null;let raw=sum(r),p=[...t.tokens.self.pos];p[2]=0;if(!placeable(t,p,['self'])){const a=[];for(let x=0;x<=24;x++)for(let y=0;y<=24;y++)if(placeable(t,[x,y,0],['self']))a.push([x,y,0]);a.sort((x,y)=>dist(x,p)-dist(y,p));if(!a.length)return null;p=a[0]}if(opts.slow){if(!canSlowFall(opts.c,s,t)||!B.useReaction(s))return null;raw=Math.max(0,raw-5*level(opts.c,'Monk'))}const n=s.barbarian?.turns>0||B.superiorResist(s,'Ezici')?Math.floor(raw/2):raw;t.tokens.self.pos=p;t.fallPending=0;if(n){B.damage(s,n);s.effects=S.add(s.effects,{label:'Yere düşmüş',spell:'falling',note:'Düşme sonrası yerde; ayağa kalkmak gerekir.',source:'self',turns:0,dc:10})}return n}


 function standEnemy(s,t,i){const o=s.targets[i],tok=t.tokens['enemy'+i];if(!t.map||!o?.effects.some(e=>e.label==='Yere düşmüş')||!tok||o.hp<=0||S.dazed(o)&&s.encounter?.rows?.[i]?.acted)return false;const blocked=o.effects.some(e=>['Yakalanmış','Kısıtlanmış','Sürgünde','Etkisiz','Felçli','Taşlaşmış','Sersemlemiş','Bilinçsiz'].includes(e.label)),cap=movementCap(null,s,t,'enemy'+i),base=movementCap(null,s,t,'enemy'+i,{ignoreDash:true}),cost=Math.ceil(base/10)*5;if(blocked||cap<=0||tok.moved+cost>cap)return false;tok.moved+=cost;o.effects=o.effects.filter(e=>e.label!=='Yere düşmüş');return true}
 function windJump(c,s,t,p,ctx,k='self'){
   const a=k==='self'?s:t.tokens[k],o=t.tokens[k],passenger=windPassenger(s,t,k),ally=k.startsWith('ally')?s.encounter?.allies?.[k]:null,focused=k==='self'?ctx.windFocus===true&&M.classLevel(c,'Monk')>=2:!!ally&&ally.profile==='custom'&&a?.effects.some(e=>e.spell==='ally-class-wind-jump');
   if(!focused||!t.map||!o||!a||a.hp<=0||k!=='self'&&!ctx.gmMove||k==='self'&&(ctx.incapacitated||t.fallPending)||k!=='self'&&s.encounter?.falls?.[k]?.pending||!Array.isArray(p)||p.length!==3||p.some(v=>!Number.isInteger(v)||v<0||v>24)||p[2]!==0||o.pos[2]!==0||!placeable(t,p,passenger?[k,passenger]:[k]))return false;
   const labels=[...(a.manual||[]),...(a.effects||[]).map(e=>e.label)];
   if(movementBlocked(labels)||labels.includes('Yere düşmüş')||labels.includes('Korkmuş')||terrainAt(t,p)==='rough'||!lineOfSight(t,o.pos,p))return false;
   const scores=k==='self'?c.scores:ally.sheet.scores,str=k==='self'&&has(c,'Rogue','Thief',3)?Math.max(scores[0],scores[1]):scores[0],running=!!ctx.jumpRun&&o.moved>=10,limit=str*(running?2:1),n=dist(o.pos,p);
   if(n<=0||n>limit||n+o.moved>movementCap(c,s,t,k,ctx))return false;
   const paired=passenger?pairedPosition(t,k,passenger,p):null;if(passenger&&(!paired||!lineOfSight(t,t.tokens[passenger].pos,paired)))return false;o.pos=coord(p);o.moved+=n;if(passenger)t.tokens[passenger].pos=paired;return true;
 }
 function jump(c,s,t,p,ctx){if(ctx.windFocus)return windJump(c,s,t,p,ctx);if(!has(c,'Rogue','Thief',3)||!t.map||ctx.incapacitated||ctx.speedZero||s.hp<=0||p[2]!==0||!placeable(t,p,['self']))return false;const o=t.tokens.self,n=dist(o.pos,p),limit=Math.max(c.scores[0],c.scores[1]);if(n<=0||n>limit||n+o.moved>movementCap(c,s,t,'self',ctx))return false;o.pos=coord(p);o.moved+=n;return true}
 function stand(c,s,t,ctx){if(!s.effects.some(e=>e.spell==='falling')||t.fallPending)return false;const base=movementCap(c,s,t,'self',{...ctx,ignoreDash:true,windDash:false,bonusMove:0}),cap=movementCap(c,s,t,'self',ctx),cost=Math.ceil(base/10)*5,o=t.tokens.self;if(!base||o.moved+cost>cap)return false;o.moved+=cost;s.effects=s.effects.filter(e=>e.spell!=='falling');return true}

 function nimbus(c,s,t){if(!has(c,'Paladin','Oath of Devotion',20)||t.nimbusUsed||!bonus(s))return false;t.nimbus=100;t.nimbusUsed=true;return true}
 function restoreNimbus(c,s,t,kind){if(!has(c,'Paladin','Oath of Devotion',20)||!t.nimbusUsed||!B.spendSlot(c,s,kind,5,5))return false;t.nimbusUsed=false;return true}
 function targetStart(c,s,t,i){if(!t.nimbus||!t.map||s.hp<=0||!s.targets[i]||s.targets[i].hp<=0||s.targets[i].effects.some(e=>e.label==='Sürgünde')||!inAura(c,t,t.tokens['enemy'+i].pos))return 0;const n=Math.max(0,mod(c,5)+prof(c));s.targets[i].hp=Math.max(0,s.targets[i].hp-n);return n}
 async function holySave(c,s,t,ctx,roller){if(!t.nimbus||!['fiend','undead','other'].includes(ctx.type))return null;const a=await roll(roller,20,ctx.type==='other'?1:2,'Kutsal Hale · Kurtulma');if(!a)return null;const n=Math.max(...a)+ctx.bonus;return {total:n,pass:n>=ctx.dc,rolls:a}}
 function smiteOptions(c,s,t){if(level(c,'Paladin')<2)return [];return [...(!t.smiteFree?[{kind:'free',degree:1}]:[]),...B.slots(c,s,1)]}
 async function prepareHit(c,s,t,ctx,roller){let damage=0,notes=[],blessed=false,smite=null;if(!ctx.out.hit)return {damage,notes,blessed,smite};const crit=ctx.out.critical?2:1;
  if(ctx.blessed&&t.blessed==='strike'&&level(c,'Cleric')>=7&&!t.blessedUsed&&ctx.weapon){const a=await roll(roller,8,(level(c,'Cleric')>=14?2:1)*crit,'Kutsal vuruş · '+ctx.blessedType);if(!a)return null;damage+=sum(a);notes.push('Kutsal vuruş +'+sum(a)+' '+ctx.blessedType);blessed=true}
  const slot=ctx.smite;if(slot&&ctx.melee&&s.bonus&&smiteOptions(c,s,t).some(x=>x.kind===slot.kind&&x.degree===slot.degree)){const a=await roll(roller,8,(1+slot.degree+(ctx.fiendUndead?1:0))*crit,'İlahi darbe · Işınım');if(!a)return null;damage+=sum(a);notes.push('İlahi darbe +'+sum(a)+' ışınım');smite=slot}
  return {damage,notes,blessed,smite}
 }
 function commitHit(c,s,t,p){if(p.blessed)t.blessedUsed=true;if(p.smite){if(p.smite.kind==='free')t.smiteFree=true;else if(!B.spendSlot(c,s,p.smite.kind,p.smite.degree,1))return false;bonus(s);if(has(c,'Paladin','Oath of Devotion',15))t.cover=true}return true}
 const potent=(c,t,entry)=>t.blessed==='spell'&&level(c,'Cleric')>=7&&entry?.v?.class==='Cleric'&&entry.d.level===0?Math.max(0,mod(c,4)):0;
 function potentTemp(c,s,t,entry,out,k){if(!potent(c,t,entry)||level(c,'Cleric')<14||out.damage<=0)return 0;const n=Math.max(0,2*mod(c,4));if(k==='self')s.temp=Math.max(s.temp,n);else if(/^ally[1-4]$/.test(k)&&!!t.tokens[k]&&!t.tokens[k].death?.dead&&(!t.map||dist(t.tokens[k].pos,t.tokens.self.pos)<=60))t.tokens[k].temp=Math.max(t.tokens[k].temp,n);return n}
 const advancedMagic=(c,s,t,e,self)=>has(c,'Fighter','Eldritch Knight',18)&&!t.runeUsed&&s.attackLeft>=2&&e?.v?.class==='Fighter'&&e.d.level>=1&&e.d.level<=2&&!/bonus|reaction|tepki/i.test(e.d.time);
 function useAdvancedMagic(s,t){if(s.attackLeft<2||t.runeUsed)return false;s.attackLeft-=2;t.runeUsed=true;return true}
 function startVeil(c,s,t){if(!has(c,'Bard','v-glamour',14)||!t.map||!s.bonus||!B.spend(c,s,'Bard:inspiration'))return false;bonus(s);t.veilLeft=2;t.veilMoved=[];return true}
 function veilMove(c,s,t,k,p){if(!has(c,'Bard','v-glamour',14)||!t.map||!t.veilLeft||!(/^ally[1-4]$/.test(k)&&!!t.tokens[k])||t.veilMoved.includes(k)||t.tokens[k].hp<=0||dist(t.tokens[k].pos,t.tokens.self.pos)>60||dist(t.tokens[k].pos,p)>30||p[2]!==0||!placeable(t,p,[k]))return false;t.tokens[k].pos=coord(p);t.veilLeft--;t.veilMoved.push(k);return true}
 function portal(c,s,t,p,ally='',allyPos=null){if(!has(c,'Wizard','v-conj',10)||!t.map||!s.bonus||dist(t.tokens.self.pos,p)>60||p[2]!==0||!lineOfSight(t,t.tokens.self.pos,p)||!placeable(t,p,['self']))return false;if(ally){if(!allyKeys(t).includes(ally)||!allyPos||t.tokens[ally].hp<=0||dist(t.tokens.self.pos,t.tokens[ally].pos)>5||dist(p,allyPos)>5||dist(p,allyPos)===0||!placeable(t,allyPos,['self',ally]))return false}bonus(s);t.tokens.self.pos=coord(p);if(ally)t.tokens[ally].pos=coord(allyPos);return true}
 function endMoon(s,t,q){if(!t.moonOn)return false;t.moonOn=false;if(q?.paths?.moon)q.paths.moon.turns=0;if(t.moonTemp&&s.temp<=t.moonSP)s.temp=0;t.moonTemp=false;t.moonSP=0;if(!t.wings&&t.tokens.self.pos[2]>0&&!s.effects.some(e=>e.spell==='Fly'))t.fallPending=t.tokens.self.pos[2]*5;return true}
 function transform(c,s,t,q,form){const great=['bear','wolf','hawk'].includes(form);if(!has(c,'Druid','v-moon',great?14:2)||!moonForms[form]||s.hp<=0||!s.bonus||q?.paths?.moon?.turns||!B.spend(c,s,'Druid:shape'))return false;bonus(s);t.moon=form;t.moonOn=true;q.paths.moon.turns=100;q.paths.moon.mode=(great?'greater-':'')+form;const amount=(great||form==='guard'?3:2)*level(c,'Druid');t.moonTemp=s.temp<=amount;t.moonSP=t.moonTemp?amount:0;s.temp=Math.max(s.temp,amount);return true}
 async function moonAttack(c,s,t,ctx,roller){const f=moonForm(c,t,ctx);if(!f||s.hp<=0||!t.map&&(ctx.distance>f.reach||ctx.visible===false)||!canAct(s)&&!s.attackLeft||s.target.hp<=0||s.target.effects.some(e=>e.label==='Sürgünde')||t.map&&(targetDistance(t,s)>f.reach||!lineOfSight(t,t.tokens.self.pos,t.tokens['enemy'+s.targetIndex].pos)))return null;const dis=typeof Encounter!=='undefined'&&Encounter.dodgeAgainst(s,t,s.targetIndex,'self',ctx.visible!==false),a=await roll(roller,20,dis?2:1,'Dolunay · İsabet');if(!a)return null;if(dis)a[0]=Math.min(...a);const total=a[0]+prof(c)+Math.max(mod(c,4),f.bonus),hit=a[0]===20||a[0]!==1&&total>=ctx.ac;let damage=0;if(hit){const r=await roll(roller,f.die,f.count*(a[0]===20?2:1),'Dolunay · Doğal saldırı');if(!r)return null;damage=sum(r)+f.bonus}if(!B.strike(c,s))return null;s.target.hp=Math.max(0,s.target.hp-damage);return {hit,total,damage}}
 function conjureCompanion(c,s,t,p,approved){if(!has(c,'Ranger','v-companion',3)||!t.map||!approved||t.companionActive||dist(t.tokens.self.pos,p)>10||!placeable(t,p,['companion']))return false;if(t.companionKnown&&t.tokens.companion.hp<=0)return false;t.companionActive=true;if(!t.companionKnown){t.tokens.companion=token(null,{...defaults.companion,pos:p,max:companionMax(c),ac:companionAC(c)});t.companionKnown=true}else{t.tokens.companion.pos=coord(p);t.tokens.companion.moved=0}t.companionLeft=0;return true}
 function commandCompanion(c,s,t){if(!t.companionActive||t.tokens.companion.hp<=0||!s.bonus||!has(c,'Ranger','v-companion',3)||!bonus(s))return false;t.companionLeft=has(c,'Ranger','v-companion',15)?2:1;return true}
 async function petAttack(c,s,t,ctx,roller){if(!t.companionActive||!t.companionLeft||t.tokens.companion.hp<=0||s.target.hp<=0||s.target.effects.some(e=>e.label==='Sürgünde')||(dist(t.tokens.companion.pos,t.tokens['enemy'+s.targetIndex].pos)>5||!lineOfSight(t,t.tokens.companion.pos,t.tokens['enemy'+s.targetIndex].pos)))return null;const dis=typeof Encounter!=='undefined'&&Encounter.dodgeAgainst(s,t,s.targetIndex,'companion'),a=await roll(roller,20,dis?2:1,'Yaban yoldaşı · İsabet');if(!a)return null;if(dis)a[0]=Math.min(...a);const total=a[0]+prof(c)+mod(c,4),hit=a[0]===20||a[0]!==1&&total>=ctx.ac;let damage=0;if(hit){const r=await roll(roller,8,a[0]===20?2:1,'Yaban yoldaşı · Hasar');if(!r)return null;damage=Math.max(0,sum(r)+2+prof(c))}t.companionLeft--;s.target.hp=Math.max(0,s.target.hp-damage);return {hit,total,damage}}
 function summon(c,s,t,ctx){const special=has(c,'Sorcerer','Draconic Sorcery',18);if(!dragonKnown(c)||(!special&&(ctx.free||ctx.noConc||!ctx.materialReady))||!t.map||!canAct(s)||t.dragon.active||!spiritTypes.includes(ctx.type)||dist(t.tokens.self.pos,ctx.pos)>60||!lineOfSight(t,t.tokens.self.pos,ctx.pos)||!placeable(t,ctx.pos,['dragon']))return false;const slot=ctx.free?5:ctx.degree;if(ctx.free?t.dragon.freeUsed:!B.slots(c,s,5).some(x=>x.kind===ctx.kind&&x.degree===slot))return false;if(!ctx.free&&!B.spendSlot(c,s,ctx.kind,slot,5))return false;B.useAction(s);if(ctx.free)t.dragon.freeUsed=true;S.reveal(s,t,'self');if(!ctx.noConc){B.drop(s);s.conc='Summon Dragon'}t.dragon={...t.dragon,degree:slot,active:true,turns:ctx.noConc?10:600,conc:!ctx.noConc,type:ctx.type,acted:false};t.tokens.dragon=token(null,{...defaults.dragon,pos:ctx.pos,...statDragon(slot)});return true}
 function syncDragon(s,t){for(let i=0;i<(s.targets?.length||0);i++)if(t.tokens['enemy'+i]){const a=t.tokens['enemy'+i];a.hp=s.targets[i].hp;a.max=s.targets[i].max||30;}if(t.dragon.active&&(!t.dragon.turns||t.tokens.dragon.hp<=0||t.dragon.conc&&s.conc!=='Summon Dragon')){t.dragon.active=false;if(s.conc==='Summon Dragon')B.drop(s)}if(t.dragon.active&&s.hp<=0&&!s.relentlessPending&&t.dragon.conc){t.dragon.active=false;B.drop(s)}}
 const dragonResist=t=>t.dragon.active?t.dragon.type:'';
 async function resolveDexAreaSave(actor,raw,dc,ctx,roller){
  const automatic=ctx.autoStrDexFail===true,adv=ctx.adv===true,stagger=!automatic&&S.staggered(actor),dis=ctx.dexSaveDis===true||stagger,logs=[];let pass=false,total=null;
  if(!automatic){const a=await roll(roller,20,adv!==dis?2:1,ctx.label);if(!a)return null;const bonusExtra=ctx.saveExtra?await ctx.saveExtra():0;if(bonusExtra===null)return null;const bonus=(ctx.bonus||0)+bonusExtra,rawDie=adv&&!dis?Math.max(...a):dis&&!adv?Math.min(...a):a[0];total=rawDie+bonus;
   if(total<dc&&ctx.saveRetry){const p=await ctx.saveRetry({dice:a,adv,dis,bonus,dc,label:ctx.label},roller);if(!p)return null;if(p.used){logs.push((p.stroke?'Şans Vuruşu':'Disiplinli Hayatta Kalma')+' · Z20 '+p.old+' → '+p.rolled+' · '+total+' → '+p.total);total=p.total}}
   pass=total>=dc
  }
  const evasive=ctx.evasion===true&&!ctx.incapacitated,damage=pass?(evasive?0:Math.floor(raw/2)):evasive?Math.floor(raw/2):raw;
  return {damage,pass,total,stagger,logs};
 }
 async function dragonAttack(c,s,t,ctx,roller){syncDragon(s,t);if(!t.dragon.active||t.dragon.acted||s.target.hp<=0||s.target.effects.some(e=>e.label==='Sürgünde'))return null;const p=t.tokens.dragon.pos,tp=t.tokens['enemy'+s.targetIndex].pos,near=dist(p,tp)<=10&&lineOfSight(t,p,tp);if(!lineOfSight(t,p,tp))return null;if(!near&&dist(p,tp)>30)return null;let damage=0,logs=[];if(near){for(let i=0;i<Math.floor(t.dragon.degree/2);i++){const dis=typeof Encounter!=='undefined'&&Encounter.dodgeAgainst(s,t,s.targetIndex,'dragon'),a=await roll(roller,20,dis?2:1,'Ejderha · Parçalama');if(!a)return null;if(dis)a[0]=Math.min(...a);const v=a[0]+prof(c)+mod(c,5);if(a[0]===20||a[0]!==1&&v>=ctx.ac){const d=await roll(roller,6,a[0]===20?2:1,'Ejderha · Delici hasar');if(!d)return null;damage+=sum(d)+4+t.dragon.degree;logs.push(v+' isabet')}else logs.push(v+' ıska')}}
  const direction=tp.map((x,i)=>x-p[i]);const cone=q=>dist(p,q)<=30&&(()=>{const v=q.map((x,i)=>x-p[i]),dot=v.reduce((n,x,i)=>n+x*direction[i],0),v2=v.reduce((n,x)=>n+x*x,0),d2=direction.reduce((n,x)=>n+x*x,0);return dot>0&&dot*dot>=0.5*v2*d2&&lineOfSight(t,p,q)})();
  const candidates=s.targets.map((x,i)=>({i,x,q:t.tokens['enemy'+i].pos})).filter(r=>r.x.hp>0&&!r.x.effects.some(e=>e.label==='Sürgünde')&&cone(r.q));const friendly=['self',...allyKeys(t),'companion'].filter(k=>enabledToken(t,k)&&cone(t.tokens[k].pos));
  const breath=await roll(roller,6,2,'Ejderha · Nefes hasarı');if(!breath)return null;const changes=[],friends=[],raw=sum(breath),saveDC=dc(c,5);
  for(const r of candidates){const p=await resolveDexAreaSave(r.x,raw,saveDC,{bonus:ctx.forSave(r.i),...ctx.forTarget?.('enemy'+r.i),label:'Ejderha · Hedef '+(r.i+1)+' ÇEV kurtulması'},roller);if(!p)return null;changes.push({i:r.i,...p})}
  for(const k of friendly){const actor=k==='self'?s:t.tokens[k],p=await resolveDexAreaSave(actor,raw,saveDC,{bonus:(k==='self'?ctx.selfDex??mod(c,1):2)+coverAt(c,s,t,k),...ctx.forTarget?.(k),label:'Ejderha · '+t.tokens[k].name+' ÇEV kurtulması'},roller);if(!p)return null;friends.push({k,...p})}
  if(ctx.commit&&!ctx.commit())return null;
  if(ctx.damageAdjust)damage=ctx.damageAdjust(s.targetIndex,damage,'Delici');s.target.hp=Math.max(0,s.target.hp-damage);for(const r of changes){if(ctx.damageAdjust)r.damage=ctx.damageAdjust(r.i,r.damage,t.dragon.type);s.targets[r.i].hp=Math.max(0,s.targets[r.i].hp-r.damage);if(r.stagger)S.consumeStagger(s.targets[r.i]);logs.push(...r.logs)}
  for(const r of friends){if(r.stagger)S.consumeStagger(r.k==='self'?s:t.tokens[r.k]);if(r.k==='self'){r.damage=Math.floor(r.damage/2);B.damage(s,r.damage)}else r.damage=hurtAlly(c,s,t,r.k,r.damage,t.dragon.type,ctx.landType)||0;logs.push(...r.logs.map(l=>t.tokens[r.k].name+' · '+l))}t.dragon.acted=true;return {damage,changes,friends,logs}}
 function hurtAlly(c,s,t,k,n,type,landType,critical=false){if(![...allyKeys(t),'companion','dragon'].includes(k)||!enabledToken(t,k)||!Number.isInteger(n)||n<0)return null;const o=t.tokens[k];if(o.relentlessPending||o.death?.dead)return null;const resist=B.superiorResist(o,type)||o.effects.some(e=>e.spell==='ally-class-rage')&&['Ezici','Kesici','Delici'].includes(type)||k==='dragon'&&spiritTypes.includes(type)||[...allyKeys(t),'companion','dragon'].includes(k)&&inSanctuary(t,o.pos)&&type===landType;const amount=resist?Math.floor(n/2):n,absorbed=Math.min(o.temp,amount);o.temp-=absorbed;const allyCaster=s.encounter?.allies?.[k];if(amount>0&&allyCaster?.conc)allyCaster.pending=Math.max(allyCaster.pending||0,Math.min(30,Math.max(10,Math.floor(amount/2))));if(amount>0)o.effects=(o.effects||[]).filter(e=>!(e.spell==='Sleep'&&e.label==='Bilinçsiz'));const effective=amount-absorbed,before=o.hp;o.hp=Math.max(0,o.hp-effective);if(allyKeys(t).includes(k)&&effective>0){o.death??=freshDeath();if(o.hp===0){if(effective-before>=o.max){o.death.dead=true;o.death.fail=3;o.death.stable=false}else if(before===0){o.death.stable=false;o.death.fail+=critical?2:1}else if(allyCaster?.profile==='custom'&&typeof AllyParty!=='undefined')B.stageRelentless(o,AllyParty.level(allyCaster.sheet,'Barbarian'),AllyParty.raging(o),before,effective,o.max)}syncAllyDeath(o)}if(allyCaster?.profile==='custom'&&typeof AllyParty!=='undefined')AllyParty.syncClass(allyCaster,o);else if(o.hp<=0)o.effects=o.effects.filter(e=>e.spell!=='ally-class-rage');syncDragon(s,t);return amount}
 function hurtAllyParts(c,s,t,k,parts,landType,critical=false){const o=t.tokens[k];if(!o||!Array.isArray(parts)||parts.some(p=>!Number.isInteger(p.value)||p.value<0))return null;const amount=parts.reduce((n,p)=>n+((B.superiorResist(o,p.type)||o.effects.some(e=>e.spell==='ally-class-rage')&&['Ezici','Kesici','Delici'].includes(p.type)||k==='dragon'&&spiritTypes.includes(p.type)||inSanctuary(t,o.pos)&&p.type===landType)?Math.floor(p.value/2):p.value),0);return hurtAlly(c,s,t,k,amount,null,'',critical)}
 function addItem(c,t,db,ctx){if(ctx.kind==='scroll'&&!has(c,'Rogue','Thief',13)||!ctx.approved||!db[ctx.spell]||t.items.length>=30||!str(ctx.name,80)||!['scroll','charged'].includes(ctx.kind))return false;const max=ctx.kind==='scroll'?1:num(ctx.charges,1,99,1);t.items.push({id:'item-'+(++t.itemSeq),name:str(ctx.name,80),spell:ctx.spell,kind:ctx.kind,requires:ctx.kind==='charged'&&ctx.requires,attuned:false,charges:max,max,cost:ctx.kind==='scroll'?1:num(ctx.cost,1,max,1),dc:num(ctx.dc,1,40,13),bonus:num(ctx.bonus,-10,30,5),...(Number.isInteger(ctx.mod)&&ctx.mod>=-5&&ctx.mod<=10?{mod:ctx.mod}:{})});return true}
 function attune(c,s,t,id,approved){const i=t.items.find(x=>x.id===id);if(!i||!i.requires||!approved||!s.restOpen&&!s.styleOpen)return false;if(i.attuned){i.attuned=false;return true}const cap=has(c,'Rogue','Thief',13)?4:3;if(t.items.filter(x=>x.attuned).length>=cap)return false;i.attuned=true;return true}
 // Item spell resolution shares the ordinary saving throw, Bless, Evasion and retry engine.
 async function resolveItemSpell(c,s,t,d,stats,ctx,roller){
  const target=ctx.self?s:s.target,source=ctx.source||'self',f=ctx.targetFlags||{},own=ctx.ownFlags||{};
  return S.resolve(d,{...stats,slot:d.level,level:c.level,ac:ctx.ac,saves:ctx.saves,...f,attackAdv:!ctx.elusive&&(!!f.attacksAgainstAdv||source==='self'&&!!own.invisible),attackDis:!!f.attacksAgainstDis||source==='self'&&!!own.attackDis,saveAdv:ctx.saveAdv===true,saveAdvFor:ctx.self?ctx.saveAdvFor:i=>typeof Encounter!=='undefined'&&Encounter.dodgeSave(s,t,s.targetIndex,i),strengthSaveFloor:ctx.self?ctx.strengthSaveFloor:undefined,evasion:ctx.self&&ctx.evasion===true,saveRetry:ctx.self?ctx.saveRetry:undefined,saveExtra:()=>Reactions.bless(target,roller),attackExtra:source==='self'?()=>Reactions.bless(s,roller):undefined,maxTargetHP:ctx.self?ctx.maxHP:target.max||30,firstSaveDis:S.staggered(target),attackStroke:source==='self'?ctx.attackStroke:undefined,firstAttackAdv:source==='self'&&ctx.aim===true,firstAttackBonus:!ctx.self&&source==='self'?S.sunderBonus(target,'self'):0,source},roller);
 }
 async function useItem(c,s,t,db,id,ctx,roller,resolve){const item=t.items.find(i=>i.id===id),d=db[item?.spell];if(item?.kind==='scroll'&&!has(c,'Rogue','Thief',13)||s.hp<=0||!item||!d||item.charges<item.cost||item.requires&&!item.attuned||!ctx.approved)return null;
  const timing=item.kind==='scroll'?(/bonus/i.test(d.time)?'bonus':/reaction|tepki|reaksiyon/i.test(d.time)?'reaction':'action'):ctx.fastHands&&has(c,'Rogue','Thief',3)?'bonus':'action';
  if(timing==='bonus'&&!s.bonus||timing==='reaction'&&!s.reaction||timing==='action'&&!canAct(s))return null;
  let conserved=false,failed=false,check=null;if(item.kind==='scroll'&&d.level>1){const a=await roll(roller,20,1,'Parşömen · Zekâ (Gizem)');if(!a)return null;check=M.reliableD20(c,a[0],ctx.arcanaTrained===true)+ctx.arcana;failed=check<10+d.level}
  if(item.kind==='charged'&&has(c,'Rogue','Thief',13)){const a=await roll(roller,6,1,'Eşya ustalığı · Şarj');if(!a)return null;conserved=a[0]===6}
  let out=null;if(!failed){out=await resolve(d,{attack:item.kind==='scroll'?prof(c)+mod(c,3):item.bonus,dc:item.kind==='scroll'?dc(c,3):item.dc,mod:item.kind==='charged'&&Number.isInteger(item.mod)?item.mod:mod(c,3)});if(!out)return null}
  if(!(timing==='bonus'?bonus(s):timing==='reaction'?B.useReaction(s):B.useAction(s)))return null;if(!conserved)item.charges-=item.cost;return {failed,conserved,check,out}}
 async function steal(c,s,t,db,id,ctx,roller,resolve){const d=db[id];if(!has(c,'Rogue','Arcane Trickster',17)||!d||!ctx.approved||!ctx.targetsSelf||!s.reaction||t.stealUsed||d.level<1||d.level>(M.casting(c).knownMax.Rogue||0)||!ctx.visible||ctx.distance>60)return null;const a=await roll(roller,20,1,'Büyük Sis · Büyücü kurtulması');if(!a)return null;const pass=a[0]+ctx.enemyMod>=dc(c,3);let out=null;if(pass){out=await resolve(d);if(!out)return null}if(!B.useReaction(s))return null;t.stealUsed=true;if(!pass)t.stolen={id,turns:4800};return {pass,total:a[0]+ctx.enemyMod,out}}
 async function remoteHand(c,s,t,p,ctx,roller){if(!has(c,'Rogue','Arcane Trickster',17)||!s.bonus||!t.map||dist(t.tokens.self.pos,p)>60||t.terrain[key(p)]!=='object')return null;const a=await roll(roller,20,1,'Büyük Sis · Uzaktan el çabukluğu');if(!a)return null;bonus(s);const raw=a[0],adjusted=M.reliableD20(c,raw,ctx.trained===true),total=adjusted+ctx.bonus,pass=total>=ctx.dc;if(pass)delete t.terrain[key(p)];return {total,pass,raw,adjusted}}
 function pledge(c,t,approved,text){const id=M.read(c).Paladin?.subclass;if(!approved||!oathIds.includes(id)||!str(text,500))return false;if(id==='v-oathbreaker'&&level(c,'Paladin')<3)return false;t.pledges[id]=str(text,500);return true}
 function rite(c,t,approved,text){if(!doctrine(c)||!approved||!str(text,240))return false;t.rites=[str(text,240),...t.rites].slice(0,15);return true}
 function addArchive(c,t,title,text,dcVal,approved){if(!has(c,'Cleric','v-archive',17)||!approved||!str(title,100)||!str(text,2000)||t.archive.length>=50)return false;t.archive.push({title:str(title,100),text:str(text,2000),dc:num(dcVal,5,30,15),found:false});return true}
 async function searchArchive(c,t,q,bonusVal,roller){if(!has(c,'Cleric','v-archive',17)||!str(q,100))return null;const needle=q.trim().toLocaleLowerCase('tr'),items=t.archive.filter(x=>x.title.toLocaleLowerCase('tr').includes(needle)||x.text.toLocaleLowerCase('tr').includes(needle));if(!items.length)return {total:null,found:[]};const a=await roll(roller,20,2,'Büyük Arşiv · Araştırma avantajı');if(!a)return null;const total=Math.max(...a)+bonusVal,found=items.filter(r=>r.found||total>=r.dc);for(const r of found)r.found=true;return {total,found:found.map(r=>r.title)}}
 function next(c,s,t,ctx){tickIce(t,'self');t.safeMove=0;if(t.sacredTurns>0&&--t.sacredTurns===0)t.sacred='';t.bladeStep=0;t.glamourLeft=0;t.glamourMoved=[];t.blessedUsed=false;t.cover=false;t.offhand=false;t.offhandUsed=false;t.runeUsed=false;t.veilLeft=0;t.veilMoved=[];t.companionLeft=0;t.dragon.acted=false;for(const [k,o] of Object.entries(t.tokens))if(!k.startsWith('enemy')&&!k.startsWith('ally')){o.moved=0;o.freeMoved=false}
  if(t.nimbus>0)--t.nimbus;if(t.wings>0&&--t.wings===0&&t.tokens.self.pos[2]>0&&!s.effects.some(e=>e.spell==='Fly'))t.fallPending=t.tokens.self.pos[2]*5;if(t.sanctuary&&(--t.sanctuary.turns<=0||ctx.incapacitated))t.sanctuary=null;if(t.dragon.turns>0)--t.dragon.turns;if(t.stolen&&--t.stolen.turns<=0)t.stolen=null;if(!ctx.moon&&t.moonOn)endMoon(s,t);syncDragon(s,t)}
 function rest(c,s,t,long){t.iceZones=[];t.sacredTurns=0;t.sacred='';next(c,s,t,{incapacitated:false,moon:false});t.sanctuary=null;t.nimbus=0;t.wings=0;t.fallPending=0;t.tokens.self.pos[2]=0;t.veilLeft=0;t.dragon.active=false;if(s.conc==='Summon Dragon')B.drop(s);if(long){for(const k of [...allyKeys(t),'companion','dragon'])t.tokens[k].temp=0;t.smiteFree=false;t.nimbusUsed=false;t.wingUsed=false;t.dragon.freeUsed=false;t.stealUsed=false;t.stolen=null;if(t.companionKnown)t.tokens.companion.hp=t.tokens.companion.max}}
 return {basicDashModes,basicDashBonus,resolveDexAreaSave,resolveItemSpell,canWindCarry,setWindCarry,clearWindCarry,windPassenger,syncWindCarry,acrobat,acrobatCost,finishAcrobat,canSlowFall,monkSpeed,movementCap,windJump,pouncePlan,commitPounce,withdrawPlan,commitWithdraw,dragonKnown,terrainAt,iceZone,tickIce,allyAC,allySpeed,allyMoveCap,allyKeys,freshDeath,dying,downed,syncAllyDeath,allyDeathSave,healToken,teleport,relocate,sacredAllowed,activateSacred,sacredBonus,safeStep,standEnemy,jump,push,pushFrom,followPush,healable,creatureHP,healCreature,preserveLife,channelTarget,syncForms,supportTargets,grantSupport,startGlamour,glamourMove,has,active,doctrines,doctrine,early,oathIds,styles,spellOptions,extraSpells,state,chooseLore,chooseStyle,knownStyles,styleHas,chooseBlessed,roll,bonus,dist,key,coord,enabledToken,placeable,lineOfSight,targetDistance,mapDistance,colossus,moonForms,moonForm,reach,speed,move,movePreview,groundRange,terrain,coverAt,inSanctuary,inAura,sanctuary,wings,wingAllowed,restoreWings,stopWings,fall,stand,nimbus,restoreNimbus,targetStart,holySave,smiteOptions,prepareHit,commitHit,potent,potentTemp,advancedMagic,useAdvancedMagic,startVeil,veilMove,portal,transform,endMoon,moonAttack,conjureCompanion,commandCompanion,petAttack,summon,syncDragon,dragonResist,dragonAttack,hurtAlly,hurtAllyParts,addItem,attune,useItem,steal,remoteHand,pledge,rite,addArchive,searchArchive,next,rest,spiritTypes};
};
const Completion=typeof Multiclass!=='undefined'?buildCompletion(Multiclass,MixedCombat,SpellCombat):null;
if(typeof module!=='undefined')module.exports=buildCompletion;

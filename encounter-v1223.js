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
 const state=(o,enemyCount=3,allyCount=2)=>({allies:Object.fromEntries(Array.from({length:allyCount},(_,i)=>'ally'+(i+1)).map(k=>[k,allyState(o?.allies?.[k])])),falls:Object.fromEntries(Array.from({length:allyCount},(_,i)=>'ally'+(i+1)).map(k=>[k,{pending:o?.falls?.[k]?.pending===true,feather:n(o?.falls?.[k]?.feather,0,10,0)}])),rows:Array.from({length:enemyCount},(_,i)=>{const x=o?.rows?.[i];return {profile:Object.hasOwn(profiles,x?.profile)?x.profile:'manual',acted:x?.acted===true,turn:n(x?.turn,1,9999,1)}})});
 const profile=(e,i)=>profiles[e.rows[i]?.profile]||null;
 function assign(e,i,id){if(!e.rows[i]||id!=='manual'&&!Object.hasOwn(profiles,id))return false;e.rows[i]={profile:id,acted:false,turn:1};return true}
 const remaining=(e,rx,i,degree)=>degree===0?Infinity:Math.max(0,(profile(e,i)?.slots[degree-1]||0)-(rx.castCounts[i]?.[degree]||0));
 const canAct=(s,e,i,turnOK=true,allowDown=false)=>!!s.targets[i]&&s.targets[i].hp>0&&(s.hp>0||allowDown)&&turnOK&&!e.rows[i]?.acted&&!CR.flags(s.targets[i].effects.map(x=>x.label)).incapacitated&&!s.targets[i].effects.some(x=>x.label==='Büyülenmiş'&&x.source==='self');
 function canCast(s,e,rx,i,d,degree,turnOK=true,allowDown=false){const p=profile(e,i);return p?canAct(s,e,i,turnOK,allowDown)&&p.spells.includes(d?.id)&&RX.supported(d)&&Number.isInteger(degree)&&degree>=d.level&&(d.level===0?degree===0:remaining(e,rx,i,degree)>0):true}
 function commit(e,i){if(profile(e,i))e.rows[i].acted=true}
 function next(e,i){if(e.rows[i]){e.rows[i].acted=false;e.rows[i].turn=Math.min(9999,e.rows[i].turn+1)}}
 function reset(e,i){if(e.rows[i]){e.rows[i].acted=false;e.rows[i].turn=1}}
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
 async function fallAlly(c,s,t,e,k,roller){const f=e.falls[k];if(!f?.pending||f.feather)return null;const pos=landPos(t,k,25),dice=Math.min(20,Math.floor(t.tokens[k].pos[2]/2));if(!pos)return null;const rolls=dice?await C.roll(roller,6,dice,t.tokens[k].name+' · Düşme hasarı'):[];if(!rolls)return null;const raw=rolls.reduce((n,v)=>n+v,0);t.tokens[k].pos=pos;e.falls[k]={pending:false,feather:0};C.hurtAlly(c,s,t,k,raw,'Ezici','');if(raw)t.tokens[k].effects=S.add(t.tokens[k].effects||[],{label:'Yere düşmüş',spell:'falling',source:'enemy',note:'Düşme sonrası yerde',turns:0,dc:10});return raw}
 function approach(t,k,target,maxRange,budget,fearOrigin=null){const from=t.tokens[k]?.pos;if(!from||from[2]!==0||target[2]!==0||budget<5)return null;
  const todo=[{pos:[...from],cost:0}],seen=new Map([[from.join(','),0]]);let best=null;
  const score=x=>{const dist=C.dist(x.pos,target),los=C.lineOfSight(t,x.pos,target);return [dist<=maxRange&&los?0:1,dist<=maxRange&&los?x.cost:dist,los?0:1,x.cost]};
  const cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
  while(todo.length){todo.sort((a,b)=>a.cost-b.cost);const x=todo.shift();if(x.cost!==seen.get(x.pos.join(',')))continue;if(x.cost&&(!best||cmp(score(x),score(best))<0))best=x;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const pos=[x.pos[0]+dx,x.pos[1]+dy,0];if(!coord(pos)||!C.placeable(t,pos,[k])||fearOrigin&&C.dist(pos,fearOrigin)<C.dist(x.pos,fearOrigin))continue;const cost=x.cost+(C.terrainAt(t,pos)==='rough'?10:5),key=pos.join(',');if(cost<=budget&&cost<(seen.get(key)??Infinity)){seen.set(key,cost);todo.push({pos,cost})}}}
  return best&&cmp(score(best),score({pos:from,cost:0}))<0?best:null;
 }
 function movement(c,s,t,e,i,maxRange,targetKey='self'){const p=profile(e,i),k='enemy'+i,from=t.tokens[k]?.pos,target=t.tokens[targetKey]?.pos;if(!p||!t.map||!from||!target)return null;const labels=s.targets[i].effects.map(x=>x.label),flags=CR.flags(labels);if(flags.speedZero||flags.incapacitated)return null;const budget=Math.max(0,p.speed-t.tokens[k].moved-(labels.includes('Hız azaldı')?10:0)-(labels.includes('Yere düşmüş')?Math.ceil(p.speed/10)*5:0));const fear=labels.includes('Korkmuş')&&C.lineOfSight(t,from,t.tokens.self.pos)?t.tokens.self.pos:null;return approach(t,k,target,maxRange,budget,fear);}
 // Independent ally profiles use their own actions, movement budget and dice. No player resources spent.
 function assignAlly(t,e,k,id,name=''){if(!C.allyKeys(t).includes(k)||!e.allies[k]||id!=='manual'&&id!=='custom'&&!Object.hasOwn(allyProfiles,id))return false;const p=id==='custom'&&typeof AllyParty!=='undefined'?AllyParty.profile(AllyParty.sheet()):allyProfiles[id],a=t.tokens[k];e.allies[k]=allyState({profile:id,heals:p?.heals});if(p){a.max=p.hp;a.hp=p.hp;a.ac=p.ac;a.speed=p.speed;a.temp=0;a.effects=[];a.death=C.freshDeath();a.moved=0}if(typeof name==='string'&&name.trim())a.name=name.trim().slice(0,60);return true}
 const allyProfile=(e,k)=>e.allies[k]?.profile==='custom'&&typeof AllyParty!=='undefined'?AllyParty.profile(e.allies[k].sheet):allyProfiles[e.allies[k]?.profile]||null;
 function nextAlly(t,e,k){const a=e.allies[k];if(!a||!t.tokens[k])return false;a.acted=false;a.deathRolled=false;if(a.profile==='custom'&&typeof AllyParty!=='undefined')AllyParty.next(a);a.turn=Math.min(9999,a.turn+1);t.tokens[k].moved=0;return true}
 async function deathRoll(t,e,k,turnOK,roller){const st=e.allies[k];if(!st||st.deathRolled||!turnOK||!C.dying(t.tokens[k]))return null;const result=await C.allyDeathSave(t,k,roller);if(result)st.deathRolled=true;return result}
 function standAlly(t,e,k,turnOK=true){const a=t.tokens[k];if(!a||!e.allies[k]||!turnOK||a.hp<=0||!a.effects.some(x=>x.label==='Yere düşmüş'))return false;const flags=CR.flags(a.effects.map(x=>x.label)),cost=Math.ceil(C.allySpeed(t,k)/10)*5,cap=C.allySpeed(t,k)-(a.effects.some(x=>x.label==='Hız azaldı')?10:0);if(flags.speedZero||flags.incapacitated||a.moved+cost>cap)return false;a.moved+=cost;a.effects=a.effects.filter(x=>x.label!=='Yere düşmüş');return true}
 function canAllyAct(s,t,e,k,turnOK=true){const a=t.tokens[k],st=e.allies[k];return !!a&&!!st&&!!allyProfile(e,k)&&t.map&&turnOK&&a.hp>0&&(!st.acted||st.profile==='custom'&&(st.attackLeft>0||st.extra))&&!st.pending&&!e.falls[k]?.pending&&!CR.flags(a.effects.map(x=>x.label)).incapacitated;}
 function allyPlan(s,t,e,k,ctx={}){if(!canAllyAct(s,t,e,k,ctx.turnOK!==false))return null;const a=t.tokens[k],p=allyProfile(e,k),labels=a.effects.map(x=>x.label),flags=CR.flags(labels),origin=a.pos;const budget=flags.speedZero?0:Math.max(0,C.allySpeed(t,k)-a.moved-(labels.includes('Hız azaldı')?10:0)-(labels.includes('Yere düşmüş')?Math.ceil(C.allySpeed(t,k)/10)*5:0));
  const fear=a.effects.find(x=>x.label==='Korkmuş'&&Number.isInteger(x.caster)),fearOrigin=fear&&t.tokens['enemy'+fear.caster]?.pos;const avoid=fearOrigin&&C.lineOfSight(t,origin,fearOrigin)?fearOrigin:null;
  const goals=(!ctx.weaponOnly&&e.allies[k].heals>0&&p.heals?['self',...C.allyKeys(t)].filter(id=>id==='self'?!s.death?.dead:!t.tokens[id].death?.dead).map(id=>({id,pos:t.tokens[id].pos,hp:id==='self'?s.hp:t.tokens[id].hp,max:id==='self'?ctx.maxHP:t.tokens[id].max})).filter(o=>o.max>0&&o.hp<o.max/2&&!((o.id==='self'?s.effects:t.tokens[o.id].effects)||[]).some(x=>x.label==='İyileşme engeli')).sort((a,b)=>a.hp/a.max-b.hp/b.max):[]);
  for(const o of goals){const reach=30,plan=C.dist(origin,o.pos)<=reach&&C.lineOfSight(t,origin,o.pos)?null:approach(t,k,o.pos,reach,budget,avoid),at=plan?.pos||origin;if(C.dist(at,o.pos)<=reach&&C.lineOfSight(t,at,o.pos))return {kind:'heal',target:o.id,move:plan};}
  const st=e.allies[k],ammo=st.profile==='custom'?AllyParty.ammoLeft(st):Infinity;if(ammo<=0)return null;const reach=ctx.weaponOnly?p.weapon.longRange||p.weapon.range:p.weapon.range;const candidates=s.targets.map((o,i)=>({o,i,pos:t.tokens['enemy'+i].pos})).filter(x=>(!Number.isInteger(ctx.targetIndex)||ctx.targetIndex===x.i)&&x.o.hp>0&&!x.o.effects.some(y=>y.label==='Sürgünde')&&!a.effects.some(y=>y.label==='Büyülenmiş'&&y.source==='enemy'&&y.caster===x.i)).sort((x,y)=>C.dist(origin,x.pos)-C.dist(origin,y.pos)||x.i-y.i);let best=null;
  for(const x of candidates){const plan=C.dist(origin,x.pos)<=reach&&C.lineOfSight(t,origin,x.pos)?null:approach(t,k,x.pos,reach,budget,avoid),at=plan?.pos||origin;if(C.dist(at,x.pos)<=reach&&C.lineOfSight(t,at,x.pos)){if(!best|| (plan?.cost||0)<(best.move?.cost||0))best={kind:'attack',target:x.i,move:plan};}}
  if(best)return best;if(ctx.weaponOnly)return null;const x=candidates[0],move=x?approach(t,k,x.pos,p.weapon.range,budget,avoid):null;return {kind:'wait',move};
 }
 async function allyAct(c,s,t,e,k,ctx,roll){const plan=allyPlan(s,t,e,k,ctx);if(!plan)return null;
  const a=t.tokens[k],p=allyProfile(e,k),st=e.allies[k],custom=st.profile==='custom',move=()=>{if(plan.move){a.pos=[...plan.move.pos];a.moved+=plan.move.cost;}};
  if(plan.kind==='heal'){const z=await C.roll(roll,8,1,a.name+' · Şifa');if(!z)return null;const healed=C.healCreature(s,t,plan.target,ctx.maxHP,z[0]+3);move();st.acted=true;st.heals--;return {...plan,healed};}
  if(plan.kind==='wait'){move();if(!st.acted)st.acted=true;return plan}
  const target=s.targets[plan.target],labels=target.effects.map(x=>x.label),f=CR.flags(a.effects.map(x=>x.label)),tf=CR.flags(labels),at=plan.move?.pos||a.pos,distance=C.dist(at,t.tokens['enemy'+plan.target].pos),near=distance<=5,weapon=p.weapon,ranged=weapon.ranged??weapon.range>10;
  const hostileNear=s.targets.some((x,i)=>x.hp>0&&!CR.flags(x.effects.map(z=>z.label)).incapacitated&&C.dist(at,t.tokens['enemy'+i].pos)<=5&&C.lineOfSight(t,at,t.tokens['enemy'+i].pos));
  const adv=f.invisible||tf.attacksAgainstAdv||near&&labels.includes('Yere düşmüş')||Reactions.guide(target),dis=f.attackDis||tf.attacksAgainstDis||!near&&labels.includes('Yere düşmüş')||!!weapon.disadv||ranged&&(hostileNear||distance>weapon.range);
  const rolls=await C.roll(roll,20,adv!==dis?2:1,a.name+' · Saldırı');if(!rolls)return null;const raw=adv&&!dis?Math.max(...rolls):dis&&!adv?Math.min(...rolls):rolls[0],extra=await Reactions.bless(a,roll);if(extra===null)return null;
  const champ=custom&&st.sheet.linked&&st.sheet.classLevels.Fighter?.subclass==='Champion'?st.sheet.classLevels.Fighter.level:0,critical=raw>=(champ>=15?18:champ>=3?19:20),total=raw+p.attack+extra,hit=critical||raw!==1&&total>=ctx.ac(plan.target),crit=hit&&(critical||near&&labels.some(x=>['Felçli','Bilinçsiz'].includes(x)));let damage=0;
  let sneak=0,sneakUsed=false;
  if(hit){const count=(weapon.count??1)*(crit?2:1),z=count?await C.roll(roll,weapon.die,count,a.name+' · Hasar'):[];if(!z)return null;
   const rogue=custom?Multiclass.classLevel(AllyParty.character(st.sheet),'Rogue'):0,other=['self',...C.allyKeys(t)].some(id=>{if(id===k)return false;const actor=id==='self'?s:t.tokens[id];return actor.hp>0&&!actor.death?.dead&&!CR.flags([...(id==='self'?s.manual||[]:[]),...actor.effects.map(v=>v.label)]).incapacitated&&C.dist(t.tokens[id].pos,t.tokens['enemy'+plan.target].pos)<=5});
   if(rogue&&!st.sneakUsed&&(ranged||weapon.finesse)&&((adv&&!dis)||adv===dis&&other||!adv&&!dis&&other)){const dz=await C.roll(roll,6,Math.ceil(rogue/2)*(crit?2:1),a.name+' · Gizli saldırı');if(!dz)return null;sneak=dz.reduce((a,b)=>a+b,0);sneakUsed=true}
   damage=ctx.damage(plan.target,Math.max(0,z.reduce((n,v)=>n+(weapon.great?Math.max(3,v):v),0)+weapon.bonus+sneak),weapon.type);target.hp=Math.max(0,target.hp-damage)}

  // Commit only after all required rolls succeed: ammo, action/attack count, movement and effects.
  if(custom){if(sneakUsed)st.sneakUsed=true;if(st.attackLeft>0)st.attackLeft--;else{if(st.acted)st.extra=false;else st.acted=true;st.attackLeft=AllyParty.attacks(st)-1}if(st.sheet.gear?.ammoKey)st.ammoUsed++;if(AllyParty.ammoLeft(st)<=0)st.attackLeft=0}else st.acted=true;
  Reactions.consumeGuide(target);SpellCombat.reveal(s,t,k);move();return {...plan,raw,total,hit,crit,damage,sneak,attackLeft:st.attackLeft||0};
 }
 function weaponTarget(s,t,e,i,ctx={}){const p=profile(e,i),k='enemy'+i,a=t.tokens[k];if(!p||p.spells.length&&!ctx.allowCaster||!t.map||!canAct(s,e,i,ctx.turnOK!==false,true))return null;const ef=s.targets[i].effects.map(x=>x.label),flags=CR.flags(ef),budget=flags.speedZero?0:Math.max(0,p.speed-a.moved-(ef.includes('Hız azaldı')?10:0)-(ef.includes('Yere düşmüş')?Math.ceil(p.speed/10)*5:0)),fear=ef.includes('Korkmuş')&&C.lineOfSight(t,a.pos,t.tokens.self.pos)?t.tokens.self.pos:null;
  const candidates=['self',...C.allyKeys(t)].filter(k=>k==='self'?s.hp>0:t.tokens[k].hp>0).map(k=>({k,pos:t.tokens[k].pos})).sort((a,b)=>C.dist(t.tokens['enemy'+i].pos,a.pos)-C.dist(t.tokens['enemy'+i].pos,b.pos));let best=null;for(const v of candidates){const plan=C.dist(a.pos,v.pos)<=p.weapon.range&&C.lineOfSight(t,a.pos,v.pos)?null:approach(t,k,v.pos,p.weapon.range,budget,fear),at=plan?.pos||a.pos;if(C.dist(at,v.pos)<=p.weapon.range&&C.lineOfSight(t,at,v.pos)){if(!best||(plan?.cost||0)<(best.move?.cost||0))best={target:v.k,move:plan}}}return best;}
 async function hitAlly(c,s,t,e,i,pick,ctx,roll){if(!pick||pick.target==='self'||!canAct(s,e,i,ctx.turnOK!==false,true)||!C.allyKeys(t).includes(pick.target))return null;const p=profile(e,i),a=t.tokens[pick.target],foe=t.tokens['enemy'+i],at=pick.move?.pos||foe.pos; if(!p||a.hp<=0||C.dist(at,a.pos)>p.weapon.range||!C.lineOfSight(t,at,a.pos))return null;const labels=a.effects.map(x=>x.label),f=CR.flags(s.targets[i].effects.map(x=>x.label)),tf=CR.flags(labels),near=C.dist(at,a.pos)<=5,adv=f.invisible||tf.attacksAgainstAdv||near&&labels.includes('Yere düşmüş'),dis=f.attackDis||tf.attacksAgainstDis||!near&&labels.includes('Yere düşmüş')||near&&p.weapon.range>10;const z=await C.roll(roll,20,adv!==dis?2:1,p.name+' · '+a.name+' saldırısı');if(!z)return null;const raw=adv&&!dis?Math.max(...z):dis&&!adv?Math.min(...z):z[0],total=raw+p.attack,hit=raw===20||raw!==1&&total>=C.allyAC(t,pick.target)+C.coverAt(c,s,t,pick.target);let damage=0;if(hit){const crit=raw===20||near&&labels.some(x=>['Felçli','Bilinçsiz'].includes(x)),r=await C.roll(roll,p.weapon.die,crit?2:1,p.name+' · Hasar');if(!r)return null;damage=C.hurtAlly(c,s,t,pick.target,Math.max(0,r.reduce((x,y)=>x+y,0)+p.weapon.bonus),p.weapon.type,ctx.landType,crit)}if(pick.move){foe.pos=[...pick.move.pos];foe.moved+=pick.move.cost}commit(e,i);return {target:pick.target,hit,total,damage};}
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

 return {profiles,standAlly,deathRoll,weaponTarget,hitAlly,allyProfiles,allyProfile,assignAlly,canAllyAct,allyPlan,allyAct,nextAlly,state,profile,assign,remaining,canAct,canCast,commit,next,reset,coord,areaSpec,areaGeometry,areaTargets,markFall,falling,descendAlly,commitFeather,fallAlly,movement,decision};
};
const Encounter=typeof Completion!=='undefined'?buildEncounter(Completion,Reactions,SpellCombat,CombatRules):null;
if(typeof module!=='undefined')module.exports=buildEncounter;

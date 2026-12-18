'use strict';
// Original Varnhal training opponents, not official monster stat blocks.
// Enemy action ledger, optional scripted tactics, and deterministic grid geometry.
const buildEncounter=(C,RX,S,CR)=>{
 const profiles={
  raider:{name:'Kül Akıncısı',ac:13,save:1,attack:4,dc:12,con:2,level:3,speed:30,weapon:{name:'Paslı kılıç',range:5,die:8,bonus:2,type:'Kesici'},spells:[],slots:[]},
  archer:{name:'Sis Okçusu',ac:14,save:2,attack:5,dc:13,con:1,level:4,speed:30,weapon:{name:'Kısa yay',range:80,die:6,bonus:3,type:'Delici'},spells:[],slots:[]},
  ember:{name:'Köz Büyücüsü',ac:12,save:1,attack:5,dc:13,con:2,level:5,speed:30,weapon:{name:'Asa',range:5,die:6,bonus:1,type:'Ezici'},spells:['Fire Bolt','Ray of Frost','Magic Missile','Fireball'],slots:[4,3,2]},
  binder:{name:'Gölge Bağlayıcı',ac:13,save:2,attack:5,dc:14,con:2,level:5,speed:30,weapon:{name:'Hançer',range:5,die:4,bonus:2,type:'Delici'},spells:['Ray of Frost','Hold Person','Magic Missile'],slots:[4,3,2]}
 };
 const n=(v,a,b,d=a)=>Number.isInteger(v)?Math.max(a,Math.min(b,v)):d;
 const state=o=>({falls:Object.fromEntries(['ally1','ally2'].map(k=>[k,{pending:o?.falls?.[k]?.pending===true,feather:n(o?.falls?.[k]?.feather,0,10,0)}])),rows:Array.from({length:3},(_,i)=>{const x=o?.rows?.[i];return {profile:Object.hasOwn(profiles,x?.profile)?x.profile:'manual',acted:x?.acted===true,turn:n(x?.turn,1,9999,1)}})});
 const profile=(e,i)=>profiles[e.rows[i]?.profile]||null;
 function assign(e,i,id){if(!e.rows[i]||id!=='manual'&&!Object.hasOwn(profiles,id))return false;e.rows[i]={profile:id,acted:false,turn:1};return true}
 const remaining=(e,rx,i,degree)=>degree===0?Infinity:Math.max(0,(profile(e,i)?.slots[degree-1]||0)-(rx.castCounts[i]?.[degree]||0));
 const canAct=(s,e,i,turnOK=true)=>!!s.targets[i]&&s.targets[i].hp>0&&s.hp>0&&turnOK&&!e.rows[i]?.acted&&!CR.flags(s.targets[i].effects.map(x=>x.label)).incapacitated&&!s.targets[i].effects.some(x=>x.label==='Büyülenmiş'&&x.source==='self');
 function canCast(s,e,rx,i,d,degree,turnOK=true){const p=profile(e,i);return p?canAct(s,e,i,turnOK)&&p.spells.includes(d?.id)&&RX.supported(d)&&Number.isInteger(degree)&&degree>=d.level&&(d.level===0?degree===0:remaining(e,rx,i,degree)>0):true}
 function commit(e,i){if(profile(e,i))e.rows[i].acted=true}
 function next(e,i){if(e.rows[i]){e.rows[i].acted=false;e.rows[i].turn=Math.min(9999,e.rows[i].turn+1)}}
 function reset(e,i){if(e.rows[i]){e.rows[i].acted=false;e.rows[i].turn=1}}
 const coord=p=>Array.isArray(p)&&p.length===3&&p.every(v=>Number.isInteger(v)&&v>=0&&v<=24);
 function areaSpec(d){if(!d?.area||d.area.startsWith('4 ×')||d.area.startsWith('Birincil')||d.area.startsWith('Silindir'))return null;const m=d.area.match(/(Küre|Küp|Kare|Koni|Hat) · (\d+)(?: × (\d+))? ft/);if(!m)return null;return {shape:m[1],size:Number(m[2]),width:Number(m[3]||0),self:/Kendin|Self/i.test(d.range)}}
 function areaGeometry(t,d,caster,aim){const spec=areaSpec(d),origin=t.tokens[caster]?.pos;if(!t.map||!spec||!coord(origin)||!coord(aim))return null;const {shape,size,width,self}=spec,dir=aim.map((v,i)=>(v-origin[i])*5);const length=Math.hypot(...dir);if((self||shape==='Koni'||shape==='Hat')&&!length)return null;if(!self&&(C.dist(origin,aim)>RX.range(d)||!C.lineOfSight(t,origin,aim)||t.terrain[aim[0]+','+aim[1]]==='wall'&&aim[2]===0))return null;const unit=length?dir.map(v=>v/length):[1,0,0],contains=p=>{
   if(!coord(p))return false;const q=p.map((v,i)=>(v-(self?origin[i]:aim[i]))*5);
   if(!C.lineOfSight(t,self?origin:aim,p))return false;
   if(shape==='Küre')return Math.hypot(...q)<=size+1e-8;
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
 function areaTargets(s,t,d,caster,aim){const g=areaGeometry(t,d,caster,aim);if(!g)return null;const keys=['self','ally1','ally2','enemy0','enemy1','enemy2'];return keys.filter(k=>{const i=k.startsWith('enemy')?Number(k.slice(5)):-1;return (i>=0?s.targets[i]?.hp>0&&!s.targets[i].effects.some(e=>e.label==='Sürgünde'):k==='self'?s.hp>0:t.tokens[k]?.hp>0)&&g.contains(t.tokens[k].pos)});}
 function markFall(t,e,k){if(!t.map||!e.falls[k]||t.tokens[k].hp<=0||t.tokens[k].pos[2]<=0||e.falls[k].pending)return false;e.falls[k]={pending:true,feather:0};return true}
 function falling(t,e,ctSelf){return [...(ctSelf?['self']:[]),...['ally1','ally2'].filter(k=>e.falls[k].pending&&!e.falls[k].feather&&t.tokens[k].hp>0&&t.tokens[k].pos[2]>0&&C.dist(t.tokens.self.pos,t.tokens[k].pos)<=60)]}
 function landPos(t,k,alt){const p=[...t.tokens[k].pos];p[2]=Math.max(0,p[2]-alt);if(p[2]||C.placeable(t,p,[k]))return p;const options=[];for(let x=0;x<=24;x++)for(let y=0;y<=24;y++)if(C.placeable(t,[x,y,0],[k]))options.push([x,y,0]);options.sort((a,b)=>C.dist(a,p)-C.dist(b,p));return options[0]||null}
 function descendAlly(t,e,k){const f=e.falls[k];if(!f?.pending||!f.feather)return false;const p=landPos(t,k,12);if(!p)return false;t.tokens[k].pos=p;if(!p[2])e.falls[k]={pending:false,feather:0};else f.feather--;return true}
 function commitFeather(t,e,keys){for(const k of keys.filter(k=>k!=='self')){e.falls[k].feather=10;descendAlly(t,e,k)}}
 async function fallAlly(c,s,t,e,k,roller){const f=e.falls[k];if(!f?.pending||f.feather)return null;const pos=landPos(t,k,25),dice=Math.min(20,Math.floor(t.tokens[k].pos[2]/2));if(!pos)return null;const rolls=dice?await C.roll(roller,6,dice,t.tokens[k].name+' · Düşme hasarı'):[];if(!rolls)return null;const raw=rolls.reduce((n,v)=>n+v,0);t.tokens[k].pos=pos;e.falls[k]={pending:false,feather:0};C.hurtAlly(c,s,t,k,raw,'Ezici','');if(raw)t.tokens[k].effects=S.add(t.tokens[k].effects||[],{label:'Yere düşmüş',spell:'falling',source:'enemy',note:'Düşme sonrası yerde',turns:0,dc:10});return raw}
 function movement(c,s,t,e,i,maxRange){const p=profile(e,i),k='enemy'+i,from=t.tokens[k]?.pos,target=t.tokens.self.pos;if(!p||!t.map||!from||from[2]!==0||target[2]!==0)return null;const flags=CR.flags(s.targets[i].effects.map(x=>x.label)),labels=s.targets[i].effects.map(x=>x.label);if(flags.speedZero||flags.incapacitated)return null;const budget=Math.max(0,p.speed-t.tokens[k].moved-(labels.includes('Hız azaldı')?10:0)-(labels.includes('Yere düşmüş')?15:0));if(budget<5)return null;const fear=labels.includes('Korkmuş')&&C.lineOfSight(t,from,target);
  const todo=[{pos:[...from],cost:0}],seen=new Map([[from.join(','),0]]);let best=null;
  const score=(x)=>{const dist=C.dist(x.pos,target),los=C.lineOfSight(t,x.pos,target);return [dist<=maxRange&&los?0:1,dist<=maxRange&&los?x.cost:dist,los?0:1,x.cost]};
  const cmp=(a,b)=>{for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]-b[i]}return 0};
  while(todo.length){todo.sort((a,b)=>a.cost-b.cost);const x=todo.shift();if(x.cost!==seen.get(x.pos.join(',')))continue;if(x.cost&&(!best||cmp(score(x),score(best))<0))best=x;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const pos=[x.pos[0]+dx,x.pos[1]+dy,0];if(!coord(pos)||!C.placeable(t,pos,[k])||fear&&C.dist(pos,target)<C.dist(x.pos,target))continue;const cost=x.cost+(t.terrain[pos[0]+','+pos[1]]==='rough'?10:5),key=pos.join(',');if(cost<=budget&&cost<(seen.get(key)??Infinity)){seen.set(key,cost);todo.push({pos,cost})}}}
  return best&&cmp(score(best),score({pos:from,cost:0}))<0?best:null;
 }
 function decision(s,t,e,rx,db,i,ctx={}){const p=profile(e,i);if(!p||!canAct(s,e,i,ctx.turnOK!==false))return {kind:'none',reason:'Eylem yok'};
  const from=t.tokens['enemy'+i].pos,player=t.tokens.self.pos,distance=t.map?C.dist(from,player):ctx.distance,visible=ctx.visible!==false&&(!t.map||C.lineOfSight(t,from,player));const usable=(id,degree)=>visible&&db[id]&&distance<=RX.range(db[id])&&canCast(s,e,rx,i,db[id],degree,ctx.turnOK!==false);
  if(usable('Hold Person',2)&&!rx.enemyConc[i]&&!s.effects.some(e=>e.label==='Felçli')&&ctx.humanoid===true)return {kind:'spell',id:'Hold Person',degree:2};
  if(usable('Fireball',3)&&t.map){const hits=areaTargets(s,t,db.Fireball,'enemy'+i,player);if(hits?.includes('self')&&!hits.some(k=>k.startsWith('enemy')))return {kind:'spell',id:'Fireball',degree:3,aim:[...player]}}
  if(usable('Magic Missile',1)&&s.hp<=18&&!s.effects.some(x=>x.spell==='Shield'))return {kind:'spell',id:'Magic Missile',degree:1};
  if(usable('Ray of Frost',0)&&distance>5&&!s.effects.some(x=>x.spell==='Ray of Frost'))return {kind:'spell',id:'Ray of Frost',degree:0};
  if(usable('Fire Bolt',0))return {kind:'spell',id:'Fire Bolt',degree:0};
  if(usable('Ray of Frost',0))return {kind:'spell',id:'Ray of Frost',degree:0};
  if(visible&&distance<=p.weapon.range)return {kind:'weapon'};
  if(t.map)return {kind:'move',range:p.spells.length?60:p.weapon.range};
  return {kind:'wait',reason:'Görüş veya menzil yok'};
 }
 return {profiles,state,profile,assign,remaining,canAct,canCast,commit,next,reset,coord,areaSpec,areaGeometry,areaTargets,markFall,falling,descendAlly,commitFeather,fallAlly,movement,decision};
};
const Encounter=typeof Completion!=='undefined'?buildEncounter(Completion,Reactions,SpellCombat,CombatRules):null;
if(typeof module!=='undefined')module.exports=buildEncounter;

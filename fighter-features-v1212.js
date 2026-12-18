'use strict';
// Campaign-neutral fighter specialization rules and transactional attack extensions.
const buildFighterRules=function buildFighterRules(M,S){
 const paths={Champion:'Şampiyon','v-tactician':'Cephe Dokuyucu','Eldritch Knight':'Rün Kılıcı','v-archer':'Mühürlü Ok'};
 const maneuvers={guard:'Siper manevrası',trip:'Denge bozma',press:'Baskı manevrası',pin:'Bağlayıcı ok',mist:'Sisli ok',mark:'İşaret oku',rune:'Rün boşalması'};
 const row=c=>M.read(c).Fighter;
 const feature=c=>{const r=row(c);if(!r||r.level<3||!paths[r.subclass])return null;const l=r.level;return {id:r.subclass,name:paths[r.subclass],level:l,max:r.subclass==='Champion'?0:r.subclass==='v-tactician'?(l>=15?6:l>=7?5:4):r.subclass==='v-archer'?(l>=15?3:2):Math.min(4,Math.max(2,Math.floor((l+1)/4)+1)),die:r.subclass==='v-tactician'?(l>=18?12:l>=10?10:8):r.subclass==='v-archer'?(l>=18?8:6):l>=15?8:6,crit:r.subclass==='Champion'?(l>=15?18:19):20}};
 const clamp=(x,max)=>Number.isInteger(x)?Math.max(0,Math.min(max,x)):0;
 function state(c,old){const f=feature(c),o=f&&old?.id===f.id?old:{};return {id:f?.id||'',used:clamp(o.used,f?.max||0),guard:clamp(o.guard,12),guardTurns:clamp(o.guardTurns,1),bound:typeof o.bound==='string'?o.bound:'',runeUsed:o.runeUsed===true,cantripUsed:o.cantripUsed===true,heroic:o.heroic===true}}
 const left=(c,t)=>Math.max(0,(feature(c)?.max||0)-t.used);
 const isBow=id=>['Shortbow','Longbow','Light Crossbow','Heavy Crossbow','Hand Crossbow'].includes(id);
 function options(c,t,a){const f=feature(c);if(!f||!a?.id||!left(c,t))return [];
 if(f.id==='v-tactician'&&a.id!=='unarmed')return ['guard','trip','press'];
 if(f.id==='v-archer'&&isBow(a.id))return ['pin','mist','mark'];
 if(f.id==='Eldritch Knight'&&t.bound===a.id&&!t.runeUsed)return ['rune'];
 return []}
 function bind(c,s,t,a){if(feature(c)?.id!=='Eldritch Knight'||!a?.id||a.id==='unarmed'||!s.restOpen||t.bound===a.id)return false;t.bound=a.id;return true}
 const dc=(c,a)=>8+M.proficiency(c)+(a==='rune'?Math.floor((c.scores[3]-10)/2):['pin','mist','mark'].includes(a)?Math.floor((c.scores[1]-10)/2):Math.max(Math.floor((c.scores[0]-10)/2),Math.floor((c.scores[1]-10)/2)));
 async function take(roll,d,n,name){const x=await roll(d,n,name);return Array.isArray(x)&&x.length===n&&x.every(v=>Number.isInteger(v)&&v>=1&&v<=d)?x:null}
 async function prepare(c,t,a,key,out,saveBonus,roll){if(!key||!out.hit)return {damage:0};if(!options(c,t,a).includes(key))return null;const f=feature(c);if(!Number.isInteger(saveBonus))return null;
 const x=await take(roll,f.die,out.critical&&key!=='guard'?2:1,maneuvers[key]+' · Zar');if(!x)return null;
 const value=x.reduce((a,b)=>a+b,0);let effect=null;
 if(['trip','press','pin','mist'].includes(key)){const r=await take(roll,20,1,maneuvers[key]+' · Kurtulma');if(!r)return null;if(r[0]+saveBonus<dc(c,key))effect=({trip:'Yere düşmüş',press:'Saldırı dezavantajı',pin:'Kısıtlanmış',mist:'Kör'})[key]}
 if(key==='mark')effect='Saldırı avantajı';
 return {key,damage:key==='guard'?0:value,guard:key==='guard'?value:0,effect,note:maneuvers[key],dc:dc(c,key)};
 }
 function commit(c,s,t,a,p){if(!p?.key)return true;if(!options(c,t,a).includes(p.key))return false;t.used++;if(p.key==='rune')t.runeUsed=true;if(p.guard){t.guard=Math.max(t.guard,p.guard);t.guardTurns=1}if(p.effect)s.target.effects=S.add(s.target.effects,{label:p.effect,spell:'fighter-'+p.key,note:p.note+' · bir hedef turu (konum ZE kontrolünde)',source:'self',turns:1,dc:p.dc});return true}
 function incoming(t,n,attack){if(!attack||!t.guard||n<=0)return n;const cut=Math.min(n,t.guard);t.guard=0;t.guardTurns=0;return n-cut}
 function next(c,s,t,max){t.runeUsed=false;t.cantripUsed=false;t.guardTurns=0;t.guard=0;const f=feature(c);if(f?.id!=='Champion')return 0;if(f.level>=10)t.heroic=true;if(f.level>=18&&s.hp>0&&s.hp<=Math.floor(max/2)&&!s.effects?.some(e=>e.label==='İyileşme engeli')){const gain=Math.min(max-s.hp,Math.max(0,5+Math.floor((c.scores[2]-10)/2)));s.hp+=gain;return gain}return 0}
 function rest(c,t,long){t.used=0;t.guard=0;t.guardTurns=0;t.runeUsed=false;t.cantripUsed=false;if(long)t.heroic=false}
 function cantrip(c,s,t,entry,self){const f=feature(c);return f?.id==='Eldritch Knight'&&f.level>=7&&!t.cantripUsed&&entry?.v?.class==='Fighter'&&entry.d?.level===0&&!/reaction|tepki|bonus/i.test(entry.d.time||'')&&s.attackLeft>0}
 function useCantrip(s,t){if(s.attackLeft<1||t.cantripUsed)return false;s.attackLeft--;t.cantripUsed=true;return true}
 function heroic(c,t){if(feature(c)?.id!=='Champion'||!t.heroic)return false;t.heroic=false;return true}
 async function heroicRoll(c,t,die,values,roller,enabled){if(!enabled||!t.heroic||!values)return values;const r=await take(roller,die,1,'Kahramanlık ilhamı · Tekrar');if(!r)return null;const a=[...values];a[0]=r[0];heroic(c,t);return a}
 return {heroicRoll,feature,state,left,options,bind,prepare,commit,incoming,next,rest,cantrip,useCantrip,heroic,maneuvers,isBow};
};
const FighterRules=typeof Multiclass!=='undefined'?buildFighterRules(Multiclass,SpellCombat):null;
if(typeof module!=='undefined')module.exports=buildFighterRules;

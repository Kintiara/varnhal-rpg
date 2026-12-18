'use strict';
// Advanced level rules. Original designs use independent, explicitly limited resources.
const buildLevelFeatures=function buildLevelFeatures(M,B,S,data){
 const byId=new Map(data.map(x=>[x.id,x])),active=new Set(['guard','temp','blast','restore','heal','healres','check','choiceResist']),passive=new Set(['hit','spell','resist','immune']);
 const types=['Asit','Ateş','Soğuk','Yıldırım','Zehir','Nekrotik','Işınım','Psişik','Kuvvet','Gök gürültüsü','Ezici','Kesici','Delici'];
 const mod=n=>Math.floor((n-10)/2),ability={Barbarian:0,Bard:5,Cleric:4,Druid:4,Fighter:0,Monk:4,Paladin:5,Ranger:4,Rogue:1,Sorcerer:5,Warlock:5,Wizard:3};
 const unlocked=(c)=>{const levels=M.read(c);return data.filter(f=>levels[f.cl]?.subclass===f.sub&&levels[f.cl].level>=f.level)};
 const status=f=>f.rule[0]==='linked'?'linked':f.rule[0]==='manual'?'manual':f.rule[0]==='tactics'?'tactics':f.rule[0]==='configured'?'configured':'new';
 const features=c=>unlocked(c).filter(f=>active.has(f.rule[0])||passive.has(f.rule[0]));
 const permitted=(c,f)=>f.cl!=='Paladin'||f.rule[0]!=='restore'||f.rule[1]!=='channel'||typeof OathRules==='undefined'||OathRules.channelAllowed(c);
 const rows=c=>features(c).filter(f=>permitted(c,f));
 function state(c,old){const out={};for(const f of features(c)){const o=old?.[f.id]||{};out[f.id]={used:o.used===true,turn:o.turn===true,guard:Number.isInteger(o.guard)?Math.max(0,Math.min(30,o.guard)):0,turns:o.turns===1||o.turns===2?o.turns:0,element:types.includes(o.element)?o.element:''}}return out}
 function resource(c,s,key){return B.resources(c).find(r=>r.key===key)}
 const cadence=f=>f.rule.at(-1)==='s'?'short':'long';
 const stats=(c,f)=>({level:M.classLevel(c,f.cl),mod:mod(c.scores[ability[f.cl]]),dc:8+M.proficiency(c)+mod(c.scores[ability[f.cl]])});
 function can(c,s,t,id,ctx={}){const f=rows(c).find(x=>x.id===id),p=t[id];if(!f||!p||!active.has(f.rule[0])||s.hp<=0)return false;const [k,a,b]=f.rule;
 if(k==='choiceResist')return ctx.approved===true&&!p.element&&types.includes(ctx.element)&&(f.sub!=='Fiend Patron'||ctx.element!=='Kuvvet')&&(s.styleOpen||s.restOpen);
 if(k==='check')return ctx.approved===true&&Number.isInteger(ctx.checkBonus)&&Number.isInteger(ctx.checkDC);
 if(k==='healres')return s.bonus&&s.hp<ctx.maxHP&&B.left(c,s,f.cl+':'+f.rule[3])>0;
 if(p.used)return false;
 if(['guard','temp'].includes(k))return s.bonus&&(k!=='guard'||!Object.values(t).some(x=>x.guard>0));
 if(!s.action&&!s.extra)return false;
 if(k==='restore')return !!resource(c,s,f.cl+':'+a)&&s.spent[f.cl+':'+a]>0;
 if(k==='heal')return s.hp<ctx.maxHP;
 if(k==='blast')return s.target.hp>0&&!s.target.effects.some(e=>e.label==='Sürgünde')&&Number.isInteger(ctx.saveBonus);
 return false}
 async function take(roll,d,n,label){const v=await roll(d,n,label);return Array.isArray(v)&&v.length===n&&v.every(x=>Number.isInteger(x)&&x>=1&&x<=d)?v:null}
 const bonus=s=>{s.bonus=false;s.restOpen=false};
 const sum=a=>a.reduce((n,x)=>n+x,0);
 async function invoke(c,s,t,id,ctx,roll){if(!can(c,s,t,id,ctx))return null;const f=byId.get(id),p=t[id],[k,a,b,idx,condition]=f.rule,st=stats(c,f);let log='',dmg=0,heal=0;
 if(k==='check'){const v=await take(roll,20,1,f.name+' · Kontrol');if(!v)return null;const total=v[0]+ctx.checkBonus+Number(a);return f.name+' · '+total+'/'+ctx.checkDC+' · '+(total>=ctx.checkDC?'Başarılı':'Başarısız')}
 if(k==='choiceResist'){p.element=ctx.element;return f.name+' · '+p.element+' direnci'}
 if(k==='guard'){p.guard=Number(a);p.turns=2;bonus(s);log=p.guard+' siper'}
 if(k==='temp'){s.temp=Math.max(s.temp,Number(a));bonus(s);log=s.temp+' geçici SP'}
 if(k==='restore'){const key=f.cl+':'+a,n=Math.min(Number(b),s.spent[key]);s.spent[key]-=n;B.useAction(s);log=n+' kaynak yenilendi'}
 if(k==='heal'||k==='healres'){const d=k==='healres'?(st.level>=17?12:st.level>=11?10:st.level>=5?8:6):Number(b),n=k==='healres'?1:Number(a),v=await take(roll,d,n,f.name+' · Şifa');if(!v)return null;
 if(k==='healres'){if(!B.spend(c,s,f.cl+':'+f.rule[3]))return null;bonus(s)}else B.useAction(s);
 heal=B.heal(s,ctx.maxHP,Math.max(1,sum(v)+st.mod));log=heal+' SP'}
 if(k==='blast'){const v=await take(roll,20,1,f.name+' · '+['Kuvvet','Çeviklik','Dayanıklılık','Zekâ','Bilgelik','Karizma'][Number(idx)]+' kurtulması');if(!v)return null;const d=await take(roll,Number(b),Number(a),f.name+' · Hasar');if(!d)return null;
 const failed=v[0]+ctx.saveBonus<st.dc;dmg=failed?sum(d):Math.floor(sum(d)/2);B.useAction(s);s.target.hp=Math.max(0,s.target.hp-dmg);
 if(failed&&condition)s.target.effects=S.add(s.target.effects,{label:condition,spell:'advanced-'+id,note:'Bir hedef turu; konum ve özel koşullar ZE takibinde.',source:'self',turns:1,dc:st.dc});log=dmg+' hasar · '+(failed?'Kurtulma başarısız':'Kurtulma başarılı')+(failed&&condition?' · '+condition:'')}
 if(k!=='healres')p.used=true;return f.name+' · '+log}
 function next(t){for(const p of Object.values(t)){p.turn=false;if(p.turns>0)p.turns--;if(!p.turns)p.guard=0}}
 function rest(c,t,long){for(const f of features(c)){const p=t[f.id];if(!p)continue;p.turn=false;p.guard=0;p.turns=0;if(f.rule[0]==='choiceResist')p.element='';if(long||cadence(f)==='short')p.used=false}}
 function resistance(c,t,type){return !!type&&rows(c).some(f=>f.rule[0]==='resist'&&f.rule[1]===type||f.rule[0]==='choiceResist'&&t[f.id]?.element===type)}
 function immunity(c,labels){const immune=rows(c).filter(f=>f.rule[0]==='immune').map(f=>f.rule[1]);if(M.read(c).Druid?.subclass==='Circle of the Land'&&M.classLevel(c,'Druid')>=10)immune.push('Zehirlenmiş');return labels.filter(l=>!immune.includes(l))}
 function incoming(c,t,n,type,attack,alreadyResistant=false){let v=n;if(attack&&v>0){const p=rows(c).map(f=>t[f.id]).find(x=>x?.guard>0);if(p){v=Math.max(0,v-p.guard);p.guard=0;p.turns=0}}if(!alreadyResistant&&resistance(c,t,type))v=Math.floor(v/2);return v}
 // Higher same-subclass hit features replace lower versions; different subclasses may combine.
 async function prepareHit(c,t,ctx,out,roll){const p={damage:0,ids:[],notes:[]};if(!out.hit||!ctx.melee)return p;const chosen=new Map();for(const f of rows(c).filter(f=>f.rule[0]==='hit'))chosen.set(f.sub,f);
 for(const f of chosen.values()){if(t[f.id]?.turn)continue;const v=await take(roll,Number(f.rule[1]),out.critical?2:1,f.name+' · Hasar');if(!v)return null;p.damage+=sum(v);p.ids.push(f.id);p.notes.push(f.name)}return p}
 async function prepareSpell(c,t,d,out,ctx,roll){const p={damage:0,ids:[],notes:[]};if(ctx.self||out.damage<=0)return p;for(const f of rows(c).filter(f=>f.rule[0]==='spell'&&f.cl===ctx.classId&&f.rule[2]===d.damage)){if(t[f.id]?.turn)continue;const v=await take(roll,Number(f.rule[1]),1,f.name+' · Hasar');if(!v)return null;p.damage+=v[0];p.ids.push(f.id);p.notes.push(f.name)}return p}
 function commit(t,p){for(const id of p.ids)if(t[id])t[id].turn=true}
 return {data,byId,unlocked,status,features,rows,state,can,invoke,active,passive,types,next,rest,resistance,immunity,incoming,prepareHit,prepareSpell,commit,cadence};
};
const LevelFeatures=typeof Multiclass!=='undefined'?buildLevelFeatures(Multiclass,MixedCombat,SpellCombat,LevelFeatureData):null;
if(typeof module!=='undefined')module.exports=buildLevelFeatures;

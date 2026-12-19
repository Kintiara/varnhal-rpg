'use strict';
const fs=require('node:fs'),path=require('node:path');
const code=['multiclass-core.js','class-actions.js','spell-combat-v1214.js','paladin-oaths-v1210.js','multiclass-combat-v128.js','level-feature-data-v1215.js','level-features-v1215.js','tactics-v1216.js','combat-rules-v126.js','completion-v1218.js','reactions-v1222.js','encounter-v1223.js','support-magic-v1226.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
new Function(code+`
return (async()=>{
const SM=SupportMagic,C=Completion,B=MixedCombat,E=Encounter,S=SpellCombat;let n=0;const check=(l,v)=>{if(!v)throw Error(l);n++};
const c={class:'Wizard',level:9,scores:[10,14,14,18,10,10],progression:{subclass:'Evoker'},actionState:{hp:30},mixedCombat:{roster:{enemies:3,allies:4}}};
const levels={'Bless':1,'Shield of Faith':1,'Longstrider':1,'Fly':3,'Greater Invisibility':4,'Spare the Dying':0,'Lesser Restoration':2,'Misty Step':2,'Goodberry':1};
const db=Object.fromEntries(Object.entries(levels).map(([id,level])=>[id,{id,tr:id,classes:['Wizard'],level,time:['Shield of Faith','Lesser Restoration','Misty Step'].includes(id)?'Bonus eylem':'Eylem'}]));
let s,t,en,st;const reset=()=>{s=B.state(c,40);t=C.state(c,{},db,3,4);s.completion=t;en=E.state({},3,4);s.encounter=en;t.map=true;st=SM.state({},s,t);s.supportMagic=st};reset();
const cast=(id,keys,slot=levels[id],opts={})=>SM.cast(c,s,t,en,st,db[id],{keys,kind:'regular',slot,...opts});
const has=(k,id)=> (k==='self'?s.effects:t.tokens[k].effects).some(e=>e.spell===id);
const turn=()=>{B.next(s);SM.advance(c,s,t,en,st,1)};
const al=t.tokens;al.ally4.pos=[20,20,0];const before=JSON.stringify({s,st});check('range atomic',cast('Bless',['self','ally4']).error&&JSON.stringify({s,st})===before);
check('bless cap',cast('Bless',['self','ally1','ally2','ally3']).error);check('bless three targets',cast('Bless',['self','ally1','ally2']).log&&s.conc==='Bless'&&has('self','Bless')&&has('ally1','Bless')&&has('ally2','Bless')&&s.regular[0]===1&&!s.action);
check('bless save die',await Reactions.bless(al.ally1,async(d,n)=>Array(n).fill(4))===4);check('bless no die on other ally',await Reactions.bless(al.ally3,async()=>{throw Error('unblessed roll')})===0);
turn();check('shield replaces concentration',cast('Shield of Faith',['ally1']).log&&s.conc==='Shield of Faith'&&!has('ally1','Bless')&&!has('self','Bless')&&C.allyAC(t,'ally1')===al.ally1.ac+2&&!s.bonus);
SM.advance(c,s,t,en,st,100);check('shield expires',!s.conc&&!has('ally1','Shield of Faith')&&C.allyAC(t,'ally1')===al.ally1.ac);
reset();check('longstrider upcast',cast('Longstrider',['self','ally1'],2).log&&C.speed(c,t,'ally1',{}).ground===40&&has('self','Longstrider'));
SM.advance(c,s,t,en,st,599);check('longstrider persists 599',has('ally1','Longstrider'));SM.advance(c,s,t,en,st,1);check('longstrider expires',!has('ally1','Longstrider'));
reset();t.tokens.ally1.pos=[3,4,0];check('fly',cast('Fly',['self','ally1'],4).log&&s.conc==='Fly'&&C.speed(c,t,'ally1',{}).fly===60&&C.speed(c,t,'self',{flight:true}).fly===60);
check('fly movement',C.move(c,s,t,'ally1',[3,4,4],{gmMove:true})?.cost===20);check('self flight movement',C.move(c,s,t,'self',[3,3,5],{flight:true})?.cost===25);
check('rest must land first',SM.airborne(s,t));B.drop(s);SM.sync(c,s,t,en,st,{flight:true});check('fly loss pending on both',t.fallPending===25&&en.falls.ally1.pending&&!has('ally1','Fly'));
reset();check('fly self',cast('Fly',['self']).log);t.tokens.self.pos=[3,3,2];SM.advance(c,s,t,en,st,100);check('flight expiry fall',t.fallPending===10&&!s.conc);
reset();check('invisible ally',cast('Greater Invisibility',['ally1']).log&&CombatRules.flags(t.tokens.ally1.effects.map(x=>x.label)).attacksAgainstDis);
SM.advance(c,s,t,en,st,10);check('invisibility expires',!has('ally1','Greater Invisibility')&&!s.conc);
reset();C.hurtAlly(c,s,t,'ally1',30,'Ezici','');check('spare dying stabilizes',cast('Spare the Dying',['ally1']).log&&t.tokens.ally1.death.stable&&t.tokens.ally1.hp===0&&!s.action);
turn();check('already stable rejected',cast('Spare the Dying',['ally1']).error&&s.action);t.tokens.ally1.death.dead=true;check('dead rejected',cast('Spare the Dying',['ally1']).error);
reset();t.tokens.ally1.effects=[{label:'Kör',spell:'test1',source:'enemy'},{label:'Zehirlenmiş',spell:'test2',source:'enemy'}];check('cleanse invalid atomic',cast('Lesser Restoration',['ally1'],2,{cleanse:'Sağır'}).error&&s.regular[1]===0&&s.bonus);
check('one condition only',cast('Lesser Restoration',['ally1'],2,{cleanse:'Kör'}).log&&t.tokens.ally1.effects.length===1&&t.tokens.ally1.effects[0].label==='Zehirlenmiş'&&!s.bonus);
reset();let old=[...t.tokens.self.pos];check('misty invalid no cost',cast('Misty Step',[],2,{position:[24,24,0]}).error&&s.bonus&&s.regular[1]===0&&t.tokens.self.pos.join()===old.join());
check('misty valid',cast('Misty Step',[],2,{position:[1,3,0]}).log&&t.tokens.self.pos.join()==='1,3,0'&&t.tokens.self.moved===0&&!s.bonus);
reset();check('goodberry ten',cast('Goodberry',[]).log&&SM.count(st)===10);check('eat costs bonus and heals 1',SM.eat(s,t,st,40)&&s.hp===31&&SM.count(st)===9&&!s.bonus);
check('no second berry same turn',!SM.eat(s,t,st,40));const snapshot=JSON.parse(JSON.stringify(st));st=SM.state(snapshot,s,t);check('berries reload',SM.count(st)===9);SM.advance(c,s,t,en,st,600);check('berries survive short rest',SM.count(st)===9);SM.advance(c,s,t,en,st,13800);check('berries expire after 24h',SM.count(st)===0);
reset();t.map=false;check('no-map support needs approval',cast('Bless',['ally1']).error&&s.action);check('approved support works',cast('Bless',['ally1'],1,{approved:true}).log);
reset();check('fly effect recognized on reload',cast('Fly',['self']).log&&S.effects(s.effects).some(e=>e.label==='Uçuyor'));const saved=JSON.parse(JSON.stringify(st));SM.advance(c,s,t,en,st,1);check('saved duration persists',SM.state(saved,s,t).rows[0].turns===100&&st.rows[0].turns===99);
return n;})()
`)().then(n=>console.log(n+' support magic checks passed')).catch(e=>{console.error(e);process.exitCode=1});

'use strict';
const fs=require('node:fs'),path=require('node:path');
const code=['multiclass-core.js','class-actions.js','spell-combat-v1214.js','paladin-oaths-v1210.js','multiclass-combat-v128.js','level-feature-data-v1215.js','level-features-v1215.js','tactics-v1216.js','combat-rules-v126.js','completion-v1218.js','reactions-v1222.js','ally-party-v1227.js','encounter-v1223.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
new Function(code+`
return (async()=>{
 const AP=AllyParty,C=Completion,B=MixedCombat,E=Encounter,S=SpellCombat;let n=0;const check=(l,v)=>{if(!v)throw Error(l);n++};
 const c={class:'Wizard',level:5,scores:[10,14,14,18,10,10],progression:{subclass:'Evoker'},actionState:{hp:20}};
 const d=(id,level,classes,props)=>({id,tr:id,level,classes,range:'60 ft',time:'Eylem',...props});
 const db={'Fire Bolt':d('Fire Bolt',0,['Wizard'],{attack:true,dice:[1,10],damage:'Ateş'}),'Magic Missile':d('Magic Missile',1,['Wizard'],{auto:true,dice:[3,4],damage:'Kuvvet'}),'Hold Person':d('Hold Person',2,['Wizard','Cleric'],{save:4,conc:true,condition:'Felçli',repeatSave:4}),'Bless':d('Bless',1,['Cleric'],{conc:true}),'Shield of Faith':d('Shield of Faith',1,['Cleric'],{conc:true,time:'Bonus eylem'}),'Healing Word':d('Healing Word',1,['Cleric'],{heal:true,dice:[2,4],time:'Bonus eylem'}),'Spare the Dying':d('Spare the Dying',0,['Cleric'],{})};
 const s=B.state(c,40),t=C.state(c,{},db,3,2),en=E.state({},3,2);s.completion=t;s.encounter=en;t.map=true;
 check('custom initializes sheet and slots',E.assignAlly(t,en,'ally1','custom','Arven')&&en.allies.ally1.sheet.class==='Wizard'&&t.tokens.ally1.name==='Arven');
 check('independent second character',E.assignAlly(t,en,'ally2','custom','Mira')&&en.allies.ally2.regular!==en.allies.ally1.regular);
 check('character sheet configure cleric',AP.configure(s,t,en,'ally2',{class:'Cleric',level:5,scores:[10,12,14,10,18,12],max:34,ac:16,speed:35,weapon:'staff',spells:['Bless','Shield of Faith','Healing Word','Spare the Dying','Magic Missile']},db)&&t.tokens.ally2.max===34&&t.tokens.ally2.ac===16&&en.allies.ally2.sheet.spells.length===4);
 check('different individual saves',AP.saving(en.allies.ally2.sheet,4)===7&&AP.saving(en.allies.ally2.sheet,2)===2);
 const roll=async(d,n)=>Array(n).fill(d===20?10:Math.min(d,3)),ctx={turnOK:true,maxHP:40,selfAC:14,selfSaves:[0,0,0,0,0,0],enemyAC:()=>13,enemySave:()=>0,allySave:()=>0,damage:(i,n)=>n,approved:true};
 const cast=(k,id,target,slot=1,extra={})=>AP.cast(c,s,t,en,k,db[id],{...ctx,target,kind:slot?'regular':'cantrip',slot,...extra},roll);
 const own=s.regular.slice(),before=s.targets[0].hp;
 check('wizard damages enemy with own slot', (await cast('ally1','Magic Missile','enemy0')).out.damage===12&&s.targets[0].hp===before-12&&en.allies.ally1.regular[0]===1&&s.regular.join()===own.join()&&en.allies.ally1.acted);
 check('same ally action cannot repeat',(await cast('ally1','Magic Missile','enemy0')).error&&en.allies.ally1.regular[0]===1);
 const hp=s.hp;check('cleric heal own bonus slot',(await cast('ally2','Healing Word','self')).out.heal===10&&s.hp===hp+10&&en.allies.ally2.bonusUsed&&en.allies.ally2.regular[0]===1&&!en.allies.ally2.acted&&s.bonus);
 check('cleric action remains available',(await cast('ally2','Bless','ally1')).log&&en.allies.ally2.conc==='Bless'&&t.tokens.ally1.effects.some(e=>e.spell==='Bless'&&e.source==='ally'&&e.casterKey==='ally2'));
 check('player dropping concentration does not remove ally magic',B.drop(s)===undefined&&t.tokens.ally1.effects.some(e=>e.spell==='Bless'));
 const saved=JSON.parse(JSON.stringify({t,en}));check('source identity retained by saved-effect sanitizer',S.effects(saved.t.tokens.ally1.effects)[0].casterKey==='ally2'&&E.state(saved.en,3,2).allies.ally2.regular[0]===2);
 const temp=t.tokens.ally2.temp=12;C.hurtAlly(c,s,t,'ally2',6,'Ezici','');check('damage absorbed by temp still triggers concentration',t.tokens.ally2.hp===34&&t.tokens.ally2.temp===6&&en.allies.ally2.pending===10);
 const res=await AP.concentration(s,t,en,'ally2',async(d,n)=>Array(n).fill(1));check('failed concentration removes effects only from ally caster',!res.pass&&!en.allies.ally2.conc&&!t.tokens.ally1.effects.some(e=>e.spell==='Bless'));
 E.nextAlly(t,en,'ally2');check('bonus action resets',!en.allies.ally2.bonusUsed&&!en.allies.ally2.acted);
 check('shield of faith works on player',(await cast('ally2','Shield of Faith','self')).log&&s.effects.some(e=>e.label==='İnanç kalkanı'&&e.casterKey==='ally2'));
 AP.drop(s,t,en,'ally2');check('explicit drop clears player effect',!s.effects.some(e=>e.spell==='Shield of Faith'));
 E.nextAlly(t,en,'ally1');const oldSnapshot=JSON.stringify({s,en});const cancelled=await AP.cast(c,s,t,en,'ally1',db['Magic Missile'],{...ctx,target:'enemy0',slot:1,kind:'regular'},async()=>null);check('cancel never consumes slots or actions',cancelled===null&&JSON.stringify({s,en})===oldSnapshot);
 t.tokens.enemy0.pos=[24,24,0];check('out-of-range cast rejected',(await cast('ally1','Magic Missile','enemy0')).error&&!en.allies.ally1.acted);t.tokens.enemy0.pos=[5,3,0];
 check('automatic caster plan chooses spell',!!AP.auto(s,t,en,'ally1',db,ctx));
 AP.rest(s,t,en,'ally2',true);check('long rest restores only ally slot pool',en.allies.ally2.regular.every(x=>x===0)&&en.allies.ally1.regular[0]===1);
 // Pending concentration and durations belong to the individual caster and survive save/load.
 E.nextAlly(t,en,'ally1');check('wizard concentration hold', (await cast('ally1','Hold Person','enemy0',2)).out.effect.label==='Felçli'&&en.allies.ally1.conc==='Hold Person');
 for(let i=0;i<10;i++)E.nextAlly(t,en,'ally1');AP.sync(s,t,en);check('caster expiry clears effect',!en.allies.ally1.conc&&!s.targets[0].effects.some(x=>x.spell==='Hold Person'));
 return n;
})()
`)().then(n=>console.log(n+' independent ally sheet and spell checks passed')).catch(e=>{console.error(e);process.exitCode=1});

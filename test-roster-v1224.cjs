'use strict';
const fs=require('node:fs'),path=require('node:path');
const code=['multiclass-core.js','class-actions.js','spell-combat-v1214.js','paladin-oaths-v1210.js','multiclass-combat-v128.js','level-feature-data-v1215.js','level-features-v1215.js','tactics-v1216.js','combat-rules-v126.js','completion-v1218.js','reactions-v1222.js','encounter-v1223.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
new Function(code+`
return (async()=>{
const E=Encounter,C=Completion,B=MixedCombat,R=Reactions;let n=0;const check=(label,ok)=>{if(!ok)throw Error(label);n++};
const c={class:'Wizard',level:6,scores:[10,14,14,18,10,10],progression:{subclass:'Evoker'},actionState:{hp:22},mixedCombat:{roster:{enemies:6,allies:4}}};
const db={Fireball:{id:'Fireball',level:3,range:'150 ft',area:'Küre · 20 ft yarıçap',classes:['Wizard'],save:1,half:true,dice:[8,6]},'Hold Person':{id:'Hold Person',level:2,range:'60 ft',classes:['Wizard'],save:4,conc:true}};
let s=B.state(c,38),t=C.state(c,{},db,6,4),e=E.state({},6,4),r=R.state({},db,6);t.map=true;s.completion=t;
check('roster dimensions',s.targets.length===6&&C.allyKeys(t).length===4&&e.rows.length===6&&r.enemyConc.length===6);
check('new tokens unique',new Set(Object.values(t.tokens).map(a=>a.pos.join(','))).size===Object.keys(t.tokens).length);
check('13 original opponent profiles',Object.keys(E.profiles).length===13);
check('new foe type with HP',E.assign(e,5,'juggernaut')&&E.profile(e,5).hp===90&&E.profile(e,5).speed===20);
B.selectTarget(s,5);B.resetTarget(s,90);s.target.hp=71;check('custom max HP survives serialization',B.state({...c,mixedCombat:JSON.parse(JSON.stringify(s))},38).targets[5].max===90&&B.state({...c,mixedCombat:JSON.parse(JSON.stringify(s))},38).target.hp===71);
check('sixth status caster identity',SpellCombat.effects([{label:'Felçli',spell:'Hold Person',source:'enemy',caster:5,conc:true}])[0].caster===5);
const effects=()=>[{label:'Felçli',spell:'Hold Person',source:'enemy',caster:5,conc:true}];t.tokens.ally4.effects=effects();s.effects=effects();r.enemyConc[5]='Hold Person';R.stopConc(s,r,5);check('sixth caster concentration clears fourth ally and player',!s.effects.length&&!t.tokens.ally4.effects.length);
check('sixth foe reaction event accepted',R.declare(s,r,db['Hold Person'],{source:5,slot:2,visible:true,approved:true,distance:30})&&r.event.source===5);
check('valid event restored',R.state(r,db,6).event.source===5&&R.state(r,db,3).event===null);r.event=null;
check('fourth ally profile sets own name, HP, AC, speed',E.assignAlly(t,e,'ally4','guard','Aksel')&&t.tokens.ally4.name==='Aksel'&&t.tokens.ally4.max===38&&t.tokens.ally4.ac===16&&t.tokens.ally4.speed===30);
C.syncDragon(s,t);check('sixth token reflects actual HP',t.tokens.enemy5.hp===71&&t.tokens.enemy5.max===90);
// Verify all actors can be included in the automatic shape, when inside geometry.
t.tokens.enemy5.pos=[5,5,0];t.tokens.ally4.pos=[4,4,0];const ids=E.areaTargets(s,t,db.Fireball,'self',[5,4,0]);check('expanded shape reaches sixth foe/fourth ally',ids.includes('ally4')&&ids.includes('enemy5'));
check('ally healing supports extra target',C.healCreature(s,t,'ally4',38,5)===0);t.tokens.ally4.hp=10;check('healing extra ally clamps HP',C.healCreature(s,t,'ally4',38,50)===28&&t.tokens.ally4.hp===38);
const dice=async(d,n)=>Array(n).fill(d===20?16:4),ctx={maxHP:38,turnOK:true,ac:i=>13,damage:(i,v)=>v};
// No attack or movement committed if canceled. Isolate one target and force closing distance.
for(let i=0;i<5;i++)s.targets[i].hp=0;C.syncDragon(s,t);t.tokens.ally4.pos=[1,1,0];t.tokens.enemy5.pos=[6,1,0];const old=t.tokens.ally4.pos.join(),hp=s.targets[5].hp;
check('ally plan movement and attack',E.allyPlan(s,t,e,'ally4',ctx).move?.cost>0);
check('canceled dice preserves hp/position/action',await E.allyAct(c,s,t,e,'ally4',ctx,async()=>null)===null&&s.targets[5].hp===hp&&t.tokens.ally4.pos.join()===old&&!e.allies.ally4.acted);
const a=await E.allyAct(c,s,t,e,'ally4',ctx,dice);check('independent attack, move, action and actual damage',a.kind==='attack'&&a.damage===7&&s.targets[5].hp===hp-7&&e.allies.ally4.acted&&s.action&&s.reaction);
check('double action prohibited',await E.allyAct(c,s,t,e,'ally4',ctx,dice)===null);E.nextAlly(t,e,'ally4');check('turn resets action and movement',!e.allies.ally4.acted&&t.tokens.ally4.moved===0&&e.allies.ally4.turn===2);
check('out of turn prohibited',!E.canAllyAct(s,t,e,'ally4',false));t.tokens.ally4.effects=[{label:'Felçli'}];check('incapacitated ally cannot act',!E.canAllyAct(s,t,e,'ally4'));t.tokens.ally4.effects=[];
// Medic prioritizes critically wounded allies and uses its finite resource.
E.assignAlly(t,e,'ally3','medic','Lira');t.tokens.ally3.pos=[3,4,0];t.tokens.ally4.pos=[4,4,0];t.tokens.ally4.hp=4;let q=await E.allyAct(c,s,t,e,'ally3',ctx,dice);check('medic heals wounded ally only',q.kind==='heal'&&q.target==='ally4'&&q.healed===7&&t.tokens.ally4.hp===11&&e.allies.ally3.heals===2);
E.nextAlly(t,e,'ally3');check('medic resource retained across turn',e.allies.ally3.heals===2);
// Falling four allies; fifth creature is the player. Range and landing independently tracked.
for(const [j,k] of C.allyKeys(t).entries()){t.tokens[k].pos=[2+j,2,10];E.markFall(t,e,k)}check('five Feather Fall targets including self',E.falling(t,e,true).length===5);E.commitFeather(t,e,C.allyKeys(t));check('all four safely descend',C.allyKeys(t).every(k=>t.tokens[k].pos[2]===0&&!e.falls[k].pending));
// Weapon-only foe can choose wounded nearest ally when opt-in, no player reaction or HP used.
t.tokens.enemy5.pos=[15,15,0];t.tokens.ally4.pos=[15,16,0];t.tokens.ally4.hp=38;t.tokens.self.pos=[3,3,0];let pick=E.weaponTarget(s,t,e,5,{turnOK:true});check('chooses nearby ally',pick?.target==='ally4');const player=s.hp;let h=await E.hitAlly(c,s,t,e,5,pick,{turnOK:true,landType:''},dice);check('attack applies to ally not player',h.hit&&t.tokens.ally4.hp<38&&s.hp===player&&s.reaction&&e.rows[5].acted);
return n;
})()
`)().then(n=>console.log(n+' expanded roster rule checks passed')).catch(e=>{console.error(e);process.exitCode=1});

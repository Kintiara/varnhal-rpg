'use strict';
const fs=require('node:fs'),path=require('node:path');
const code=['multiclass-core.js','class-actions.js','spell-combat-v1214.js','paladin-oaths-v1210.js','multiclass-combat-v128.js','level-feature-data-v1215.js','level-features-v1215.js','tactics-v1216.js','combat-rules-v126.js','completion-v1218.js','reactions-v1222.js','encounter-v1223.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
new Function(code+`
return (async()=>{
const E=Encounter,C=Completion,B=MixedCombat,R=Reactions;let count=0;const check=(label,ok)=>{if(!ok)throw Error(label);count++};
const spell=(id,level,range,area,more={})=>({id,tr:id,classes:['Wizard'],level,range,area,time:'Eylem',...more});
const db={'Fire Bolt':spell('Fire Bolt',0,'120 ft',null,{attack:true,dice:[1,10]}),'Ray of Frost':spell('Ray of Frost',0,'60 ft',null,{attack:true,dice:[1,8]}),'Magic Missile':spell('Magic Missile',1,'120 ft',null,{auto:true,dice:[3,4]}),'Hold Person':spell('Hold Person',2,'60 ft',null,{save:4,conc:true}),'Fireball':spell('Fireball',3,'150 ft','Küre · 20 ft yarıçap',{save:1,half:true,dice:[8,6]})};
const c={class:'Wizard',level:5,scores:[10,12,14,18,10,10],progression:{subclass:'Evoker'},actionState:{hp:30}};
const s=B.state(c,32),t=C.state(c,{},db);t.map=true;const e=E.state({}),r=R.state({},db);e.rows[0].profile='ember';
check('migrate manual default',e.rows[1].profile==='manual'&&e.rows[1].turn===1);
check('slot budget',E.remaining(e,r,0,1)===4&&E.remaining(e,r,0,3)===2&&E.remaining(e,r,0,0)===Infinity);
check('invalid spell cannot cast',!E.canCast(s,e,r,0,db['Hold Person'],2));
check('cantrip slot must zero',!E.canCast(s,e,r,0,db['Fire Bolt'],1)&&E.canCast(s,e,r,0,db['Fire Bolt'],0));
check('initiative prohibits enemy out of turn',!E.canCast(s,e,r,0,db.Fireball,3,false));
r.castCounts[0][3]=2;check('no depleted slot',!E.canCast(s,e,r,0,db.Fireball,3));
E.commit(e,0);check('one action and independent enemy state',!E.canAct(s,e,0)&&!e.rows[1].acted);E.next(e,0);check('refresh action not spell slots',E.canAct(s,e,0)&&E.remaining(e,r,0,3)===0);
check('AI avoids friendly fire',E.decision(s,t,e,r,db,0,{visible:true,humanoid:true}).id!=='Fireball');
s.targets[0].effects=[{label:'Felçli'}];check('incapacitated foe cannot act',E.decision(s,t,e,r,db,0,{visible:true}).kind==='none');s.targets[0].effects=[];
E.assign(e,0,'binder');check('hold person requires appropriate target',E.decision(s,t,e,r,db,0,{visible:true,humanoid:true}).id==='Hold Person'&&E.decision(s,t,e,r,db,0,{visible:true,humanoid:false}).id!=='Hold Person');
r.enemyConc[0]='Hold Person';check('does not replace control automatically',E.decision(s,t,e,r,db,0,{visible:true,humanoid:true}).id!=='Hold Person');
const fire=db.Fireball,cone=spell('cone',1,'Kendin','Koni · 15 ft'),line=spell('line',3,'Kendin','Hat · 100 × 5 ft'),sq=spell('square',1,'60 ft','Kare · 20 ft');
let g=E.areaGeometry(t,fire,'self',[5,3,0]);check('sphere center/radius includes own',g.contains([5,3,0])&&g.contains([3,3,0])&&!g.contains([10,3,0]));
check('sphere uses altitude',g.contains([5,3,4])&&!g.contains([5,3,5]));
g=E.areaGeometry(t,cone,'self',[6,3,0]);check('cone direction and width',g.contains([5,3,0])&&!g.contains([2,3,0])&&!g.contains([4,5,0])&&!g.contains([7,3,0]));
g=E.areaGeometry(t,line,'self',[7,3,0]);check('line width',g.contains([12,3,0])&&!g.contains([12,4,0])&&!g.contains([3,3,0]));
g=E.areaGeometry(t,sq,'self',[5,3,0]);check('square four grid cells per axis',g.contains([3,1,0])&&g.contains([6,4,0])&&!g.contains([7,3,0])&&!g.contains([4,3,1]));
check('complex geometry recognizes four centers',E.areaSpec(spell('meteors',9,'1 mil','4 × küre · 40 ft yarıçap')).count===4);
check('invalid aim',!E.areaGeometry(t,cone,'self',[3,3,0])&&!E.areaGeometry(t,sq,'self',[24,24,0]));
t.terrain['4,3']='wall';check('wall blocks area center',!E.areaGeometry(t,fire,'self',[5,3,0]));delete t.terrain['4,3'];
E.assign(e,0,'raider');t.tokens.enemy0.pos=[10,3,0];t.terrain['9,3']='wall';const move=E.movement(c,s,t,e,0,5);check('path finds reachable nearer tile and avoids walls',move&&move.cost<=30&&C.dist(move.pos,t.tokens.self.pos)<35&&C.placeable(t,move.pos,['enemy0']));
s.targets[0].effects=[{label:'Kısıtlanmış'}];check('restrained cannot move',E.movement(c,s,t,e,0,5)===null);s.targets[0].effects=[];
t.tokens.ally1.pos=[3,4,24];t.tokens.ally2.pos=[4,3,10];check('ally drops declared',E.markFall(t,e,'ally1')&&E.markFall(t,e,'ally2'));check('60ft radius excludes too high ally',E.falling(t,e,false).join()==='ally2');E.commitFeather(t,e,['ally2']);check('ally lands at 50ft unharmed',t.tokens.ally2.pos[2]===0&&t.tokens.ally2.hp===30&&!e.falls.ally2.pending);
t.tokens.ally1.pos=[3,4,12];check('falling ally at radius now eligible',E.falling(t,e,false).join()==='ally1');E.commitFeather(t,e,['ally1']);check('60ft safe landing',!e.falls.ally1.pending&&t.tokens.ally1.hp===30);
t.tokens.ally2.pos=[4,3,4];E.markFall(t,e,'ally2');check('cancel falling dice preserves position',await E.fallAlly(c,s,t,e,'ally2',async()=>null)===null&&e.falls.ally2.pending&&t.tokens.ally2.pos[2]===4);check('normal fall applies two dice',await E.fallAlly(c,s,t,e,'ally2',async(d,n)=>Array(n).fill(4))===8&&t.tokens.ally2.hp===22&&!e.falls.ally2.pending&&t.tokens.ally2.effects.some(x=>x.label==='Yere düşmüş'));
check('saved state sanitization',E.state({rows:[{profile:'invalid',turn:-20}],falls:{ally1:{pending:true,feather:999}}}).rows[0].profile==='manual');
return count;
})()
`)().then(n=>console.log(n+' encounter rule checks passed')).catch(e=>{console.error(e);process.exitCode=1});

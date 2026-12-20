'use strict';
// Independent rule/invariant tests for the ten promoted Barbar/Bard milestones.
const fs=require('node:fs'),path=require('node:path');
const files=['multiclass-core.js','class-actions.js','spell-combat-v1214.js','paladin-oaths-v1210.js','multiclass-combat-v128.js','barbarian-features-v1213.js','remaining-features-v1214.js','level-feature-data-v1215.js','level-features-v1215.js','completion-v1218.js'];
const code=files.map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
new Function(code+`
return (async()=>{
const M=Multiclass,B=MixedCombat,S=SpellCombat,R=BarbarianRules,Q=RemainingRules,C=Completion,L=LevelFeatures;
const ids=['Berserker:3','Berserker:6','Berserker:14','v-beast:3','v-chaos:3','v-colossus:3','College of Lore:3','v-banner:3','v-blade:3','v-glamour:3'];let n=0;
const check=(label,value)=>{if(!value)throw Error(label);n++};
const mk=(cl,sub,level)=>{const c={class:cl,level,scores:[18,14,16,10,12,18],progression:{subclass:sub},actionState:{hp:40}},s=B.state(c,100),t=C.state(c,{},{});t.map=true;return [c,s,t,R.state(c),Q.state(c)]};
const low=async(d,k)=>Array(k).fill(1),roll=async(d,k)=>Array(k).fill(d===20?15:4),cancel=async()=>null,hit={hit:true,critical:false},crit={hit:true,critical:true},ctx={strength:true,maxHP:100,form:'wolf',saveBonus:-10,pushApproved:true,heavy:false};
let a,s,t,r,q,p;
for(const id of ids)check(id+' promoted',L.data.find(x=>x.id===id)?.rule[0]==='tactics');
check('linked count does not regress',L.data.filter(x=>x.rule[0]==='linked').length<=66);
check('no manual',!L.data.some(x=>x.rule[0]==='manual'));
[a,s,t,r,q]=mk('Barbarian','Berserker',6);
s.effects=[{label:'Korkmuş'},{label:'Büyülenmiş'},{label:'Kör'}];s.manual=['Korkmuş','Yere düşmüş'];
await R.start(a,s,r,ctx,roll);R.status(a,s,r);check('Mindless removes existing conditions',s.effects.length===1&&s.effects[0].label==='Kör'&&s.manual.join()==='Yere düşmüş');
check('Mindless blocks fresh fear/charm',R.conditionList(a,r,['Korkmuş','Büyülenmiş','Kör']).join()==='Kör');
R.setReckless(a,r);p=await R.prepare(a,s,r,ctx,crit,roll);
check('Frenzy doubles dice not flat rage',p.damage===18&&p.frenzy);R.commit(s,r,p);check('Frenzy once per turn',(await R.prepare(a,s,r,ctx,hit,roll)).damage===2);
R.stop(r);check('immunity ends',R.conditionList(a,r,['Korkmuş']).length===1);
[a,s,t,r,q]=mk('Barbarian','Berserker',14);
const rows=[{index:0,distance:10,bonus:-10},{index:1,distance:30,bonus:20},{index:2,distance:35,bonus:-10}];
let calls=0;
check('cancel second save atomic',await R.frightenArea(a,s,r,rows,async(d,k)=>++calls===2?null:[1])===null&&!r.frightUsed&&s.bonus&&s.targets.every(t=>!t.effects.length));
p=await R.frightenArea(a,s,r,rows,low);check('area range and separate saves',p.length===2&&p[0].failed&&!p[1].failed&&s.targets[2].effects.length===0);
check('saved repeat effect',S.effects(s.targets[0].effects)[0].repeatSave===4&&s.targets[0].effects[0].turns===10);
const after=await S.endTurn(s.targets[0].effects,{saves:[0,0,0,0,-10]},low);check('failure decrements',after.effects[0].turns===9);
check('successful Wisdom save ends effect',(await S.endTurn(after.effects,{saves:[0,0,0,0,30]},low)).effects.length===0);
check('GM voluntary movement obeys fright',C.move(a,s,t,'enemy0',[4,2,0],{gmMove:true})===null);
check('GM setup is separate',C.move(a,s,t,'enemy0',[4,2,0],{setup:true})?.cost===0);
B.next(s);await R.frightenArea(a,s,r,rows,low);check('repeat uses Rage',s.spent['Barbarian:rage']===1);
R.rest(r,true);check('long rest restores',!r.frightUsed);
for(const form of ['wolf','bear','hawk']){[a,s,t,r,q]=mk('Barbarian','v-beast',5);await R.start(a,s,r,{...ctx,form},roll);check('beast '+form,form==='wolf'?(await R.prepare(a,s,r,ctx,hit,roll)).damage===6:form==='bear'?s.temp===8:C.speed(a,t,'self',{baseSpeed:30,rageMove:R.move(r)}).ground===50)}
for(let i=1;i<=6;i++){[a,s,t,r,q]=mk('Barbarian','v-chaos',5);await R.start(a,s,r,ctx,async()=>[i]);let v=await R.prepare(a,s,r,ctx,hit,roll);const good=i===1?R.move(r)===10:i===2?r.guard===5:i===3?v.effect==='İtildi':i===4?s.temp===5:i===5?v.damage===6:s.hp===42;check('rune '+i,good)}
[a,s,t,r,q]=mk('Barbarian','v-colossus',3);await R.start(a,s,r,ctx,roll);check('capacity doubles',R.carrying(a,r)===540&&C.reach(a,t,5,{rage:true})===10);
t.tokens.enemy0.pos=[5,5,0];C.terrain(t,[7,7,0],'wall');check('push stops at barrier',C.push(t,0,10)===5&&t.tokens.enemy0.pos.join()==='6,6,0');check('push cannot enter wall',C.push(t,0,10)===0);R.stop(r);check('capacity and reach restore',R.carrying(a,r)===270&&C.reach(a,t,5,{rage:false})===5);
[a,s,t,r,q]=mk('Bard','College of Lore',6);const cut={visible:true,distance:60,total:18,dc:16};
check('60 ft limit',Q.canCut(a,s,cut)&&!Q.canCut(a,s,{...cut,distance:65})&&!Q.canCut(a,s,{...cut,visible:false})&&!Q.canCut(a,s,{...cut,total:10}));
check('cancel Cutting Words atomic',await Q.cutting(a,s,q,cut,cancel)===null&&s.reaction&&!s.spent['Bard:inspiration']);
p=await Q.cutting(a,s,q,cut,roll);check('Cutting Words reaction and resource',p.total===14&&!p.success&&!s.reaction&&s.spent['Bard:inspiration']===1);
check('cannot reuse Reaction',!Q.canCut(a,s,cut));B.next(s);check('damage-cutting respects distance',await Q.incoming(a,s,q,10,{lore:true,visible:true,distance:65},roll)===10&&s.reaction);
check('damage rolls reduced',await Q.incoming(a,s,q,10,{lore:true,visible:true,distance:60},roll)===6&&!s.reaction);
[a,s,t,r,q]=mk('Bard','v-banner',3);t.tokens.ally2.pos=[24,24,0];check('support range',C.supportTargets(t,['ally1','ally2']).join()==='ally1');
check('support temp not stacking',C.grantSupport(t,['ally1'],6).length===1&&C.grantSupport(t,['ally1'],4).length===1&&t.tokens.ally1.temp===6);
check('support temp absorbs real damage',C.hurtAlly(a,s,t,'ally1',8,'Ateş','')===8&&t.tokens.ally1.hp===28&&t.tokens.ally1.temp===0);
[a,s,t,r,q]=mk('Bard','v-blade',3);p=await Q.prepareAttack(a,s,q,{blade:true,bladeOption:'sweep',bladeTarget:1},hit,roll);
check('sweep allocates independent damage',p.damage===4&&p.bladeSweep.i===1&&p.bladeSweep.damage===4&&!p.guard);Q.commitAttack(a,s,q,p);
check('blade once and inspiration cost',s.spent['Bard:inspiration']===1&&(await Q.prepareAttack(a,s,q,{blade:true},hit,roll)).damage===0);
[a,s,t,r,q]=mk('Bard','v-glamour',3);
check('early safe movement costs action and inspiration',C.startGlamour(a,s,t)&&!s.action&&s.spent['Bard:inspiration']===1);
check('too far does not consume move',!C.glamourMove(a,s,t,'ally1',[12,12,0])&&t.glamourLeft===2);
check('two different allies move',C.glamourMove(a,s,t,'ally1',[3,6,0])&&!C.glamourMove(a,s,t,'ally1',[3,7,0])&&C.glamourMove(a,s,t,'ally2',[4,1,0])&&!t.glamourLeft);
return n;
})()`)().then(n=>console.log(n+' integration rule checks; 10/10 milestones covered')).catch(e=>{console.error(e);process.exitCode=1});

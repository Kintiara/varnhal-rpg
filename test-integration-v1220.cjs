'use strict';
// Cleric/Druid rule integration: independent deterministic checks of state and cancellation.
const fs=require('node:fs'),path=require('node:path');
const files=['multiclass-core.js','class-actions.js','spell-combat-v1214.js','paladin-oaths-v1210.js','multiclass-combat-v128.js','remaining-features-v1214.js','level-feature-data-v1215.js','level-features-v1215.js','completion-v1218.js'];
const code=files.map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
new Function(code+`
return (async()=>{
 const M=Multiclass,B=MixedCombat,C=Completion,Q=RemainingRules,S=SpellCombat,L=LevelFeatures;
 const ids=['Life Domain:2','Life Domain:6','Life Domain:17','v-dawn:2','v-archive:2','v-root:2','v-thunder:2','v-mirror:2','v-war:2','v-death:2','v-moon:2','v-spore:2','v-stars:2'];
 let n=0;const check=(k,v)=>{if(!v)throw Error(k);n++};
 const mk=(cl,sub,level)=>{const c={class:cl,level,scores:[14,14,16,16,18,10],progression:{subclass:sub},actionState:{hp:30}},s=B.state(c,100),t=C.state(c,{},{}),q=Q.state(c);t.map=true;return [c,s,t,q]};
 const roll=async(d,k)=>Array(k).fill(Math.min(d,4)),low=async(d,k)=>Array(k).fill(1),cancel=async()=>null;
 for(const id of ids)check(id+' promoted',L.data.find(x=>x.id===id)?.rule[0]==='tactics');
 check('no partial milestones',L.data.filter(x=>x.rule[0]==='linked').length===0);
 let [c,s,t,q]=mk('Cleric','Life Domain',6);t.tokens.ally1.hp=0;t.tokens.ally2.hp=5;
 const snapshot=JSON.stringify({s,t});
 check('pool overflow rejected',C.preserveLife(c,s,t,100,{self:20,ally1:15},true)===null&&JSON.stringify({s,t})===snapshot);
 check('half HP cap rejected',C.preserveLife(c,s,t,100,{ally1:16},true)===null&&JSON.stringify({s,t})===snapshot);
 t.tokens.ally2.pos=[23,23,0];check('range rejected',!C.preserveLife(c,s,t,100,{ally2:5},true)&&s.action&&!s.spent['Cleric:channel']);
 t.tokens.ally2.pos=[4,3,0];let out=C.preserveLife(c,s,t,100,{self:5,ally1:15,ally2:10},true);
 check('split pool revives ally and feeds all three',out.length===3&&s.hp===35&&t.tokens.ally1.hp===15&&t.tokens.ally2.hp===15&&!s.action&&s.spent['Cleric:channel']===1);
 check('blessed heals only for slot with other actual heal',B.blessedHeal(c,s,100,2,4)===4&&B.blessedHeal(c,s,100,0,4)===0&&B.blessedHeal(c,s,100,2,0)===0);
 for(const [sub,id,label] of [['v-dawn','dawn-flare','Aydınlatılmış'],['v-root','root-snare','Kısıtlanmış'],['v-thunder','thunder-echo','İtildi']]){
  [c,s,t,q]=mk('Cleric',sub,2);t.tokens.enemy0.pos=[15,3,0];check(id+' range',!C.channelTarget(t,s,id,true,5));t.tokens.enemy0.pos=[5,3,0];check(id+' view',C.channelTarget(t,s,id,true,5)&&!C.channelTarget(t,s,id,false,5));const old=JSON.stringify(s);
  check(id+' canceled roll atomic',await B.invoke(c,s,id,0,cancel,{maxHP:100})===null&&JSON.stringify(s)===old);
  out=await B.invoke(c,s,id,0,low,{maxHP:100});check(id+' status applied',out.failed&&s.target.effects.some(e=>e.label===label));
 }
 [c,s,t,q]=mk('Cleric','v-thunder',2);check('push blocked by another actor',C.push(t,0,10)===0);t.tokens.enemy1.pos=[6,2,0];check('push real grid',C.push(t,0,10)===10&&t.tokens.enemy0.pos.join()==='7,3,0');
 [c,s,t,q]=mk('Cleric','v-archive',2);out=await B.invoke(c,s,'archive-recall',0,roll,{checkDC:5,checkBonus:4});check('success preserves channel',!s.spent['Cleric:channel']&&out.message.includes('kanal harcanmadı'));
 [c,s,t,q]=mk('Cleric','v-mirror',2);await B.invoke(c,s,'mirror-veil',0,roll);B.damage(s,7,false);check('nonattack does not consume ward',s.ward===2&&s.hp===23);B.damage(s,7,true);check('attack halves once',s.ward===0&&s.hp===20);
 [c,s,t,q]=mk('Cleric','v-war',6);await B.invoke(c,s,'iron-blessing',0,roll);check('unarmed cannot spend',await B.markRoll(c,s,roll,false)===0);B.afterStrike(s,false);check('mark kept',s.warMark===2);check('weapon uses scaling d6',await B.markRoll(c,s,async(d,k)=>[d],true)===6);B.afterStrike(s,true);check('weapon consumes',!s.warMark);
 [c,s,t,q]=mk('Cleric','v-death',6);s.target.hp=0;await B.invoke(c,s,'last-lantern',0,roll);B.next(s);check('same corpse cannot be reused',!B.canUse(c,s,B.availableFeatures(c)[0],100));B.selectTarget(s,1);s.target.hp=0;check('second corpse can be claimed',B.canUse(c,s,B.availableFeatures(c)[0],100));
 for(const [form,ac,speed,temp,die] of [['hunter',13,40,4,8],['guard',15,25,6,6],['scout',12,50,4,4]]){
  [c,s,t,q]=mk('Druid','v-moon',2);check(form+' activation',C.transform(c,s,t,q,form)&&s.temp===temp&&!s.bonus);const f=C.moonForm(c,t,{moon:true});check(form+' stats',f.ac===ac&&C.speed(c,t,'self',{moon:true}).ground===speed&&f.die===die);check(form+' out of reach',await C.moonAttack(c,s,t,{moon:true,ac:10},roll)===null);t.tokens.enemy0.pos=[4,2,0];check(form+' dice cancellation',await C.moonAttack(c,s,t,{moon:true,ac:10},cancel)===null&&s.action);out=await C.moonAttack(c,s,t,{moon:true,ac:5},roll);check(form+' attack',out.hit&&out.damage===6&&!s.action);C.endMoon(s,t,q);check(form+' end',!t.moonOn&&!s.temp&&!q.paths.moon.turns);
 }
 [c,s,t,q]=mk('Druid','v-moon',2);check('no greater form early',!C.transform(c,s,t,q,'hawk'));C.transform(c,s,t,q,'hunter');s.temp=12;C.syncForms(s,t,q);C.endMoon(s,t,q);check('unrelated temp preserved',s.temp===12);
 [c,s,t,q]=mk('Druid','v-spore',2);let ctx={maxHP:100,melee:true,weapon:true};await Q.invoke(c,s,q,'spore',ctx,roll);let p=await Q.prepareAttack(c,s,q,ctx,{hit:true},roll);check('spore bonus',p.damage===4);Q.commitAttack(c,s,q,p);check('spore once per turn',(await Q.prepareAttack(c,s,q,ctx,{hit:true},roll)).damage===0);B.damage(s,4);C.syncForms(s,t,q);s.temp=12;check('unrelated temp does not revive spore',!q.paths.spore.turns&&(await Q.prepareAttack(c,s,q,ctx,{hit:true},roll)).damage===0);
 [c,s,t,q]=mk('Druid','v-stars',2);await Q.invoke(c,s,q,'stars',{profile:'chalice',maxHP:100},roll);check('chalice only slot',await Q.chalice(c,s,q,0,10,roll)===0);check('chalice canceled',await Q.chalice(c,s,q,1,10,cancel)===null);check('chalice actual roll',await Q.chalice(c,s,q,1,10,roll)===8);q.paths.stars.mode='dragon';check('dragon only concentration floor',Q.concentration(c,q,4)===10&&Q.concentration(c,q,18)===18);q.paths.stars.mode='archer';B.next(s);check('archer range',await Q.formAttack(c,s,q,{ac:8,distance:65,visible:true},roll)===null&&s.bonus);check('archer fire',await Q.formAttack(c,s,q,{ac:8,distance:60,visible:true},roll)&&!s.bonus);
 console.log(n+' Cleric/Druid integration checks; 13/13 milestones verified');
})()
`)().catch(e=>{console.error(e);process.exitCode=1});

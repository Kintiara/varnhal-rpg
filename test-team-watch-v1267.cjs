'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
const {B,S,C,E,AP,M,Q,EQ,MS,T,db}=new Function('document','localStorage','window',scripts.join('\n')+'\nreturn {B:MixedCombat,S:SpellCombat,C:Completion,E:Encounter,AP:AllyParty,M:Multiclass,Q:RemainingRules,EQ:Equipment,MS:Mastery,T:Tactics,db:spellData};')({querySelector(){return {addEventListener(){}}},querySelectorAll(){return []},addEventListener(){}},{getItem(){return null},setItem(){}},{addEventListener(){}});
const make=(level=15,cls='Rogue')=>({name:cls,class:cls,level,scores:[10,18,14,14,12,14],species:'İnsan',background:'Asker',progression:{subclass:cls==='Rogue'?'Thief':''},equipment:{items:{Dagger:1},weapon:'Dagger',armor:'',shield:'',grip:'one'}});
let num=0;const check=async(name,fn)=>{try{await fn();num++}catch(e){throw Error(name+': '+e.message,{cause:e})}};
const hit={hit:true,critical:false},crit={...hit,critical:true},ctx={ally:true,eligible:true,weapon:true,melee:true,turnKey:'1:self',ownTurn:true},trace=[],roll=async(d,n,title)=>{trace.push({d,n,title});return Array(n).fill(d===20?15:4)};

(async()=>{
 const setup=()=>{const c=make(7,'Wizard'),s=B.state(c,50),t=C.state(c,{},db,3,2),en=E.state({},3,2);s.completion=t;s.encounter=en;s.remaining=Q.state(c,null);E.assign(en,0,'raider');E.assignAlly(t,en,'ally1','guard');E.assignAlly(t,en,'ally2','scout');t.tokens.ally1.hp=38;t.tokens.ally2.hp=26;return {c,s,t,en}};
 const ctx={approved:true,turnOK:true,bonus:4},hide=(b,k,opts={},r=roll)=>E.npcHide(b.s,b.t,b.en,k,{...ctx,...opts},r),find=(b,k,opts={},r=roll)=>E.findEnemy(b.c,b.s,b.t,b.en,k,0,{...ctx,...opts},r),low=async(d,n)=>Array(n).fill(1),cancel=async()=>null;

 const watch=(b,k='self',o={})=>assert(E.setTeamWatch(b.en,k,{bonus:8,mode:'normal',sense:'sight',range:60,targets:[0],...o}));
 const detect=(b,bonus=9)=>E.teamDetect(b.s,b.t,b.en,bonus);
 const hidden=(b,i=0)=>S.hiddenDC(b.s,b.t,'enemy'+i);
 await check('opt in, sheet score, tie, preservation of magic and actions',async()=>{
  const b=setup();await hide(b,'enemy0');b.s.targets[0].effects.push({spell:'Invisibility',label:'Görünmez'});
  assert.deepEqual(detect(b),[]);watch(b,'self',{bonus:30});assert.deepEqual(detect(b,8),[]);
  assert.deepEqual(detect(b),[{i:0,k:'self',dc:19,score:19}]);assert.equal(hidden(b),null);
  assert(b.s.action&&b.s.bonus&&b.s.reaction&&b.s.targets[0].effects.some(x=>x.spell==='Invisibility'));assert.deepEqual(detect(b),[]);
 });
 await check('multiple targets and strongest eligible observer only',async()=>{
  const b=setup();E.assign(b.en,1,'archer');await hide(b,'enemy0');await hide(b,'enemy1');watch(b);watch(b,'ally1',{bonus:10,targets:[0,1]});watch(b,'ally2',{bonus:12});
  assert.deepEqual(detect(b).map(x=>x.k),['ally2','ally1']);assert(!b.en.allies.ally1.acted&&!b.en.allies.ally2.acted);
 });
 await check('map distance, walls, acute hearing and silence',async()=>{
  const b=setup();await hide(b,'enemy0');b.t.map=true;b.t.tokens.self.pos=[1,1,0];b.t.tokens.enemy0.pos=[4,1,0];b.t.terrain['2,1']='wall';watch(b);assert(!detect(b).length);
  watch(b,'self',{sense:'hearing',range:10});assert(!detect(b).length);watch(b,'self',{sense:'hearing',range:15});
  b.en.scene.sound='silent';assert(!detect(b).length);b.en.scene.sound='noisy';assert(!detect(b).length);b.en.scene.sound='normal';b.s.manual=['Sağır'];assert(!detect(b).length);b.s.manual=['Kör'];assert.equal(detect(b).length,1)
 });
 await check('light only modifies sight and disadvantage does not stack',async()=>{
  const b=setup();await hide(b,'enemy0');watch(b,'self',{mode:'adv'});b.en.scene.light='dark';assert(!detect(b).length);
  b.en.scene.light='dim';b.s.manual=['Kör'];assert(!detect(b).length);b.s.manual=['Zehirlenmiş'];assert.equal(E.teamScore(b.s,b.t,b.en,'self',9),19);assert.equal(detect(b).length,1)
 });
 await check('incapacitated, downed, pending and dead target',async()=>{
  const b=setup();await hide(b,'enemy0');watch(b);b.s.manual=['Etkisiz'];assert(!detect(b).length);b.s.manual=[];b.s.hp=0;assert(!detect(b).length);b.s.hp=10;b.s.reactions={event:{}};assert(!detect(b).length);b.s.reactions.event=null;b.s.targets[0].hp=0;assert(!detect(b).length);
 });
 await check('save normalization, replacement and older saves',()=>{
  const b=setup();watch(b,'ally1',{targets:[0,1]});b.en.scene.light='dim';const save=JSON.parse(JSON.stringify(b.en));save.team.ally1.targets.push(1,9,-1,'0');save.scene.sound='bogus';
  const e=E.state(save,3,2);assert.deepEqual(e.team.ally1.targets,[0,1]);assert.deepEqual(e.scene,{light:'dim',sound:'normal'});assert(!E.setTeamWatch(e,'ally1',{...e.team.ally1,targets:[6]}));
  E.assign(e,0,'archer');assert.deepEqual(e.team.ally1.targets,[1]);E.assignAlly(b.t,e,'ally1','medic');assert.deepEqual(e.team.ally1.targets,[]);assert.deepEqual(E.state().team.self.targets,[])
 });
 await check('custom profile always uses its own sheet',()=>{
  const b=setup(),x=make(7,'Rogue');E.assignAlly(b.t,b.en,'ally1','custom');assert(AP.configure(b.s,b.t,b.en,'ally1',AP.fromCharacter(x,db,40,EQ.stats(x,x.equipment).ac,30),db));watch(b,'ally1',{bonus:30});const expected=10+AP.checkInfo(b.en.allies.ally1.sheet,'skill:Algı').bonus;assert.equal(E.teamScore(b.s,b.t,b.en,'ally1',20),expected)
 });
 await check('shared environment applies to enemy watch too',()=>{
  const b=setup();Q.rogueEffect(b.s,'self','hide',{total:16});const w={bonus:6,mode:'normal',sense:'sight',range:60,targets:['self']};E.setWatch(b.en,0,w);b.en.scene.light='dark';assert.deepEqual(E.passiveDetect(b.s,b.t,b.en),[]);E.setWatch(b.en,0,{...w,sense:'hearing'});assert.equal(E.passiveDetect(b.s,b.t,b.en).length,1)
 });
 console.log(num+' team perception checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});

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

 const night=()=>{const b=setup();b.t.map=true;b.en.scene.light='dark';b.t.tokens.self.pos=[1,1,0];b.t.tokens.enemy0.pos=[5,1,0];return b};
 const put=(b,o={})=>E.putLight(b.t,b.en,{bright:20,outer:40,...o});
 const at=(b,x,y=1,z=0)=>E.lightAt(b.t,b.en,[x,y,z],b.s);
 await check('torch boundary follows current token',()=>{
  const b=night();assert(put(b,{carrier:'self'}));assert.equal(at(b,5),'bright');assert.equal(at(b,6),'dim');assert.equal(at(b,9),'dim');assert.equal(at(b,10),'dark');
  assert(C.move(b.c,b.s,b.t,'self',[2,1,0],{}));assert.equal(at(b,10),'dim');assert.equal(at(b,2,1,9),'dark');
 });
 await check('wall and object stop rays, moving light rechecks origin',()=>{
  const b=night();assert(put(b,{pos:[1,1,0]}));for(const block of ['wall','object']){b.t.terrain['3,1']=block;assert.equal(at(b,5),'dark');assert(!put(b,{pos:[3,1,0]}))}delete b.t.terrain['3,1'];assert.equal(at(b,5),'bright');
 });
 await check('strongest source wins regardless of order, no duplicate carrier',()=>{
  const b=night();assert(put(b,{pos:[1,1,0],bright:0}));assert.equal(at(b,5),'dim');assert(put(b,{carrier:'self'}));assert.equal(at(b,5),'bright');b.en.lights.reverse();assert.equal(at(b,5),'bright');assert(put(b,{carrier:'self',bright:5}));assert.equal(b.en.lights.length,2);assert.equal(at(b,5),'dim');b.t.map=false;assert.equal(at(b,5),'dark');assert(!put(b,{carrier:'ally1'}))
 });
 await check('target lighting governs team detection, not observer lighting',async()=>{
  const b=night();watch(b);await hide(b,'enemy0');assert(put(b,{carrier:'self',bright:5,outer:15}));assert(!detect(b).length);
  assert(put(b,{carrier:'enemy0'}));assert.equal(detect(b).length,1);assert(b.s.action&&b.s.reaction)
 });
 await check('enemy sight compares each concealed character separately',()=>{
  const b=night();b.t.tokens.ally1.pos=[12,1,0];Q.rogueEffect(b.s,'self','hide',{total:17});Q.rogueEffect(b.t.tokens.ally1,'ally1','hide',{total:17});
  assert(E.setWatch(b.en,0,{bonus:7,mode:'normal',sense:'sight',range:60,targets:['self','ally1']}));assert(put(b,{carrier:'ally1'}));assert.deepEqual(E.passiveDetect(b.s,b.t,b.en).map(x=>x.k),['ally1']);assert.equal(S.hiddenDC(b.s,b.t,'self'),17)
 });
 await check('darkvision improves by one step, limited by range, sight and walls',async()=>{
  const b=night();await hide(b,'enemy0');watch(b,'self',{darkvision:15});assert(!detect(b,20).length);watch(b,'self',{darkvision:20});assert(!detect(b,9).length);
  b.t.terrain['3,1']='wall';assert(!detect(b,14).length);delete b.t.terrain['3,1'];b.s.manual=['Kör'];assert(!detect(b,14).length);b.s.manual=[];assert.equal(detect(b,14).length,1)
 });
 await check('dim light + darkvision, hearing and silence remain independent',async()=>{
  const b=night();await hide(b,'enemy0');watch(b,'self',{darkvision:20});assert(put(b,{carrier:'self',bright:5}));assert.equal(detect(b).length,1);
  b.en.scene.sound='silent';watch(b,'self',{sense:'hearing'});assert.equal(E.teamScore(b.s,b.t,b.en,'self',20),null)
 });
 await check('settings reload, invalid radius and actor inputs, replacement cleanup',()=>{
  const b=night();watch(b,'self',{darkvision:60});assert(put(b,{carrier:'enemy0'}));assert(put(b,{carrier:'ally1'}));assert(!put(b,{carrier:'enemy5'}));assert(!put(b,{carrier:'self',outer:15}));assert(!put(b,{pos:[0,0,-1]}));assert(!put(b,{pos:[0,0,25]}));
  const e=E.state(JSON.parse(JSON.stringify(b.en)));assert.equal(e.team.self.darkvision,60);assert.deepEqual(e.lights,b.en.lights);E.assign(e,0,'archer');E.assignAlly(b.t,e,'ally1','guard');assert.equal(e.lights.length,0);assert.deepEqual(E.state({}).lights,[])
 });
 await check('banished carriers do not illuminate the scene while absent',()=>{
  const b=night();assert(put(b,{carrier:'enemy0'}));b.s.targets[0].effects.push({label:'Sürgünde'});assert.equal(at(b,5),'dark');b.s.targets[0].effects=[];assert.equal(at(b,5),'bright')
 });
 console.log(num+' lighting checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});

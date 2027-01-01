'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
const {B,S,C,E,AP,M,Q,EQ,MS,T,db}=new Function('document','localStorage','window',scripts.join('\n')+'\nreturn {B:MixedCombat,S:SpellCombat,C:Completion,E:Encounter,AP:AllyParty,M:Multiclass,Q:RemainingRules,EQ:Equipment,MS:Mastery,T:Tactics,db:spellData};')({querySelector(){return {addEventListener(){}}},querySelectorAll(){return []},addEventListener(){}},{getItem(){return null},setItem(){}},{addEventListener(){}});
const make=(level=15,cls='Rogue')=>({name:cls,class:cls,level,scores:[10,18,14,14,12,14],species:'İnsan',background:'Asker',progression:{subclass:cls==='Rogue'?'Thief':''},equipment:{items:{Dagger:1},weapon:'Dagger',armor:'',shield:'',grip:'one'}});
const c=make(3,'Wizard'),s=B.state(c,50),t=C.state(c,{},db,3,2);
t.map=true;t.tokens.self.pos=[12,12,0];
const range=(ctx={})=>C.groundRange(c,s,t,'self',{baseSpeed:30,...ctx});
assert(!range().has('12,12'));assert.equal(range().get('18,12'),30);
assert(!range().has('19,12'));assert.equal(range({setup:true}),null);
t.terrain={'13,12':'water','12,13':'rough','11,12':'wall','12,11':'low','14,14':'object'};
t.tokens.ally1.pos=[13,13,0];
const old=JSON.stringify({s,t,c}),options=range();
assert.equal(options.get('13,12'),10);assert.equal(options.get('12,13'),10);
for(const id of ['11,12','12,11','14,14','13,13'])assert(!options.has(id));
assert.equal(JSON.stringify({s,t,c}),old);
for(let x=0;x<25;x++)for(let y=0;y<25;y++){
 if(x===12&&y===12)continue;
 const p=C.movePreview(c,s,t,'self',[x,y,0],{baseSpeed:30});
 assert.equal(options.get(x+','+y),p.ok?p.cost:undefined,x+','+y)
}
s.manual=['Yere düşmüş'];assert.equal(range().get('13,12'),15);
s.manual=[];t.tokens.self.moved=25;
assert(!range().has('13,12'));assert.equal(range().get('11,11'),5);
t.tokens.self.moved=30;assert.equal(range().size,0);
t.tokens.self.moved=0;assert.equal(range({speedZero:true}).size,0);
assert.equal(C.groundRange(c,s,t,'ally1').size,0);
assert(C.groundRange(c,s,t,'ally1',{gmMove:true}).size>0);
t.tokens.self.pos[2]=1;assert.equal(range(),null);
console.log('Ground range matched 624 destination checks and movement restrictions');

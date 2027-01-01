'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
const {B,S,C,E,AP,M,Q,EQ,MS,T,db}=new Function('document','localStorage','window',scripts.join('\n')+'\nreturn {B:MixedCombat,S:SpellCombat,C:Completion,E:Encounter,AP:AllyParty,M:Multiclass,Q:RemainingRules,EQ:Equipment,MS:Mastery,T:Tactics,db:spellData};')({querySelector(){return {addEventListener(){}}},querySelectorAll(){return []},addEventListener(){}},{getItem(){return null},setItem(){}},{addEventListener(){}});
const make=(level=15,cls='Rogue')=>({name:cls,class:cls,level,scores:[10,18,14,14,12,14],species:'İnsan',background:'Asker',progression:{subclass:cls==='Rogue'?'Thief':''},equipment:{items:{Dagger:1},weapon:'Dagger',armor:'',shield:'',grip:'one'}});
const c=make(10,'Monk'),s=B.state(c,60),t=C.state(c,{},db,3,2);
s.completion=t;s.encounter=E.state({},3,2);
t.map=true;t.tokens.self.pos=[10,10,0];t.tokens.ally1.pos=[10,11,0];t.tokens.ally1.hp=20;
s.triggers={...s.triggers,windFocus:true};
assert(C.setWindCarry(c,s,t,'self','ally1',true));
const ctx={baseSpeed:30},range=()=>C.groundRange(c,s,t,'self',ctx);
t.terrain['11,11']='wall';
const before=JSON.stringify({t,s}),area=range();
assert(!area.has('11,10'));assert(!area.has('10,24'));
assert.equal(area.get('9,10'),5);
assert.equal(JSON.stringify({t,s}),before);
for(let x=5;x<15;x++)for(let y=5;y<15;y++){
 if(x===10&&y===10)continue;
 const result=C.movePreview(c,s,t,'self',[x,y,0],ctx);
 assert.equal(area.get(x+','+y),result.ok?result.cost:undefined,x+','+y)
}
const plan=C.movePreview(c,s,t,'self',[8,10,0],ctx);
assert.equal(plan.passenger,'ally1');assert.deepEqual(plan.paired,[8,11,0]);
assert.deepEqual(plan.route[0],[10,10,0]);assert.deepEqual(plan.route.at(-1),[8,10,0]);
assert.equal(C.move(c,s,t,'self',[8,10,0],ctx).cost,plan.cost);
assert.deepEqual(t.tokens.ally1.pos,plan.paired);
assert.equal(t.tokens.ally1.moved,0);
console.log('Paired movement, passenger obstacles, route, destination and cost passed');

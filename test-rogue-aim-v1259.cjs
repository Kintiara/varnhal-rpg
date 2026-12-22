'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
const {B,S,C,E,AP,M,Q,EQ,MS,db}=new Function('document','localStorage','window',scripts.join('\n')+'\nreturn {B:MixedCombat,S:SpellCombat,C:Completion,E:Encounter,AP:AllyParty,M:Multiclass,Q:RemainingRules,EQ:Equipment,MS:Mastery,db:spellData};')({querySelector(){return {addEventListener(){}}},querySelectorAll(){return []},addEventListener(){}},{getItem(){return null},setItem(){}},{addEventListener(){}});
const make=(level=15,cls='Rogue')=>({name:cls,class:cls,level,scores:[10,18,14,14,12,14],species:'İnsan',background:'Asker',progression:{subclass:cls==='Rogue'?'Thief':''},equipment:{items:{Dagger:1},weapon:'Dagger',armor:'',shield:'',grip:'one'}});
let num=0;const check=async(name,fn)=>{try{await fn();num++}catch(e){throw Error(name+': '+e.message,{cause:e})}};
const hit={hit:true,critical:false},crit={...hit,critical:true},ctx={ally:true,eligible:true,weapon:true,melee:true,turnKey:'1:self',ownTurn:true},trace=[],roll=async(d,n,title)=>{trace.push({d,n,title});return Array(n).fill(d===20?15:4)};

(async()=>{
 const setup=l=>{const c=make(l),s=B.state(c,50),t=C.state(c,{},db,3,2);t.map=true;return {c,s,t}};
 const ctx={allowed:true,turnOK:true,noMove:true};
 await check('Rogue class level and own turn gates',()=>{const a=setup(2);assert(!Q.aim(a.c,a.s,a.t.tokens.self,ctx));const b=setup(3);assert(!Q.aim(b.c,b.s,b.t.tokens.self,{...ctx,turnOK:false}));assert(!Q.aim(b.c,b.s,b.t.tokens.self,{...ctx,noMove:false}));assert(b.s.bonus)});
 await check('normal and free movement each block aim',()=>{const {c,s,t}=setup(3);t.tokens.self.moved=5;assert(!Q.aim(c,s,t.tokens.self,ctx));t.tokens.self.moved=0;t.tokens.self.freeMoved=true;assert(!Q.aim(c,s,t.tokens.self,ctx));assert(s.bonus)});
 await check('separate lock and one-use marker expire correctly',()=>{const {c,s,t}=setup(3);assert(Q.aim(c,s,t.tokens.self,ctx));assert(S.aimReady(s)&&S.aimLocked(s));assert(s.action&&!s.bonus);assert.equal(C.movementCap(c,s,t,'self'),0);assert(S.consumeAim(s));assert(!S.consumeAim(s));assert(S.aimLocked(s));assert.equal(C.movementCap(c,s,t,'self'),0);S.phase(s,t,'self','end');assert(!S.aimLocked(s));assert.equal(C.movementCap(c,s,t,'self'),30)});
 await check('speed restriction blocks half-speed withdrawal',()=>{const {c,s,t}=setup(5);t.tokens.self.pos=[10,10,0];assert(C.withdrawPlan(c,s,t,'self',[11,10,0],{}));Q.aim(c,s,t.tokens.self,ctx);assert.equal(C.withdrawPlan(c,s,t,'self',[11,10,0],{}),null)});
 await check('spell first-attack advantage only affects first ray',async()=>{const {c,s,t}=setup(3);Q.aim(c,s,t.tokens.self,ctx);const seen=[];const out=await C.resolveItemSpell(c,s,t,db['Scorching Ray'],{attack:6,dc:15,mod:4},{self:false,source:'self',aim:S.aimReady(s),ac:13,saves:Array(6).fill(2),targetFlags:{},ownFlags:{},maxHP:50},async(d,n,lab)=>{if(d===20)seen.push(n);return Array(n).fill(d===20?15:4)});assert(out);assert.deepEqual(seen,[2,1,1]);assert(S.aimReady(s))});
 console.log(num+' Steady Aim checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});

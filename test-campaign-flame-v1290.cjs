'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
const {E,K,U,P,Q,X,F,B,C,DB,S,SP}=new Function('document','localStorage','window',scripts.join('\n')+'\nreturn {E:Encounter,K:Campaign,U:CampaignUI,P:CampaignPreparation,Q:CampaignRecharge,X:CampaignEffects,F:FieldMagic,B:MixedCombat,C:Completion,DB:spellData,S:SpellCombat,SP:SpellPreparation};')({querySelector(){return {addEventListener(){}}},querySelectorAll(){return []},addEventListener(){}},{getItem(){return null},setItem(){}},{addEventListener(){}});
let count=0;const test=async(label,fn)=>{try{await fn();count++}catch(e){throw Error(label+': '+e.message,{cause:e})}};
const mk=(cl,level=5,sub='',can=[],prepared=[],book=[])=>({id:cl+'-'+Math.random(),name:cl,class:cl,level,scores:[10,14,14,18,16,14],species:'İnsan',background:'Bilge',progression:{subclass:sub},spellChoices:{can,prepared,book},equipment:{cp:100000,items:{Quarterstaff:1},weapon:'Quarterstaff',armor:'',shield:'',grip:'one'}});
const make=(...chars)=>{const g=K.create({name:'Sınama'}),ms=chars.map(c=>K.addMember(g,c));return {g,ms,c:ms[0].character,id:ms[0].id}};
const {g,ms,c,id}=make(mk('Druid',5,'Circle of the Land',['Produce Flame']),mk('Fighter'));
const entry=F.entries(c,DB).find(e=>e.id==='Produce Flame');
g.seconds=54;
assert(F.cast(g,c,entry,'cantrip:0','Geçidi aydınlat',true,50).ok);
assert.equal(F.flameRounds(c,g),100);
assert(K.time(g,2));
function begin(key){
 assert(K.startEncounter(g,'Karanlık geçit',key));assert(U.configureBattle(g));
 return g.encounter.character.mixedCombat
}
let s=begin(ms[1].id),en=s.encounter,t=s.completion;
assert.equal(en.flameRounds,0);assert.equal(en.flameAllies.ally1,80);
en.scene.light='dark';t.tokens.ally1.pos=[1,1,0];
assert.equal(E.lightAt(t,en,[5,1,0]),'bright');
t.tokens.ally1.pos=[15,1,0];assert.equal(E.lightAt(t,en,[5,1,0]),'dark');
E.burn(en,2);s.round=3;assert.equal(E.state(en).flameAllies.ally1,78);
assert(K.endEncounter(g,''));
s=begin(id);en=s.encounter;assert.equal(en.flameRounds,77);
en.flameRounds=100;en.flameRecast=true;
assert(K.endEncounter(g,'','İptal edildi'));assert.equal(F.flameRounds(ms[0].character,g),77);
s=begin(id);en=s.encounter;en.flameRounds=100;en.flameRecast=true;
E.burn(en,1);s.round=2;s.encounter=E.state(en);
assert(K.endEncounter(g,'','Geri çekilme'));
const restored=K.importText(K.serialize(g)).campaign;
assert.equal(F.flameRounds(restored.party[0].character,restored),98);
assert.equal(ms[0].character.fieldMagic.rows.length,1);
assert(K.time(g,9));s=begin(id);assert.equal(s.encounter.flameRounds,8);
s.round=8;E.burn(s.encounter,7);assert(K.endEncounter(g,''));
assert.equal(ms[0].character.fieldMagic.rows.length,0);
assert.deepEqual(E.state({flameAllies:{ally1:101,ally2:1.1,ally3:25,self:20}}).flameAllies,{});
// A new combat flame coexists with a torch and counts the closing round once.
s=begin(id);assert.equal(s.encounter.flameRounds,0);
Object.assign(s.encounter,{flameRounds:100,flameRecast:true});
assert(E.putLight(s.completion,s.encounter,{carrier:'self',bright:20,outer:40,fuel:600}));
assert(K.endEncounter(g,''));
assert.equal(F.flameRounds(ms[0].character,g),99);
const row=ms[0].character.fieldMagic.rows[0];
assert.equal(F.remaining(row,g.clock,g.seconds),594);
// A partial final round must not gain five extra seconds on exit.
row.end=g.clock+Math.floor((g.seconds+1)/60);row.endSeconds=(g.seconds+1)%60;
s=begin(id);assert.equal(s.encounter.flameRounds,1);assert.equal(s.encounter.lights[0].fuel,599);
assert(K.endEncounter(g,''));assert.equal(ms[0].character.fieldMagic.rows.length,0);
assert.equal(ms[0].character.campTorchUntil-X.stamp(g),598*6);
console.log('Campaign flame carry, movement, cancel, retreat, backup, torch and expiry passed');

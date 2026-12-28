'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
const {E,K,U,P,Q,X,F,B,C,DB,S,SP}=new Function('document','localStorage','window',scripts.join('\n')+'\nreturn {E:Encounter,K:Campaign,U:CampaignUI,P:CampaignPreparation,Q:CampaignRecharge,X:CampaignEffects,F:FieldMagic,B:MixedCombat,C:Completion,DB:spellData,S:SpellCombat,SP:SpellPreparation};')({querySelector(){return {addEventListener(){}}},querySelectorAll(){return []},addEventListener(){}},{getItem(){return null},setItem(){}},{addEventListener(){}});
let count=0;const test=async(label,fn)=>{try{await fn();count++}catch(e){throw Error(label+': '+e.message,{cause:e})}};
const mk=(cl,level=5,sub='',can=[],prepared=[],book=[])=>({id:cl+'-'+Math.random(),name:cl,class:cl,level,scores:[10,14,14,18,16,14],species:'İnsan',background:'Bilge',progression:{subclass:sub},spellChoices:{can,prepared,book},equipment:{cp:100000,items:{Quarterstaff:1},weapon:'Quarterstaff',armor:'',shield:'',grip:'one'}});
const make=(...chars)=>{const g=K.create({name:'Sınama'}),ms=chars.map(c=>K.addMember(g,c));return {g,ms,c:ms[0].character,id:ms[0].id}};
const wizard=()=>mk('Wizard',3,'',['Light'],['Magic Missile'],['Magic Missile']);
const {g,c,ms,id}=make(wizard(),mk('Fighter'),wizard());
const other=ms[1].id,third=ms[2].id;
const cast=(actor,carrier,success=true)=>F.cast(g,actor,F.entries(actor,DB).find(x=>x.id==='Light'),'cantrip:0','Taş',true,50,success,null,carrier);
function begin(group,leader){
 assert(K.startEncounter(group,'Mağara',leader));assert(U.configureBattle(group));
 return group.encounter.character.mixedCombat
}
g.seconds=48;
assert(cast(c,id).ok);assert(cast(ms[2].character,id).ok);
const end=c.fieldMagic.rows[0].end;
for(const result of ['İptal edildi','Tamamlandı']){
 const s=begin(g,id),t=s.completion;
 let en=s.encounter;
 const move=(i,k)=>E.passLight(s,t,en,en.objectLights[i],k,true);
 t.tokens.self.pos=[1,1,0];t.tokens.ally1.pos=[2,1,0];en.scene.light='dark';
 assert(move(0,'ground'));assert(!move(0,'ground'));assert(move(1,'ground'));
 assert.notEqual(en.objectLights[0].pos,t.tokens.self.pos);
 t.tokens.self.pos[0]=20;
 const saved=K.importText(K.serialize(g)).campaign;
 assert(saved);const raw=saved.encounter.character.mixedCombat.encounter;
 en=s.encounter=E.state(raw);assert.notEqual(en.objectLights[0].pos,raw.objectLights[0].pos);
 const at=x=>E.lightAt(t,en,[x,1,0],s);
 assert.equal(at(1),'bright');assert.equal(at(9),'dim');assert.equal(at(20),'dark');
 t.terrain['2,1']='wall';assert.equal(at(5),'dark');assert(!move(0,'ally1'));delete t.terrain['2,1'];
 assert(!move(0,'self'));assert(!move(0,'enemy0'));
 t.tokens.ally1.effects=[{label:'Bilinçsiz'}];assert(!move(0,'ally1'));t.tokens.ally1.effects=[];
 assert(move(1,'ally1'));t.tokens.ally1.pos=[20,2,0];
 assert.equal(at(1),'bright');assert.equal(at(20),'bright');
 en.objectLights[0].rounds=1;const isolated=E.state(en);E.burn(isolated);
 assert.equal(E.lightAt(t,isolated,[1,1,0],s),'dark');
 en.objectLights[0].rounds=600;s.round=2;E.burn(en);
 assert(K.endEncounter(g,'',result));
 assert.equal(ms[0].character.fieldMagic.rows[0].carrier,result==='İptal edildi'?id:'');
 assert.equal(ms[2].character.fieldMagic.rows[0].carrier,result==='İptal edildi'?id:other);
 assert.equal(ms[0].character.fieldMagic.rows[0].end,end)
}
assert.deepEqual(begin(g,other).encounter.objectLights,[{caster:'ally2',carrier:'self',rounds:598}]);
const invalid=[[1,1,1],[-1,1,0],[25,1,0],[0,1.5,0],[1,2],null];
assert.deepEqual(E.state({objectLights:invalid.map(pos=>({caster:'self',rounds:20,pos}))}).objectLights,[]);
console.log('Ground placement, overlap, pickup, walls, expiry, backup and campaign settlement passed');

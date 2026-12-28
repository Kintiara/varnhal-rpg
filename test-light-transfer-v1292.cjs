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
assert(cast(c,other).ok);assert(K.time(g,3));assert(cast(ms[2].character,other).ok);
const row=i=>ms[i].character.fieldMagic.rows[0];
const expiry=row(2).end*60+row(2).endSeconds;
for(const result of ['İptal edildi','Geri çekilme']){
 const s=begin(g,id),t=s.completion,en=s.encounter=E.state(s.encounter);
 const first=en.objectLights[0],second=en.objectLights[1];
 t.tokens.self.pos=[2,1,0];t.tokens.ally1.pos=[1,1,0];t.tokens.ally2.pos=[1,2,0];
 const give=k=>E.passLight(s,t,en,second,k,true);
 assert(!give('enemy0'));assert(!give('ally1'));t.tokens.ally1.pos[2]=1;assert(!give('ground'));t.tokens.ally1.pos[2]=0;
 t.map=false;assert(!give('self'));t.map=true;
 t.terrain['2,1']='wall';assert(!give('self'));delete t.terrain['2,1'];
 t.tokens.ally1.effects=[{label:'Sürgünde'}];assert(!give('self'));t.tokens.ally1.effects=[];
 s.manual=['Bilinçsiz'];assert(!give('self'));s.manual=[];
 assert(!E.passLight(s,t,en,{...second},'self',true));
 const legacy=E.state({objectLights:[{carrier:'ally1',rounds:1}]});
 assert(!E.passLight(s,t,legacy,legacy.objectLights[0],'self'));
 legacy.scene.light='dark';assert.equal(E.lightAt(t,legacy,t.tokens.ally1.pos),'bright');
 assert(give('ally2'));assert(give('self'));assert.equal(first.carrier,'ally1');
 assert.equal(second.rounds,600);assert.equal(row(2).carrier,other);
 s.round=3;E.burn(en,2);assert(K.endEncounter(g,'',result));
 assert.equal(row(0).carrier,other);assert.equal(row(2).carrier,result==='İptal edildi'?other:id);
 assert.equal(row(2).end*60+row(2).endSeconds,expiry);
}
const restored=K.importText(K.serialize(g)).campaign;
const resumed=begin(restored,third).encounter;
assert.deepEqual(resumed.objectLights,[{caster:'ally1',carrier:'ally2',rounds:567},{caster:'self',carrier:'ally1',rounds:597}]);
console.log('Multiple casters, handoff limits, rollback, retreat, backup and leader change passed');

'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
const load=(localStorage={getItem:()=>null,setItem(){}},notice={})=>new Function('document','localStorage','window','assert',scripts.join('\n')+'\nreturn {matrix,save,db,Campaign,Equipment,GameDice};\n'+matrix.toString())({querySelector:s=>s==='#notice'?notice:{addEventListener(){}},querySelectorAll:()=>[],addEventListener(){}},localStorage,{addEventListener(){}},assert);
function matrix(){
 let count=0,packs=0;
 for(const race of species)for(const bg of backgrounds)for(const cl of Object.keys(classes)){
  const c={name:'Audit',schemaVersion:8,level:1,species:race,background:bg,class:cl,speciesChoices:defaultSpeciesChoices(race,bg),baseScores:[...standard],bonusIndex:0,method:'standard',scores:finalScores(standard,bg,0)};
  const label=[race,bg,cl].join('/');
  const x=initClassChoice(c);x.masteries=masteryOptions(cl).slice(0,masteryCount[cl]||0).map(w=>w.id);
  if(cl==='Fighter')x.style=Object.keys(fightingStyles)[0];
  if(orders[cl])x.order=Object.keys(orders[cl])[0];
  if(cl==='Warlock')x.invocation=Object.keys(invocations)[0];
  c.classSkills=classSkillOptions(c).slice(0,classes[cl].count);c.expertise=cl==='Rogue'?c.classSkills.slice(0,2):[];
  c.origin={backgroundTool:bgInfo[bg].tools[0],languages:standardLanguages.slice(0,2),rogueLanguage:standardLanguages[2]};
  initOrigin(c);const o=c.origin;o.classTools=classToolOptions(c).filter(k=>k!==o.backgroundTool).slice(0,classToolCount(c));
  for(const f of featEntries(c)){
   const v=o.feats[f.key];if(f.id==='Skilled')v.picks=availableSkilled(c,f.key).slice(0,3);
   if(f.id==='Magic Initiate'){v.casting='3';v.can=originSpells[v.list].can.slice(0,2);v.one=originSpells[v.list].one[0]}
  }
  assert(validDraft(c),label+' draft');
  const cap=spellCaps(c),book=spellOptions(c,1).slice(0,cap.book);
  c.spellChoices={can:spellOptions(c,0).slice(0,cap.can),book,prepared:(cap.book?book:spellOptions(c,1)).slice(0,cap.prepared)};
  assert(validSpellChoices(c),label+' spells');
  for(const ca of Equipment.choices(c))for(const ba of Equipment.backgroundChoices(c)){
   const plan={...Equipment.defaultPlan(c),class:ca.id,background:ba.id};
   assert(Equipment.validPlan(c,plan),label+' plan');
   const inv=Equipment.starter(c,plan);c.equipment=inv;
   for(const pack of [ca.p,ba.p])for(const [id,n] of pack.slice(1))assert(inv.items[Equipment.resolve(c,id,plan)]>=n,label+' '+id);
   const st=Equipment.stats(c,inv);assert(Number.isFinite(st.ac)&&Number.isFinite(st.weight)&&inv.cp>=0,label+' stats');
   assert(!inv.shield||inv.grip!=='two',label+' grip');packs++;
  }
  c.equipment=Equipment.starter(c);assert(hp(c)>0&&Number.isFinite(initiative(c)),label);
  assert(!/NaN|undefined/.test(sheet(c)),label+' sheet');count++;
 }
 return {count,packs}
}
console.log(load().matrix());
const key='varnhal.rpg.v1';
const memory=(raw=null)=>({raw,getItem(k){return k===key?this.raw:null},setItem(k,v){assert.equal(k,key);this.raw=v}});
const {Campaign:K,Equipment:EQ,GameDice:D}=load();
const g=K.create({name:'Sınama'});
const ch={id:'first',name:'Test',class:'Rogue',level:5,species:'İnsan',background:'Asker',scores:[14,16,12,10,12,8],equipment:{items:{Dagger:1},weapon:'Dagger',cp:100}};
const lead=K.addMember(g,ch),ally=K.addMember(g,{...ch,id:'second'});
let failed=0,total=0;
function test(label,fn){total++;try{fn()}catch(e){failed++;console.error(label,e.message.slice(0,160))}}
test('other tab',()=>{
 const store=memory(),first=load(store),last=load(store);
 first.db.characters.push(ch);assert(first.save());const saved=store.raw;
 last.db.campaigns.push(g);assert.equal(last.save(),false);assert.equal(store.raw,saved);
 first.db.campaigns.push(g);assert(first.save());assert.equal(JSON.parse(store.raw).campaigns.length,1)
});
for(const raw of ['{','{}','{"characters":[null],"campaigns":[]}','{"characters":[],"campaigns":{}}'])test('bad save '+raw,()=>{
 const store=memory(raw),api=load(store);assert.equal(api.save(),false);assert.equal(store.raw,raw)
});
test('storage disabled then available',()=>{
 let blocked=true;const store=memory('{"characters":[],"campaigns":[]}');const read=store.getItem.bind(store);
 store.getItem=k=>{if(blocked)throw Error('disabled');return read(k)};
 const api=load(store);blocked=false;api.db.characters.push(ch);assert(!api.save());assert.equal(JSON.parse(store.raw).characters.length,0)
});
test('full disk and retry',()=>{
 const store=memory(),api=load(store),set=store.setItem;store.setItem=()=>{throw Error('quota')};api.db.characters.push(ch);
 assert(!api.save());store.setItem=set;assert(api.save());assert.equal(JSON.parse(store.raw).characters.length,1)
});
test('backup roundtrip',()=>assert(K.importText(K.serialize(g)).campaign));
test('bad equipment backup',()=>{const copy=JSON.parse(K.serialize(g));delete copy.campaign.party[0].character.equipment.items;assert(K.importText(JSON.stringify(copy)).error)});
const battle=K.startEncounter(g,'Savaş',lead.id);
test('battle backup',()=>assert(K.importText(K.serialize(g)).campaign));
for(const mode of ['duplicate member','leader as ally','duplicate slot','missing roster'])test(mode,()=>{
 const copy=JSON.parse(K.serialize(g)),b=copy.campaign.encounter,a=b.allies[0];
 if(mode==='duplicate member')b.allies.push({...a,key:'ally2'});
 if(mode==='leader as ally')a.id=b.leader;
 if(mode==='duplicate slot'){const other={...copy.campaign.party[1],id:'another'};copy.campaign.party.push(other);b.allies.push({...a,id:other.id})}
 if(mode==='missing roster')delete b.character.mixedCombat.roster;
 assert(K.importText(JSON.stringify(copy)).error)
});
test('inventory balance',()=>{const inv={items:{}};assert.equal(EQ.buy(inv,'Torch',1),false);assert.deepEqual(inv.items,{})});
test('malformed stack',()=>{const inv={cp:100,items:{Torch:'2'}};assert(!EQ.buy(inv,'Torch',1));assert.equal(inv.cp,100)});
test('wrong grip',()=>{const inv={items:{Shield:1},weapon:'Shield'};assert.equal(EQ.grip(inv,'two'),false)});
test('percentile faces',()=>{for(let v=0;v<100;v++)assert.deepEqual(D.unpack([{f:100,n:1}],[v-v%10,v%10]),[v||100])});
test('ability dice',()=>{assert(D.valid([{f:6,n:24}]));assert(!D.valid([{f:100,n:21}]));assert.throws(()=>D.unpack([{f:6,n:1}],[7]))});
test('dice null group',()=>assert.equal(D.valid([null]),false));
test('backup limit counts UTF-8 bytes',()=>{
 const huge=JSON.stringify({format:'varnhal-campaign',version:1,campaign:{...g,description:'ü'.repeat(3500000)}});
 assert(huge.length<K.MAX_BYTES);assert.match(K.importText(huge).error,/çok büyük/)
});
test('roster slot outside actual map',()=>{
 const data=JSON.parse(K.serialize(g));data.campaign.encounter.allies[0].key='ally4';assert(K.importText(JSON.stringify(data)).error)
});
test('clear in second tab',()=>{
 const store=memory(JSON.stringify({characters:[ch],campaigns:[]})),api=load(store);store.raw=null;assert(!api.save());assert.equal(store.raw,null)
});
test('legacy sheet without equipment',()=>{
 const old={...ch};delete old.equipment;const store=memory(JSON.stringify({characters:[old],campaigns:[]}));
 const api=load(store);assert.equal(api.db.characters[0].name,old.name);assert(api.save())
});
test('numeric result before automatic roll',()=>{
 const frames=[],els={},node=()=>({style:{},setAttribute(){},appendChild(){},replaceChildren(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false},querySelector(k){return els[k]??=node()}});
 const dice=new Function('document','localStorage','requestAnimationFrame','crypto',fs.readFileSync(path.join(__dirname,'game-dice-v1011.js'),'utf8')+'\nreturn GameDice')({createElement:node,body:node()},memory(),fn=>frames.push(fn),{getRandomValues(a){a.fill(2)}});
 dice.batch(6,1,'test');els['#gdNumeric'].onclick();while(frames.length)frames.shift()();
 assert.equal(els['#gdThrow'].disabled,false);assert.equal(els['#gdThrow'].textContent,'Sonucu uygula');assert.equal(dice.lastMode(),'numeric');els['#gdThrow'].onclick()
});
console.log({total,failed});if(failed)process.exitCode=1

'use strict';
// DOM wiring smoke test: substitutes deterministic dice and a minimal DOM.
// This exercises actual page script/handlers, not browser layout or 3D physics.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
let markup='',elements=[];
function element(attrs=''){const el={dataset:{},style:{},value:'',checked:/\bchecked\b/.test(attrs),disabled:/\bdisabled\b/.test(attrs),addEventListener(name,fn){this['on'+name]=fn},classList:{add(){},remove(){},toggle(){}}};for(const m of attrs.matchAll(/([\w-]+)="([^"]*)"/g)){const [,k,v]=m;if(k.startsWith('data-'))el.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;else el[k]=v}return el}
const app={insertAdjacentHTML(_,v){markup+=v;elements.push(...[...v.matchAll(/<dialog\b([^>]*)>/g)].map(m=>element(m[1])))},get innerHTML(){return markup},set innerHTML(v){markup=v;elements=[...v.matchAll(/<(?:button|input|select|textarea|div|section|p|b)\b([^>]*)>/g)].map(m=>element(m[1]))},querySelectorAll(sel){const m=sel.match(/\[data-([\w-]+)\]/);if(!m)return [];const key=m[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase());return elements.filter(e=>Object.hasOwn(e.dataset,key))}};
const staticEls={};const document={querySelector(s){return s==='#app'?app:staticEls[s]??=element()},querySelectorAll(){return []},getElementById(id){return elements.find(e=>e.id===id)||null},addEventListener(){}};
const localStorage={getItem(){return null},setItem(){}};const confirm=()=>true;
const test=async(api)=>{
 let n=0;
 const check=(x,v)=>{if(!v)throw Error(x+'\n'+markup.slice(-1000));n++};
 const get=id=>{if(elements.filter(e=>e.id===id).length!==1)throw Error('nonunique or missing '+id);const e=document.getElementById(id);if(!e)throw Error('missing '+id);return e};
 const change=(id,v)=>{const e=get(id);if(typeof v==='boolean')e.checked=v;else e.value=String(v);if(!e.onchange)throw Error('unbound '+id);e.onchange({target:e})};
 const click=async id=>{const e=get(id);if(e.disabled)throw Error('disabled '+id);if(!e.onclick)throw Error('unbound '+id);await e.onclick({target:e});if(markup.includes('İşlem tamamlanamadı:'))throw Error(markup.match(/İşlem tamamlanamadı:[^<]*/)?.[0]);};
 const selectTarget=i=>app.querySelectorAll('[data-mb-target-select]')[i].onclick();
 const mk=(cl,sub,level)=>{const weapon=cl==='Ranger'?'Longbow':cl==='Barbarian'?'Greataxe':cl==='Fighter'?'Longsword':cl==='Rogue'?'Dagger':'Quarterstaff';return {name:'Test',class:cl,level,scores:[18,18,14,18,18,18],species:'İnsan',background:'Bilge',progression:{subclass:sub},spellChoices:{can:['Fire Bolt'],prepared:['Fireball','Shield','Burning Hands']},actionState:{hp:40},equipment:{items:{[weapon]:1},weapon,armor:'',shield:'',grip:['Longbow','Greataxe'].includes(weapon)?'two':'one'}}};
 for(const f of api.catalog){const c=mk(f.cl,f.id,20);api.open(c,true,()=>{});check(f.id+' renders',markup.includes('Savaş hedefleri')&&markup.includes('Reaksiyon ve karşı saldırı'))}
 let c=mk('Barbarian','Berserker',10);api.open(c,true,()=>{});
 change('mbDamage',5);change('mbDamageAttack',true);await click('mbHurt');check('retaliation ready',markup.includes('Misilleme hazır'));await click('mbRetaliate');check('retaliation applied',c.mixedCombat.target.hp===23&&!c.mixedCombat.reaction);
 selectTarget(1);check('target switch',c.mixedCombat.target.hp===30);await click('mbStrike');check('target 2 attacked',c.mixedCombat.targets[1].hp===23&&c.mixedCombat.targets[0].hp===23);
 selectTarget(0);await click('mbNext');change('mbVoluntary',true);await click('mbOpportunity');check('opportunity attack',c.mixedCombat.target.hp===16&&!c.mixedCombat.reaction);
 c=mk('Ranger','Hunter',15);api.open(c,true,()=>{});change('mbDamage',11);change('mbDamageType','Ateş');change('mbHunterReaction',true);await click('mbHurt');check('hunter resistance damage',c.mixedCombat.hp===35&&c.mixedCombat.tactics.hunterResist==='Ateş');await click('mbHurt');check('same type resistant',c.mixedCombat.hp===30);await click('mbTargetTurn');check('resistance expires',!c.mixedCombat.tactics.hunterResist);
 c=mk('Wizard','Evoker',14);api.open(c,true,()=>{});change('mbSpell','Wizard:Fireball');change('mbSlot','regular:3');change('mbArea0',true);change('mbArea1',true);change('mbAreaApproved',true);change('mbProtect1',true);change('mbOverchannel',true);await click('mbCast');check('area sculpt',c.mixedCombat.targets[0].hp===0&&c.mixedCombat.targets[1].hp===30&&c.mixedCombat.regular[2]===1&&c.mixedCombat.tactics.overchannel===1);
 await click('mbNext');selectTarget(2);change('mbArea0',false);change('mbArea1',false);await click('mbCast');check('overchannel backlash',c.mixedCombat.hp===16&&c.mixedCombat.tactics.overchannel===2&&c.mixedCombat.regular[2]===2);
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});change('mbShieldSlot','regular:1');change('mbEnemyBonus',0);await click('mbEnemyAttack');check('shield reaction',!c.mixedCombat.reaction&&c.mixedCombat.regular[0]===1&&c.mixedCombat.effects.some(e=>e.label==='Kalkan'));await click('mbNext');check('shield expiration',c.mixedCombat.reaction&&!c.mixedCombat.effects.some(e=>e.label==='Kalkan'));
 c=mk('Bard','College of Lore',14);api.open(c,true,()=>{});change('mbLevelApproved',true);change('mbLevelDC',20);change('mbLevelBonus',3);await click('mbPeerless');check('peerless check',c.mixedCombat.spent['Bard:inspiration']===1&&markup.includes('Eşsiz beceri · 18 → 22/20'));
 c=mk('Druid','Circle of the Land',10);c.progression.subclassData={land:'arid'};api.open(c,true,()=>{});change('mbLand','polar');check('Land climate choice',c.mixedCombat.tactics.landType==='polar'&&markup.includes('Soğuk direnci'));change('mbSpell','Druid:Hold Person');change('mbSlot','free:2');await click('mbCast');check('free domain cast',c.mixedCombat.tactics.landFreeUsed&&!c.mixedCombat.regular[1]);await click('mbNext');change('mbSlot','regular:2');await click('mbCast');check('normal domain cast',c.mixedCombat.regular[1]===1);await click('mbShort');const recover=app.querySelectorAll('[data-mb-recovery]').find(x=>x.dataset.mbRecovery==='2');await recover.onclick();check('Natural Recovery',c.mixedCombat.regular[1]===0&&c.mixedCombat.tactics.landRecoveryUsed);
 c=mk('Warlock','Fiend Patron',14);api.open(c,true,()=>{});change('mbFiendChoice',true);change('mbFiendType',true);await click('mbStrike');check('Fiend exiles on hit',c.mixedCombat.target.hp===23&&c.mixedCombat.target.effects.some(e=>e.label==='Sürgünde')&&c.mixedCombat.triggers.fiendUsed);check('exiled cannot attack',get('mbStrike').disabled);await click('mbFiendRestore');check('pact slot spent to restore',c.mixedCombat.pact===1&&!c.mixedCombat.triggers.fiendUsed&&c.mixedCombat.triggers.fiendTurn);await click('mbNext');check('exile continues next turn',c.mixedCombat.target.effects.some(e=>e.label==='Sürgünde'));await click('mbNext');check('exile ends after next turn',!c.mixedCombat.target.effects.some(e=>e.label==='Sürgünde'));
 c=mk('Monk','Warrior of the Open Hand',17);api.open(c,true,()=>{});change('mbAttackWeapon','unarmed');change('mbPalmChoice',true);await click('mbStrike');check('Palm mark on hit',c.mixedCombat.spent['Monk:focus']===4&&c.mixedCombat.triggers.palmTarget===0&&c.mixedCombat.target.effects.some(e=>e.label==='Titreşim'));change('mbPalmPlane',true);await click('mbPalmResolve');check('Palm save and damage',c.mixedCombat.target.hp===0&&c.mixedCombat.triggers.palmTarget===-1&&c.mixedCombat.attackLeft===0);
 c=mk('Monk','Warrior of the Open Hand',17);api.open(c,true,()=>{});change('mbPalmChoice',true);await click('mbFlurry');check('Flurry uses focus and Palm',c.mixedCombat.spent['Monk:focus']===5&&c.mixedCombat.triggers.palmTarget===0&&c.mixedCombat.triggers.fleetOpen);await click('mbFleet');check('Fleet step after bonus',c.mixedCombat.triggers.wind&&!c.mixedCombat.triggers.fleetOpen&&!c.mixedCombat.bonus);
 c=mk('Rogue','Thief',17);api.open(c,true,()=>{});await click('mbThiefInitiative');change('mbPathApproved',true);await click('mbHide');change('mbStealthCover',true);await click('mbStrike');check('stealth preserved',c.mixedCombat.remaining.hidden&&c.mixedCombat.remaining.sneak&&c.mixedCombat.target.hp===0);change('mbReflexApproved',true);await click('mbReflex');check('second full turn',c.mixedCombat.round===1&&c.mixedCombat.action&&c.mixedCombat.bonus&&c.mixedCombat.reaction&&c.mixedCombat.triggers.reflexUsed&&!c.mixedCombat.remaining.sneak);check('reflex once',get('mbReflex').disabled);
 // Completion integration: exercise actual UI handlers for every new system.
 c=mk('Barbarian','v-colossus',10);api.open(c,true,()=>{});change('cpMap',true);change('cpSetup',true);change('cpX',3);change('cpY',2);change('cpTerrain','rough');await click('cpTerrainSet');change('cpSetup',false);await click('mbRage');await click('cpMove');check('colossus map moves through rough',c.mixedCombat.completion.tokens.self.pos[1]===2&&c.mixedCombat.completion.tokens.self.moved===5);
 c=mk('Bard','College of Lore',6);api.open(c,true,()=>{});change('cpLoreSpell','Fire Bolt');await click('cpLoreSave');change('cpLoreSpell','Magic Missile');await click('cpLoreSave');check('Lore spells prepared',c.mixedCombat.completion.lore.length===2&&markup.includes('Ozan · Ateş oku')&&markup.includes('Ozan · Büyülü füze'));change('mbSpell','Bard:Magic Missile');change('mbSlot','regular:1');await click('mbCast');check('Lore spell casts',c.mixedCombat.target.hp===15&&c.mixedCombat.regular[0]===1);
 c=mk('Bard','v-glamour',14);api.open(c,true,()=>{});change('cpMap',true);await click('cpVeil');change('cpAlly','ally1');change('cpX',8);change('cpY',4);await click('cpVeilMove');check('veil UI moves ally',c.mixedCombat.completion.tokens.ally1.pos[0]===8&&c.mixedCombat.completion.veilLeft===1);
 for(const [cl,sub,l,title] of [['Cleric','Life Domain',1,'Yaşam Yolu'],['Druid','Circle of the Land',2,'Toprak Yolu'],['Paladin','Oath of Devotion',1,'Adanmışlık Yolu']]){c=mk(cl,sub,l);api.open(c,true,()=>{});check(sub+' early path',markup.includes(title)&&markup.includes('Yol / kurulum tamamlandı'))}
 c=mk('Cleric','Life Domain',8);api.open(c,true,()=>{});change('cpBlessed','strike');await click('cpBlessedSave');await click('mbStrike');check('Blessed Strikes actual hit',c.mixedCombat.target.hp===19&&c.mixedCombat.completion.blessedUsed);
 for(const sub of ['v-dawn','v-root','v-thunder','v-war','v-death']){c=mk('Cleric',sub,1);api.open(c,true,()=>{});change('cpRite','Özel öğreti');change('cpApproved',true);await click('cpRiteSave');check(sub+' doctrine',c.mixedCombat.completion.rites.length===1&&markup.includes('Daima hazır alan büyüleri'))}
 c=mk('Cleric','v-archive',17);api.open(c,true,()=>{});change('cpArchiveApproved',true);change('cpArchiveTitle','Ay tapınağı');change('cpArchiveText','Kayıp harita');await click('cpArchiveAdd');check('archive hidden',!markup.includes('Kayıp harita'));change('cpArchiveQuery','harita');await click('cpArchiveSearch');check('archive revealed',markup.includes('Kayıp harita')&&c.mixedCombat.completion.archive[0].found);
 c=mk('Druid','Circle of the Land',14);api.open(c,true,()=>{});change('cpMap',true);change('cpX',3);change('cpY',3);await click('cpSanctuary');check('sanctuary creates',c.mixedCombat.completion.sanctuary.turns===10&&c.mixedCombat.spent['Druid:shape']===1);change('cpSetup',true);change('cpDamage',11);change('cpDamageType','Ateş');change('cpAlly','ally1');await click('cpAllyHurt');check('sanctuary ally resist',c.mixedCombat.completion.tokens.ally1.hp===25);
 c=mk('Druid','v-moon',14);api.open(c,true,()=>{});change('cpMoonForm','bear');await click('cpMoon');await click('cpMoonAttack');check('moon natural attack',c.mixedCombat.completion.moonOn&&c.mixedCombat.temp===42&&c.mixedCombat.target.hp===18);
 c=mk('Fighter','Champion',7);c.equipment={items:{Longbow:1,'Leather Armor':1},weapon:'Longbow',armor:'Leather Armor',shield:'',grip:'two'};api.open(c,true,()=>{});change('cpPrimary','Defense');change('cpStyle','Archery');await click('cpStyleSave');check('champion gear actual attack and AC',c.mixedCombat.completion.style==='Archery'&&api.stats(c,c.equipment).attack.bonus===9&&api.stats(c,c.equipment).ac===16);
 c=mk('Fighter','Eldritch Knight',18);c.spellChoices.prepared=['Magic Missile'];api.open(c,true,()=>{});await click('mbStrike');change('mbSpell','Fighter:Magic Missile');change('mbSlot','regular:1');await click('mbCast');check('advanced war magic consumes open attacks',c.mixedCombat.attackLeft===0&&c.mixedCombat.completion.runeUsed&&c.mixedCombat.regular[0]===1&&c.mixedCombat.target.hp===8);
 for(const sub of ['v-ancients','v-vengeance','v-crown','v-oathbreaker']){c=mk('Paladin',sub,3);api.open(c,true,()=>{});change('cpOathApproved',true);change('cpPledge','ZE onaylı yemin');await click('cpPledgeSave');check(sub+' oath',c.mixedCombat.completion.pledges[sub]&&!!get('cpOathManager'))}
 c=mk('Paladin','Oath of Devotion',15);api.open(c,true,()=>{});change('cpSmite','free:1');await click('mbStrike');check('Smite trigger',c.mixedCombat.target.hp===15&&c.mixedCombat.completion.cover&&!c.mixedCombat.bonus);await click('mbNext');check('smite cover expiration',!c.mixedCombat.completion.cover);
 c=mk('Paladin','Oath of Devotion',20);api.open(c,true,()=>{});change('cpMap',true);await click('cpNimbus');await click('mbTargetTurn');check('nimbus target start',c.mixedCombat.target.hp===20&&c.mixedCombat.completion.nimbus===100);
 c=mk('Ranger','v-companion',15);api.open(c,true,()=>{});change('cpMap',true);change('cpPetApproved',true);change('cpX',4);change('cpY',4);await click('cpPet');await click('cpPetCommand');await click('cpPetAttack');check('companion placement and attack',c.mixedCombat.completion.tokens.companion.hp===80&&c.mixedCombat.target.hp===19&&c.mixedCombat.completion.companionLeft===1);
 c=mk('Rogue','Thief',13);api.open(c,true,()=>{});change('cpItemApproved',true);change('cpItemName','Büyülü füze parşömeni');change('cpItemSpell','Magic Missile');await click('cpItemAdd');change('cpItem','item-1');await click('cpItemUse');check('scroll UI cast',c.mixedCombat.completion.items[0].charges===0&&c.mixedCombat.target.hp===15);
 c=mk('Rogue','Arcane Trickster',17);api.open(c,true,()=>{});change('cpStealApproved',true);change('cpEnemySpell','Magic Missile');change('cpEnemyMod',0);await click('cpSteal');check('steal UI',!c.mixedCombat.reaction&&c.mixedCombat.completion.stolen.id==='Magic Missile'&&markup.includes('Düzenbaz · Büyülü füze'));
 c=mk('Sorcerer','Draconic Sorcery',14);api.open(c,true,()=>{});change('cpMap',true);await click('cpWings');change('cpZ',4);await click('cpMove');check('wing UI flight',c.mixedCombat.completion.tokens.self.pos[2]===4);await click('cpWingsEnd');await click('cpFall');check('fall UI',c.mixedCombat.hp===32&&c.mixedCombat.completion.tokens.self.pos[2]===0);
 c=mk('Sorcerer','Draconic Sorcery',18);api.open(c,true,()=>{});change('cpMap',true);change('cpX',4);change('cpY',4);change('cpNoConc',true);await click('cpDragon');await click('cpDragonAttack');check('dragon UI',c.mixedCombat.completion.dragon.active&&c.mixedCombat.completion.dragon.acted&&c.mixedCombat.target.hp===0);
 c=mk('Wizard','v-conj',10);api.open(c,true,()=>{});change('cpMap',true);change('cpX',10);change('cpY',10);change('cpCarry','ally1');change('cpPortalApproved',true);await click('cpPortal');check('portal UI',c.mixedCombat.completion.tokens.self.pos[0]===10&&c.mixedCombat.completion.tokens.ally1.pos[0]===11&&!c.mixedCombat.bonus);
 // Dev.12.19: these exercise the actual new controls and their persisted state.
 c=mk('Barbarian','Berserker',14);api.open(c,true,()=>{});change('cpMap',true);change('mbFright2',false);await click('mbFright');
 check('area fear distinct selected targets',c.mixedCombat.targets[0].effects.some(e=>e.spell==='berserker-fright'&&e.turns===10&&e.repeat)&&c.mixedCombat.targets[1].effects.some(e=>e.label==='Korkmuş')&&!c.mixedCombat.targets[2].effects.some(e=>e.label==='Korkmuş')&&!c.mixedCombat.bonus&&!c.mixedCombat.spent['Barbarian:rage']);
 change('cpGMmove',true);change('cpActor','enemy0');change('cpX',4);change('cpY',2);await click('cpMove');check('fear cannot approach',c.mixedCombat.completion.tokens.enemy0.pos[0]===5);
 change('cpX',5);change('cpY',4);await click('cpMove');check('fear can move sideways',c.mixedCombat.completion.tokens.enemy0.pos[1]===4&&c.mixedCombat.completion.tokens.enemy0.moved===5);
 await click('mbTargetTurn');check('failed fear repeat and move refresh',c.mixedCombat.targets[0].effects[0].turns===9&&c.mixedCombat.completion.tokens.enemy0.moved===0);
 change('mbSave',10);await click('mbTargetTurn');check('successful repeat ends fear',!c.mixedCombat.targets[0].effects.some(e=>e.spell==='berserker-fright'));
 await click('mbNext');await click('mbFright');check('fright reuse spends Rage',c.mixedCombat.spent['Barbarian:rage']===1);
 c=mk('Barbarian','Berserker',6);api.open(c,true,()=>{});await click('mbRage');await click('mbReckless');change('mbAttackWeapon','unarmed');await click('mbStrike');
 check('unarmed strength frenzy in actual attack',c.mixedCombat.target.hp===13&&c.mixedCombat.barbarian.frenzyUsed);
 await click('mbEnemyAttack');check('reckless incoming advantage',api.rolls.some(v=>v.title==='Düşman saldırısı'&&v.n===2));await click('mbNext');check('reckless resets',!c.mixedCombat.barbarian.reckless&&!c.mixedCombat.barbarian.frenzyUsed);
 c=mk('Barbarian','v-beast',5);api.open(c,true,()=>{});change('cpMap',true);change('mbBeastForm','hawk');await click('mbRage');change('cpX',3);change('cpY',11);await click('cpMove');check('hawk map speed',c.mixedCombat.completion.tokens.self.moved===40);
 c=mk('Barbarian','v-chaos',5);api.open(c,true,()=>{});change('cpMap',true);await click('mbRage');check('rune for Protection',c.mixedCombat.barbarian.rune===4&&c.mixedCombat.temp===5);
 c=mk('Barbarian','v-colossus',5);api.open(c,true,()=>{});change('cpMap',true);change('cpSetup',true);change('cpActor','enemy0');change('cpX',5);change('cpY',5);await click('cpMove');change('cpSetup',false);await click('mbRage');change('mbPushApproved',true);change('mbSave',-10);
 check('colossus rage carrying and reach',api.stats(c,c.equipment).capacity===540&&!get('mbStrike').disabled);await click('mbStrike');check('colossus actual forced movement',c.mixedCombat.completion.tokens.enemy0.pos.join()==='7,7,0');await click('mbRageEnd');check('carry restores after rage',api.stats(c,c.equipment).capacity===270);
 c=mk('Bard','College of Lore',6);api.open(c,true,()=>{});change('mbLoreSkill0',true);change('mbLoreSkill3',true);change('mbLoreSkill4',true);change('mbLoreSkill6',true);
 check('three unique lore skill choices',c.progression.subclassData.loreSkills.length===3&&c.progression.subclassData.loreSkills.includes('Atletizm'));
 change('mbLoreSkill','Atletizm');await click('mbLoreOwnCheck');check('lore actual proficiency check',markup.includes('Atletizm · 22/15'));change('mbLoreAttack',true);change('mbEnemyBonus',0);await click('mbEnemyAttack');check('Cutting Words prevents hit',c.mixedCombat.hp===40&&!c.mixedCombat.reaction&&c.mixedCombat.spent['Bard:inspiration']===1&&markup.includes('Keskin Sözler'));
 await click('mbNext');change('mbLoreBonus',2);await click('mbLoreEnemyCheck');check('Cutting Words enemy check',c.mixedCombat.spent['Bard:inspiration']===2&&markup.includes('17 → 13/15'));
 c=mk('Bard','v-banner',3);api.open(c,true,()=>{});change('cpMap',true);change('mbSupport1',true);await app.querySelectorAll('[data-mb-path]').find(e=>e.dataset.mbPath==='banner').onclick();check('banner only selected ally',c.mixedCombat.completion.tokens.ally2.temp===4&&c.mixedCombat.completion.tokens.ally1.temp===0);
 change('cpSetup',true);change('cpAlly','ally2');change('cpDamage',3);await click('cpAllyHurt');check('banner temp absorbs actual damage',c.mixedCombat.completion.tokens.ally2.hp===30&&c.mixedCombat.completion.tokens.ally2.temp===1);
 c=mk('Bard','v-glamour',3);api.open(c,true,()=>{});change('cpMap',true);await app.querySelectorAll('[data-mb-path]').find(e=>e.dataset.mbPath==='glamour').onclick();check('glamour two allies receive temp',c.mixedCombat.temp===6&&c.mixedCombat.completion.tokens.ally1.temp===6&&c.mixedCombat.completion.tokens.ally2.temp===6);
 await click('mbNext');await click('cpGlamour');change('cpAlly','ally1');change('cpX',3);change('cpY',6);await click('cpGlamourMove');check('early glamour movement',c.mixedCombat.completion.tokens.ally1.pos[1]===6&&c.mixedCombat.completion.glamourLeft===1);await click('cpGlamourMove');check('same ally only once',c.mixedCombat.completion.glamourLeft===1);
 c=mk('Bard','v-blade',3);api.open(c,true,()=>{});change('cpMap',true);change('cpSetup',true);change('cpActor','enemy0');change('cpX',4);change('cpY',2);await click('cpMove');change('cpActor','enemy1');change('cpX',5);await click('cpMove');change('cpSetup',false);change('mbPathBlade',true);change('mbBladeOption','sweep');change('mbBladeTarget',1);await click('mbStrike');check('blade sweep hits both',c.mixedCombat.target.hp===19&&c.mixedCombat.targets[1].hp===26&&c.mixedCombat.spent['Bard:inspiration']===1);
 await click('mbNext');change('mbBladeOption','step');await click('mbStrike');check('blade step actual movement credit',c.mixedCombat.completion.bladeStep===10&&c.mixedCombat.spent['Bard:inspiration']===2);await click('mbNext');check('blade movement resets',c.mixedCombat.completion.bladeStep===0);
 // Dev.12.20: actual Cleric and Druid interactions.
 const feature=async id=>{const e=app.querySelectorAll('[data-mb-feature]').find(e=>e.dataset.mbFeature===id);if(!e||e.disabled)throw Error('feature unavailable '+id);await e.onclick();};
 const pathAction=async id=>{const e=app.querySelectorAll('[data-mb-path]').find(e=>e.dataset.mbPath===id);if(!e||e.disabled)throw Error('path unavailable '+id);await e.onclick();};
 c=mk('Cleric','Life Domain',6);c.spellChoices.prepared=['Cure Wounds','Healing Word'];api.open(c,true,()=>{});change('cpMap',true);change('cpSetup',true);change('cpDamage',25);await click('cpAllyHurt');change('cpAlly','ally2');await click('cpAllyHurt');change('cpLifeAlly1',10);change('cpLifeAlly2',10);await click('cpPreserveLife');check('Life channel split between injured allies',c.mixedCombat.completion.tokens.ally1.hp===15&&c.mixedCombat.completion.tokens.ally2.hp===15&&c.mixedCombat.spent['Cleric:channel']===1&&!c.mixedCombat.action);
 await click('mbNext');change('mbDamage',8);await click('mbHurt');const lifeHP=c.mixedCombat.hp;change('mbSpell','Cleric:Healing Word');change('mbHealKey','ally1');change('mbSlot','regular:1');await click('mbCast');check('Life slot healing and Blessed Healer',c.mixedCombat.completion.tokens.ally1.hp===30&&c.mixedCombat.hp===lifeHP+3&&c.mixedCombat.regular[0]===1&&!c.mixedCombat.bonus);
 c=mk('Cleric','Life Domain',17);c.spellChoices.prepared=['Cure Wounds'];api.open(c,true,()=>{});change('cpMap',true);change('cpSetup',true);change('cpDamage',25);await click('cpAllyHurt');change('mbSpell','Cleric:Cure Wounds');change('mbHealKey','ally1');change('mbSlot','regular:1');let diceBefore=api.rolls.length;await click('mbCast');check('Supreme healing max dice not rolled',c.mixedCombat.completion.tokens.ally1.hp===28&&api.rolls.length===diceBefore&&c.mixedCombat.regular[0]===1);
 for(const [sub,id,label] of [['v-dawn','dawn-flare','Aydınlatılmış'],['v-root','root-snare','Kısıtlanmış'],['v-thunder','thunder-echo','İtildi']]){
  c=mk('Cleric',sub,2);api.open(c,true,()=>{});change('cpMap',true);if(sub==='v-thunder'){change('cpSetup',true);change('cpActor','enemy1');change('cpX',6);change('cpY',2);await click('cpMove');change('cpSetup',false)}change('mbSave',-10);await feature(id);check(sub+' failed save condition',c.mixedCombat.spent['Cleric:channel']===1&&c.mixedCombat.target.effects.some(e=>e.label===label));if(sub==='v-thunder')check('thunder moves actual position',c.mixedCombat.completion.tokens.enemy0.pos.join()==='7,3,0');if(sub==='v-root'){change('cpActor','enemy0');change('cpGMmove',true);change('cpX',6);change('cpY',2);await click('cpMove');check('root prevents enemy movement',c.mixedCombat.completion.tokens.enemy0.pos.join()==='5,3,0')}await click('mbTargetTurn');check(sub+' condition expires',!c.mixedCombat.target.effects.some(e=>e.label===label));
 }
 c=mk('Cleric','v-archive',2);api.open(c,true,()=>{});change('mbKnowledge','Tarih');change('mbCheckDC',30);await feature('archive-recall');check('archive failed check spends channel once',c.mixedCombat.spent['Cleric:channel']===1&&c.mixedCombat.action&&markup.includes('İlk 21'));
 c=mk('Cleric','v-mirror',2);api.open(c,true,()=>{});await feature('mirror-veil');let h=c.mixedCombat.hp;change('mbDamage',7);change('mbDamageAttack',true);await click('mbHurt');check('mirror halves only next attack',c.mixedCombat.hp===h-3&&!c.mixedCombat.ward);
 c=mk('Cleric','v-war',2);api.open(c,true,()=>{});await feature('iron-blessing');change('mbAttackWeapon','unarmed');await click('mbStrike');check('war seal stays after unarmed',c.mixedCombat.warMark===2);await click('mbNext');change('mbAttackWeapon','equipped');diceBefore=api.rolls.length;await click('mbStrike');check('war seal rolls on weapon then clears',!c.mixedCombat.warMark&&api.rolls.slice(diceBefore).some(r=>r.d===4&&r.title.includes('Mühür')));
 c=mk('Cleric','v-death',2);api.open(c,true,()=>{});await click('mbNext');c.mixedCombat.target.hp=0;await click('mbNext');await feature('last-lantern');check('death claims corpse once',c.mixedCombat.claimed&&c.mixedCombat.temp===8&&c.mixedCombat.spent['Cleric:channel']===1);
 c=mk('Druid','v-moon',2);api.open(c,true,()=>{});change('cpMap',true);change('cpMoonForm','scout');await click('cpMoon');check('scout speed/AC/temp',c.mixedCombat.completion.moon==='scout'&&c.mixedCombat.temp===4&&markup.includes('hareket 0 ft / 50 ft'));change('cpX',3);change('cpY',13);await click('cpMove');check('scout actual 50-ft movement',c.mixedCombat.completion.tokens.self.pos[1]===13&&c.mixedCombat.completion.tokens.self.moved===50);await click('cpMoonEnd');check('moon form ends and removes own temporary HP',!c.mixedCombat.completion.moonOn&&!c.mixedCombat.temp);
 c=mk('Druid','v-spore',2);api.open(c,true,()=>{});await pathAction('spore');await click('mbNext');await click('mbStrike');check('spore necrotic melee bonus',c.mixedCombat.target.hp===19&&c.mixedCombat.remaining.paths.spore.turn);change('mbDamage',4);await click('mbHurt');check('spore ends on loss of its temp',!c.mixedCombat.temp&&!c.mixedCombat.remaining.paths.spore.turns);
 c=mk('Druid','v-stars',2);c.spellChoices.prepared=['Healing Word'];api.open(c,true,()=>{});change('cpMap',true);change('cpSetup',true);change('cpDamage',25);await click('cpAllyHurt');change('cpAlly','ally2');await click('cpAllyHurt');change('mbPathProfile','chalice');await pathAction('stars');await click('mbNext');change('mbSpell','Druid:Healing Word');change('mbHealKey','ally1');change('mbChaliceTarget','ally2');change('mbSlot','regular:1');await click('mbCast');check('star chalice chooses actual second ally and rolls d8',c.mixedCombat.completion.tokens.ally1.hp===17&&c.mixedCombat.completion.tokens.ally2.hp===13&&api.rolls.at(-1).d===8);
 await click('mbStarsEnd');await click('mbNext');change('mbPathProfile','archer');await pathAction('stars');await click('mbNext');await click('mbFormAttack');check('star archer ranged attack',c.mixedCombat.target.hp===22&&!c.mixedCombat.bonus);
 // Dev.12.21 new actual handlers
 c=mk('Paladin','Oath of Devotion',3);api.open(c,true,()=>{});change('mtSacred',true);change('mtSacredType','Işınım');await click('mbStrike');check('sacred weapon channel and duration',c.mixedCombat.completion.sacredTurns===100&&c.mixedCombat.spent['Paladin:channel']===1&&c.mixedCombat.bonus);
 c=mk('Ranger','Hunter',11);api.open(c,true,()=>{});change('mtPrey','horde');change('mtHorde',1);change('mtHordeOK',true);await click('mbStrike');check('horde UI damages two separate targets',c.mixedCombat.targets[0].hp===23&&c.mixedCombat.targets[1].hp===23&&c.mixedCombat.mastery.hordeUsed);
 c=mk('Rogue','Thief',3);api.open(c,true,()=>{});change('cpMap',true);change('cpSetup',true);change('cpX',3);change('cpY',2);await click('cpSetObject');change('cpSetup',false);await click('cpFastHands');check('Thief real lock UI',c.mixedCombat.mastery.lockCells['3,2']==='open'&&!c.mixedCombat.bonus);
 c=mk('Rogue','Thief',17);api.open(c,true,()=>{});await click('mtInit');check('Thief real order UI',c.mixedCombat.mastery.order.some(x=>x.id==='self2')&&c.mixedCombat.mastery.order.length===7);await click('mtNext');check('timeline advances',c.mixedCombat.mastery.orderIndex===1);
 c=mk('Wizard','Evoker',6);api.open(c,true,()=>{});change('mtBook','Magic Missile');await click('mtLearn');let prepare=app.querySelectorAll('[data-mt-prepare]')[0];await prepare.onclick();check('Evoker new book spell is prepared',c.mixedCombat.mastery.prepared.includes('Magic Missile')&&markup.includes('Büyülü füze'));
 change('mbSpell','Wizard:Fireball');change('mbSlot','regular:3');change('mbArea0',true);change('mtAreaally1',true);change('mtProtectally1',true);change('mbAreaApproved',true);await click('mbCast');check('Evoker protects real ally',c.mixedCombat.completion.tokens.ally1.hp===30&&c.mixedCombat.target.hp<30);
 c=mk('Ranger','v-companion',3);api.open(c,true,()=>{});change('cpMap',true);change('cpPetApproved',true);change('cpX',4);change('cpY',4);await click('cpPet');await click('cpPetCommand');check('early companion command only one',c.mixedCombat.completion.companionLeft===1);
 c=mk('Wizard','v-conj',2);api.open(c,true,()=>{});change('cpMap',true);change('cpX',3);change('cpY',2);await click('mbWizard');check('Wizard real 15ft portal move',c.mixedCombat.completion.tokens.self.pos[1]===2&&!c.mixedCombat.bonus);
 c=mk('Fighter','Champion',18);c.actionState.hp=0;api.open(c,true,()=>{});await click('mtDeath');check('Champion death save two d20',api.rolls.at(-1).n===2&&c.mixedCombat.death.success===1);
 // Dev.12.22 reaction windows and real resource/condition changes.
 const declare=async(id,degree=0)=>{change('rxEnemySpell',id);change('rxEnemyDegree',degree);change('rxApproved',true);await click('rxDeclare')};
 c=mk('Wizard','Evoker',5);c.spellChoices.prepared=['Shield','Counterspell','Mage Armor'];api.open(c,true,()=>{});
 change('rxEnemyCon',-10);await declare('Fireball',3);check('enemy cast pending',c.mixedCombat.reactions.event.spell==='Fireball');
 change('rxChoice','Wizard:Counterspell|regular|3');await click('rxResolve');check('counterspell cancels enemy and spends own slot',c.mixedCombat.hp===32&&c.mixedCombat.regular[2]===1&&!c.mixedCombat.reaction&&c.mixedCombat.reactions.castCounts[0][3]===0&&!c.mixedCombat.reactions.event);
 await click('mbNext');await declare('Magic Missile',1);change('rxChoice','Wizard:Shield|regular|1');await click('rxResolve');check('shield blocks missile',c.mixedCombat.hp===32&&c.mixedCombat.regular[0]===1&&!c.mixedCombat.reaction&&c.mixedCombat.reactions.castCounts[0][1]===1&&c.mixedCombat.effects.some(e=>e.spell==='Shield'));
 await click('mbNext');await declare('Ray of Frost');await click('rxResolve');check('enemy ray actual damage and condition',c.mixedCombat.hp<32&&c.mixedCombat.effects.some(e=>e.spell==='Ray of Frost')&&c.mixedCombat.reactions.castCounts[0][0]===1);
 await declare('Fire Bolt');await click('rxCancel');check('cancel no enemy slot spent',!c.mixedCombat.reactions.event&&c.mixedCombat.reactions.castCounts[0][0]===1);
 c=mk('Wizard','Evoker',5);c.spellChoices.prepared=['Counterspell'];api.open(c,true,()=>{});change('rxEnemyCon',20);await declare('Fireball',3);change('rxChoice','Wizard:Counterspell|regular|3');await click('rxResolve');check('failed counterspell spends both and damages',c.mixedCombat.hp<32&&c.mixedCombat.regular[2]===1&&c.mixedCombat.reactions.castCounts[0][3]===1);
 c=mk('Warlock','Fiend Patron',1);c.spellChoices.prepared=['Hellish Rebuke','Armor of Agathys','Hex'];api.open(c,true,()=>{});change('mbEnemyBonus',20);await click('mbEnemyAttack');check('hurt opens rebuke',c.mixedCombat.reactions.lastHurt===0);change('rxChoice','Warlock:Hellish Rebuke|pact|1');await click('rxRebuke');check('rebuke spends real pact and damages source',c.mixedCombat.target.hp<30&&c.mixedCombat.pact===1&&!c.mixedCombat.reaction);
 c=mk('Warlock','Fiend Patron',1);c.spellChoices.prepared=['Armor of Agathys'];api.open(c,true,()=>{});change('mbSpell','Warlock:Armor of Agathys');change('mbSlot','pact:1');change('mbSelf','self');await click('mbCast');check('agathys actual temp',c.mixedCombat.temp===5&&c.mixedCombat.effects.some(e=>e.spell==='Armor of Agathys'));change('mbEnemyBonus',20);await click('mbEnemyAttack');check('agathys recoil and expiration',c.mixedCombat.target.hp===25&&c.mixedCombat.temp===0&&!c.mixedCombat.effects.some(e=>e.spell==='Armor of Agathys'));
 c=mk('Cleric','Life Domain',3);c.spellChoices.prepared=['Bless'];api.open(c,true,()=>{});change('mbSpell','Cleric:Bless');change('mbSlot','regular:1');await click('mbCast');check('bless own effect',c.mixedCombat.effects.some(e=>e.spell==='Bless'));await click('mbNext');let blessing=api.rolls.length;await click('mbStrike');check('bless physical d4',api.rolls.slice(blessing).some(x=>x.d===4&&x.title.includes('Kutsama')));
 c=mk('Warlock','Fiend Patron',1);c.spellChoices.prepared=['Hex'];api.open(c,true,()=>{});change('mbSpell','Warlock:Hex');change('mbSlot','pact:1');await click('mbCast');check('hex concentration applied',c.mixedCombat.conc==='Hex'&&c.mixedCombat.target.effects.some(e=>e.spell==='Hex'));await click('mbStrike');check('hex extra typed damage',c.mixedCombat.target.hp===19);
 c=mk('Wizard','Evoker',5);c.spellChoices.prepared=['Counterspell','Feather Fall'];api.open(c,true,()=>{});change('rxComponents',false);await declare('Hold Person',2);check('unobservable spell cannot be countered',!markup.includes('Wizard:Counterspell|regular|3'));await click('rxCancel');
 change('rxComponents',true);change('rxEnemyDC',40);await declare('Hold Person',2);await click('rxResolve');check('enemy concentration condition',c.mixedCombat.reactions.enemyConc[0]==='Hold Person'&&c.mixedCombat.effects.some(e=>e.spell==='Hold Person'&&e.caster===0));await click('rxStopConc');check('ending concentration removes condition',!c.mixedCombat.reactions.enemyConc[0]&&!c.mixedCombat.effects.some(e=>e.spell==='Hold Person'));
 c.mixedCombat.completion.map=true;c.mixedCombat.completion.tokens.self.pos=[3,3,24];c.mixedCombat.completion.fallPending=120;api.open(c,true,()=>{});change('rxChoice','Wizard:Feather Fall|regular|1');await click('rxFeather');check('feather fall uses slot, reaction and 60ft descent',c.mixedCombat.completion.fallPending===60&&c.mixedCombat.reactions.feather>0&&c.mixedCombat.regular[0]===1&&!c.mixedCombat.reaction);let oldround=c.mixedCombat.round;await click('mbNext');check('feather lands without damage on next turn',c.mixedCombat.completion.fallPending===0&&!c.mixedCombat.reactions.feather&&c.mixedCombat.hp===32&&c.mixedCombat.round===oldround+1);
 // Dev.12.23 actual encounter AI, slot budgets, geometry and three-creature Feather Fall.
 c=mk('Wizard','Evoker',5);c.spellChoices.prepared=['Counterspell','Shield','Fireball','Feather Fall'];api.open(c,true,()=>{});
 change('enProfile','ember');await click('enApply');check('profile persists with AC and spell resources',c.mixedCombat.encounter.rows[0].profile==='ember'&&c.mixedCombat.targetSettings[0].ac===12&&markup.includes('Köz Büyücüsü'));
 await click('enAct');check('AI produces valid enemy spell event',c.mixedCombat.reactions.event.spell==='Fire Bolt'&&!c.mixedCombat.encounter.rows[0].acted);
 change('rxChoice','Wizard:Counterspell|regular|3');await click('rxResolve');check('AI committed action even if countered',c.mixedCombat.encounter.rows[0].acted&&!c.mixedCombat.reactions.event&&get('enAct').disabled);
 await click('enAdvance');check('enemy turn refreshes only enemy action',!c.mixedCombat.encounter.rows[0].acted&&c.mixedCombat.encounter.rows[0].turn===2&&!c.mixedCombat.reaction);
 await click('mbNext');change('rxEnemySpell','Magic Missile');change('rxEnemyDegree',1);change('rxApproved',true);await click('rxDeclare');change('rxChoice','Wizard:Shield|regular|1');await click('rxResolve');check('profile missile spent and shield prevents damage',c.mixedCombat.reactions.castCounts[0][1]===1&&c.mixedCombat.encounter.rows[0].acted);
 selectTarget(1);change('enProfile','raider');await click('enApply');check('independent enemy budgets',c.mixedCombat.encounter.rows[0].profile==='ember'&&c.mixedCombat.encounter.rows[1].profile==='raider'&&c.mixedCombat.reactions.castCounts[0][1]===1);
 change('cpMap',true);change('cpSetup',true);change('cpActor','enemy1');change('cpX',10);change('cpY',3);await click('cpMove');change('cpSetup',false);let beforeMove=[...c.mixedCombat.completion.tokens.enemy1.pos];await click('enAct');check('raider AI moves toward player',c.mixedCombat.completion.tokens.enemy1.pos[0]<beforeMove[0]&&c.mixedCombat.encounter.rows[1].acted&&c.mixedCombat.completion.tokens.enemy1.moved<=30);
 c=mk('Wizard','Evoker',6);c.spellChoices.prepared=['Fireball','Feather Fall'];api.open(c,true,()=>{});change('cpMap',true);change('mbSpell','Wizard:Fireball');change('mbSlot','regular:3');change('enAutoArea',true);check('area highlights and previews targets',markup.includes('spell-area')&&markup.includes('Kendim')&&markup.includes('Hedef 1'));
 change('enAim0',24);change('enAim1',24);await click('mbCast');check('empty area not charged',c.mixedCombat.regular[2]===0&&c.mixedCombat.action);
 change('enAim0',5);change('enAim1',3);change('mtProtectally1',true);let prior=c.mixedCombat.hp;await click('mbCast');check('auto area hits self and foes, preserves protected ally',c.mixedCombat.hp<prior&&c.mixedCombat.targets.some(t=>t.hp<30)&&c.mixedCombat.completion.tokens.ally1.hp===30&&c.mixedCombat.regular[2]===1);
 c=mk('Wizard','Evoker',5);c.spellChoices.prepared=['Feather Fall'];api.open(c,true,()=>{});change('cpMap',true);change('cpSetup',true);change('cpActor','ally1');change('cpX',3);change('cpY',4);change('cpZ',10);await click('cpMove');change('cpActor','ally2');change('cpX',4);change('cpY',3);await click('cpMove');change('cpSetup',false);await click('enFallally1');await click('enFallally2');change('enFeatherally1',true);change('enFeatherally2',true);change('rxChoice','Wizard:Feather Fall|regular|1');await click('rxFeather');check('two allies feather protected by one reaction and one slot',c.mixedCombat.regular[0]===1&&!c.mixedCombat.reaction&&c.mixedCombat.completion.tokens.ally1.pos[2]===0&&c.mixedCombat.completion.tokens.ally2.pos[2]===0&&c.mixedCombat.completion.tokens.ally1.hp===30&&c.mixedCombat.completion.tokens.ally2.hp===30);
 c=mk('Wizard','Evoker',7);c.spellChoices.prepared=['Counterspell'];api.open(c,true,()=>{});change('cpMap',true);change('enProfile','ember');await click('enApply');change('cpSetup',true);for(const [k,x,y] of [['enemy0',11,3],['enemy1',12,3],['enemy2',13,4]]){change('cpActor',k);change('cpX',x);change('cpY',y);await click('cpMove')}change('cpSetup',false);
 await click('enAct');check('AI Fireball avoids its allies and has geometric center',c.mixedCombat.reactions.event.spell==='Fireball'&&c.mixedCombat.reactions.event.areaAim.join()==='3,3,0');let oldD=api.rolls.length;await click('rxResolve');check('enemy area damages player allies but not distant enemy',c.mixedCombat.completion.tokens.ally1.hp<30&&c.mixedCombat.completion.tokens.ally2.hp<30&&c.mixedCombat.targets.every(t=>t.hp===30)&&c.mixedCombat.reactions.castCounts[0][3]===1&&api.rolls.slice(oldD).filter(x=>x.d===6&&x.n===8).length===1);
 c.mixedCombat.reactions.castCounts[0][3]=2;api.open(c,true,()=>{});await click('enAdvance');change('rxEnemySpell','Fireball');change('rxEnemyDegree',3);change('rxApproved',true);check('exhausted enemy degree cannot be declared',get('rxDeclare').disabled);
 // Dev.12.24: opt-in roster growth, actual ally actions, new opponent HP, initiative and persisted extra targets.
 c=mk('Wizard','Evoker',6);c.spellChoices.prepared=['Fireball','Feather Fall','Counterspell'];api.open(c,true,()=>{});
 await click('enAddFoe');await click('enAddFoe');await click('enAddFoe');await click('enAddAlly');await click('enAddAlly');
 check('expanded roster caps at six enemies and four allies',c.mixedCombat.targets.length===6&&Object.keys(c.mixedCombat.encounter.allies).length===4&&get('enAddFoe').disabled&&get('enAddAlly').disabled);
 check('all ledgers resized',c.mixedCombat.reactions.castCounts.length===6&&c.mixedCombat.mastery.defenses.length===6&&c.mixedCombat.triggers.exiles.length===6&&c.mixedCombat.tactics.hitBy.length===6);
 change('cpMap',true);check('new tokens rendered',markup.includes('H6')&&markup.includes('A4'));
 selectTarget(5);change('enProfile','sentinel');await click('enApply');check('profile has actual max HP',c.mixedCombat.target.hp===48&&c.mixedCombat.target.max===48&&c.mixedCombat.targetSettings[5].ac===17&&markup.includes('48/48 SP'));
 change('enRoleally4','scout');change('enNameally4','Neris');await click('enRoleApplyally4');check('independent ally name, HP, role',c.mixedCombat.completion.tokens.ally4.name==='Neris'&&c.mixedCombat.completion.tokens.ally4.hp===26&&c.mixedCombat.encounter.allies.ally4.profile==='scout');
 let totalBefore=c.mixedCombat.targets.reduce((a,x)=>a+x.hp,0);await click('enAllyActally4');check('ally real attack damages enemy and spends only own action',c.mixedCombat.targets.reduce((a,x)=>a+x.hp,0)<totalBefore&&c.mixedCombat.encounter.allies.ally4.acted&&c.mixedCombat.action&&c.mixedCombat.reaction&&get('enAllyActally4').disabled);
 await click('mbNext');check('player turn does not refresh ally act',c.mixedCombat.encounter.allies.ally4.acted);await click('enAllyTurnally4');check('own turn refreshes ally',!c.mixedCombat.encounter.allies.ally4.acted);
 c.mixedCombat=JSON.parse(JSON.stringify(c.mixedCombat));api.open(c,true,()=>{});check('extended roster restores HP and actor names',c.mixedCombat.targetIndex===5&&markup.includes('48/48 SP')&&markup.includes('Neris')&&get('enAddFoe').disabled);
 // Ally-target weapon attack bypasses player HP/reaction, respects own action limit.
 change('cpSetup',true);change('cpActor','enemy5');change('cpX',3);change('cpY',8);change('cpZ',0);await click('cpMove');change('cpActor','ally4');change('cpX',3);change('cpY',7);await click('cpMove');change('cpSetup',false);change('enTargetAllies',true);let allyBefore=c.mixedCombat.completion.tokens.ally4.hp,playerBefore=c.mixedCombat.hp;await click('enAct');check('enemy attack chooses closest ally, not player',c.mixedCombat.completion.tokens.ally4.hp<allyBefore&&c.mixedCombat.hp===playerBefore&&c.mixedCombat.encounter.rows[5].acted);
 // Area casting includes additional targets and protectable allies.
 change('mbSpell','Wizard:Fireball');change('mbSlot','regular:3');change('mbArea5',true);change('mtAreaally4',true);change('mtProtectally4',true);change('mbAreaApproved',true);let priorAlly=c.mixedCombat.completion.tokens.ally4.hp;await click('mbCast');check('sixth target and fourth ally integrated in area spell',c.mixedCombat.targets[5].hp<48&&c.mixedCombat.completion.tokens.ally4.hp===priorAlly&&c.mixedCombat.regular[2]===1);
 // Generic initiative works outside subclasses that originally exposed it.
 c=mk('Wizard','Evoker',6);api.open(c,true,()=>{});await click('enAddFoe');await click('enAddAlly');change('cpMap',true);change('enRoleally3','guard');await click('enRoleApplyally3');await click('mtInit');check('generic initiative includes every actor',c.mixedCombat.mastery.order.length===8&&c.mixedCombat.mastery.order.some(x=>x.id==='enemy3')&&c.mixedCombat.mastery.order.some(x=>x.id==='ally3')&&get('enAddFoe').disabled);
 check('out-of-turn ally action unavailable',get('enAllyActally3').disabled||c.mixedCombat.mastery.order[c.mixedCombat.mastery.orderIndex].id==='ally3');
 // Dev.12.25: death saves, targeted spell reaction and area targeting.
 c=mk('Wizard','Evoker',6);c.spellChoices.prepared=['Counterspell','Shield','Fireball'];api.open(c,true,()=>{});change('cpMap',true);
 await click('enAddAlly');await click('enAddAlly');
 change('enRoleally4','guard');await click('enRoleApplyally4');
 change('cpSetup',true);change('cpAlly','ally4');change('cpDamage',38);await click('cpAllyHurt');
 check('ally 0 HP has own death controls',c.mixedCombat.completion.tokens.ally4.hp===0&&markup.includes('Ölüm kurtulması')&&get('enAllyActally4').disabled&&!get('enDeathally4').disabled);
 await click('enDeathally4');check('one roll each turn',c.mixedCombat.completion.tokens.ally4.death.success===1&&get('enDeathally4').disabled);
 await click('enAllyTurnally4');await click('enDeathally4');await click('enAllyTurnally4');await click('enDeathally4');check('three successful rolls stabilize ally',c.mixedCombat.completion.tokens.ally4.death.stable&&c.mixedCombat.completion.tokens.ally4.hp===0);
 change('cpDamage',5);await click('cpAllyHeal');check('healing wakes stabilised ally',c.mixedCombat.completion.tokens.ally4.hp===5&&!c.mixedCombat.completion.tokens.ally4.death.stable&&markup.includes('Ayağa kalk'));
 await click('enStandally4');check('stand consumes ally movement',c.mixedCombat.completion.tokens.ally4.moved===15&&!c.mixedCombat.completion.tokens.ally4.effects.some(v=>v.label==='Yere düşmüş'));
 change('rxCastTarget','ally4');change('rxEnemySpell','Hold Person');change('rxEnemyDegree',2);change('rxEnemyDC',40);change('rxApproved',true);await click('rxDeclare');
 check('muster targeted spell event',c.mixedCombat.reactions.event.target==='ally4'&&markup.includes('→ Müttefik 4'));
 await click('rxResolve');check('target spell effects only ally',c.mixedCombat.completion.tokens.ally4.effects.some(v=>v.spell==='Hold Person')&&!c.mixedCombat.effects.some(v=>v.spell==='Hold Person'));
 await click('rxStopConc');check('stop enemy concentration affects ally',!c.mixedCombat.completion.tokens.ally4.effects.some(v=>v.spell==='Hold Person'));
 change('rxEnemySpell','Magic Missile');change('rxEnemyDegree',1);change('rxEnemyCon',-10);change('rxApproved',true);await click('rxDeclare');
 check('targeted missile cannot trigger caster shield',!markup.match(/<select id="rxChoice">([\s\S]*?)<\/select>/)?.[1]?.includes('Wizard:Shield')&&c.mixedCombat.reactions.event.target==='ally4');
 change('rxChoice','Wizard:Counterspell|regular|3');let beforeA=c.mixedCombat.completion.tokens.ally4.hp;await click('rxResolve');check('counterspell protects ally and preserves enemy slot',c.mixedCombat.completion.tokens.ally4.hp===beforeA&&!c.mixedCombat.reaction&&c.mixedCombat.reactions.castCounts[0][1]===0);
 await click('mbNext');const priorSelf=c.mixedCombat.hp;change('rxEnemySpell','Magic Missile');change('rxEnemyDegree',1);change('rxApproved',true);await click('rxDeclare');await click('rxResolve');check('uncountered targeted missile damages ally only',c.mixedCombat.completion.tokens.ally4.hp===0&&c.mixedCombat.hp===priorSelf&&c.mixedCombat.reactions.castCounts[0][1]===1);
 change('cpSetup',true);change('cpAlly','ally4');change('cpDamage',1);await click('cpAllyHurt');check('damage to downed ally adds failure',c.mixedCombat.completion.tokens.ally4.death.fail===1);
 c=mk('Wizard','Evoker',6);api.open(c,true,()=>{});change('cpMap',true);change('cpSetup',true);change('cpActor','enemy0');change('cpX',18);change('cpY',18);await click('cpMove');change('cpActor','ally1');change('cpX',18);change('cpY',19);await click('cpMove');change('cpAlly','ally1');change('cpDamage',18);await click('cpAllyHurt');change('cpSetup',false);
 change('enProfile','frost');await click('enApply');change('enTargetAllies',true);await click('enAct');check('caster AI selects wounded nearby ally',c.mixedCombat.reactions.event?.target==='ally1'&&c.mixedCombat.reactions.event.spell==='Magic Missile');await click('rxResolve');check('AI spell damages ally and consumes independent slot',c.mixedCombat.completion.tokens.ally1.hp===0&&c.mixedCombat.reactions.castCounts[0][1]===1&&c.mixedCombat.encounter.rows[0].acted);
 // Area centered on an ally: player outside, one common damage roll.
 c=mk('Wizard','Evoker',6);api.open(c,true,()=>{});change('cpMap',true);change('cpSetup',true);
 for(const [actor,x,y] of [['ally1',15,15],['ally2',15,16]]){change('cpActor',actor);change('cpX',x);change('cpY',y);await click('cpMove')}
 change('cpSetup',false);change('enProfile','ember');await click('enApply');change('rxCastTarget','ally1');change('rxEnemySpell','Fireball');change('rxEnemyDegree',3);change('rxApproved',true);await click('rxDeclare');check('ally-centered area coordinates recorded',c.mixedCombat.reactions.event.target==='ally1'&&c.mixedCombat.reactions.event.areaAim.join()==='15,15,0');const areaStart=api.rolls.length,areaSelf=c.mixedCombat.hp;await click('rxResolve');check('area damages both allies with shared roll outside player',c.mixedCombat.completion.tokens.ally1.hp<30&&c.mixedCombat.completion.tokens.ally2.hp<30&&c.mixedCombat.hp===areaSelf&&api.rolls.slice(areaStart).filter(x=>x.d===6&&x.n===8).length===1);
 // Downed allies keep their initiative slot and must roll on their own turn.
 c=mk('Wizard','Evoker',6);api.open(c,true,()=>{});change('cpMap',true);change('cpSetup',true);change('cpAlly','ally1');change('cpDamage',30);await click('cpAllyHurt');change('cpSetup',false);
 await click('mtInit');check('dying ally included in initiative order',c.mixedCombat.mastery.order.some(x=>x.id==='ally1'));
 for(let a=0;a<12&&c.mixedCombat.mastery.order[c.mixedCombat.mastery.orderIndex].id!=='ally1';a++)await click('mtNext');
 check('turn reaches dying ally',c.mixedCombat.mastery.order[c.mixedCombat.mastery.orderIndex].id==='ally1'&&!get('enDeathally1').disabled);const indexBefore=c.mixedCombat.mastery.orderIndex;await click('mtNext');check('cannot skip mandatory death roll',c.mixedCombat.mastery.orderIndex===indexBefore);
 await click('enDeathally1');check('initiative death roll success',c.mixedCombat.completion.tokens.ally1.death.success===1&&get('enDeathally1').disabled);await click('mtNext');check('initiative advances after death roll',c.mixedCombat.mastery.orderIndex!==indexBefore);
 // Dev.12.26 support engine: actual UI selection, reload, resources and map movement.
 c=mk('Cleric','Life Domain',5);c.spellChoices={can:['Spare the Dying'],prepared:['Bless','Shield of Faith','Lesser Restoration']};api.open(c,true,()=>{});change('cpMap',true);
 change('mbSpell','Cleric:Bless');change('mbSlot','regular:1');change('smPickally1',true);change('smPickally2',true);await click('mbCast');check('support UI bless 3 targets',c.mixedCombat.supportMagic.rows.length===3&&c.mixedCombat.completion.tokens.ally2.effects.some(e=>e.spell==='Bless'));
 await click('mbNext');change('mbSpell','Cleric:Shield of Faith');change('mbSlot','regular:1');change('smTarget','ally1');await click('mbCast');check('support UI concentration replacement',c.mixedCombat.conc==='Shield of Faith'&&c.mixedCombat.supportMagic.rows.length===1&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='Shield of Faith')&&!c.mixedCombat.effects.some(e=>e.spell==='Bless'));
 await click('mbNext');change('cpSetup',true);change('cpAlly','ally2');change('cpDamage',30);await click('cpAllyHurt');change('cpSetup',false);change('mbSpell','Cleric:Spare the Dying');change('smTarget','ally2');await click('mbCast');check('support UI stabilization',c.mixedCombat.completion.tokens.ally2.death.stable&&c.mixedCombat.completion.tokens.ally2.hp===0);
 c=mk('Wizard','Evoker',7);c.spellChoices.prepared=['Fly','Misty Step','Greater Invisibility'];api.open(c,true,()=>{});change('cpMap',true);change('mbSpell','Wizard:Fly');change('mbSlot','regular:3');await click('mbCast');check('support UI fly registered',c.mixedCombat.conc==='Fly'&&c.mixedCombat.effects.some(e=>e.label==='Uçuyor'));
 change('cpActor','self');change('cpX',3);change('cpY',3);change('cpZ',3);await click('cpMove');check('support UI flight movement',c.mixedCombat.completion.tokens.self.pos[2]===3);
 c=mk('Druid','v-land',5);c.spellChoices.prepared=['Goodberry','Longstrider'];api.open(c,true,()=>{});change('mbDamage',5);await click('mbHurt');const berryHP=c.mixedCombat.hp;change('mbSpell','Druid:Goodberry');change('mbSlot','regular:1');await click('mbCast');check('support UI berries',c.mixedCombat.supportMagic.berries[0].count===10);await click('smEat');check('support UI berry heals',c.mixedCombat.hp===berryHP+1&&c.mixedCombat.supportMagic.berries[0].count===9&&!c.mixedCombat.bonus);
 // Dev.12.27: projectile distribution, linked saves, alternate condition and geometry.
 c=mk('Wizard','Evoker',6);c.spellChoices.prepared=['Magic Missile','Scorching Ray','Ice Storm'];api.open(c,true,()=>{});change('mbSpell','Wizard:Magic Missile');change('mbSlot','regular:1');change('mmSplit',true);change('mmRay1','1');change('mmRay2','2');change('mmApproved',true);await click('mbCast');check('split missile hits 3 distinct targets once',c.mixedCombat.targets.every(t=>t.hp===25)&&c.mixedCombat.regular[0]===1&&!c.mixedCombat.action);
 await click('mbNext');change('mbSpell','Wizard:Scorching Ray');change('mbSlot','regular:2');change('mmSplit',true);change('mmRay1','1');change('mmRay2','2');change('mmApproved',true);const rayRolls=api.rolls.length;await click('mbCast');check('split ray rolls independent attacks',api.rolls.slice(rayRolls).filter(x=>x.d===20).length===3&&c.mixedCombat.targets.every(t=>t.hp===17)&&c.mixedCombat.regular[1]===1);
 c=mk('Warlock','Fiend Patron',17);c.spellChoices.can=['Eldritch Blast'];api.open(c,true,()=>{});change('mbSpell','Warlock:Eldritch Blast');change('mmSplit',true);change('mmRay1','1');change('mmRay2','2');change('mmRay3','2');change('mmApproved',true);const blastStart=api.rolls.length;await click('mbCast');check('four eldritch beams independently rolled',api.rolls.slice(blastStart).filter(x=>x.d===20).length===4&&c.mixedCombat.targets[0].hp===26&&c.mixedCombat.targets[1].hp===26&&c.mixedCombat.targets[2].hp===22&&!c.mixedCombat.action);
 c=mk('Wizard','Evoker',13);c.spellChoices.prepared=['Chain Lightning','Hold Person','Blindness/Deafness'];api.open(c,true,()=>{});change('mbSpell','Wizard:Chain Lightning');change('mbSlot','regular:6');change('mmExtraenemy1',true);change('mmExtraenemy2',true);change('mmApproved',true);const chainStart=api.rolls.length;await click('mbCast');check('chain shares damage roll across three separate saves',api.rolls.slice(chainStart).filter(x=>x.d===8&&x.n===10).length===1&&api.rolls.slice(chainStart).filter(x=>x.d===20).length===3&&c.mixedCombat.targets.every(t=>t.hp===0)&&c.mixedCombat.regular[5]===1);
 c=mk('Wizard','Evoker',13);c.spellChoices.prepared=['Hold Person','Blindness/Deafness','Ice Storm'];api.open(c,true,()=>{});change('mbSpell','Wizard:Hold Person');change('mbSlot','regular:3');change('mmSplit',true);change('mmExtraenemy1',true);change('mmApproved',true);await click('mbCast');check('upcast hold applies separate target effects',c.mixedCombat.targets[0].effects.some(e=>e.spell==='Hold Person')&&c.mixedCombat.targets[1].effects.some(e=>e.spell==='Hold Person')&&c.mixedCombat.conc==='Hold Person');
 await click('mbNext');change('mbSpell','Wizard:Blindness/Deafness');change('mbSlot','regular:2');change('mmBlind','Sağır');await click('mbCast');check('deafness choice actual effect',c.mixedCombat.targets[0].effects.some(e=>e.label==='Sağır'));
 c=mk('Wizard','Evoker',17);c.spellChoices.prepared=['Meteor Swarm'];api.open(c,true,()=>{});change('cpMap',true);change('mbSpell','Wizard:Meteor Swarm');change('mbSlot','regular:9');change('enAutoArea',true);change('enAim0',5);change('enAim1',3);change('enMeteor00',6);change('enMeteor01',3);change('enMeteor10',7);change('enMeteor11',3);change('enMeteor20',8);change('enMeteor21',3);check('meteor four distinct center controls',markup.includes('Merkez 4 Z'));const meteorStart=api.rolls.length;await click('mbCast');check('meteor consumes one ninth-level slot and rolls each type once',c.mixedCombat.regular[8]===1&&api.rolls.slice(meteorStart).filter(x=>x.d===6&&x.n===20).length===2);
 // Independent ally sheet and magic resources.
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});change('enRoleally1','custom');change('enNameally1','Arven');await click('enRoleApplyally1');check('custom ally sheet UI rendered',markup.includes('Bağımsız karakter kâğıdı')&&c.mixedCombat.encounter.allies.ally1.sheet.class==='Wizard'&&c.mixedCombat.completion.tokens.ally1.name==='Arven');
 const playerSlots=c.mixedCombat.regular.join();change('apSpellally1','Magic Missile');change('apTargetally1','enemy0');change('apSlotally1','regular:1');change('apApprovedally1',true);await click('apCastally1');check('custom ally casts independent missile',c.mixedCombat.targets[0].hp===15&&c.mixedCombat.encounter.allies.ally1.regular[0]===1&&c.mixedCombat.regular.join()===playerSlots&&c.mixedCombat.action);
 change('enRoleally2','custom');await click('enRoleApplyally2');change('apClassally2','Cleric');change('apStat4ally2',18);change('apMaxally2',38);change('apACally2',17);change('apPrepally210',true);change('apPrepally29',true);await click('apSaveally2');check('custom cleric stats and spellbook saved',c.mixedCombat.encounter.allies.ally2.sheet.class==='Cleric'&&c.mixedCombat.encounter.allies.ally2.sheet.spells.includes('Bless')&&c.mixedCombat.completion.tokens.ally2.ac===17&&c.mixedCombat.completion.tokens.ally2.max===38);
 change('apSpellally2','Bless');change('apTargetally2','ally1');change('apSlotally2','regular:1');change('apApprovedally2',true);await click('apCastally2');check('ally concentration and other ally effect',c.mixedCombat.encounter.allies.ally2.conc==='Bless'&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.casterKey==='ally2'&&e.source==='ally'));
 change('cpMap',true);change('cpSetup',true);change('cpAlly','ally2');change('cpDamage',5);await click('cpAllyHurt');check('ally damaged adds concentration pending',c.mixedCombat.encounter.allies.ally2.pending===10);await click('apConcally2');check('ally concentration save clears pending',c.mixedCombat.encounter.allies.ally2.pending===0&&c.mixedCombat.encounter.allies.ally2.conc==='Bless');await click('apDropally2');check('independent concentration ends',!c.mixedCombat.encounter.allies.ally2.conc&&!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.casterKey==='ally2'));
 // Enemy Ice Storm uses one common roll for each different damage type and temporary ground.
 c=mk('Wizard','Evoker',7);api.open(c,true,()=>{});change('cpMap',true);change('enProfile','storm');await click('enApply');change('rxEnemySpell','Ice Storm');change('rxEnemyDegree',4);change('rxApproved',true);await click('rxDeclare');check('enemy cylinder aim declared',c.mixedCombat.reactions.event?.areaAim?.join()==='3,3,0');const iceRolls=api.rolls.length,iceHP=c.mixedCombat.hp;await click('rxResolve');check('enemy mixed spell type pool and terrain',c.mixedCombat.hp<iceHP&&c.mixedCombat.reactions.castCounts[0][4]===1&&c.mixedCombat.completion.iceZones.length===1&&api.rolls.slice(iceRolls).filter(x=>x.d===8&&x.n===2).length===1&&api.rolls.slice(iceRolls).filter(x=>x.d===6&&x.n===4).length===1);

 // General Summon Dragon needs its reusable component, then consumes a 5th-level slot.
 c=mk('Wizard','Evoker',9);c.spellChoices.prepared=['Summon Dragon'];api.open(c,false,()=>{});change('cpMap',true);change('cpX',4);change('cpY',2);change('cpDragonSlot','regular:5');check('ordinary dragon blocked without component',get('cpDragon').disabled);change('mbMatKey','dragonEngraving');change('mbMatQty',1);await click('mbMatGrant');check('dragon component enables summoning',!get('cpDragon').disabled&&c.magicComponents.dragonEngraving===1);await click('cpDragon');check('ordinary dragon uses slot and concentration, retains component',c.mixedCombat.completion.dragon.active&&c.mixedCombat.regular[4]===1&&c.mixedCombat.conc==='Summon Dragon'&&c.magicComponents.dragonEngraving===1);
 // Campaign UI integrates the actual archive, isolated character copies, and mixed combat.
 c=mk('Wizard','Evoker',5);c.spellChoices={can:['Shocking Grasp'],prepared:['Ray of Sickness']};api.open(c,true,()=>{});change('mbSpell','Wizard:Shocking Grasp');await click('mbCast');check('shocking grasp automatic effect',c.mixedCombat.target.effects.some(e=>e.label==='Fırsat saldırısı yok'));await click('mbTargetTurn');check('shocking grasp ends on target start',!c.mixedCombat.target.effects.some(e=>e.spell==='Shocking Grasp'));await click('mbNext');change('mbSpell','Wizard:Ray of Sickness');change('mbSlot','regular:1');await click('mbCast');check('ray poison automatically recorded',c.mixedCombat.target.effects.some(e=>e.label==='Zehirlenmiş'&&e.ticks===2));await click('mbNext');check('ray survives first caster end',c.mixedCombat.target.effects.some(e=>e.spell==='Ray of Sickness'&&e.ticks===1));await click('mbTargetTurn');check('ray survives target turn',c.mixedCombat.target.effects.some(e=>e.spell==='Ray of Sickness'));await click('mbNext');check('ray expires on second caster end',!c.mixedCombat.target.effects.some(e=>e.spell==='Ray of Sickness'));
 c=mk('Cleric','Life Domain',5);c.spellChoices={can:['Sacred Flame'],prepared:['Mass Healing Word']};api.open(c,true,()=>{});change('mbDamage',12);await click('mbHurt');change('cpMap',true);change('cpSetup',true);change('cpAlly','ally1');change('cpDamage',12);await click('cpAllyHurt');change('cpSetup',false);const ownHP=c.mixedCombat.hp,allyHP=c.mixedCombat.completion.tokens.ally1.hp;change('mbSpell','Cleric:Mass Healing Word');change('mbSlot','regular:3');change('mbHealPickally1',true);await click('mbCast');check('mass heal spends one slot and bonus action for two',c.mixedCombat.hp>ownHP&&c.mixedCombat.completion.tokens.ally1.hp>allyHP&&c.mixedCombat.regular[2]===1&&!c.mixedCombat.bonus&&c.mixedCombat.action);
 const ca=mk('Wizard','Evoker',5),cb=mk('Cleric','Life Domain',5);Object.assign(ca,{id:'camp-hero',name:'Arven'});Object.assign(cb,{id:'camp-ally',name:'Mira'});cb.progression.classLevels={Cleric:{level:3,subclass:'Life Domain'},Fighter:{level:2,subclass:''}};cb.equipment={items:{Greatsword:1},weapon:'Greatsword',armor:'',shield:'',grip:'two'};cb.spellChoices={can:['Sacred Flame'],prepared:['Bless','Cure Wounds']};ca.spellChoices={can:['Fire Bolt','Light'],prepared:['Magic Missile','Detect Magic'],book:['Find Familiar']};ca.equipment.cp=20000;
 api.db.characters.push(ca,cb);
 api.campaignUI.create();get('vgName').value='Geçit Macerası';await click('vgCreate');const g=api.db.campaigns.at(-1);
 check('campaign create display',g.kind==='custom'&&markup.includes('Geçit Macerası')&&markup.includes('Macera grubu'));
 get('vgMember').value=ca.id;await click('vgMemberAdd');get('vgMember').value=cb.id;await click('vgMemberAdd');check('campaign adds two isolated members',g.party.length===2&&g.party[0].character!==ca&&g.party[1].character!==cb);
 const tab=k=>app.querySelectorAll('[data-vg-tab]').find(e=>e.dataset.vgTab===k).onclick();
 tab('scene');get('vgNewSceneTitle').value='Kule';get('vgNewSceneLoc').value='Orman';get('vgNewSceneText').value='Taşlar ışıldıyor';await click('vgSceneAdd');check('campaign adds scene',g.scenes.length===2&&markup.includes('Kule'));app.querySelectorAll('[data-vg-scene]').find(e=>e.dataset.vgScene===g.scenes[1].id).onclick();check('campaign visits scene',g.scene===g.scenes[1].id&&markup.includes('Taşlar ışıldıyor'));
 await click('vgTime10');check('campaign clock updates',g.clock===10&&markup.includes('Gün 1 · 00:10'));
 get('vgDie').value='20';get('vgMode').value='normal';get('vgBonus').value='3';get('vgDC').value='12';get('vgRollLabel').value='Algı';await click('vgRoll');check('physical dice flows into campaign journal',g.journal.at(-1).type==='zar'&&g.journal.at(-1).text.includes('Başarılı'));
 tab('magic');check('field spell panel and ritual spellbook',markup.includes('Tanıdık çağır')&&markup.includes('Büyüyü algıla'));get('vgMat').value='incense';get('vgMatQty').value='2';await click('vgMatGrant');check('material ledger isolated in campaign',g.party[0].character.magicComponents.incense===2&&!ca.magicComponents); 
 tab('quests');get('vgQuestTitle').value='Mührü bul';get('vgQuestText').value='Kuleye git';await click('vgQuestAdd');check('quest created',g.quests[0].title==='Mührü bul');const qe=app.querySelectorAll('[data-vg-quest]')[0];qe.value='Tamamlandı';qe.onchange();check('quest status persisted',g.quests[0].status==='Tamamlandı');
 tab('sessions');get('vgSessionTitle').value='Birinci Oturum';await click('vgSessionStart');check('session open',g.session&&markup.includes('Birinci Oturum'));
 tab('battle');get('vgBattleTitle').value='Kule Muhafızı';get('vgLeader').value=g.party[0].id;await click('vgBattleStart');check('campaign combat launches isolated hero',g.encounter.configured&&g.encounter.character!==ca&&markup.includes('Kampanya masasına dön'));
 check('party member mapped into ally slot',g.encounter.character.mixedCombat.completion.tokens.ally1.name==='Mira'&&g.encounter.character.mixedCombat.encounter.allies.ally1.sheet.class==='Cleric');
 check('campaign linked ally profile cannot reset',get('apSaveally1').disabled&&get('enRoleApplyally1').disabled);
 const partyAlly=()=>g.encounter.character.mixedCombat.encounter.allies.ally1;check('campaign ally multiclass and equipped weapon shown',partyAlly().sheet.classLevels.Fighter.level===2&&partyAlly().sheet.gear.id==='Greatsword'&&markup.includes('Büyük kılıç'));
 change('apSpellally1','Cleric:Bless');change('apTargetally1','self');change('apSlotally1','regular:1');change('apMultially1ally1',true);await click('apCastally1');check('linked cleric cast uses individual source slot',partyAlly().regular[0]===1&&g.encounter.character.mixedCombat.regular[0]===0&&partyAlly().acted);check('linked multi-target Bless applies both effects',g.encounter.character.mixedCombat.effects.some(e=>e.spell==='Bless')&&g.encounter.character.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='Bless'));
 await click('apSurgeally1');check('linked fighter action surge uses its own resource',partyAlly().extra&&partyAlly().spent['Fighter:surge']===1);
 await click('apWeaponAttackally1');check('linked real weapon attack consumes added action',!partyAlly().extra&&g.encounter.character.mixedCombat.targets.some(t=>t.hp<t.max));

 const orig=ca.actionState.hp;change('mbDamage',5);await click('mbHurt');const hpAfter=g.encounter.character.mixedCombat.hp;check('campaign combat damage not archive template',ca.actionState.hp===orig);
 await click('mbBack');check('campaign battle resumes dashboard',markup.includes('Kule Muhafızı')&&markup.includes('Savaş masasına dön'));await click('vgLaunch');check('campaign battle state persists',g.encounter.character.mixedCombat.hp===hpAfter);await click('mbBack');
 get('vgBattleResult').value='Tamamlandı';get('vgBattleSummary').value='Kule güvenli';await click('vgBattleEnd');check('campaign combat commits and closes',!g.encounter&&g.party[0].character.mixedCombat.hp===hpAfter&&g.encounters.length===1&&ca.actionState.hp===orig);check('linked spent and spell slots committed to campaign',g.party[1].character.mixedCombat.spent['Fighter:surge']===1&&g.party[1].character.mixedCombat.regular[0]===1&&!cb.mixedCombat);
 tab('rest');get('vgRestScope').value='all';get('vgRestApprove').checked=true;await click('vgShortRest');check('campaign rest increments time together',g.clock===70&&g.party.every(m=>m.character.campRest.restAt===70));check('linked Fighter short rest restores surge but not spell slot',g.party[1].character.mixedCombat.spent['Fighter:surge']===0&&g.party[1].character.mixedCombat.regular[0]===1);const dieButton='vgHeal'+g.party[0].id+'-6';
 const pool=g.party[0].character.mixedCombat;
 pool.regular[0]=1;pool.regular[1]=1;tab('scene');tab('rest');
 const key86='vgRecover'+g.party[0].id+'-Wizard';
 get(key86).value='1,2';await click(key86+'Use');
 check('campaign recovery records selected slots',pool.regular[0]===0&&pool.regular[1]===0&&pool.spent['Wizard:recovery']===1&&!document.getElementById(key86));
 const normalRoll=api.dice.batch;
 get(dieButton+'Count').value='2';
 api.dice.batch=async()=>null;
 await click(dieButton);
 check('campaign cancellation preserves dice',g.party[0].character.mixedCombat.hp===hpAfter&&!g.party[0].character.mixedCombat.hit[6]);
 api.dice.batch=async()=>[3];
 await click(dieButton);
 check('campaign incomplete batch preserves dice',g.party[0].character.mixedCombat.hp===hpAfter&&!g.party[0].character.mixedCombat.hit[6]);
 api.dice.batch=normalRoll;
 const startRolls=api.rolls.length;
 await click(dieButton);
 check('campaign two dice in one roll',api.rolls.length===startRolls+1&&api.rolls.at(-1).n===2);
 check('campaign hit dice heal',g.party[0].character.mixedCombat.hp>hpAfter&&g.party[0].character.mixedCombat.hit[6]===2);get('vgRestScope').value='all';get('vgRestApprove').checked=true;await click('vgLongRest');check('campaign long rest restores slots and dice',g.clock===550&&g.party[0].character.mixedCombat.hit[6]===0&&g.party[0].character.campRest.lastLong===550);get('vgRestScope').value='all';get('vgRestApprove').checked=true;await click('vgLongRest');check('campaign long rest lock',g.clock===550&&get('vgError').textContent.includes('16 saat'));

 tab('prepare');check('long rest opens wizard preparation UI',markup.includes('HAZIRLIK PENCERESİ')&&!get('vgPrepareWizard').disabled);
 const picks=cl=>app.querySelectorAll('[data-vg-prep]').filter(e=>e.dataset.vgPrep===cl);
 picks('Wizard').find(e=>e.value==='Detect Magic').checked=false;picks('Wizard').find(e=>e.value==='Find Familiar').checked=true;get('vgPrepApproveWizard').checked=true;await click('vgPrepareWizard');check('wizard rest preparation persisted and locked',g.party[0].character.spellChoices.prepared.includes('Find Familiar')&&!g.party[0].character.spellChoices.prepared.includes('Detect Magic')&&get('vgPrepareWizard').disabled);
 change('vgPrepMember',g.party[1].id);check('independent member preparation window',!get('vgPrepareCleric').disabled);picks('Cleric').find(e=>e.value==='Healing Word').checked=true;get('vgPrepApproveCleric').checked=true;await click('vgPrepareCleric');check('linked cleric prepares independently',g.party[1].character.spellChoices.prepared.includes('Healing Word')&&get('vgPrepareCleric').disabled&&!cb.spellChoices.prepared.includes('Healing Word'));
 change('vgPrepMember',g.party[0].id);get('vgScrollSpell').value='Identify';get('vgScrollQty').value='1';get('vgScrollApprove').checked=true;await click('vgScrollGrant');check('spell scroll UI grant',g.party[0].character.magicScrolls.Identify===1);
 get('vgCopySource').value='scroll';get('vgCopySpell').value='Identify';get('vgCopyApprove').checked=true;await click('vgCopySpellBtn');check('copy scroll through physical dice and campaign ledger',!g.party[0].character.magicScrolls.Identify&&g.party[0].character.spellChoices.book.includes('Identify')&&g.party[0].character.equipment.cp===15000&&g.clock===670);
 tab('items');get('vgItemName').value='Arven Kül Asası';get('vgItemSpell').value='Magic Missile';get('vgItemCharges').value='3';get('vgItemCost').value='1';get('vgItemDC').value='13';get('vgItemAttack').value='5';get('vgItemMod').value='3';get('vgItemApprove').checked=true;await click('vgItemGrant');check('wizard campaign grants charged item',g.party[0].character.mixedCombat.completion.items[0].name==='Arven Kül Asası');
 get('vgRechargePolicyitem-1').value='rest';get('vgRechargeCountitem-1').value='0';get('vgRechargeDieitem-1').value='6';get('vgRechargeBonusitem-1').value='1';get('vgRechargeApproveitem-1').checked=true;await click('vgRechargeSaveitem-1');check('item recharge rule not immediately available',get('vgRechargeUseitem-1').disabled);
 tab('battle');get('vgBattleTitle').value='Asa denemesi';get('vgLeader').value=g.party[0].id;await click('vgBattleStart');check('campaign spell list locked during battle',!document.getElementById('mbAdd')&&markup.includes('Karşılaşma sırasında hazırlama'));
 change('cpItem','item-1');change('cpItemApproved',true);await click('cpItemUse');check('wizard uses real charged item',g.encounter.character.mixedCombat.completion.items[0].charges===2&&!g.encounter.character.mixedCombat.action);
 await click('mbBack');get('vgBattleResult').value='Tamamlandı';get('vgBattleSummary').value='Asa kullanıldı';await click('vgBattleEnd');check('item charge and battle seconds committed',g.party[0].character.mixedCombat.completion.items[0].charges===2&&g.seconds===12);
 tab('rest');get('vgRestScope').value='all';get('vgRestApprove').checked=true;await click('vgShortRest');tab('items');check('rest makes item recharge available',!get('vgRechargeUseitem-1').disabled);get('vgRechargeApproveitem-1').checked=true;await click('vgRechargeUseitem-1');check('fixed recharge claimed once',g.party[0].character.mixedCombat.completion.items[0].charges===3&&get('vgRechargeUseitem-1').disabled);
 tab('prepare');check('Wizard 5 short rest memory opens',!get('vgMemorySave').disabled);get('vgMemoryRemove').value='Find Familiar';get('vgMemoryAdd').value='Identify';get('vgMemoryApprove').checked=true;await click('vgMemorySave');check('short rest memory commits once',g.party[0].character.spellChoices.prepared.includes('Identify')&&!g.party[0].character.spellChoices.prepared.includes('Find Familiar')&&get('vgMemorySave').disabled);
 tab('level');check('campaign progression shows scoped character level',markup.includes('Gelişim · Arven')&&markup.includes('Sonraki seviye'));
 get('vgLevelXP').value='7500';get('vgLevelApprove').checked=false;await click('vgLevelXPAdd');check('campaign XP approval enforced',g.party[0].character.progression.xp===undefined&&get('vgError').textContent.includes('ZE'));
 get('vgLevelXP').value='7500';get('vgLevelApprove').checked=true;await click('vgLevelXPAdd');check('XP grant logged but no immediate level',g.party[0].character.progression.xp===14000&&g.party[0].character.level===5);
 await click('vgLevelSuggest');check('suggestion fills wizard book and spells without mutation',app.querySelectorAll('[data-vg-level-group]').filter(e=>e.dataset.vgLevelGroup==='book'&&e.checked).length===2&&g.party[0].character.level===5);
 get('vgLevelHP').value='roll';get('vgLevelApprove').checked=true;await click('vgLevelCommit');check('campaign wizard level uses physical die and preserves source template',g.party[0].character.level===6&&ca.level===5&&g.party[0].character.progression.history.at(-1).raw===4&&api.rolls.some(x=>x.d===6&&x.title.includes('Seviye 6')));
 check('wizard book learned without cost, level history recorded',g.party[0].character.equipment.cp===15000&&g.party[0].character.progression.history.at(-1).spells.bookAdded.length===2);
 change('vgLevelMember',g.party[1].id);check('select campaign ally development independently',markup.includes('Gelişim · Mira'));
 get('vgLevelXP').value='7500';get('vgLevelApprove').checked=true;await click('vgLevelXPAdd');change('vgLevelClass','Fighter');change('vgLevelSub','Champion');get('vgLevelApprove').checked=true;await click('vgLevelCommit');check('secondary Fighter level and subclass committed to ally',g.party[1].character.level===6&&g.party[1].character.progression.classLevels.Fighter.level===3&&g.party[1].character.progression.classLevels.Fighter.subclass==='Champion'&&cb.level===5);
 tab('scene');await click('vgTime480');await click('vgTime480');tab('rest');get('vgRestScope').value='all';get('vgRestApprove').checked=true;await click('vgLongRest');tab('level');change('vgLevelMember',g.party[1].id);check('long rest secondary Fighter mastery opens',!get('vgRestMasteryFighter').disabled);for(const x of app.querySelectorAll('[data-vg-rest-mastery]').filter(x=>x.dataset.vgRestMastery==='Fighter'))x.checked=['Longsword','Greatsword','Longbow'].includes(x.value);get('vgLevelApprove').checked=true;await click('vgRestMasteryFighter');check('rest mastery persisted to secondary class',g.party[1].character.progression.mixedClassChoices.Fighter.masteries.length===3&&get('vgRestMasteryFighter').disabled);
 tab('sessions');get('vgSessionSummary').value='Mühür bulundu';await click('vgSessionEnd');check('session summary saved',!g.session&&g.sessions[0].summary==='Mühür bulundu');
 tab('settings');await click('vgArchive');check('campaign archive preserves party',g.archived&&g.party.length===2&&markup.includes('Arşivden çıkar'));await click('vgArchive');check('campaign restored',!g.archived);
 // Dev.12.33: real linked gear, independent Light / reaction, incoming Shield and Uncanny Dodge.
 c=mk('Wizard','Evoker',5);const nick=mk('Fighter','Champion',5),guardMage=mk('Wizard','Evoker',5);
 nick.classChoices={masteries:['Shortsword','Dagger','Longsword']};nick.equipment={items:{Shortsword:1,Dagger:1},weapon:'Shortsword',armor:'',shield:'',grip:'one'};
 guardMage.spellChoices={can:['Fire Bolt'],prepared:['Shield','Magic Missile']};api.board(c,[nick,guardMage]);api.open(c,true,()=>{});
 const st=()=>c.mixedCombat.encounter.allies.ally1,def=()=>c.mixedCombat.encounter.allies.ally2;
 check('mastered actual gear and light alternate rendered',markup.includes('Ustalık Vex')&&markup.includes('Hafif ikinci silah')&&st().sheet.offhands[0].mastery==='Nick');
 change('apWeaponTargetally1','0');change('apOffhandally1','Dagger');check('Nick not ready before Attack action',get('apLightAttackally1').disabled);
 await click('apWeaponAttackally1');check('linked Vex attack and Light unlock',st().lightReady&&st().attackLeft===1&&c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-mastery-vex'));
 change('apWeaponTargetally1','1');await click('apLightAttackally1');check('Nick spends no bonus or normal attack',st().lightUsed&&!st().bonusUsed&&st().attackLeft===1&&get('apLightAttackally1').disabled);
 change('apWeaponTargetally1','0');check('opportunity requires ZE confirmation',get('apOpportunityally1').disabled);change('apOAApprovedally1',true);
 await click('apOpportunityally1');check('opportunity spends shared reaction, not normal attack',st().reactionUsed&&st().attackLeft===1&&get('apOpportunityally1').disabled);
 const oldHP=c.mixedCombat.completion.tokens.ally2.hp,oldMain=c.mixedCombat.regular[0];
 change('apDefenseally2','shield|Wizard|regular|1');change('rxCastTarget','ally2');change('rxEnemySpell','Magic Missile');change('rxEnemyDegree',1);change('rxApproved',true);await click('rxDeclare');await click('rxResolve');
 check('Shield independently blocks Magic Missile against ally',c.mixedCombat.completion.tokens.ally2.hp===oldHP&&def().reactionUsed&&def().regular[0]===1&&c.mixedCombat.regular[0]===oldMain&&c.mixedCombat.completion.tokens.ally2.effects.some(e=>e.spell==='Shield'));
 await click('enAllyTurnally2');check('Shield expires and reaction resets at next ally turn',!def().reactionUsed&&!c.mixedCombat.completion.tokens.ally2.effects.some(e=>e.spell==='Shield'));
 c=mk('Wizard','Evoker',5);const rogue=mk('Rogue','Thief',5);api.board(c,[rogue]);api.open(c,true,()=>{});
 change('enProfile','raider');await click('enApply');change('enTargetAllies',true);change('apDefenseally1','dodge');const oldRogue=c.mixedCombat.completion.tokens.ally1.hp;await click('enAct');
 check('linked Rogue uncanny dodge actual incoming weapon damage',c.mixedCombat.encounter.allies.ally1.reactionUsed&&c.mixedCombat.completion.tokens.ally1.hp===oldRogue-3&&markup.includes('Tekinsiz sıyrılma'));
 c=mk('Wizard','Evoker',5);const hammer=mk('Fighter','Champion',5);hammer.classChoices={masteries:['Warhammer','Longsword','Dagger']};hammer.equipment={items:{Warhammer:1},weapon:'Warhammer',armor:'',shield:'',grip:'one'};api.board(c,[hammer]);api.open(c,true,()=>{});
 change('apWeaponTargetally1','0');change('apPushally1',true);await click('apWeaponAttackally1');check('Push moves real target away from linked ally',c.mixedCombat.completion.tokens.enemy0.pos.join()==='6,3,0'&&markup.includes('Push · 10 ft'));

 // Dev.12.34: independent class actions and actual charged-item ledger.
 c=mk('Wizard','Evoker',5);const barb=mk('Barbarian','Berserker',5);barb.equipment={items:{Greatsword:1},weapon:'Greatsword',armor:'',shield:'',grip:'two'};api.board(c,[barb]);api.open(c,true,()=>{});
 check('Barbarian class panel rendered with available Rage',markup.includes('Öfke ve pervasız saldırı')&&!get('apRageally1').disabled);
 await click('apRageally1');check('Rage independent bonus and resource',st().spent['Barbarian:rage']===1&&st().bonusUsed&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-rage'));
 change('apRecklessally1',true);change('apWeaponTargetally1','0');await click('apWeaponAttackally1');
 check('Reckless and Frenzy turn flags and extra roll',st().frenzyUsed&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-reckless')&&api.rolls.some(r=>r.title.includes('Çılgın saldırı')&&r.d===6));
 await click('enAllyTurnally1');check('Rage persists with attack, Reckless expires',c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-rage')&&!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-reckless'));
 await click('enAllyTurnally1');check('unmaintained Rage expires',!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-rage'));
 c=mk('Wizard','Evoker',5);const monk=mk('Monk','Warrior of the Open Hand',10);monk.equipment={items:{Quarterstaff:1},weapon:'Quarterstaff',armor:'',shield:'',grip:'one'};api.board(c,[monk]);api.open(c,true,()=>{});
 check('Monk panel class focus and target eligibility',markup.includes('Silahsız vuruş ve odak')&&get('apFlurryally1').disabled);
 change('apWeaponTargetally1','0');await click('apFlurryally1');check('heightened Flurry spends one focus and leaves two strikes',st().spent['Monk:focus']===1&&st().flurryLeft===2&&st().bonusUsed&&!st().acted);
 change('apWeaponTargetally1','1');await click('apFlurryally1');check('second Flurry attack uses no extra focus',st().spent['Monk:focus']===1&&st().flurryLeft===1);
 await click('enAllyTurnally1');change('apFocusally1',true);await click('apPatientally1');check('focused patient defense grants Dodge and temporary HP',c.mixedCombat.completion.tokens.ally1.temp===8&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-dodge')&&st().spent['Monk:focus']===2);
 await click('enAllyTurnally1');await click('apWindStepally1');check('focused Wind adds dash plus disengage',c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-dash')&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-disengage'));
 c=mk('Wizard','Evoker',5);const pal=mk('Paladin','Oath of Devotion',5);pal.equipment={items:{Longsword:1},weapon:'Longsword',armor:'',shield:'',grip:'one'};pal.mixedCombat={completion:{items:[{id:'item-1',name:'Kül Asası',kind:'charged',spell:'Magic Missile',max:4,charges:4,cost:2,dc:13,bonus:5,mod:3}]}};
 api.board(c,[pal]);api.open(c,true,()=>{});change('apWeaponTargetally1','0');change('apSmiteally1','free:1');await click('apWeaponAttackally1');
 check('Paladin free smite actual damage and independent bonus',st().smiteFree&&st().bonusUsed&&markup.includes('İlahi darbe +8 ışınım')&&st().regular[0]===0);
 await click('enAllyTurnally1');change('apItemally1','item-1');change('apItemTargetally1','enemy1');check('item approval gate',get('apUseItemally1').disabled);change('apItemApprovedally1',true);await click('apUseItemally1');
 check('linked item uses actual charge not slot',st().sheet.items[0].charges===2&&st().acted&&!st().bonusUsed&&st().regular[0]===0&&markup.includes('Kül Asası'));
 // Dev.12.35: advanced attack effects and shared defensive reactions.
 c=mk('Wizard','Evoker',5);const advancedMonk=mk('Monk','Warrior of the Open Hand',13);advancedMonk.equipment={items:{Quarterstaff:1},weapon:'Quarterstaff',armor:'',shield:'',grip:'one'};api.board(c,[advancedMonk]);api.open(c,true,()=>{});
 check('advanced Monk controls are visible',!!get('apStunally1')&&!!get('apSlowFallally1')&&markup.includes('Enerjiyi saptır'));
 change('apStunally1',true);change('apWeaponTargetally1','0');await click('apWeaponAttackally1');
 check('Stunning Strike rolls a save and spends focus on successful hit',st().stunUsed&&st().spent['Monk:focus']===1&&api.rolls.some(r=>r.title.includes('Sersemletici vuruş')));
 check('save result writes actual split marker',c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-stun-speed'||e.spell==='ally-class-stun'));
 await click('enAllyTurnally1');check('stun marker expires on source turn',!c.mixedCombat.targets[0].effects.some(e=>e.spell.startsWith('ally-class-stun'))&&!st().stunUsed);
 change('apDefenseally1','deflect');change('rxCastTarget','ally1');change('rxEnemySpell','Fire Bolt');change('rxEnemyDegree',0);change('rxApproved',true);const hpBefore=c.mixedCombat.completion.tokens.ally1.hp;await click('rxDeclare');await click('rxResolve');
 check('enemy spell attack triggers Deflect Energy without focus spending',st().reactionUsed&&st().spent['Monk:focus']===1&&c.mixedCombat.completion.tokens.ally1.hp===hpBefore&&api.rolls.some(r=>r.title.includes('Saldırı saptırma')));
 await click('enAllyTurnally1');check('deflect shares resettable reaction',!st().reactionUsed);
 c=mk('Wizard','Evoker',5);const advancedBarb=mk('Barbarian','Berserker',9);advancedBarb.equipment={items:{Greatsword:1},weapon:'Greatsword',armor:'',shield:'',grip:'two'};api.board(c,[advancedBarb]);api.open(c,true,()=>{});
 change('apRecklessally1',true);change('apBrutalally1','hamstring');change('apWeaponTargetally1','0');await click('apWeaponAttackally1');
 check('Brutal Strike actual roll and nonstacking speed effect',st().brutalUsed&&api.rolls.some(r=>r.title.includes('Acımasız darbe')&&r.d===10)&&c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-hamstring'));
 check('Brutal Strike renders selected option and spent flag',markup.includes('Bu tur kullanıldı')&&markup.includes('−15 ft'));
 await click('enAllyTurnally1');check('brutal choice renews and slow expires',!st().brutalUsed&&!c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-hamstring'));
 // Dev.12.36: follow-up Monk and Barbarian combat choices.
 c=mk('Wizard','Evoker',5);const openMonk=mk('Monk','Warrior of the Open Hand',13);openMonk.equipment={items:{Quarterstaff:1},weapon:'Quarterstaff',armor:'',shield:'',grip:'one'};api.board(c,[openMonk]);api.open(c,true,()=>{});
 check('linked Open Hand and restoration controls',!!get('apOpenHandally1')&&!!get('apRestoreally1')&&!!get('apWholenessally1'));
 change('apOpenHandally1','addle');change('apWeaponTargetally1','0');await click('apFlurryally1');
 check('Addle actual condition and Flurry focus',c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-open-addle')&&st().spent['Monk:focus']===1);
 await click('enAllyTurnally1');check('Addle survives Monk turn',c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-open-addle'));
 await click('mbTargetTurn');check('Addle expires at target start',!c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-open-addle'));
 c.mixedCombat.completion.tokens.ally1.hp=20;api.open(c,true,()=>{});await click('apWholenessally1');
 check('Wholeness bonus heals and uses daily resource',c.mixedCombat.completion.tokens.ally1.hp>20&&st().spent['Monk:wholeness']===1&&st().bonusUsed);
 c.mixedCombat.completion.tokens.ally1.effects=[{label:'Korkmuş',spell:'test',source:'enemy',turns:0,dc:10},{label:'Zehirlenmiş',spell:'test2',source:'enemy',turns:0,dc:10}];api.open(c,true,()=>{});change('apRestoreally1','Korkmuş');await click('enAllyTurnally1');
 check('selected restoration removes one condition at turn end',!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.label==='Korkmuş')&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.label==='Zehirlenmiş'));
 change('apDefenseally1','deflect');check('redirect enemy selector shown when Deflect selected',!!get('apRedirectally1'));change('apRedirectally1','0');change('rxCastTarget','ally1');change('rxEnemySpell','Fire Bolt');change('rxEnemyDegree',0);change('rxApproved',true);const previousFocus=st().spent['Monk:focus'];await click('rxDeclare');await click('rxResolve');
 check('enemy spell reduced to zero then redirected using one Focus (success save also spends)',st().reactionUsed&&st().spent['Monk:focus']===previousFocus+1&&api.rolls.some(r=>r.title.includes('Saptırma yönlendirme / Çeviklik'))&&markup.includes('Yönlendirme · Hedef 1'));
 c=mk('Wizard','Evoker',5);api.board(c,[advancedBarb]);api.open(c,true,()=>{});change('apRecklessally1',true);change('apBrutalally1','forceful');change('apFollowally1',true);change('apWeaponTargetally1','0');await click('apWeaponAttackally1');
 check('Forceful Blow follows target on actual board without normal cost',c.mixedCombat.completion.tokens.ally1.pos.join()==='6,3,0'&&c.mixedCombat.completion.tokens.ally1.moved===0&&markup.includes('Güvenli takip · 15 ft'));
 // Dev.12.37: advanced Brutal Strike from linked allies and the player.
 c=mk('Wizard','Evoker',5);const brutal17=mk('Barbarian','Berserker',17);brutal17.equipment={items:{Greatsword:1},weapon:'Greatsword',armor:'',shield:'',grip:'two'};api.board(c,[brutal17]);c.mixedCombat.completion.tokens.self.pos=[6,3,0];c.mixedCombat.targets[0].hp=c.mixedCombat.targets[0].max=200;api.open(c,true,()=>{});
 check('level 17 exposes all six paired options',markup.includes('staggering+sundering')&&markup.includes('forceful+sundering')&&markup.includes('hamstring+staggering'));
 change('apRecklessally1',true);change('apBrutalally1','staggering+sundering');change('apWeaponTargetally1','0');await click('apWeaponAttackally1');
 check('paired brutal adds separate persisted markers',c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-stagger-save')&&c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-sundering')&&c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-stagger-oa'));
 check('paired brutal logs two bonus dice and actual icon markup',api.rolls.some(r=>r.title.includes('Acımasız darbe')&&r.d===10&&r.n===2)&&markup.includes('Açık savunma')&&markup.includes('Sarsılmış kurtulma'));
 change('mbSpell','Wizard:Fire Bolt');await click('mbCast');
 check('player spell consumes other actor opening but not save marker',!c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-sundering')&&c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-stagger-save')&&markup.includes('Açık savunma +5'));
 await click('mbNext');change('mbSpell','Wizard:Burning Hands');change('mbSlot','regular:1');change('mbArea0',true);change('mbAreaApproved',true);let brutalStart=api.rolls.length;await click('mbCast');
 check('area save rolls disadvantage and consumes save marker',api.rolls.slice(brutalStart).some(r=>r.d===20&&r.n===2)&&!c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-stagger-save'));
 await click('enAllyTurnally1');check('source next turn clears opportunity lock',!c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-stagger-oa'));
 c=mk('Barbarian','Berserker',17);api.open(c,true,()=>{});check('player brutal controls available',!!get('mbBrutal')&&!!get('mbBrutalFollow'));await click('mbReckless');change('mbBrutal','staggering+sundering');await click('mbStrike');
 check('player brutal consumes once and applies self-sourced pair',c.mixedCombat.barbarian.brutalUsed&&c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-stagger-save'&&e.source==='self')&&c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-sundering'&&e.source==='self'));
 await click('mbNext');check('player brutal resets and own opening expires',!c.mixedCombat.barbarian.brutalUsed&&!c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-sundering'));
 // Dev.12.38: automatic survival checkpoints, independent ledgers and retry after canceled dice.
 c=mk('Barbarian','Berserker',11);api.open(c,true,()=>{});await click('mbRage');let rrStart=api.rolls.length;
 change('mbDamage',c.mixedCombat.hp);await click('mbHurt');
 check('player lethal hit automatically rolls and restores 22 HP while preserving rage',c.mixedCombat.hp===22&&c.mixedCombat.barbarian.turns>0&&c.mixedCombat.relentlessUses===1&&!c.mixedCombat.relentlessPending&&api.rolls.slice(rrStart).some(r=>r.title.includes('Dirençli Öfke')&&r.d===20&&r.n===1));
 check('next Relentless DC appears in rendered panel',markup.includes('Sonraki ZD 15'));
 api.cancelRage();change('mbDamage',22);await click('mbHurt');
 check('canceled roll retains 0 HP checkpoint and no downed state or extra roll use',c.mixedCombat.hp===0&&c.mixedCombat.relentlessPending&&c.mixedCombat.relentlessUses===1&&c.mixedCombat.barbarian.turns>0&&!!get('rrRetry')&&!!get('rrDecline'));
 api.open(c,true,()=>{});check('reload exposes same persisted pending choice',!!get('rrRetry')&&markup.includes('ZD 15'));
 await click('rrRetry');check('retry restores HP exactly once, DC increments',c.mixedCombat.hp===22&&c.mixedCombat.relentlessUses===2&&!c.mixedCombat.relentlessPending&&markup.includes('Sonraki ZD 20'));
 await click('mbShort');check('short rest resets player survival DC',c.mixedCombat.relentlessUses===0&&markup.includes('Sonraki ZD 10'));
 await click('mbRage');api.cancelRage();change('mbDamage',c.mixedCombat.hp);await click('mbHurt');await click('rrDecline');
 check('declining returns to normal death handling without consuming use',c.mixedCombat.hp===0&&!c.mixedCombat.relentlessPending&&c.mixedCombat.relentlessUses===0&&!c.mixedCombat.barbarian.turns);
 c=mk('Wizard','Evoker',5);const rageBarb=mk('Barbarian','Berserker',11);api.board(c,[rageBarb]);api.open(c,true,()=>{});await click('apRageally1');change('cpSetup',true);change('cpAlly','ally1');change('cpDamage',c.mixedCombat.completion.tokens.ally1.hp);await click('cpAllyHurt');
 check('manual allied damage triggers automatic survival independently',c.mixedCombat.completion.tokens.ally1.hp===22&&st().relentlessUses===1&&c.mixedCombat.relentlessUses===0&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-rage')&&markup.includes('Sonraki ZD 15'));
 c.mixedCombat.completion.tokens.ally1.hp=3;api.open(c,true,()=>{});change('rxCastTarget','ally1');change('rxEnemySpell','Fire Bolt');change('rxEnemyDegree',0);change('rxApproved',true);await click('rxDeclare');await click('rxResolve');
 check('enemy spell damage uses same ally survival pipeline',c.mixedCombat.completion.tokens.ally1.hp===22&&st().relentlessUses===2&&!c.mixedCombat.reactions.event);
 await click('mbLong');check('long rest resets independent ally survival DC',st().relentlessUses===0);
 // Dev.12.39: initiative recovery is voluntary, actor-local, and committed only on completed roll sequence.
 c=mk('Barbarian','Berserker',15);const bar18=mk('Barbarian','Berserker',18);api.board(c,[bar18]);c.mixedCombat.spent['Barbarian:rage']=3;c.mixedCombat.encounter.allies.ally1.spent['Barbarian:rage']=4;api.open(c,true,()=>{});
 check('each eligible Barbarian has independent voluntary initiative recovery checkbox',!!get('mtRageRecoveryself')&&!!get('mtRageRecoveryally1')&&markup.includes('Yabanıl İçgüdü: avantaj'));
 change('mtRageRecoveryself',true);change('mtRageRecoveryally1',true);api.cancelInit();await click('mtInit');
 check('canceled mid-batch initiative leaves both ledgers and initiative uncommitted',c.mixedCombat.spent['Barbarian:rage']===3&&st().spent['Barbarian:rage']===4&&!c.mixedCombat.rageRecoveryUsed&&!st().rageRecoveryUsed&&!c.mixedCombat.mastery.initiativeEnabled);
 const iniStart=api.rolls.length;await click('mtInit');
 check('committed initiative restores both rage pools independently',c.mixedCombat.rageRecoveryUsed&&st().rageRecoveryUsed&&c.mixedCombat.spent['Barbarian:rage']===0&&st().spent['Barbarian:rage']===0&&c.mixedCombat.mastery.initiativeEnabled);
 check('main and ally initiative use advantage, other participants normal',api.rolls.slice(iniStart,iniStart+2).every(v=>v.d===20&&v.n===2)&&api.rolls.slice(iniStart+2).every(v=>v.n===1));
 await click('mbShort');check('short rest does not refresh either initiative recovery',c.mixedCombat.rageRecoveryUsed&&st().rageRecoveryUsed&&!c.mixedCombat.mastery.initiativeEnabled);
 await click('mbLong');check('long rest refreshes both initiative recovery counters',!c.mixedCombat.rageRecoveryUsed&&!st().rageRecoveryUsed);
 c=mk('Barbarian','Berserker',18);api.open(c,true,()=>{});c.mixedCombat.spent['Barbarian:rage']=2;api.open(c,true,()=>{});await click('mtInit');
 check('unselected recovery remains available next encounter',!c.mixedCombat.rageRecoveryUsed&&c.mixedCombat.spent['Barbarian:rage']===2);
 await click('mbLong');api.open(c,true,()=>{});change('rxEnemySpell','Entangle');change('rxEnemyDegree',1);change('rxEnemyDC',18);change('rxApproved',true);await click('rxDeclare');api.lowSave();await click('rxResolve');
 check('enemy Strength save uses player floor and no restraining effect',!c.mixedCombat.effects.some(e=>e.spell==='Entangle')&&c.mixedCombat.log.some(v=>v.includes('Yılmaz Kuvvet')));
 c=mk('Wizard','Evoker',5);api.board(c,[bar18]);api.open(c,true,()=>{});change('rxCastTarget','ally1');change('rxEnemySpell','Entangle');change('rxEnemyDegree',1);change('rxEnemyDC',18);change('rxApproved',true);await click('rxDeclare');api.lowSave();await click('rxResolve');
 check('enemy Strength save uses linked ally floor independently',!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='Entangle')&&c.mixedCombat.log.some(v=>v.includes('Yılmaz Kuvvet')));
 // Dev.12.40: Primal Knowledge and map-bound Instinctive Pounce.
 c=mk('Barbarian','Berserker',7);api.board(c,[]);api.open(c,true,()=>{});
 change('cpX',20);change('cpY',10);change('mbPounce',true);
 check('Pounce rejects destination outside half speed',get('mbRage').disabled);
 change('cpX',12);await click('mbRage');
 check('Pounce moves with Rage without normal movement spend',c.mixedCombat.completion.tokens.self.pos.join()==='12,10,0'&&c.mixedCombat.completion.tokens.self.moved===0&&c.mixedCombat.barbarian.turns>0);
 change('mbPrimalSkill','Doğa');await click('mbPrimalSave');
 check('Primal skill proficiency persists',c.progression.mixedSkills.Barbarian.includes('Doğa'));
 change('mbPrimalCheck','Gizlilik');change('mbPrimalStrength',true);await click('mbPrimalRoll');
 check('Raging player rolls Strength-based Stealth with advantage',api.rolls.at(-1).title.includes('Gizlilik · Kuvvet')&&api.rolls.at(-1).n===2&&c.mixedCombat.log.some(v=>v.includes('Gizlilik (Kuvvet)')));
 change('mbPrimalStrength',false);await click('mbPrimalRoll');
 check('Normal Stealth remains optional',api.rolls.at(-1).n===1&&!api.rolls.at(-1).title.includes('Kuvvet'));
 c=mk('Wizard','Evoker',5);api.board(c,[mk('Barbarian','Berserker',7)]);api.open(c,true,()=>{});
 change('cpX',3);change('cpY',1);change('apPounceally1',true);
 check('Ally Pounce requires GM approval when leaving threat',get('apRageally1').disabled&&!!get('apPounceApprovedally1'));
 change('apPounceApprovedally1',true);change('cpY',0);
 check('Changed destination invalidates previous route approval',get('apRageally1').disabled);
 change('cpY',1);change('apPounceApprovedally1',true);await click('apRageally1');
 check('Ally Pounce and Rage apply together without normal movement spend',c.mixedCombat.completion.tokens.ally1.pos.join()==='3,1,0'&&c.mixedCombat.completion.tokens.ally1.moved===0&&st().bonusUsed&&st().spent['Barbarian:rage']===1);
 change('apPrimalCheckally1','Gizlilik');await click('apPrimalRollally1');
 check('Ally makes own Strength skill roll with advantage',api.rolls.at(-1).title.includes('Gizlilik')&&api.rolls.at(-1).n===2);
 // Dev.12.41: ordinary Monk gets access to wind, route-specific jump and accurate Dash budget.
 c=mk('Monk','v-shadow',5);api.board(c,[]);api.open(c,true,()=>{});
 check('ordinary Monk speed bonus and free Step of Wind exposed',markup.includes('hareket 0 ft / 40 ft')&&!!get('mbStepWind'));
 await click('mbStepWind');check('free Step of Wind adds effective walking speed but no Focus cost',markup.includes('hareket 0 ft / 80 ft')&&c.mixedCombat.spent['Monk:focus']===0&&!c.mixedCombat.bonus);
 await click('mbNext');check('Dash reset next turn',markup.includes('hareket 0 ft / 40 ft'));
 change('mbWindFocus',true);await click('mbStepWind');change('cpX',13);change('cpY',10);await click('cpJump');
 check('focused standing jump in UI changes position and spends actual distance',c.mixedCombat.completion.tokens.self.pos.join()==='13,10,0'&&c.mixedCombat.completion.tokens.self.moved===15&&c.mixedCombat.spent['Monk:focus']===1);
 change('cpX',19);change('cpJumpRun',true);await click('cpJump');
 check('approved running jump uses doubled range',c.mixedCombat.completion.tokens.self.pos.join()==='19,10,0'&&c.mixedCombat.completion.tokens.self.moved===45);
 c=mk('Wizard','Evoker',5);api.board(c,[mk('Monk','v-shadow',5)]);api.open(c,true,()=>{});
 change('apFocusally1',true);await click('apWindStepally1');change('cpActor','ally1');change('cpGMmove',true);change('cpX',3);change('cpY',0);await click('cpJump');
 check('allied focused jump is independently actionable',c.mixedCombat.completion.tokens.ally1.pos.join()==='3,0,0'&&c.mixedCombat.completion.tokens.ally1.moved===15&&st().spent['Monk:focus']===1&&c.mixedCombat.bonus);
 await click('enAllyTurnally1');check('ally jump marker and Dash expire end of turn',!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-wind-jump'||e.spell==='ally-class-dash'));
 // Dev.12.42: voluntary Monk initiative recovery is atomic with every other roll.
 c=mk('Monk','v-shadow',5);api.board(c,[mk('Monk','Warrior of the Open Hand',11)]);
 c.mixedCombat.hp=10;c.mixedCombat.spent['Monk:focus']=3;c.mixedCombat.completion.tokens.ally1.hp=5;c.mixedCombat.encounter.allies.ally1.spent['Monk:focus']=8;api.open(c,true,()=>{});
 check('eligible main and linked monks have their own initiative recovery checkbox',!!get('mtMetabolismself')&&!!get('mtMetabolismally1')&&markup.includes('5 + Z8')&&markup.includes('11 + Z10'));
 change('mtMetabolismself',true);change('mtMetabolismally1',true);api.cancelInit();await click('mtInit');
 check('canceled initiative leaves metabolism without side effects',!c.mixedCombat.mastery.initiativeEnabled&&c.mixedCombat.hp===10&&c.mixedCombat.spent['Monk:focus']===3&&c.mixedCombat.completion.tokens.ally1.hp===5&&st().spent['Monk:focus']===8);
 api.cancelMetabolism(2);await click('mtInit');
 check('canceled second recovery die leaves both monks and initiative uncommitted',!c.mixedCombat.mastery.initiativeEnabled&&!c.mixedCombat.metabolismUsed&&!st().metabolismUsed&&c.mixedCombat.hp===10&&c.mixedCombat.spent['Monk:focus']===3&&c.mixedCombat.completion.tokens.ally1.hp===5&&st().spent['Monk:focus']===8);
 const metStart=api.rolls.length;await click('mtInit');
 check('successful recovery restores each separate Focus pool and HP by class level',c.mixedCombat.mastery.initiativeEnabled&&c.mixedCombat.metabolismUsed&&st().metabolismUsed&&c.mixedCombat.hp===19&&st().spent['Monk:focus']===0&&c.mixedCombat.spent['Monk:focus']===0&&c.mixedCombat.completion.tokens.ally1.hp===20);
 check('separate martial arts physical dice are requested',api.rolls.slice(metStart).filter(v=>v.title.includes('Olağanüstü Metabolizma')).map(v=>v.d).join()==='8,10');
 await click('mbShort');check('short rest does not refresh initiative metabolism',c.mixedCombat.metabolismUsed&&st().metabolismUsed&&!c.mixedCombat.mastery.initiativeEnabled);
 await click('mbLong');check('long rest refreshes both independent use counters',!c.mixedCombat.metabolismUsed&&!st().metabolismUsed);
 c=mk('Barbarian','Berserker',15);api.board(c,[mk('Monk','v-shadow',5)]);c.mixedCombat.spent['Barbarian:rage']=3;c.mixedCombat.encounter.allies.ally1.spent['Monk:focus']=4;api.open(c,true,()=>{});
 change('mtRageRecoveryself',true);change('mtMetabolismally1',true);api.cancelMetabolism(1);await click('mtInit');
 check('canceled Monk die also preserves selected Barbarian pool',c.mixedCombat.spent['Barbarian:rage']===3&&!c.mixedCombat.rageRecoveryUsed&&!st().metabolismUsed&&st().spent['Monk:focus']===4&&!c.mixedCombat.mastery.initiativeEnabled);
 await click('mtInit');check('mixed Monk and Barbarian recover only on committed full initiative',c.mixedCombat.rageRecoveryUsed&&st().metabolismUsed&&c.mixedCombat.spent['Barbarian:rage']===0&&st().spent['Monk:focus']===0);

 // Dev.12.43: real defensive buttons, condition timing, and automatic initiative Focus.
 c=mk('Monk','Warrior of the Open Hand',10);api.open(c,true,()=>{});
 change('mbPatientFocus',true);api.cancelPatient();await click('mbPatient');
 check('cancel Patient Defense keeps bonus, Focus and temp',c.mixedCombat.bonus&&!c.mixedCombat.spent['Monk:focus']&&c.mixedCombat.temp===0&&!c.mixedCombat.effects.some(e=>e.spell==='ally-class-dodge'));
 await click('mbPatient');
 check('Patient Defense consumes one Focus, actual martial dice and bonus',!c.mixedCombat.bonus&&c.mixedCombat.spent['Monk:focus']===1&&c.mixedCombat.temp===8&&c.mixedCombat.effects.some(e=>e.spell==='ally-class-disengage')&&c.mixedCombat.effects.some(e=>e.spell==='ally-class-dodge'));
 change('mbEnemyOpp',true);const pdRoll=api.rolls.length;await click('mbEnemyAttack');
 check('Disengage blocks opportunity without rolling',api.rolls.length===pdRoll);
 change('mbEnemyOpp',false);await click('mbEnemyAttack');
 check('Dodge gives visible weapon attacker disadvantage',api.rolls.slice(pdRoll).some(x=>x.title==='Düşman saldırısı'&&x.n===2));
 const pdHP=c.mixedCombat.hp+c.mixedCombat.temp,pdSave=api.rolls.length;
 change('rxEnemyDC',10);await declare('Burning Hands',1);await click('rxResolve');
 check('Dodge grants Dexterity save advantage and Evasion nullifies successful half-damage',api.rolls.slice(pdSave).some(x=>x.title.includes('ÇEV kurtulması')&&x.n===2)&&c.mixedCombat.hp+c.mixedCombat.temp===pdHP);
 await click('mbNext');check('Dodge and disengage expire at correct transitions',!c.mixedCombat.effects.some(e=>['ally-class-dodge','ally-class-disengage'].includes(e.spell)));
 c.mixedCombat.manual=['Korkmuş'];c.mixedCombat.effects=[{label:'Korkmuş',spell:'test',source:'enemy',turns:0,dc:10},{label:'Zehirlenmiş',spell:'test',source:'enemy',turns:0,dc:10}];api.open(c,true,()=>{});
 change('mbSelfRestore','Korkmuş');await click('mbNext');
 check('Self Restoration clears chosen condition at end of turn only',!c.mixedCombat.manual.includes('Korkmuş')&&!c.mixedCombat.effects.some(e=>e.label==='Korkmuş')&&c.mixedCombat.effects.some(e=>e.label==='Zehirlenmiş'));
 c.mixedCombat.hp=10;api.open(c,true,()=>{});await click('mbWholeness');
 check('Wholeness uses own actual martial die and Wisdom',c.mixedCombat.hp===18&&!c.mixedCombat.bonus&&c.mixedCombat.spent['Monk:wholeness']===1);
 await click('mbShort');check('Wholeness remains spent after short rest',c.mixedCombat.spent['Monk:wholeness']===1);
 c=mk('Monk','v-shadow',15);api.board(c,[mk('Monk','Warrior of the Open Hand',16)]);
 c.mixedCombat.spent['Monk:focus']=15;c.mixedCombat.encounter.allies.ally1.spent['Monk:focus']=14;c.mixedCombat.encounter.allies.ally1.metabolismUsed=true;api.open(c,true,()=>{});
 api.cancelInit();await click('mtInit');check('Canceled initiative does not grant Perfect Focus',c.mixedCombat.spent['Monk:focus']===15&&st().spent['Monk:focus']===14&&!c.mixedCombat.mastery.initiativeEnabled);
 await click('mtInit');check('Perfect Focus restores both eligible actors to 4 even when prior Metabolism used',c.mixedCombat.spent['Monk:focus']===11&&st().spent['Monk:focus']===12&&c.mixedCombat.mastery.initiativeEnabled);

 // Dev.12.44: each own Martial Arts / Flurry strike uses the real shared attack pipeline.
 c=mk('Monk','v-shadow',5);api.open(c,true,()=>{});api.cancelAttack();await click('mbMartial');
 check('canceled bonus attack leaves all own action budgets intact',c.mixedCombat.bonus&&c.mixedCombat.action&&!c.mixedCombat.spent['Monk:focus']&&c.mixedCombat.target.hp===30);
 await click('mbMartial');check('Martial Arts attack consumes bonus only',!c.mixedCombat.bonus&&c.mixedCombat.action&&c.mixedCombat.target.hp===23&&c.mixedCombat.spent['Monk:focus']===0);
 await click('mbStrike');check('normal attack still independently available',!c.mixedCombat.action&&c.mixedCombat.attackLeft===1&&c.mixedCombat.target.hp===16);
 await click('mbNext');change('mbMonkStun',true);api.cancelStun();const flurryBefore=c.mixedCombat.target.hp;await click('mbFlurry');
 check('canceled Stunning Strike save preserves first Flurry focus, bonus and damage',c.mixedCombat.bonus&&!c.mixedCombat.flurryLeft&&c.mixedCombat.spent['Monk:focus']===0&&c.mixedCombat.target.hp===flurryBefore);
 await click('mbFlurry');
 check('Flurry first strike plus stun spends two Focus and opens next attack',!c.mixedCombat.bonus&&c.mixedCombat.action&&c.mixedCombat.flurryLeft===1&&c.mixedCombat.spent['Monk:focus']===2&&c.mixedCombat.target.effects.some(e=>e.spell==='ally-class-stun-speed'));
 selectTarget(1);api.missAttack();await click('mbFlurry');check('second flurry may change target and miss without extra Focus',!c.mixedCombat.flurryLeft&&c.mixedCombat.spent['Monk:focus']===2&&c.mixedCombat.targets[1].hp===30);
 check('no third strike or normal bonus at level 5',get('mbFlurry').disabled&&get('mbMartial').disabled);
 await click('mbNext');check('Stun marker expires at next own start and flurry resets',!c.mixedCombat.targets[0].effects.some(e=>e.spell==='ally-class-stun-speed')&&c.mixedCombat.bonus&&!c.mixedCombat.flurryLeft);
 c=mk('Monk','Warrior of the Open Hand',10);api.open(c,true,()=>{});change('mtOpen0','addle');await click('mbFlurry');
 check('Open Hand first attack applies Addle and enhanced Flurry opens two more',c.mixedCombat.flurryLeft===2&&c.mixedCombat.target.effects.some(e=>e.spell==='ally-class-open-addle')&&c.mixedCombat.spent['Monk:focus']===1);
 selectTarget(1);change('mtOpen1','topple');change('mbSave',-10);await click('mbFlurry');
 check('Open Hand second strike uses second choice on separate target',c.mixedCombat.flurryLeft===1&&c.mixedCombat.targets[1].effects.some(e=>e.spell==='ally-class-open-topple'));
 selectTarget(2);change('mtOpen2','push');await click('mbFlurry');check('third strike closes flurry with one Focus total',c.mixedCombat.flurryLeft===0&&c.mixedCombat.spent['Monk:focus']===1&&c.mixedCombat.targets[2].hp===23);
 c=mk('Monk','v-shadow',5);api.open(c,true,()=>{});change('mbMonkStun',true);change('mbReactionWeapon','unarmed');change('mbVoluntary',true);change('mbSave',-10);api.cancelStun();await click('mbOpportunity');check('reaction stun cancellation preserves reaction and HP',c.mixedCombat.reaction&&c.mixedCombat.target.hp===30&&!c.mixedCombat.spent['Monk:focus']);
 await click('mbOpportunity');check('reaction stun commits only after full attack and save',!c.mixedCombat.reaction&&c.mixedCombat.spent['Monk:focus']===1&&c.mixedCombat.target.effects.some(e=>e.spell==='ally-class-stun'));

 // Dev.12.45: central main-character reactions, no mutation on canceled damage dice.
 c=mk('Monk','v-shadow',5);api.open(c,true,()=>{});change('mbMonkDeflect',true);change('mbDamage',18);change('mbDamageType','Ezici');change('mbDamageAttack',true);const defHP=c.mixedCombat.hp;api.cancelDeflect();await click('mbHurt');
 check('canceled Deflect preserves reaction and hero HP',c.mixedCombat.reaction&&c.mixedCombat.hp===defHP);
 await click('mbHurt');check('Deflect applies d10+Dex+Monk level and reaction before HP loss',!c.mixedCombat.reaction&&c.mixedCombat.hp===defHP-5&&markup.includes('Saldırı Saptırma −13'));
 await click('mbNext');change('mbMonkDeflect',true);change('mbDamage',5);change('mbDamageType','Ateş');change('mbDamageAttack',true);await click('mbHurt');check('lower Monk cannot deflect elemental damage',c.mixedCombat.reaction&&c.mixedCombat.hp===defHP-10);
 c=mk('Monk','v-shadow',13);api.open(c,true,()=>{});change('mbMonkDeflect',true);change('rxEnemyDC',10);const spellHP=c.mixedCombat.hp;await declare('Fire Bolt',0);await click('rxResolve');
 check('Monk 13 spell attack can use Deflect Energy',!c.mixedCombat.reaction&&c.mixedCombat.hp===spellHP&&markup.includes('Saldırı Saptırma'));
 c=mk('Monk','v-shadow',5);api.board(c,[]);c.mixedCombat.completion.tokens.self.pos=[3,3,0];c.mixedCombat.completion.tokens.enemy0.pos=[4,3,0];api.open(c,true,()=>{});change('mbMonkDeflect',true);change('mbMonkRedirect',0);change('mbDamage',4);change('mbDamageType','Ezici');change('mbEnemyBonus',20);change('mbSave',-10);const beforeRedirect=c.mixedCombat.hp;await click('mbEnemyAttack');
 check('zero-damage weapon attack redirects to selected reachable target',!c.mixedCombat.reaction&&c.mixedCombat.hp===beforeRedirect&&c.mixedCombat.spent['Monk:focus']===1&&c.mixedCombat.target.hp===18);
 c=mk('Monk','v-shadow',4);api.open(c,true,()=>{});c.mixedCombat.completion.map=true;c.mixedCombat.completion.tokens.self.pos=[3,3,8];c.mixedCombat.completion.fallPending=40;api.open(c,true,()=>{});const slowHP=c.mixedCombat.hp;api.cancelFall();await click('cpSlowFall');check('cancel Slow Fall preserves air position and reaction',c.mixedCombat.completion.fallPending===40&&c.mixedCombat.reaction&&c.mixedCombat.hp===slowHP);await click('cpSlowFall');check('Slow Fall actual landing and no damage or prone',c.mixedCombat.completion.fallPending===0&&c.mixedCombat.completion.tokens.self.pos[2]===0&&!c.mixedCombat.reaction&&c.mixedCombat.hp===slowHP&&!c.mixedCombat.effects.some(e=>e.label==='Yere düşmüş'));
 // Dev.12.46: failed saving throws, separate ledgers, cancellation and final effects.
 c=mk('Monk','v-shadow',14);api.open(c,true,()=>{});change('mbMonkRetry',true);change('rxEnemyDC',18);const retryHP=c.mixedCombat.hp;await declare('Burning Hands',1);api.failSave();api.cancelRetry();await click('rxResolve');
 check('cancel Survivor retains declaration, HP and Focus',c.mixedCombat.reactions.event&&c.mixedCombat.hp===retryHP&&!c.mixedCombat.spent['Monk:focus']);
 api.failSave();await click('rxResolve');check('Survivor before Evasion, no action/reaction spend',c.mixedCombat.hp===retryHP&&c.mixedCombat.spent['Monk:focus']===1&&c.mixedCombat.reaction&&c.mixedCombat.action&&!c.mixedCombat.reactions.event);
 c.mixedCombat.effects.push({spell:'Hold Person',label:'Felçli',source:'enemy',repeat:true,repeatSave:4,turns:10,dc:18});api.open(c,true,()=>{});change('mbMonkRetry',true);api.failSave();await click('mbNext');check('Survivor handles repeated save, even if paralyzed',!c.mixedCombat.effects.some(e=>e.spell==='Hold Person')&&c.mixedCombat.spent['Monk:focus']===2);
 c=mk('Wizard','Evoker',5);api.board(c,[mk('Monk','v-shadow',14)]);api.open(c,true,()=>{});change('apMonkRetryally1',true);change('rxCastTarget','ally1');change('rxEnemyDC',18);await declare('Hold Person',2);api.failSave();await click('rxResolve');
 check('ally Survivor spends only independent monk Focus and prevents paralysis',c.mixedCombat.encounter.allies.ally1.spent['Monk:focus']===1&&!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='Hold Person')&&!c.mixedCombat.spent['Monk:focus']);
 // Dev.12.47: start-of-turn Superior Defense and typed damage.
 c=mk('Monk','v-shadow',18);api.open(c,true,()=>{});change('mbMonkSuperior',true);check('Superior Defense selected but not active before turn start',!c.mixedCombat.spent['Monk:focus']&&!c.mixedCombat.effects.some(e=>e.spell==='ally-class-superior-defense'));await click('mbNext');
 check('Superior Defense starts with 3 Focus and action economy intact',c.mixedCombat.spent['Monk:focus']===3&&c.mixedCombat.effects.some(e=>e.spell==='ally-class-superior-defense'&&e.ticks===10)&&c.mixedCombat.action&&c.mixedCombat.bonus&&c.mixedCombat.reaction);
 const superHP=c.mixedCombat.hp;change('mbDamage',9);change('mbDamageType','Ateş');await click('mbHurt');check('Superior Defense halves non-Force typed damage',c.mixedCombat.hp===superHP-4);change('mbDamageType','Kuvvet');await click('mbHurt');check('Force damage is not resisted',c.mixedCombat.hp===superHP-13);
 c=mk('Wizard','Evoker',5);api.board(c,[mk('Monk','v-shadow',18)]);api.open(c,true,()=>{});change('apMonkSuperiorally1',true);await click('enAllyTurnally1');
 check('ally Superior Defense begins independently',c.mixedCombat.encounter.allies.ally1.spent['Monk:focus']===3&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-superior-defense'&&e.ticks===10));
 // Dev.12.48: death saving throw, profiency and once-per-turn gate.
 c=mk('Monk','v-shadow',14);c.actionState.hp=0;api.open(c,true,()=>{});change('mbMonkRetry',true);const dround=c.mixedCombat.round;await click('mbNext');check('main death save cannot be skipped',c.mixedCombat.round===dround);
 api.failSave();api.cancelRetry();await click('mtDeath');check('canceled death retry leaves all counters and Focus',!c.mixedCombat.deathRolled&&!c.mixedCombat.death.fail&&!c.mixedCombat.spent['Monk:focus']);
 api.failSave();await click('mtDeath');check('death retry natural twenty wakes hero, spends 1 Focus',c.mixedCombat.hp===1&&c.mixedCombat.spent['Monk:focus']===1);
 c=mk('Monk','v-shadow',14);c.actionState.hp=0;api.open(c,true,()=>{});await click('mtDeath');check('death success recorded once per turn',c.mixedCombat.death.success===1&&get('mtDeath').disabled);await click('mbNext');check('next turn permits another death save',!get('mtDeath').disabled);
 // Dev.12.49: map supports water, actual wall adjacency, and falling after the turn.
 c=mk('Monk','v-shadow',9);api.board(c,[]);api.open(c,true,()=>{});change('cpSetup',true);change('cpX',11);change('cpY',10);change('cpTerrain','water');await click('cpTerrainSet');change('cpSetup',false);await click('cpMove');check('Monk 9 water surface costs normal movement',c.mixedCombat.completion.tokens.self.pos[0]===11&&c.mixedCombat.completion.tokens.self.moved===5);
 change('cpSetup',true);change('cpX',12);change('cpTerrain','wall');await click('cpTerrainSet');change('cpSetup',false);change('cpClimb',true);change('cpX',11);change('cpZ',3);await click('cpMove');check('real wall ascent uses movement',c.mixedCombat.completion.tokens.self.pos[2]===3&&c.mixedCombat.completion.tokens.self.moved===20);
 await click('mbNext');check('wall runner falls when ending turn aloft',c.mixedCombat.completion.fallPending===15);await click('cpSlowFall');check('Slow Fall lands wall runner safely',!c.mixedCombat.completion.fallPending&&!c.mixedCombat.completion.tokens.self.pos[2]&&!c.mixedCombat.reaction);
 // Dev.12.50: focused Step of the Wind transports willing ally with map movement.
 c=mk('Monk','v-shadow',10);api.board(c,[mk('Fighter','Champion',5)]);c.mixedCombat.completion.tokens.ally1.pos=[11,10,0];api.open(c,true,()=>{});change('mbWindFocus',true);change('mbWindCarry','ally1');check('carrier consent required before spending resources',get('mbStepWind').disabled);change('mbWindCarryApproved',true);await click('mbStepWind');check('focused wind applies ally carry marker',c.mixedCombat.spent['Monk:focus']===1&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-wind-carry'));
 change('cpShowRange',true);change('cpX',9);change('cpY',10);
 const pairedCell=(x,y)=>elements.find(el=>el.dataset.cpCell===x+','+y);
 check('paired arrival',pairedCell(10,10).class.includes('cp-passenger')&&pairedCell(10,10)['aria-label'].includes('varış'));
 check('paired cost',pairedCell(9,10).dataset.moveCost==='5');
 change('cpShowRange',false);
 change('cpX',14);change('cpY',10);await click('cpMove');check('board moves carrier and passenger without passenger movement',c.mixedCombat.completion.tokens.self.pos[0]===14&&c.mixedCombat.completion.tokens.ally1.pos[0]===15&&c.mixedCombat.completion.tokens.ally1.moved===0);
 await click('mbNext');check('carrier turn end releases passenger',!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-wind-carry'));
 // Dev.12.51: vertical paired path and independent pending falls.
 c=mk('Monk','v-shadow',10);api.board(c,[mk('Fighter','Champion',5)]);c.mixedCombat.completion.tokens.ally1.pos=[9,10,0];api.open(c,true,()=>{});change('cpSetup',true);change('cpX',11);change('cpY',10);change('cpTerrain','wall');await click('cpTerrainSet');change('cpSetup',false);change('mbWindFocus',true);change('mbWindCarry','ally1');change('mbWindCarryApproved',true);await click('mbStepWind');change('cpClimb',true);change('cpX',10);change('cpZ',4);await click('cpMove');
 check('wall carry moves both tokens vertically and preserves passenger allowance',c.mixedCombat.completion.tokens.self.pos[2]===4&&c.mixedCombat.completion.tokens.ally1.pos[2]===4&&c.mixedCombat.completion.tokens.ally1.moved===0);
 await click('mbNext');check('ending airborne carry creates two independent pending falls',c.mixedCombat.completion.fallPending===20&&c.mixedCombat.encounter.falls.ally1.pending&&!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-wind-carry'));
 await click('cpSlowFall');check('main landing does not resolve ally fall',!c.mixedCombat.completion.fallPending&&c.mixedCombat.encounter.falls.ally1.pending);await click('enLandally1');check('ally fall resolves separately',!c.mixedCombat.encounter.falls.ally1.pending&&c.mixedCombat.completion.tokens.ally1.pos[2]===0);
 // Dev.12.52: charged item uses the same save flow.
 c=mk('Monk','v-shadow',14);api.open(c,true,()=>{});change('cpItemApproved',true);change('cpItemName','Ateş yüzüğü');change('cpItemSpell','Burning Hands');change('cpItemDC',18);await click('cpItemAdd');change('cpItem','item-1');change('cpItemSelf',true);change('mbMonkRetry',true);const itemHP=c.mixedCombat.hp;api.failSave();api.cancelRetry();await click('cpItemUse');
 check('item reroll canceled: preserve charge, action, Focus and HP',c.mixedCombat.completion.items[0].charges===3&&c.mixedCombat.action&&!c.mixedCombat.spent['Monk:focus']&&c.mixedCombat.hp===itemHP);
 api.failSave();await click('cpItemUse');check('item failed save retry and Evasion resolve before charge',c.mixedCombat.completion.items[0].charges===2&&!c.mixedCombat.action&&c.mixedCombat.spent['Monk:focus']===1&&c.mixedCombat.hp===itemHP&&markup.includes('Disiplinli Hayatta Kalma'));
 // Dev.12.53: dragon breath uses the independent ally save and Focus ledger.
 c=mk('Sorcerer','Draconic Sorcery',18);api.board(c,[mk('Monk','v-shadow',14)]);Object.assign(c.mixedCombat.completion.dragon,{active:true,degree:5,type:'Ateş',turns:10,conc:false,acted:false});Object.assign(c.mixedCombat.completion.tokens.dragon,{hp:50,max:50,pos:[3,3,0]});c.mixedCombat.completion.tokens.enemy0.pos=[7,3,0];c.mixedCombat.completion.tokens.enemy1.pos=[19,20,0];c.mixedCombat.completion.tokens.enemy2.pos=[20,20,0];c.mixedCombat.completion.tokens.ally1.pos=[5,3,0];c.mixedCombat.completion.tokens.ally2.pos=[20,19,0];api.open(c,true,()=>{});change('apMonkRetryally1',true);const dragonAllyHP=c.mixedCombat.completion.tokens.ally1.hp;api.failDragonAlly();api.cancelRetry();await click('cpDragonAttack');
 check('dragon breath canceled after allied retry, no damage or dragon turn spent',!c.mixedCombat.completion.dragon.acted&&c.mixedCombat.target.hp===30&&c.mixedCombat.completion.tokens.ally1.hp===dragonAllyHP&&!c.mixedCombat.encounter.allies.ally1.spent['Monk:focus']);
 api.failDragonAlly();await click('cpDragonAttack');check('dragon breath uses ally Focus and Evasion independently',c.mixedCombat.completion.dragon.acted&&c.mixedCombat.completion.tokens.ally1.hp===dragonAllyHP&&c.mixedCombat.encounter.allies.ally1.spent['Monk:focus']===1&&c.mixedCombat.target.hp<30);
 // Dev.12.54: Sneak Attack reactions and offhand share the proper turn allowance.
 c=mk('Rogue','Thief',5);api.open(c,true,()=>{});change('mbPathAlly',true);change('mbVoluntary',true);api.cancelSneak();await click('mbOpportunity');
 check('reaction Sneak Attack roll cancellation preserves HP and reaction',c.mixedCombat.target.hp===30&&c.mixedCombat.reaction&&!c.mixedCombat.remaining.sneak);
 await click('mbOpportunity');check('reaction applies Sneak Attack damage with ally eligibility',c.mixedCombat.target.hp===11&&!c.mixedCombat.reaction&&c.mixedCombat.remaining.sneak);
 await click('mbStrike');check('manual own attack cannot repeat Sneak Attack in same turn',c.mixedCombat.target.hp===4);
 c=mk('Rogue','Thief',5);c.equipment.items.Shortsword=1;api.open(c,true,()=>{});change('mbPathAlly',true);api.missAttack();await click('mbStrike');change('cpOffhand','Shortsword');await click('cpOffhandHit');
 check('offhand eligible hit after missed action receives Sneak Attack',c.mixedCombat.target.hp===11&&c.mixedCombat.remaining.sneak&&!c.mixedCombat.bonus);
 c=mk('Rogue','Thief',18);api.open(c,true,()=>{});change('mbEnemyMode','adv');api.rolls.length=0;await click('mbEnemyAttack');check('Elusive blocks enemy attack advantage',api.rolls.find(v=>v.title==='Düşman saldırısı')?.n===1);
 // Dev.12.55: Cunning Strike chooses effects, pays Sneak Attack dice, and stages saving throws.
 c=mk('Rogue','Thief',11);api.open(c,true,()=>{});change('mbPathAlly',true);change('mbSave',-4);change('mbCunningStrike1','trip');change('mbCunningStrike2','poison');await click('mbStrike');check('invalid Cunning Strike confirmation preserves attack allowance',c.mixedCombat.action&&c.mixedCombat.target.hp===30&&!c.mixedCombat.remaining.sneak);
 change('mbCunningStrikeTrip',true);change('mbCunningStrikeKit',true);api.cancelCunning();await click('mbStrike');check('canceled Cunning Strike save preserves all effects and action',c.mixedCombat.action&&c.mixedCombat.target.hp===30&&!c.mixedCombat.remaining.sneak&&!c.mixedCombat.target.effects.length);
 await click('mbStrike');check('improved Cunning Strike pays two dice and applies both effects',c.mixedCombat.target.hp===7&&c.mixedCombat.target.effects.some(e=>e.spell==='rogue-cunning-trip')&&c.mixedCombat.target.effects.some(e=>e.spell==='rogue-cunning-poison'&&e.repeat)&&!c.mixedCombat.action);
 change('mbSave',20);await click('mbTargetTurn');check('poison repeat save ends only poison',!c.mixedCombat.target.effects.some(e=>e.spell==='rogue-cunning-poison')&&c.mixedCombat.target.effects.some(e=>e.spell==='rogue-cunning-trip'));
 c=mk('Rogue','Thief',5);api.board(c,[mk('Fighter','Champion',5)]);c.mixedCombat.completion.tokens.enemy0.pos=[11,10,0];c.mixedCombat.completion.tokens.ally1.pos=[11,11,0];api.open(c,true,()=>{});change('mbCunningStrike1','withdraw');change('cpX',8);change('cpY',10);await click('mbStrike');check('withdraw relocates own actor safely without normal move budget',c.mixedCombat.completion.tokens.self.pos.join()==='8,10,0'&&c.mixedCombat.completion.tokens.self.moved===0&&c.mixedCombat.target.hp===15);
 c=mk('Wizard','Evoker',5);api.board(c,[mk('Rogue','Thief',11)]);c.mixedCombat.target.hp=c.mixedCombat.target.max=80;api.open(c,true,()=>{});change('mbSave',-4);change('apWeaponTargetally1','0');change('apCunningally11','trip');change('apCunningally1Trip',true);change('apCunningally12','withdraw');change('cpX',1);change('cpY',3);await click('apWeaponAttackally1');
 check('ally Cunning Strike moves only that ally and commits own sneak ledger',c.mixedCombat.encounter.allies.ally1.sneakUsed&&c.mixedCombat.completion.tokens.ally1.pos.join()==='1,3,0'&&c.mixedCombat.target.effects.some(e=>e.spell==='rogue-cunning-trip')&&c.mixedCombat.completion.tokens.self.pos.join()==='10,10,0');
 // Dev.12.56: Devious Strike sets precise conditions and enforces the target's next turn.
 c=mk('Rogue','Thief',14);api.open(c,true,()=>{});change('mbPathAlly',true);change('mbSave',-8);change('mbCunningStrike1','knockout');await click('mbStrike');
 check('knockout survives its own strike and has repeat saving throw',c.mixedCombat.target.hp===19&&c.mixedCombat.target.effects.some(e=>e.spell==='rogue-cunning-knockout'&&e.label==='Bilinçsiz'&&e.repeat));
 change('mbCunningStrike1','');await click('mbNext');await click('mbStrike');check('subsequent real damage wakes unconscious target',!c.mixedCombat.target.effects.some(e=>e.spell==='rogue-cunning-knockout'));
 c=mk('Rogue','Thief',14);api.open(c,true,()=>{});change('mbPathAlly',true);change('mbSave',-8);change('mbCunningStrike1','obscure');await click('mbStrike');check('obscure is immediately blinded with end target clock',c.mixedCombat.target.effects.some(e=>e.spell==='rogue-cunning-obscure'&&e.label==='Kör'&&e.ticks===1));await click('mbTargetTurn');check('obscure ends at target turn end',!c.mixedCombat.target.effects.some(e=>e.spell==='rogue-cunning-obscure'));
 c=mk('Rogue','Thief',14);api.board(c,[mk('Fighter','Champion',5)]);c.mixedCombat.completion.tokens.enemy0.pos=[11,10,0];c.mixedCombat.completion.tokens.ally1.pos=[11,11,0];api.open(c,true,()=>{});change('mbSave',-8);change('mbCunningStrike1','daze');await click('mbStrike');
 check('Daze is active in manual target turn',c.mixedCombat.target.effects.some(e=>e.spell==='rogue-cunning-daze')&&c.mixedCombat.target.hp===3);
 change('cpActor','enemy0');change('cpGMmove',true);change('cpX',12);change('cpY',10);await click('cpMove');check('Dazed target can move but cannot take regular attack',c.mixedCombat.completion.tokens.enemy0.pos.join()==='12,10,0'&&get('mbEnemyAttack').disabled);
 change('mbEnemyOpp',true);await click('mbEnemyAttack');check('Dazed creature still has one independent opportunity reaction',c.mixedCombat.encounter.rows[0].reactionUsed&&!c.mixedCombat.encounter.rows[0].acted&&get('mbEnemyAttack').disabled);
 change('mbEnemyOpp',false);await click('mbTargetTurn');check('Daze expires at turn end and enemy reaction resets',!c.mixedCombat.target.effects.some(e=>e.spell==='rogue-cunning-daze')&&!c.mixedCombat.encounter.rows[0].reactionUsed&&!get('mbEnemyAttack').disabled);
 // Dev.12.57: Reliable Talent uses proficiency and preserves action resources.
 c=mk('Rogue','Thief',7);c.classSkills=['Gizlilik'];api.open(c,true,()=>{});change('mbReliablePick','skill:Gizlilik');change('mbReliableDC',17);api.lowTalent();await click('mbReliableRoll');
 check('trained main skill uses reliable die without spending action',markup.includes('Güvenilir Yetenek 1 → 10')&&c.mixedCombat.action&&c.mixedCombat.bonus);
 change('mbReliablePick','skill:Performans');api.lowTalent();await click('mbReliableRoll');check('untrained skill uses natural die',markup.includes('Performans · Z20 [1] → 1'));
 c=mk('Wizard','Evoker',7);const trainedRogue=mk('Rogue','Thief',7);trainedRogue.classSkills=['Gizlilik'];api.board(c,[trainedRogue]);api.open(c,true,()=>{});change('apReliableally1Pick','skill:Gizlilik');api.lowTalent();await click('apReliableally1Roll');
 check('linked ally receives independent reliable check',markup.includes('Güvenilir Yetenek 1 → 10')&&!c.mixedCombat.encounter.allies.ally1.acted);
 // Dev.12.58: Cunning Action spends only the appropriate bonus and resolves real Hide checks.
 c=mk('Rogue','Thief',7);c.classSkills=['Gizlilik'];api.board(c,[mk('Fighter','Champion',5)]);api.open(c,true,()=>{});await click('mbRogueDash');
 check('Rogue bonus dash activates independent speed effect',c.mixedCombat.action&&!c.mixedCombat.bonus&&c.mixedCombat.effects.some(e=>e.spell==='ally-class-dash'));
 change('cpActor','self');change('cpX',19);change('cpY',10);await click('cpMove');check('Rogue dash permits more than base movement',c.mixedCombat.completion.tokens.self.pos.join()==='19,10,0'&&c.mixedCombat.completion.tokens.self.moved===45);
 await click('mbNext');check('dash expires at own turn end',!c.mixedCombat.effects.some(e=>e.spell==='ally-class-dash')&&c.mixedCombat.bonus);
 await click('mbRogueDisengage');change('mbEnemyOpp',true);await click('mbEnemyAttack');check('disengage blocks opportunity hit without burning the enemy reaction',!c.mixedCombat.encounter.rows[0].reactionUsed&&c.mixedCombat.bonus===false);
 await click('mbNext');change('mbRogueHideOK',true);api.lowTalent();await click('mbHide');check('Hide roll benefits from actual proficiency and Reliable Talent',c.mixedCombat.effects.some(e=>e.spell==='rogue-hidden'&&e.value===17)&&c.mixedCombat.remaining.hidden&&!c.mixedCombat.bonus);
 change('mbEnemyOpp',false);await click('mbRogueReveal');check('manual discovery clears invisibility and sneak flag',!c.mixedCombat.remaining.hidden&&!c.mixedCombat.effects.some(e=>e.spell==='rogue-hidden'));
 c=mk('Rogue','Thief',2);api.open(c,true,()=>{});change('mbRogueHideOK',true);api.lowTalent();await click('mbHide');check('unsuccessful Hide spends bonus without invisible condition',!c.mixedCombat.remaining.hidden&&!c.mixedCombat.bonus);
 c=mk('Wizard','Evoker',7);const hiddenRogue=mk('Rogue','Thief',7);hiddenRogue.classSkills=['Gizlilik'];api.board(c,[hiddenRogue]);api.open(c,true,()=>{});change('apRogueHideOKally1',true);api.lowTalent();await click('apRogueHideally1');check('ally Hide creates only ally condition and spends own bonus',c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='rogue-hidden'&&e.value===17)&&c.mixedCombat.encounter.allies.ally1.bonusUsed&&c.mixedCombat.bonus);
 change('apWeaponTargetally1','0');await click('apWeaponAttackally1');check('ally attack reveals and gains Sneak Attack',!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='rogue-hidden')&&c.mixedCombat.encounter.allies.ally1.sneakUsed);
 // Dev.12.59: Steady Aim is a one-roll advantage with a separate speed lock.
 c=mk('Rogue','Thief',3);api.open(c,true,()=>{});check('manual aim needs no-movement approval',get('mbAim').disabled);change('mbAimNoMove',true);await click('mbAim');
 check('Steady Aim spends bonus and enables both effects',!c.mixedCombat.bonus&&c.mixedCombat.action&&c.mixedCombat.effects.some(e=>e.spell==='rogue-aim-lock')&&c.mixedCombat.effects.some(e=>e.spell==='rogue-aim-ready'));
 api.cancelAttack();await click('mbStrike');check('canceled attack preserves aim and action',c.mixedCombat.action&&c.mixedCombat.effects.some(e=>e.spell==='rogue-aim-ready'));api.attackCalls.length=0;api.missAttack();await click('mbStrike');check('miss receives advantage and consumes only ready marker',api.attackCalls[0].adv&&!c.mixedCombat.effects.some(e=>e.spell==='rogue-aim-ready')&&c.mixedCombat.effects.some(e=>e.spell==='rogue-aim-lock'));
 await click('mbNext');check('both aiming effects expire by next turn',!c.mixedCombat.effects.some(e=>e.spell.startsWith('rogue-aim-'))&&c.mixedCombat.bonus);
 c=mk('Rogue','Thief',3);api.board(c,[mk('Fighter','Champion',5)]);api.open(c,true,()=>{});change('cpActor','self');change('cpX',11);change('cpY',10);await click('cpMove');check('movement prohibits aiming',get('mbAim').disabled);
 await click('mbNext');await click('mbAim');change('cpX',12);if(!get('cpMove').disabled)await click('cpMove');check('map movement locked until end of turn',c.mixedCombat.completion.tokens.self.pos.join()==='11,10,0');
 c=mk('Wizard','Evoker',5);const aimRogue=mk('Rogue','Thief',3);api.board(c,[aimRogue]);api.open(c,true,()=>{});await click('apAimally1');change('apWeaponTargetally1','0');api.rolls.length=0;await click('apWeaponAttackally1');
 check('independent ally uses two attack dice and consumes own aim only',api.rolls.some(r=>r.d===20&&r.n===2&&r.title.includes('Saldırı'))&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='rogue-aim-lock')&&!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='rogue-aim-ready')&&c.mixedCombat.bonus);
 // Dev.12.60: Stroke of Luck is opt-in, limited, and transactional.
 c=mk('Rogue','Thief',20);api.open(c,true,()=>{});change('mbStroke',true);change('mbPathAlly',true);api.missAttack();api.cancelSneak();await click('mbStrike');check('canceled critical follow-up preserves Stroke of Luck and action',c.mixedCombat.spent['Rogue:stroke']===0&&c.mixedCombat.action);
 api.missAttack();await click('mbStrike');check('armed failed weapon attack turns into critical and spends one use',c.mixedCombat.spent['Rogue:stroke']===1&&c.mixedCombat.target.hp===0&&!c.mixedCombat.action);
 await click('mbShort');check('short rest restores Stroke of Luck',c.mixedCombat.spent['Rogue:stroke']===0);
 change('mbReliablePick','skill:Performans');change('mbReliableDC',23);api.lowTalent();await click('mbReliableRoll');check('failed ability check turns into 20 without action cost',c.mixedCombat.spent['Rogue:stroke']===1&&markup.includes('Şans Vuruşu 1 → 20')&&c.mixedCombat.action);
 c=mk('Rogue','Thief',20);api.open(c,true,()=>{});change('mbStroke',true);change('mbReliablePick','skill:Performans');change('mbReliableDC',5);await click('mbReliableRoll');check('successful check preserves the armed resource',c.mixedCombat.spent['Rogue:stroke']===0);
 c=mk('Wizard','Evoker',5);const luckyRogue=mk('Rogue','Thief',20);api.board(c,[luckyRogue]);api.open(c,true,()=>{});change('apStrokeally1',true);change('apWeaponTargetally1','0');api.lowTalent();await click('apWeaponAttackally1');check('ally failed weapon test spends only its own Stroke of Luck',c.mixedCombat.encounter.allies.ally1.spent['Rogue:stroke']===1&&c.mixedCombat.action);
 c=mk('Rogue','Arcane Trickster',20);api.open(c,true,()=>{});c.mixedCombat.conc='Invisibility';c.mixedCombat.effects.push({spell:'Invisibility',label:'Görünmez',conc:true,source:'self',turns:600,dc:10,note:'Test'});c.mixedCombat.pending=20;api.open(c,true,()=>{});change('mbStroke',true);api.lowTalent();await click('mbConc');check('concentration fail is replaced transactionally and saves spell',c.mixedCombat.spent['Rogue:stroke']===1&&c.mixedCombat.pending===0&&c.mixedCombat.conc==='Invisibility');
 // Dev.12.61: Search is an enemy action against the recorded Hide DC.
 c=mk('Rogue','Thief',7);c.classSkills=['Gizlilik'];api.open(c,true,()=>{});change('mbRogueHideOK',true);api.lowTalent();await click('mbHide');
 check('Search is available only with recorded Hide and GM approval',get('mbSearchRoll').disabled);change('mbSearchApproved',true);api.lowTalent();await click('mbSearchRoll');
 check('failed Perception spends enemy action and maintains hidden state',c.mixedCombat.encounter.rows[0].acted&&c.mixedCombat.remaining.hidden&&get('mbEnemyAttack').disabled&&c.mixedCombat.action);
 await click('mbTargetTurn');change('mbSearchBonus',10);change('mbSearchApproved',true);await click('mbSearchRoll');
 check('successful search reveals hero and keeps enemy action consumed',!c.mixedCombat.remaining.hidden&&c.mixedCombat.encounter.rows[0].acted&&!c.mixedCombat.effects.some(e=>e.spell==='rogue-hidden'));
 c=mk('Wizard','Evoker',5);const seekerRogue=mk('Rogue','Thief',7);seekerRogue.classSkills=['Gizlilik'];api.board(c,[seekerRogue]);api.open(c,true,()=>{});change('apRogueHideOKally1',true);api.lowTalent();await click('apRogueHideally1');change('mbSearchTarget','ally1');change('mbSearchBonus',10);change('mbSearchApproved',true);await click('mbSearchRoll');
 check('search clears the chosen ally only',!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='rogue-hidden')&&c.mixedCombat.encounter.allies.ally1.bonusUsed&&c.mixedCombat.bonus&&c.mixedCombat.encounter.rows[0].acted);
 // Dev.12.62: automatic Passive Perception is opt-in per observer and target.
 c=mk('Rogue','Thief',7);c.classSkills=['Gizlilik'];api.open(c,true,()=>{});
 change('mbWatchBonus',7);change('mbWatchself',true);await click('mbWatchApply');change('mbRogueHideOK',true);api.lowTalent();await click('mbHide');
 check('auto passive discovery at exact threshold spends no enemy action or reaction',!c.mixedCombat.remaining.hidden&&!c.mixedCombat.effects.some(e=>e.spell==='rogue-hidden')&&!c.mixedCombat.encounter.rows[0].acted&&!c.mixedCombat.encounter.rows[0].reactionUsed&&markup.includes('Pasif Algı'));
 c=mk('Rogue','Thief',7);c.classSkills=['Gizlilik'];api.open(c,true,()=>{});change('mbWatchBonus',0);change('mbWatchself',true);await click('mbWatchApply');change('mbRogueHideOK',true);api.lowTalent();await click('mbHide');
 check('insufficient passive score preserves concealment',c.mixedCombat.remaining.hidden);await click('mbWatchClear');change('mbWatchBonus',30);await click('mbWatchApply');
 check('cleared target scope prevents automatic reveal',c.mixedCombat.remaining.hidden);
 change('mbWatchself',true);await click('mbWatchApply');check('reconfiguration triggers passive notice on existing hide',!c.mixedCombat.remaining.hidden&&!c.mixedCombat.encounter.rows[0].acted);
 // Dev.12.63: general player and ally action economy.
 c=mk('Rogue','Thief',7);api.board(c,[mk('Fighter','Champion',5)]);api.open(c,true,()=>{});await click('mbBasicDash');await click('mbRogueDash');
 check('normal and bonus Dash are independent',!c.mixedCombat.action&&!c.mixedCombat.bonus&&c.mixedCombat.effects.some(e=>e.spell==='ally-class-basic-dash-ground')&&c.mixedCombat.effects.some(e=>e.spell==='ally-class-dash'));
 change('cpActor','self');change('cpX',23);change('cpY',10);await click('cpMove');check('stacked Dash permits movement beyond double speed',c.mixedCombat.completion.tokens.self.moved===65);
 await click('mbNext');check('normal and bonus Dash expire',!c.mixedCombat.effects.some(e=>e.label==='Atılma')&&c.mixedCombat.action&&c.mixedCombat.bonus);
 await click('apBasicDashally1');check('ally spends only own normal action',c.mixedCombat.encounter.allies.ally1.acted&&!c.mixedCombat.encounter.allies.ally1.bonusUsed&&c.mixedCombat.action&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-basic-dash-ground'));
 await click('enAllyTurnally1');await click('apBasicDodgeally1');check('ally Dodge is independent',c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-dodge')&&!c.mixedCombat.effects.some(e=>e.spell==='ally-class-dodge'));
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});await click('mbBasicDodge');check('all classes can Dodge using action',!c.mixedCombat.action&&c.mixedCombat.bonus&&c.mixedCombat.effects.some(e=>e.spell==='ally-class-dodge'));const basicRoll=api.rolls.length;await click('mbEnemyAttack');check('ordinary Dodge disadvantages visible attacker',api.rolls.slice(basicRoll).some(r=>r.title==='Düşman saldırısı'&&r.n===2));await click('mbNext');
 check('ordinary Dodge expires on next own turn',!c.mixedCombat.effects.some(e=>e.spell==='ally-class-dodge'));await click('mbBasicDisengage');change('mbEnemyOpp',true);const basicOA=api.rolls.length;await click('mbEnemyAttack');check('ordinary Disengage preserves enemy reaction',api.rolls.length===basicOA&&!c.mixedCombat.encounter.rows[0].reactionUsed);await click('mbNext');
 check('non-Rogue Hide requires approval',get('mbBasicHide').disabled);change('mbBasicHideOK',true);await click('mbBasicHide');check('non-Rogue Hide creates real DC and uses action',!c.mixedCombat.action&&c.mixedCombat.bonus&&c.mixedCombat.effects.some(e=>e.spell==='rogue-hidden'&&e.value===19));await click('mbBasicReveal');check('non-Rogue can end hide',!c.mixedCombat.effects.some(e=>e.spell==='rogue-hidden'));
 c=mk('Fighter','Champion',5);api.open(c,true,()=>{});await click('mbBasicDash');await click('mbSurge');await click('mbBasicDash');check('Action Surge stacks a second ordinary Dash',!c.mixedCombat.action&&!c.mixedCombat.extra&&c.mixedCombat.effects.some(e=>e.spell==='ally-class-basic-dash-ground'&&e.value===2));
 c=mk('Wizard','Evoker',5);api.board(c,[mk('Fighter','Champion',5)]);api.open(c,true,()=>{});change('apBasicHideOKally1',true);await click('apBasicHideally1');check('non-Rogue ally Hide has separate action and DC',c.mixedCombat.encounter.allies.ally1.acted&&!c.mixedCombat.encounter.allies.ally1.bonusUsed&&c.mixedCombat.action&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='rogue-hidden'&&e.value===19));
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});await click('mbBasicDodge');c.mixedCombat.manual=['Yakalanmış'];api.open(c,true,()=>{});change('mbDamage',1);await click('mbHurt');check('speed zero removes Dodge permanently',!c.mixedCombat.effects.some(e=>e.spell==='ally-class-dodge'));c.mixedCombat.manual=[];api.open(c,true,()=>{});check('Dodge does not return after speed recovers',!c.mixedCombat.effects.some(e=>e.spell==='ally-class-dodge'));
 // Dev.12.64: preset NPC actions own their own ledgers and affect actual combat rolls.
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});change('enProfile','raider');await click('enApply');await click('enBasicDash');check('enemy Dash commits only the enemy action',c.mixedCombat.encounter.rows[0].acted&&c.mixedCombat.action&&c.mixedCombat.target.effects.some(e=>e.spell==='ally-class-basic-dash-ground'&&e.caster===0));check('enemy basic actions and normal attack now disabled',get('enBasicDodge').disabled&&get('enAct').disabled);
 await click('enAdvance');check('enemy Dash expires and next action becomes available',!c.mixedCombat.target.effects.some(e=>e.spell==='ally-class-basic-dash-ground')&&!get('enBasicDodge').disabled);await click('enBasicDodge');await click('mbStrike');check('enemy Dodge makes actual player weapon attack disadvantaged',api.attackCalls.at(-1).dis===true&&c.mixedCombat.target.effects.some(e=>e.spell==='ally-class-dodge'));
 await click('mbNext');change('mbSpell','Wizard:Burning Hands');change('mbSlot','regular:1');const npcSave=api.rolls.length;await click('mbCast');check('enemy Dodge grants advantage on actual Dexterity spell save',api.rolls.slice(npcSave).some(r=>r.d===20&&r.n===2&&r.title.includes('kurtulması')));
 await click('enAdvance');await click('enBasicDisengage');change('mbVoluntary',true);check('enemy Disengage blocks player opportunity',get('mbOpportunity').disabled);
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});change('enRoleally1','guard');await click('enRoleApplyally1');await click('enBasically1Dash');check('preset ally Dash independent',c.mixedCombat.encounter.allies.ally1.acted&&c.mixedCombat.action&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-basic-dash-ground'));await click('enAllyTurnally1');await click('enBasically1Dodge');check('preset ally Dodge independent',c.mixedCombat.encounter.allies.ally1.acted&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='ally-class-dodge')&&!c.mixedCombat.effects.some(e=>e.spell==='ally-class-dodge'));
 // Dev.12.65: ready NPC hiding plus friendly active/passive detection.
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});change('enProfile','raider');await click('enApply');check('enemy Hide requires GM cover approval',get('enBasicHide').disabled);change('enBasicHideBonus',4);change('enBasicHideOK',true);await click('enBasicHide');check('enemy Hide stores true rolled DC and action',c.mixedCombat.encounter.rows[0].acted&&c.mixedCombat.action&&c.mixedCombat.target.effects.some(e=>e.spell==='rogue-hidden'&&e.value===19));check('friendly Search needs approval',get('mbFindRoll').disabled&&get('mbFindPassive').disabled);
 change('mbFindApproved',true);await click('mbFindRoll');check('friendly active Search uses action with genuine roll',!c.mixedCombat.action&&c.mixedCombat.bonus&&api.rolls.at(-1).title.includes('Algı'));await click('enAdvance');await click('mbEnemyAttack');check('enemy committed weapon attack reveals Hide',!c.mixedCombat.target.effects.some(e=>e.spell==='rogue-hidden'));
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});change('enProfile','raider');await click('enApply');change('enBasicHideBonus',4);change('enBasicHideOK',true);await click('enBasicHide');change('mbFindMode','adv');change('mbFindApproved',true);await click('mbFindPassive');check('friendly passive detection preserves action',c.mixedCombat.action&&!c.mixedCombat.target.effects.some(e=>e.spell==='rogue-hidden'));
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});change('enRoleally1','guard');await click('enRoleApplyally1');change('enBasically1HideBonus',4);change('enBasically1HideOK',true);await click('enBasically1Hide');check('ready ally Hide stores independent DC',c.mixedCombat.encounter.allies.ally1.acted&&c.mixedCombat.action&&c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='rogue-hidden'&&e.value===19));change('mbWatchBonus',9);change('mbWatchally1',true);await click('mbWatchApply');check('existing NPC passive perception discovers ready ally Hide',!c.mixedCombat.completion.tokens.ally1.effects.some(e=>e.spell==='rogue-hidden'));
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});change('enProfile','raider');await click('enApply');change('enBasicHideBonus',10);change('enBasicHideOK',true);await click('enBasicHide');await click('mbStrike');check('hidden enemy causes actual player attack disadvantage',api.attackCalls.at(-1).dis&&c.mixedCombat.target.effects.some(e=>e.spell==='rogue-hidden'));await click('enAdvance');const hiddenAttack=api.rolls.length;await click('mbEnemyAttack');check('enemy Hidden gives weapon advantage and ends on committed attack',api.rolls.slice(hiddenAttack).some(r=>r.title==='Düşman saldırısı'&&r.n===2)&&!c.mixedCombat.target.effects.some(e=>e.spell==='rogue-hidden'));
 // Dev.12.67: automatic team watch
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});change('enProfile','raider');await click('enApply');
 change('mbTeamLight','dark');await click('mbTeamScene');change('mbTeamMode','adv');change('mbTeamTarget0',true);await click('mbTeamApply');
 check('hero watch persisted',c.mixedCombat.encounter.team.self.targets.includes(0)&&c.mixedCombat.encounter.scene.light==='dark');
 change('enBasicHideOK',true);await click('enBasicHide');check('dark prevents sight',c.mixedCombat.target.effects.some(e=>e.spell==='rogue-hidden'));
 api.open(c,true,()=>{});check('hero watch restored',get('mbTeamTarget0').checked);const beforeTeam=api.rolls.length;
 change('mbTeamLight','bright');await click('mbTeamScene');check('bright light triggers free detection',!c.mixedCombat.target.effects.some(e=>e.spell==='rogue-hidden')&&api.rolls.length===beforeTeam&&c.mixedCombat.action&&c.mixedCombat.reaction);
 const foundCount=()=>c.mixedCombat.log.filter(x=>x.includes('bulundu')).length;check('one detection only',foundCount()===1);await click('mbTeamClear');check('clear does not reveal twice',!c.mixedCombat.encounter.team.self.targets.length&&foundCount()===1);
 change('enRoleally1','guard');await click('enRoleApplyally1');change('mbTeamObserver','ally1');change('mbTeamSense','hearing');change('mbTeamBonus',10);change('mbTeamTarget0',true);await click('mbTeamApply');await click('enAdvance');change('enBasicHideOK',true);await click('enBasicHide');check('guard hears concealed enemy without action',!c.mixedCombat.target.effects.some(e=>e.spell==='rogue-hidden')&&!c.mixedCombat.encounter.allies.ally1.acted&&foundCount()===2);
 change('enProfile','archer');await click('enApply');check('replaced target loses watch approval',!get('mbTeamTarget0').checked&&!c.mixedCombat.encounter.team.ally1.targets.length);
 // Dev.12.68: map lighting affects reciprocal passive perception
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});change('enProfile','raider');await click('enApply');change('cpMap',true);change('mbTeamLight','dark');await click('mbTeamScene');change('mbTeamMode','adv');change('mbTeamTarget0',true);await click('mbTeamApply');change('enBasicHideOK',true);await click('enBasicHide');
 check('unlit target hidden',c.mixedCombat.target.effects.some(e=>e.spell==='rogue-hidden'));const lampRolls=api.rolls.length;
 await click('mbLampAdd');check('torch reveals target at 10 ft without rolls',!c.mixedCombat.target.effects.some(e=>e.spell==='rogue-hidden')&&c.mixedCombat.encounter.lights[0].carrier==='self'&&lampRolls===api.rolls.length);
 change('mbLampBright',5);change('mbLampOuter',10);await click('mbLampAdd');check('update replaces torch',c.mixedCombat.encounter.lights.length===1&&markup.includes('Seçili rakip · Loş'));
 change('cpX',8);change('cpY',7);change('mbLampCarrier','');await click('mbLampTorch');await click('mbLampAdd');check('fixed source reads map selection',c.mixedCombat.encounter.lights[1].pos.join(',')==='8,7,0');
 change('mbTeamNight',60);await click('mbTeamApply');change('mbWatchNight',30);await click('mbWatchApply');api.open(c,true,()=>{});check('night ranges and sources restored',c.mixedCombat.encounter.team.self.darkvision===60&&c.mixedCombat.encounter.rows[0].watch.darkvision===30&&c.mixedCombat.encounter.lights.length===2);
 await click('mbLampRemove0');check('remove one light only',c.mixedCombat.encounter.lights.length===1&&c.mixedCombat.encounter.lights[0].pos.join(',')==='8,7,0');await click('mbLampRemove0');check('last light removed',c.mixedCombat.encounter.lights.length===0&&markup.includes('Seçili rakip · Karanlık'));
 // Dev.12.69: consumable torches
 {
 c=mk('Wizard','Evoker',5);c.equipment.items.Torch=2;api.open(c,true,()=>{});change('cpMap',true);
 const lights=()=>c.mixedCombat.encounter.lights;
 await click('mbIgnite');check('torch charged once',c.equipment.items.Torch===1&&lights()[0].fuel===600&&get('mbIgnite').disabled);
 await click('mbLampAdd');check('cannot overwrite timed light',lights()[0].fuel===600);
 await click('mbNext');api.open(c,true,()=>{});check('round and reopen',lights()[0].fuel===599&&markup.includes('59 dk 54 sn'));
 await click('mbLampRemove0');check('no refund',c.equipment.items.Torch===1&&!lights().length);
 await click('mbIgnite');check('last unit',!('Torch' in c.equipment.items));
 lights()[0].fuel=1;change('mbLampCarrier','ally1');await click('mbLampAdd');await click('mbNext');check('only paid torch expires',lights().length===1&&lights()[0].carrier==='ally1'&&get('mbIgnite').disabled);
 c=mk('Rogue','Thief',17);c.equipment.items.Torch=1;api.open(c,true,()=>{});change('cpMap',true);await click('mbIgnite');await click('mtInit');
 const order=c.mixedCombat.mastery.order.length;
 for(let i=0;i<order;i++)await click('mtNext');
 check('one tick for full initiative including extra turn',lights()[0].fuel===599&&c.mixedCombat.mastery.initiativeRound===2);
 await click('mbShort');check('rest expires torch',!lights().length);
 const K=api.camp69,game=K.create({name:'Gece'}),hero=mk('Wizard','Evoker',5);hero.id='torchhero';hero.equipment.items.Torch=1;
 const member=K.addMember(game,hero),start=()=>{const battle=K.startEncounter(game,'Sis',member.id);api.campaignUI.configureBattle(game);c=battle.character;api.open(c,true,()=>{})};
 start();await click('mbIgnite');K.endEncounter(game,'','İptal edildi');check('cancel restores stock',member.character.equipment.items.Torch===1&&!member.character.campTorchUntil);
 start();await click('mbIgnite');K.endEncounter(game,'');check('commit charges only campaign copy',!member.character.equipment.items.Torch&&hero.equipment.items.Torch===1);
 K.time(game,59);start();check('remaining campaign duration',lights()[0]?.fuel===9);
 K.endEncounter(game,'');K.time(game,1);start();check('expired during travel',!lights().length);
 }
 // Dev.12.70: pass, drop, recover and carry across encounters
 {
 c=mk('Rogue','Thief',7);c.equipment.items.Torch=2;api.open(c,true,()=>{});change('cpMap',true);await click('mbIgnite');await click('mbNext');
 const torch=()=>c.mixedCombat.encounter.lights[0],tokens=()=>c.mixedCombat.completion.tokens;
 await click('mbPass0ally1');check('pass to ally',torch().carrier==='ally1'&&torch().fuel===599&&get('enRoleApplyally1').disabled);
 await click('mbPass0ground');check('dropped at feet',!torch().carrier&&torch().pos.join()===tokens().ally1.pos.join()&&torch().pos!==tokens().ally1.pos);
 api.open(c,true,()=>{});check('ground torch survives reopen',torch().fuel===599&&markup.includes('Yerde · 3, 4, 0'));
 const stale=get('mbPass0self');tokens().self.pos=[3,6,0];await stale.onclick();check('recheck reach when clicked',!torch().carrier&&!markup.includes('mbPass0self'));
 tokens().self.pos=[3,3,0];tokens().ally1.hp=0;tokens().ally2.effects=[{label:'Sürgünde',turns:1,spell:'test'}];
 await click('mbNext');check('no fallen recipients',!markup.includes('mbPass0ally1')&&!markup.includes('mbPass0ally2'));
 await click('mbPass0self');check('pickup preserves fuel and inventory',torch().carrier==='self'&&!torch().pos&&torch().fuel===598&&c.equipment.items.Torch===1);
 tokens().self.pos=[3,3,1];await click('mbNext');check('cannot drop midair',!markup.includes('mbPass0ground'));
 tokens().self.pos=[3,3,0];await click('mbNext');await click('mbPass0ground');await click('mbIgnite');check('two torches distinct',!markup.includes('mbPass0self')&&!markup.includes('mbPass1ground')&&c.mixedCombat.encounter.lights.length===2);
 const K=api.camp69,game=K.create({name:'Devir'}),hero=mk('Wizard','Evoker',5);hero.id='torch1';hero.equipment.items.Torch=1;
 const lead=K.addMember(game,hero),mate=K.addMember(game,{...mk('Rogue','Thief',5),id:'torch2',name:'Alıcı'});
 const start=id=>{const battle=K.startEncounter(game,'Sis',id);api.campaignUI.configureBattle(game);c=battle.character;api.open(c,true,()=>{})};
 start(lead.id);await click('mbIgnite');await click('mbPass0ally1');K.endEncounter(game,'');
 check('new owner receives remaining time',!lead.character.campTorchUntil&&mate.character.campTorchUntil&&!mate.character.equipment.items.Torch);
 start(mate.id);check('swapped leader retains torch',torch().carrier==='self'&&torch().fuel===599);
 await click('mbPass0ground');K.endEncounter(game,'');start(mate.id);check('ground torch left behind',!torch()&&!mate.character.campTorchUntil);
 }
 // Dev.12.71: automatic torch drops
 {
 const setup=async()=>{c=mk('Rogue','Thief',7);c.equipment.items.Torch=2;api.open(c,true,()=>{});change('cpMap',true);await click('mbIgnite');await click('mbNext')};
 const fire=()=>c.mixedCombat.encounter.lights;
 await setup();change('mbDamage',c.mixedCombat.hp);await click('mbHurt');
 check('damage drops torch',c.mixedCombat.hp===0&&fire()[0].pos?.join()==='3,3,0'&&fire()[0].fuel===599&&get('mbIgnite').disabled);
 check('one drop logged',c.mixedCombat.log.filter(x=>x.includes('meşaleyi düşürdü')).length===1);
 await click('mbPass0ally1');check('ally rescues torch',fire()[0].carrier==='ally1'&&!fire()[0].fallen&&c.equipment.items.Torch===1);
 c.mixedCombat.completion.tokens.ally1.hp=0;api.open(c,true,()=>{});check('ally drops at own feet',fire()[0].pos?.join()==='3,4,0'&&fire()[0].fuel===599);
 await setup();c.mixedCombat.manual=['Sersemlemiş'];api.open(c,true,()=>{});check('stun alone keeps torch',fire()[0].carrier==='self');
 c.mixedCombat.manual=['Bilinçsiz'];api.open(c,true,()=>{});check('unconscious with hp drops',c.mixedCombat.hp>0&&fire()[0].fallen);
 c.mixedCombat.manual=[];api.open(c,true,()=>{});check('wake requires pickup',fire()[0].fallen&&get('mbPass0self'));
 await click('mbPass0self');check('wake then retrieve',fire()[0].carrier==='self'&&fire()[0].fuel===599);
 await setup();await click('mbPass0ground');await click('mbIgnite');change('mbDamage',c.mixedCombat.hp);await click('mbHurt');api.open(c,true,()=>{});
 check('coincident torches reload independently',fire().length===2&&fire()[0].fuel===599&&fire()[1].fuel===600&&fire().every(l=>l.pos?.join()==='3,3,0'));
 await click('mbPass1ally1');check('recover one of two',fire()[0].pos&&fire()[1].carrier==='ally1');
 await setup();const state=c.mixedCombat;state.hp=0;state.relentlessPending=true;
 check('defer pending save',api.enc71.dropTorches(state,state.completion,state.encounter).length===0&&fire()[0].carrier==='self');
 state.hp=1;state.relentlessPending=false;check('successful save keeps torch',!api.enc71.dropTorches(state,state.completion,state.encounter).length);
 state.completion.tokens.self.pos=[3,3,3];state.hp=0;api.enc71.dropTorches(state,state.completion,state.encounter);check('lands at ground level',fire()[0].pos.join()==='3,3,0');
 }
 // Dev.12.72: campaign lights outside combat
 {
 const K=api.camp69,game=K.create({name:'Gece Nöbeti'}),hero=mk('Wizard','Evoker',5);hero.id='watch1';hero.equipment.items.Torch=3;
 const a=K.addMember(game,hero),b=K.addMember(game,{...mk('Rogue','Thief',5),id:'watch2',name:'İzci'}),openScene=()=>api.campaignUI.open(game.id,'scene');
 api.db.campaigns.push(game);game.seconds=12;openScene();
 check('empty stock disabled',get('vgTorchOn1').disabled&&!get('vgTorchOn0').disabled);
 await click('vgTorchOn0');check('stock charged once',a.character.equipment.items.Torch===2&&hero.equipment.items.Torch===3&&!K.torch(game,a.id,'ignite')&&markup.includes('60 dk 0 sn'));
 await click('vgTime10');check('time reflected',markup.includes('50 dk 0 sn')&&a.character.campTorchUntil===3612);
 get('vgTorchTo0').value=b.id;await click('vgTorchPass0');check('handoff without new expense',b.character.campTorchUntil===3612&&!a.character.campTorchUntil&&!b.character.equipment.items.Torch);
 const backup=K.importText(K.serialize(game)).campaign;check('backup duration',K.torchStatus(backup,backup.party[1].character).seconds===3000);
 const battle=K.startEncounter(game,'Gece',a.id);api.campaignUI.configureBattle(game);openScene();
 check('ally enters battle holding torch',battle.character.mixedCombat.encounter.lights.some(l=>l.carrier==='ally1'&&l.fuel===500));
 check('no double management',!K.torch(game,b.id,'extinguish')&&!markup.includes('vgTorchOff1'));
 K.endEncounter(game,'');openScene();check('return from battle exact duration',markup.includes('49 dk 54 sn'));
 await click('vgTorchOn0');check('occupied transfer blocked',!K.torch(game,a.id,'pass',b.id));
 await click('vgTorchOff0');check('extinguish no refund',a.character.equipment.items.Torch===1&&!a.character.campTorchUntil);
 await click('vgTime60');check('expired torch logged',!b.character.campTorchUntil&&game.journal.some(j=>j.text.includes('meşalenin süresi doldu')));
 a.character.mixedCombat.hp=0;openScene();check('unconscious blocked',get('vgTorchOn0').disabled&&!K.torch(game,a.id,'ignite'));
 a.character.mixedCombat.hp=10;game.archived=true;openScene();check('archived blocked',get('vgTorchOn0').disabled&&!K.torch(game,a.id,'ignite'));
 game.archived=false;openScene();await click('vgTorchOn0');check('last torch consumed',!a.character.equipment.items.Torch);
 check('rest burns remaining time',K.rest(game,[a.id],false,()=>40,true).ok&&!a.character.campTorchUntil);
 api.db.campaigns.pop();
 }
 // Dev.12.73: a blur between pointer down and click must keep the action button attached.
 {
 c=mk('Wizard','Evoker',5);api.open(c,true,()=>{});
 const commit=(field,value,button,expected=value)=>{
  const target=get(button);change(field,value);
  check(field+' keeps action attached',get(button)===target&&get(field).value===String(expected))
 };
 const hpBefore=c.mixedCombat.hp;
 commit('mbDamage',7,'mbHurt');await click('mbHurt');check('damage applied exactly once',c.mixedCombat.hp===hpBefore-7);
 commit('mbDamage',-1,'mbHurt',0);await click('mbHurt');check('zero damage after clamp',c.mixedCombat.hp===hpBefore-7);
 commit('mbAC',90,'mbHurt',40);commit('mbSave',-20,'mbHurt',-10);
 check('target defenses persist',c.mixedCombat.targetSettings[0].ac===40&&c.mixedCombat.targetSettings[0].save===-10);
 commit('mbEnemyBonus',50,'mbEnemyAttack',30);
 change('cpMap',true);change('cpSetup',true);change('cpAlly','ally1');
 commit('cpDamage',8,'cpAllyHurt');await click('cpAllyHurt');check('ally damaged once',c.mixedCombat.completion.tokens.ally1.hp===22);
 commit('cpDamage',2,'cpAllyHeal');await click('cpAllyHeal');check('ally healed once',c.mixedCombat.completion.tokens.ally1.hp===24);
 commit('mbLampBright',10,'mbLampAdd');commit('mbLampOuter',35,'mbLampAdd');await click('mbLampAdd');
 check('custom light applied',c.mixedCombat.encounter.lights[0].bright===10&&c.mixedCombat.encounter.lights[0].outer===35);
 commit('mbTeamRange',75,'mbTeamApply');commit('mbTeamNight',60,'mbTeamApply');await click('mbTeamApply');
 check('team sight saved',c.mixedCombat.encounter.team.self.range===75&&c.mixedCombat.encounter.team.self.darkvision===60);
 commit('mbWatchRange',80,'mbWatchApply');commit('mbWatchNight',40,'mbWatchApply');commit('mbWatchBonus',3,'mbWatchApply');await click('mbWatchApply');
 check('watch settings saved',c.mixedCombat.encounter.rows[0].watch.bonus===3&&c.mixedCombat.encounter.rows[0].watch.range===80);
 }
 // Dev.12.74: shop input must not silently submit a different quantity.
 {
 c=mk('Rogue','Thief',5);c.equipment.cp=100;api.inventory(c,true);
 change('eqShop','Torch');
 const count=get('eqQty');
 for(const raw of ['',0,-1,1.5,101]){
  count.value=String(raw);count.oninput({target:count});
  check('invalid shop amount '+raw,get('eqBuy').disabled&&c.equipment.cp===100&&!c.equipment.items.Torch)
 }
 count.value='3';count.oninput({target:count});await click('eqBuy');
 check('exact shop quantity',c.equipment.cp===97&&c.equipment.items.Torch===3)
 }
 // Cancel after an inspiration reroll, then cast again.
 for(const split of [false,true]){
 const caster=mk('Wizard','Evoker',15);
 caster.progression.classLevels={Wizard:{level:5,subclass:'Evoker'},Fighter:{level:10,subclass:'Champion'}};
 caster.spellChoices.prepared=['Scorching Ray'];
 api.open(caster,true,()=>{});
 change('mbSpell','Wizard:Scorching Ray');change('mbSlot','regular:2');if(split){change('mmSplit',true);change('mmApproved',true)}change('mbHeroic',true);
 const original=api.dice.batch;
 let rerolls=0,damageRolls=0,stop=true;
 api.dice.batch=async(d,n,title)=>{
  if(title.includes('Kahramanlık ilhamı'))rerolls++;
  if(d===6&&++damageRolls===3&&stop)return null;
  return Array(n).fill(d===20?16:2)
 };
 await click('mbCast');
 const st=caster.mixedCombat;
 check('cancel after reroll retains slot and action',rerolls===1&&damageRolls===3&&st.action&&st.regular[1]===0&&st.targets.every(t=>t.hp===30));
 check('cancel after reroll retains inspiration',st.fighter.heroic&&get('mbHeroic').checked);
 stop=false;await click('mbCast');
 check('successful retry spends one inspiration, slot and action',rerolls===2&&caster.mixedCombat.targets.reduce((n,t)=>n+t.hp,0)===78&&!caster.mixedCombat.fighter.heroic&&!caster.mixedCombat.action&&caster.mixedCombat.regular[1]===1);
 api.dice.batch=original;
 }
 // Real weapon rolls with a cancelled damage step.
 for(const id of ['mbStrike','mbOpportunity','cpOffhandHit','mbMartial','mbFlurry','mbRetaliate']){
  const hero=mk('Fighter','Champion',10);
  const monk=id==='mbMartial'||id==='mbFlurry',berserker=id==='mbRetaliate';
  if(monk||berserker){
   hero.level=20;
   hero.progression.classLevels={Fighter:{level:10,subclass:'Champion'},[monk?'Monk':'Barbarian']:{level:10,subclass:monk?'Warrior of the Open Hand':'Berserker'}};
  }
  if(monk||id==='cpOffhandHit')hero.equipment={items:{Dagger:1,Shortsword:1},weapon:'Dagger',grip:'one',armor:'',shield:''};
  api.open(hero,true,()=>{});
  if(id==='mbOpportunity')change('mbVoluntary',true);
  if(berserker){change('mbDamage',5);change('mbDamageAttack',true);await click('mbHurt')}
  if(id==='cpOffhandHit'){await click('mbStrike');change('cpOffhand','Shortsword')}
  change('mbHeroic',true);
  const original=api.dice.batch,mock=api.dice.attack;
  api.dice.attack=api.realAttack;
  let rerolls=0,cancel=true;
  api.dice.batch=async(d,n,title)=>{
   if(title.includes('Kahramanlık ilhamı'))rerolls++;
   if(d!==20&&cancel)return null;
   return Array(n).fill(d===20?15:2)
  };
  const snapshot=()=>{const s=hero.mixedCombat;return JSON.stringify([s.target.hp,s.action,s.attackLeft,s.reaction,s.bonus,s.spent,s.tactics.retaliate,s.completion.offhandUsed])};
  const before=snapshot(),hpBefore=hero.mixedCombat.target.hp;
  await click(id);
  check(id+' cancel preserves combat state',before===snapshot()&&rerolls===1);
  check(id+' cancel preserves inspiration',hero.mixedCombat.fighter.heroic&&get('mbHeroic').checked);
  cancel=false;await click(id);
  check(id+' retry spends inspiration once',rerolls===2&&!hero.mixedCombat.fighter.heroic&&snapshot()!==before);
  const final=hero.mixedCombat;
  check(id+' retry deals damage and spends the correct action',final.target.hp<hpBefore&&
   (id==='mbStrike'?!final.action:berserker||id==='mbOpportunity'?!final.reaction:!final.bonus));
  if(id==='mbFlurry')check('Flurry costs one focus after retry',final.spent['Monk:focus']===1);
  api.dice.batch=original;api.dice.attack=mock;
 }
 for(const id of ['mbStrike','mbOpportunity']){
  const cleric=mk('Cleric','v-war',2);
  api.open(cleric,true,()=>{});
  await app.querySelectorAll('[data-mb-feature]').find(e=>e.dataset.mbFeature==='iron-blessing').onclick();
  if(id==='mbOpportunity')change('mbVoluntary',true);
  cleric.mixedCombat.effects.push({spell:'Bless',label:'Kutsama',source:'self'});
  const original=api.dice.batch,titles=[];
  api.dice.batch=async(d,n,title)=>{titles.push(title);return null};
  await click(id);
  api.dice.batch=original;
  check(id+' cancelled seal stops before Bless',titles.length===1&&titles[0].includes('Mühür'));
  check(id+' cancelled seal keeps resources',cleric.mixedCombat.warMark===2&&cleric.mixedCombat.action&&cleric.mixedCombat.reaction);
 }
 // Mixed hit dice
 {
 const hero=mk('Fighter','Champion',7);
 hero.progression.classLevels={Fighter:{level:4,subclass:'Champion'},Wizard:{level:3,subclass:'Evoker'}};
 hero.actionState.hp=5;
 api.open(hero,true,()=>{});
 await click('mbShort');
 const hit=d=>app.querySelectorAll('[data-mb-hit]').find(e=>Number(e.dataset.mbHit)===d);
 const original=api.dice.batch,attempts=[];
 let dice=null;
 api.dice.batch=async(d,n)=>{attempts.push([d,n]);return dice};
 change('mbHD10',3);
 const state=hero.mixedCombat;
 await hit(10).onclick();
 check('cancel keeps health and both pools',state.hp===5&&!state.hit[10]&&!state.hit[6]);
 dice=[1,2];await hit(10).onclick();
 check('partial result is rejected',state.hp===5&&!state.hit[10]);
 dice=[1,11,3];await hit(10).onclick();
 check('invalid face rejects whole batch',state.hp===5&&!state.hit[10]);
 dice=[1,2,3];await hit(10).onclick();
 check('three dice rolled together, modifier per die',attempts.length===4&&attempts.every(([d,n])=>d===10&&n===3)&&state.hp===17&&state.hit[10]===3&&!state.hit[6]);
 change('mbHD6',2);dice=[2,4];await hit(6).onclick();
 check('Wizard pool separate',state.hp===27&&state.hit[6]===2&&state.hit[10]===3);
 state.effects.push({label:'İyileşme engeli',spell:'test'});
 await hit(6).onclick();
 check('heal block prevents stale clicks',attempts.length===5&&state.hit[6]===2&&hit(6).disabled);
 state.effects.pop();
 await click('mbLong');
 check('long rest resets both pools',!state.hit[6]&&!state.hit[10]&&hit(6).disabled);
 api.dice.batch=original;
 }
 // Spell slot recovery
 {
 const mage=mk('Wizard','Evoker',5);
 mage.mixedCombat={hp:13,regular:[1,1,1]};
 api.open(mage,true,()=>{});
 await click('mbShort');
 get('mbRecoverySlots').value='1,2';await click('mbRecoverSlots');
 check('recover selected levels',mage.mixedCombat.regular.slice(0,3).join()==='0,0,1'&&mage.mixedCombat.spent['Wizard:recovery']===1);
 await click('mbShort');
 check('no second recovery before long rest',!document.getElementById('mbRecoverSlots'));
 }
 // Produce Flame
 {
 const hero=mk('Druid','Circle of the Land',5);
 hero.spellChoices={can:['Produce Flame'],prepared:[]};
 api.open(hero,true,()=>{});
 change('mbSpell','Druid:Produce Flame');
 check('flame attack needs light',get('mbCast').disabled);
 const state=hero.mixedCombat,original=api.dice.batch,calls=[];
 let cancel=true;
 api.dice.batch=async(d,n)=>{calls.push([d,n]);return d===20?Array(n).fill(20):cancel?null:Array(n).fill(2)};
 await click('mbFlameLight');
 check('flame light uses bonus only',state.action&&!state.bonus&&state.encounter.flameRounds===100&&state.encounter.flameRecast&&!calls.length);
 change('mbDistance',65);await click('mbCast');
 check('flame out of range',state.action&&!calls.length);
 change('mbDistance',60);await click('mbCast');
 check('cancel flame damage leaves action',state.action&&state.target.hp===30&&calls.length===2);
 cancel=false;await click('mbCast');
 check('flame critical at level 5',!state.action&&state.target.hp===22&&calls.at(-1).join()==='8,4'&&state.encounter.flameRounds===100);
 await click('mbNext');
 check('flame lasts across rounds',state.encounter.flameRounds===99&&state.bonus);
 await click('mbCast');
 check('repeat flame costs no bonus',!state.action&&state.bonus&&state.target.hp===14);
 await click('mbFlameLight');
 check('renew costs bonus',!state.bonus&&state.encounter.flameRounds===100);
 await click('mbShort');check('flame expires on rest',!state.encounter.flameRounds&&get('mbCast').disabled);
 api.dice.batch=original;
 }
 {
 const K=api.camp69,g=K.create({name:'Gece'}),hero=mk('Wizard','Evoker',5);
 hero.id='light1';hero.spellChoices={can:['Light'],prepared:[]};
 const a=K.addMember(g,hero),b=K.addMember(g,{...mk('Rogue','Thief',5),id:'light2',name:'İzci'});
 api.db.campaigns.push(g);K.selectMember(g,a.id);api.campaignUI.open(g.id,'magic');
 change('vgFieldSpell','Wizard:Light');
 const fields=get('vgFieldModes').innerHTML;
 check('carrier choice rendered',fields.includes('vgLightCarrier')&&fields.includes('İzci'));
 elements.push(...[...fields.matchAll(/<select\b([^>]*)>/g)].map(m=>element(m[1])));
 get('vgLightCarrier').value=b.id;get('vgFieldMethod').value='cantrip:0';get('vgFieldNote').value='Taş';get('vgFieldApprove').checked=true;
 await click('vgFieldCast');check('light assigned',a.character.fieldMagic.rows[0].carrier===b.id);
 get('vgMoveCarrier').value=a.id;await click('vgMoveLight');
 check('light moved',a.character.fieldMagic.rows[0].carrier===a.id);
 const battle=K.startEncounter(g,'Geçit',a.id);api.campaignUI.configureBattle(g);
 const ctx={campaign:true,lockedAllies:['ally1'],campStart:battle.startStamp};
 api.open(battle.character,true,()=>{},ctx);
 const stale=get('mbGiveLight0ally1'),state=battle.character.mixedCombat;
 state.completion.tokens.ally1.pos=[18,18,0];await stale.onclick();
 check('reject distant light handoff',state.encounter.objectLights[0].carrier==='self');
 state.completion.tokens.ally1.pos=state.completion.tokens.self.pos.slice();
 await click('mbNext');await click('mbGiveLight0ally1');
 check('handoff keeps duration',state.encounter.objectLights[0].carrier==='ally1'&&state.encounter.objectLights[0].rounds===599);
 await click('mbGiveLight0ground');
 check('ground light controls',markup.includes('Yerde (')&&!markup.includes('mbGiveLight0ground')&&get('mbGiveLight0self'));
 await click('mbGiveLight0self');
 check('light collected',state.encounter.objectLights[0].carrier==='self'&&!state.encounter.objectLights[0].pos);
 await click('mbGiveLight0ally1');
 K.endEncounter(g,'');check('light carrier committed',a.character.fieldMagic.rows[0].carrier===b.id);
 api.db.campaigns.pop();
 }
 {
 const hero=mk('Wizard','Evoker',5);api.open(hero,true,()=>{});
 const s=hero.mixedCombat,t=s.completion,en=s.encounter;
 t.map=true;t.tokens.self.pos=[9,8,0];en.scene.light='dark';en.flameRounds=80;
 en.objectLights=[{pos:[18,16,0],caster:'self',rounds:50}];
 for(let y=3;y<=11;y++)t.terrain['12,'+y]='wall';
 api.open(hero,true,()=>{});
 const cell=(x,y)=>elements.find(el=>el.dataset.cpCell===x+','+y);
 check('lit board',cell(9,8).dataset.light==='bright'&&cell(9,8).dataset.lightSource==='1');
 check('dim and blocked cells',cell(4,8).dataset.light==='dim'&&cell(13,7).dataset.light==='dark');
 check('ground marker',cell(18,16)['aria-label'].includes('Işık büyüsü (yerde)'));
 change('cpShowLight',false);check('overlay off',!cell(9,8).dataset.light&&!cell(18,16).dataset.lightSource);
 change('cpShowLight',true);check('overlay restored',cell(9,8).dataset.lightSource==='1');
 cell(4,8).onclick();check('selected ground level',markup.includes('Seçili zemin · Loş'));
 check('route and price',markup.includes('Maliyet 25 ft')&&cell(6,8).class.includes('cp-route'));
 cell(0,8).onclick();check('out of budget preview',markup.includes('Hareket yetersiz')&&cell(6,8).class.includes('cp-route-excess'));
 cell(12,8).onclick();check('wall movement preview',markup.includes('Kareye girilemiyor'));
 cell(4,8).onclick();
 change('cpObserver','self');check('observer origin',cell(9,8).dataset.observer==='true');
 check('observer blocked',cell(13,7).dataset.light==='blocked'&&cell(13,7).dataset.unseen==='true');
 check('observer hides occluded light',!cell(18,16).dataset.lightSource);
 change('cpObserver','');check('return to ambient',cell(18,16).dataset.lightSource==='1');
 change('cpShowRange',true);check('reach costs',cell(8,8).dataset.moveCost==='5'&&cell(8,8)['aria-label'].includes('Hareket 5 ft'));
 check('range excludes wall and far cell',!cell(12,8).dataset.moveCost&&!cell(0,8).dataset.moveCost);
 change('cpShowLight',false);check('range independent',cell(8,8).dataset.moveCost==='5');
 change('cpShowLight',true);change('cpShowRange',false);check('range off',!cell(8,8).dataset.moveCost);
 const board=get('cpBoardScroll');board.scrollLeft=122;board.scrollTop=58;
 cell(17,23).onclick();
 check('map scroll retained',get('cpBoardScroll').scrollLeft===122&&get('cpBoardScroll').scrollTop===58);
 check('one tab stop',elements.filter(e=>e.dataset.cpCell&&e.tabindex==='0').length===1&&cell(17,23)['aria-pressed']==='true');
 let focus='',prevented=0;
 for(const el of elements.filter(e=>e.dataset.cpCell))el.focus=()=>focus=el.dataset.cpCell;
 const key=(x,y,key,ctrlKey=false)=>cell(x,y).onkeydown({key,ctrlKey,preventDefault(){prevented++}});
 key(17,23,'ArrowDown');check('key focus only',focus==='17,24'&&cell(17,23)['aria-pressed']==='true');
 key(17,24,'End');key(24,24,'ArrowRight');check('no row wrap',focus==='24,24');
 key(24,24,'Home',true);key(0,0,'ArrowUp');check('board start',focus==='0,0');
 key(0,0,'Tab');check('tab leaves board',prevented===5);
 change('cpShowLight',false);check('scroll retained on toggle',get('cpBoardScroll').scrollTop===58);
 }
 return n;
};
new Function('document','localStorage','confirm','window','test',scripts.join('\n')+`\nconst rolls=[],attackCalls=[];let cancelRage=false,cancelInit=0,cancelMetabolism=0,lowSave=false,cancelPatient=false,cancelStun=false,missAttack=false,cancelAttack=false,cancelDeflect=false,cancelFall=false,failSave=false,cancelRetry=false,failDragonAlly=false,cancelSneak=false,cancelCunning=false,lowTalent=false;GameDice.batch=async(d,n,title)=>{rolls.push({d,n,title});if(lowTalent&&d===20){lowTalent=false;return Array(n).fill(1)}if(cancelCunning&&title.includes('Kurnaz Darbe')){cancelCunning=false;return null}if(cancelSneak&&title==='Sinsi saldırı'){cancelSneak=false;return null}if(title.includes('Disiplinli Hayatta Kalma')){if(cancelRetry){cancelRetry=false;return null}return [20]}if(failDragonAlly&&d===20&&/Ejderha.*Monk.*kurtulması/.test(title)){failDragonAlly=false;return Array(n).fill(1)}if(failSave&&d===20&&(/Hedef .*kurtulması|Tekrar kurtulma|Konsantrasyon|Ölüm kurtulması/.test(title))){failSave=false;return Array(n).fill(1)}if(cancelInit&&title.includes('İnisiyatif ·')&&!--cancelInit)return null;if(cancelMetabolism&&title.includes('Olağanüstü Metabolizma')&&!--cancelMetabolism)return null;if(cancelDeflect&&title.includes('Saldırı Saptırma')){cancelDeflect=false;return null}if(cancelFall&&title.includes('Düşme · Hasar')){cancelFall=false;return null}if(cancelStun&&title.includes('Sersemletici Vuruş')){cancelStun=false;return null}if(cancelPatient&&title.includes('Sabırlı Savunma')){cancelPatient=false;return null}if(lowSave&&title.includes('KUV kurtulması')){lowSave=false;return Array(n).fill(1)}if(cancelRage&&title.includes('Dirençli Öfke')){cancelRage=false;return null}return Array(n).fill(d===20?15:Math.min(4,d))};const realAttack=GameDice.attack;GameDice.attack=async(c,w,ac,opt)=>{attackCalls.push({adv:!!opt?.adv,dis:!!w.disadv});if(cancelAttack){cancelAttack=false;return null}if(missAttack){missAttack=false;if(opt?.stroke)return {hit:true,critical:true,d:20,damage:11,total:20+w.bonus,strokeUsed:true,strokeRaw:1};return {hit:false,critical:false,damage:0,total:2}}return {hit:true,critical:false,damage:7,total:20}};return test({realAttack,dice:GameDice,catalog:VarnhalSubclassCatalog,open:openMixedCombat,stats:Equipment.stats,rolls,attackCalls,cancelRage:()=>cancelRage=true,cancelInit:()=>cancelInit=2,cancelMetabolism:n=>cancelMetabolism=n,lowSave:()=>lowSave=true,cancelPatient:()=>cancelPatient=true,cancelStun:()=>cancelStun=true,missAttack:()=>missAttack=true,cancelAttack:()=>cancelAttack=true,cancelDeflect:()=>cancelDeflect=true,cancelFall:()=>cancelFall=true,failDragonAlly:()=>failDragonAlly=true,failSave:()=>failSave=true,cancelRetry:()=>cancelRetry=true,cancelSneak:()=>cancelSneak=true,cancelCunning:()=>cancelCunning=true,lowTalent:()=>lowTalent=true,enc71:Encounter,camp69:Campaign,campaignUI:CampaignUI,inventory:equipmentUI.openInventory,db,board:(hero,allies)=>{const state=MixedCombat.state(hero,hp(hero)),t=Completion.state(hero,{},spellData,3,2),en=Encounter.state({},3,2);state.completion=t;state.encounter=en;t.map=true;allies.forEach((ch,i)=>{const k='ally'+(i+1);Encounter.assignAlly(t,en,k,'custom',ch.class);if(!AllyParty.configure(state,t,en,k,AllyParty.fromCharacter(ch,spellData,40,Equipment.stats(ch,ch.equipment).ac,30),spellData))throw Error('ally setup')});t.tokens.self.pos=[10,10,0];t.tokens.ally1.pos=[3,3,0];t.tokens.ally2.pos=[3,4,0];t.tokens.enemy0.pos=[4,3,0];t.tokens.enemy1.pos=[2,3,0];t.tokens.enemy2.pos=[15,15,0];hero.mixedCombat=state;}});`)(document,localStorage,confirm,{addEventListener(){}},test).then(n=>console.log(n+' simulated DOM checks passed')).catch(e=>{console.error(e);process.exitCode=1});

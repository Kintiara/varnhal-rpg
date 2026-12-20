'use strict';
// Varnhal equipment rules, SRD 5.2.1 (CC BY 4.0); Varnhal custom backgrounds are original.
const Equipment=(function buildEquipment(){
const armorRows=[
['Padded Armor','Dolgulu zırh','light',11,0,true,8,500],['Leather Armor','Deri zırh','light',11,0,false,10,1000],['Studded Leather Armor','Çivili deri zırh','light',12,0,false,13,4500],
['Hide Armor','Post zırh','medium',12,0,false,12,1000],['Chain Shirt','Zincir gömlek','medium',13,0,false,20,5000],['Scale Mail','Pul zırh','medium',14,0,true,45,5000],['Breastplate','Göğüs zırhı','medium',14,0,false,20,40000],['Half Plate Armor','Yarım plaka','medium',15,0,true,40,75000],
['Ring Mail','Halkalı zırh','heavy',14,0,true,40,3000],['Chain Mail','Zincir zırh','heavy',16,13,true,55,7500],['Splint Armor','Şeritli zırh','heavy',17,15,true,60,20000],['Plate Armor','Plaka zırh','heavy',18,15,true,65,150000],['Shield','Kalkan','shield',2,0,false,6,1000]];
const weaponRows=[
['Club','Sopa',1,4,'ezici','l',2,10],['Dagger','Hançer',1,4,'delici','fl t',1,200],['Greatclub','Büyük sopa',1,8,'ezici','2',10,20],['Handaxe','El baltası',1,6,'kesici','lt',2,500],['Javelin','Cirit',1,6,'delici','t',2,50],['Light Hammer','Hafif çekiç',1,4,'ezici','lt',2,200],['Mace','Topuz',1,6,'ezici','',4,500],['Quarterstaff','Asa',1,6,'ezici','v',4,20,8],['Sickle','Orak',1,4,'kesici','l',2,100],['Spear','Mızrak',1,6,'delici','tv',3,100,8],['Dart','Atma oku',1,4,'delici','rft',.25,5],['Light Crossbow','Hafif arbalet',1,8,'delici','r2a',5,2500],['Shortbow','Kısa yay',1,6,'delici','r2a',2,2500],['Sling','Sapan',1,4,'ezici','ra',0,10],
['Battleaxe','Savaş baltası',1,8,'kesici','v',4,1000,10],['Flail','Zincirli topuz',1,8,'ezici','',2,1000],['Glaive','Glaive',1,10,'kesici','2h',6,2000],['Greataxe','Büyük balta',1,12,'kesici','2h',7,3000],['Greatsword','Büyük kılıç',2,6,'kesici','2h',6,5000],['Halberd','Teber',1,10,'kesici','2h',6,2000],['Lance','Süvari mızrağı',1,10,'delici','2h',6,1000],['Longsword','Uzun kılıç',1,8,'kesici','v',3,1500,10],['Maul','Balyoz',2,6,'ezici','2h',10,1000],['Morningstar','Dikenli topuz',1,8,'delici','',4,1500],['Pike','Uzun mızrak',1,10,'delici','2h',18,500],['Rapier','Meç',1,8,'delici','f',2,2500],['Scimitar','Pala',1,6,'kesici','fl',3,2500],['Shortsword','Kısa kılıç',1,6,'delici','fl',2,1000],['Trident','Üç dişli mızrak',1,8,'delici','tv',4,500,10],['Warhammer','Savaş çekici',1,8,'ezici','v',5,1500,10],['War Pick','Savaş kazması',1,8,'delici','v',2,500,10],['Whip','Kamçı',1,4,'kesici','f',3,200],['Blowgun','Üfleme borusu',0,1,'delici','ra',1,1000],['Hand Crossbow','El arbaleti',1,6,'delici','rla',3,7500],['Heavy Crossbow','Ağır arbalet',1,10,'delici','r2ha',18,5000],['Longbow','Uzun yay',1,8,'delici','r2ha',2,5000],['Musket','Misket tüfeği',1,12,'delici','r2a',10,50000],['Pistol','Tabanca',1,10,'delici','ra',3,25000]];
const items=Object.create(null);
armorRows.forEach(([id,name,kind,base,str,stealth,weight,price])=>items[id]={id,name,kind,base,str,stealth,weight,price});
weaponRows.forEach(([id,name,count,die,type,props,weight,price,versatile],i)=>items[id]={id,name,kind:'weapon',count,die,type,props:props.replaceAll(' ',''),weight,price,versatile,simple:i<14});
const extra=[['Arrows','Ok',.05,100,20],['Bolts','Arbalet oku',.075,100,20],['Sling Bullets','Sapan taşı',.075,4,20],['Needles','Üfleme iğnesi',.02,100,50],['Firearm Bullets','Tüfek mermisi',.2,300,10],['Rope','İp',5,100],['Torch','Meşale',1,1],['Rations','Kumanya',2,50],['Waterskin','Matara',5,20],['Backpack','Sırt çantası',5,200],['Healer’s Kit','Şifacı kiti',3,500]];
extra.forEach(([id,name,weight,price,bundle=1])=>items[id]={id,name,kind:'gear',weight,price,bundle});
const gear=(name)=>'gear:'+name, pack=(name)=>gear(name+' paketi');
const cls={
Barbarian:[75,[15,['Greataxe',1],['Handaxe',4],[pack('Gezgin'),1]]],
Bard:[90,[19,['Leather Armor',1],['Dagger',2],['@tool',1],[pack('Gösterici'),1]]],
Cleric:[110,[7,['Chain Shirt',1],['Shield',1],['Mace',1],[gear('Kutsal simge'),1],[pack('Rahip'),1]]],
Druid:[50,[9,['Leather Armor',1],['Shield',1],['Sickle',1],['Quarterstaff',1],[gear('Druid odağı (asa)'),1],[pack('Gezgin'),1],[gear('Bitkicilik kiti'),1]]],
Fighter:[155,[4,['Chain Mail',1],['Greatsword',1],['Flail',1],['Javelin',8],[pack('Zindan gezgini'),1]],[11,['Studded Leather Armor',1],['Scimitar',1],['Shortsword',1],['Longbow',1],['Arrows',20],[gear('Sadak'),1],[pack('Zindan gezgini'),1]]],
Monk:[50,[11,['Spear',1],['Dagger',5],['@tool',1],[pack('Gezgin'),1]]],
Paladin:[150,[9,['Chain Mail',1],['Shield',1],['Longsword',1],['Javelin',6],[gear('Kutsal simge'),1],[pack('Rahip'),1]]],
Ranger:[150,[7,['Studded Leather Armor',1],['Scimitar',1],['Shortsword',1],['Longbow',1],['Arrows',20],[gear('Sadak'),1],[gear('Druid odağı (ökse otu)'),1],[pack('Gezgin'),1]]],
Rogue:[100,[8,['Leather Armor',1],['Dagger',2],['Shortsword',1],['Shortbow',1],['Arrows',20],[gear('Sadak'),1],[gear('Hırsız aletleri'),1],[pack('Hırsız'),1]]],
Sorcerer:[50,[28,['Spear',1],['Dagger',2],[gear('Büyü odağı (kristal)'),1],[pack('Zindan gezgini'),1]]],
Warlock:[100,[15,['Leather Armor',1],['Sickle',1],['Dagger',2],[gear('Büyü odağı (küre)'),1],[gear('Gizemli bilgiler kitabı'),1],[pack('Bilgin'),1]]],
Wizard:[55,[5,['Dagger',2],['Quarterstaff',1],[gear('Büyü odağı (asa)'),1],[gear('Cübbe'),1],[gear('Büyü kitabı'),1],[pack('Bilgin'),1]]]
};
const bg={
Asker:[14,['Spear',1],['Shortbow',1],['Arrows',20],['@bgtool',1],['Healer’s Kit',1],[gear('Sadak'),1],[gear('Yolcu kıyafeti'),1]],
Bilge:[8,['Quarterstaff',1],['@bgtool',1],[gear('Tarih kitabı'),1],[gear('Parşömen'),8],[gear('Cübbe'),1]],
Suçlu:[16,['Dagger',2],['@bgtool',1],[gear('Levye'),1],[gear('Kese'),2],[gear('Yolcu kıyafeti'),1]],
Rahip:[8,['@bgtool',1],[gear('Dua kitabı'),1],[gear('Kutsal simge'),1],[gear('Parşömen'),10],[gear('Cübbe'),1]],
'Hudut gözcüsü':[15,['@bgtool',1],['Rope',1],['Torch',2],['Rations',3],[gear('Yolcu kıyafeti'),1]],
'Lonca çırağı':[15,['@bgtool',1],[gear('Lonca belgesi'),1],['Backpack',1],[gear('Yolcu kıyafeti'),1]],
'Kervan rehberi':[15,['@bgtool',1],['Waterskin',1],['Rations',5],[gear('Yolcu kıyafeti'),1]],
'Saray kâtibi':[15,['@bgtool',1],[gear('Mühür'),1],[gear('Parşömen'),10],[gear('İnce kıyafet'),1]],
'Liman emekçisi':[15,['@bgtool',1],['Rope',1],['Rations',3],[gear('Yolcu kıyafeti'),1]],
'Köy şifacısı':[15,['@bgtool',1],['Healer’s Kit',1],['Rations',2],[gear('Yolcu kıyafeti'),1]],
'Gezgin ozan':[15,['@bgtool',1],[gear('Şarkı defteri'),1],['Rations',3],[gear('Yolcu kıyafeti'),1]],
'Harabe araştırmacısı':[15,['@bgtool',1],['Rope',1],['Torch',3],[gear('Yolcu kıyafeti'),1]]
};
function item(id){return items[id]|| (typeof id==='string'&&id.startsWith('gear:')?{id,name:id.slice(5),kind:'gear',weight:null,price:null}:null)}
const mod=x=>Math.floor((x-10)/2);
function allowed(c,i){if(!i)return false;
let secondary=[];if(typeof Multiclass!=='undefined')try{secondary=Object.keys(Multiclass.read(c)).filter(k=>k!==c.class).flatMap(k=>Multiclass.rules[k].train)}catch{}
if(i.kind==='weapon'&&secondary.includes(i.simple?'simple':'martial')||secondary.includes(i.kind)&&['light','medium','heavy','shield'].includes(i.kind))return true;
const order=c.classChoices?.order,otherOrders=typeof Multiclass!=='undefined'?Multiclass.choiceRows(c).map(x=>x.order):[order],cl=c.class,war=(c.progression?.classLevels?.Cleric?.subclass==='v-war'||cl==='Cleric'&&c.progression?.subclass==='v-war');if(war&&(i.kind==='heavy'||i.kind==='weapon'))return true;if(i.kind==='weapon')return i.simple||['Barbarian','Fighter','Paladin','Ranger'].includes(cl)||otherOrders.some(x=>['Protector','Warden'].includes(x))||cl==='Rogue'&&/[fl]/.test(i.props)||cl==='Monk'&&i.props.includes('l');if(i.kind==='heavy')return ['Fighter','Paladin'].includes(cl)||otherOrders.includes('Protector');if(i.kind==='medium')return ['Fighter','Paladin','Ranger','Barbarian','Cleric'].includes(cl)||otherOrders.includes('Warden');if(i.kind==='light')return !['Monk','Sorcerer','Wizard'].includes(cl);if(i.kind==='shield')return ['Fighter','Paladin','Ranger','Barbarian','Cleric','Druid'].includes(cl);return true}
function choices(c){return [...cls[c.class].slice(1).map((p,i)=>({id:String(i),label:'Paket '+String.fromCharCode(65+i),p})),{id:'gold',label:'Yalnız altın',p:[cls[c.class][0]]}]}
function backgroundChoices(c){return [{id:'pack',label:'Geçmiş paketi',p:bg[c.background]},{id:'gold',label:'Yalnız altın',p:[50]}]}
function resolve(c,id,plan={}){return id==='@tool'?gear(plan.tool||c.origin?.classTools?.[0]||'Seçilen sınıf aleti'):id==='@bgtool'?gear(c.origin?.backgroundTool||'Geçmiş aleti'):id}
function validPlan(c,p){return !!(p&&choices(c).some(x=>x.id===p.class)&&backgroundChoices(c).some(x=>x.id===p.background)&&(!['Bard','Monk'].includes(c.class)||p.class==='gold'||(c.origin?.classTools||[]).includes(p.tool)))}
function defaultPlan(c){return {class:'0',background:'pack',tool:c.origin?.classTools?.[0]||''}}
function add(inv,id,qty){if(!item(id)||!Number.isSafeInteger(qty)||qty<1||qty>10000)return false;const n=inv.items[id]||0;if(n+qty>10000)return false;inv.items[id]=n+qty;return true}
function starter(c,p=defaultPlan(c)){const a=choices(c).find(x=>x.id===p.class)||choices(c)[0],b=backgroundChoices(c).find(x=>x.id===p.background)||backgroundChoices(c)[0],inv={cp:(a.p[0]+b.p[0])*100,items:{},armor:'',shield:'',weapon:'',grip:'one'};for(const q of [a.p,b.p])for(const [id,n] of q.slice(1))add(inv,resolve(c,id,p),n);
const keys=Object.keys(inv.items);inv.armor=keys.find(id=>['light','medium','heavy'].includes(item(id).kind)&&allowed(c,item(id)))||'';inv.weapon=keys.find(id=>item(id).kind==='weapon'&&allowed(c,item(id)))||'';if(!item(inv.weapon)?.props?.includes('2')&&keys.includes('Shield')&&allowed(c,item('Shield')))inv.shield='Shield';if(item(inv.weapon)?.props?.includes('2'))inv.grip='two';return inv}
function equip(c,inv,id,slot){if(!['armor','shield','weapon'].includes(slot))return false;if(!id){inv[slot]='';if(slot==='weapon')inv.grip='one';return true}const i=item(id);if(!i||!(inv.items[id]>0)||slot==='armor'&&!['light','medium','heavy'].includes(i.kind)||slot==='shield'&&i.kind!=='shield'||slot==='weapon'&&i.kind!=='weapon')return false;inv[slot]=id;if(slot==='weapon'){inv.grip=i.props.includes('2')?'two':'one';if(inv.grip==='two')inv.shield=''}if(slot==='shield'&&inv.grip==='two'){if(item(inv.weapon)?.props.includes('2'))inv.weapon='';inv.grip='one'}return true}
function grip(inv,g){const w=item(inv.weapon);if(!w||!['one','two'].includes(g)||g==='one'&&w.props.includes('2')||g==='two'&&!w.props.includes('2')&&!w.versatile)return false;inv.grip=g;if(g==='two')inv.shield='';return true}
function buy(inv,id,n){const i=item(id);if(!i||!Number.isSafeInteger(i.price)||i.price<1||!Number.isSafeInteger(n)||n<1||n>100||inv.cp<i.price*n)return false;if(!add(inv,id,n*(i.bundle||1)))return false;inv.cp-=i.price*n;return true}
function stats(c,inv){const styles=typeof Completion!=='undefined'?Completion.knownStyles(c,c.mixedCombat?.completion||{}):[c.classChoices?.style];const a=item(inv.armor),shield=!!item(inv.shield),dex=mod(c.scores[1]),str=mod(c.scores[0]),wis=mod(c.scores[4]),con=mod(c.scores[2]);let ac=a?a.base+(a.kind==='light'?dex:a.kind==='medium'?Math.min(2,dex):0):10+dex;if(!a&&typeof Subclasses!=='undefined'&&Subclasses.hpBonus(c)>0)ac=Math.max(ac,10+dex+mod(c.scores[5]));if(!a&&(c.class==='Barbarian'||c.progression?.classLevels?.Barbarian?.level))ac=Math.max(ac,10+dex+con);if(!a&&!shield&&(c.class==='Monk'||c.progression?.classLevels?.Monk?.level))ac=Math.max(ac,10+dex+wis);const untrained=!!(a&&!allowed(c,a)||shield&&!allowed(c,item('Shield')));if(shield&&allowed(c,item('Shield')))ac+=2;if(a&&styles.includes('Defense'))ac+=1;
const w=item(inv.weapon);let attack=null;if(w){let monkLevel=c.class==='Monk'?(c.level||1):0;if(typeof Multiclass!=='undefined')try{monkLevel=Multiclass.classLevel(c,'Monk')}catch{}const finesse=w.props.includes('f'),ranged=w.props.includes('r'),monk=monkLevel>0&&!a&&!shield&&allowed(c,w)&&!ranged&&(w.simple||w.props.includes('l'))&&!w.props.includes('2');const abilityIndex=finesse||monk?(dex>str?1:0):ranged?1:0,ability=abilityIndex===0?str:dex;const prof=allowed(c,w);let die=inv.grip==='two'&&w.versatile?w.versatile:w.die;let count=w.count;if(monk)die=Math.max(die,monkLevel>=17?12:monkLevel>=11?10:monkLevel>=5?8:6);attack={id:w.id,name:w.name,bonus:ability+(prof?2+Math.floor(((Number.isInteger(c.level)&&c.level>=1&&c.level<=20?c.level:1)-1)/4):0)+(ranged&&styles.includes('Archery')?2:0),ability,abilityIndex,count,die,type:w.type,prof,disadv:untrained||w.props.includes('h')&&c.scores[ranged?1:0]<13,mastery:typeof Multiclass!=='undefined'?Multiclass.choiceRows(c).some(x=>Array.isArray(x.masteries)&&x.masteries.includes(w.id)):c.classChoices?.masteries?.includes(w.id)||false,great:styles.includes('Great Weapon Fighting')&&inv.grip==='two'&&!!(w.versatile||w.props.includes('2'))}}
let weight=0,unknown=0;for(const [id,n] of Object.entries(inv.items)){const i=item(id);if(i?.weight==null)unknown+=n;else weight+=i.weight*n}
return {ac,untrained,stealth:!!a?.stealth||untrained,slow:!!(a?.str&&c.scores[0]<a.str),attack,weight,unknown,capacity:typeof BarbarianRules!=='undefined'&&c.mixedCombat?.barbarian?BarbarianRules.carrying(c,BarbarianRules.state(c,c.mixedCombat.barbarian)):c.scores[0]*15}}
return {items,cls,bg,item,choices,backgroundChoices,defaultPlan,validPlan,starter,equip,grip,buy,stats,allowed,resolve};
})();

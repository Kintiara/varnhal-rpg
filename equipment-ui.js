'use strict';
const equipmentUI=(function makeEquipmentUI(){
const money=cp=>(cp/100).toLocaleString('tr-TR',{maximumFractionDigits:2})+' altın';
const name=id=>Equipment.item(id)?.name||'Boş';
const label={armor:'Zırh',shield:'Kalkan',weapon:'Ana el silahı'};
const kindLabel={weapon:'Silah',light:'Hafif zırh',medium:'Orta zırh',heavy:'Ağır zırh',shield:'Kalkan',gear:'Macera malzemesi'};
const propertyLabels={f:'İncelik',l:'Hafif',t:'Fırlatılabilir',r:'Menzilli',a:'Mühimmat',v:'Çok yönlü',h:'Ağır','2':'İki elli'};
function itemArt(i,slot='',n=0,interactive=true){
const src=esc(ItemIcons.image(i,slot)),title=i?esc(i.name):esc(label[slot]||'Boş yuva');
const pic='<img src="'+src+'" alt="" draggable="false">'+(n>1?'<span class="eq-count">×'+esc(n)+'</span>':'');
return i&&interactive?'<button type="button" class="eq-art" data-eq-detail="'+esc(i.id)+'" aria-label="'+title+' ayrıntıları" title="'+title+' — ayrıntıları incele">'+pic+'</button>':'<span class="eq-art" aria-hidden="true">'+pic+'</span>';
}
function detailMarkup(c,i,n){
const trained=Equipment.allowed(c,i),w=i.kind==='weapon',armor=['light','medium','heavy'].includes(i.kind),mastery=w?weapons.find(x=>x.id===i.id)?.mastery:'';
const rows=[['Tür',kindLabel[i.kind]||i.kind],['Çantada',n+' adet'],['Ağırlık',i.weight==null?'Tanımlanmadı':i.weight+' lb / adet'],['Fiyat',i.price==null?'Tanımlanmadı':money(i.price)+(i.bundle>1?' / '+i.bundle+' adet':'')]];
if(w){rows.push(['Temel hasar',(i.count?i.count+'Z'+i.die:'1')+' · '+i.type]);if(i.versatile)rows.push(['İki elle hasar','1Z'+i.versatile+' · '+i.type]);if(mastery)rows.push(['Silah ustalığı',mastery+(c.classChoices?.masteries?.includes(i.id)?' · Seçili':'')]);}
if(armor){rows.push(['Temel ZS',String(i.base)+(i.kind==='light'?' + Çeviklik':i.kind==='medium'?' + Çeviklik (en çok +2)':'')]);if(i.str)rows.push(['Kuvvet şartı',String(i.str)]);if(i.stealth)rows.push(['Gizlilik','Dezavantaj']);}
if(i.kind==='shield')rows.push(['Zırh sınıfı','+2 (eğitim varsa)']);
if(i.kind!=='gear')rows.push(['Eğitim',trained?'Yeterli':'Eğitim yok']);
const props=w?[...new Set(i.props.split(''))].map(p=>propertyLabels[p]).filter(Boolean):[];
return '<div class="eq-detail-head">'+itemArt(i,'',n,false)+'<div><span class="tag">EŞYA AYRINTILARI</span><h3 id="eqDetailTitle">'+esc(i.name)+'</h3><small>'+esc(kindLabel[i.kind]||i.kind)+'</small></div></div><dl>'+rows.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'+(props.length?'<div class="eq-props">'+props.map(p=>'<span>'+esc(p)+'</span>').join('')+'</div>':'')+(i.kind!=='gear'&&!trained?'<p class="error">Karakterin bu eşya için eğitimli değil.</p>':'')+'<form method="dialog"><button class="primary" type="submit">Kapat</button></form>';
}
function describe(c,p,plan){return p.p.slice(1).map(([id,n])=>`${n} × ${name(Equipment.resolve(c,id,plan))}`).join(' · ')||'Eşya yok'}
function planEditor(fields){
let c=draft,p=c.equipmentPlan;if(!Equipment.validPlan(c,p))p=c.equipmentPlan=Equipment.defaultPlan(c);
const options=(choices,key)=>choices.map(x=>`<option value="${esc(x.id)}" ${p[key]===x.id?'selected':''}>${esc(x.label)} · ${x.p[0]} altın</option>`).join('');
const chosen=(choices,key)=>choices.find(x=>x.id===p[key]);
let cp=Equipment.choices(c),bp=Equipment.backgroundChoices(c);
fields.innerHTML=`<h3>Yolculuğa hazırlan</h3><p>Sınıfın ve geçmişin için birer başlangıç seçeneği belirle. Altın seçeneğini tercih edersen kayıt sonrasında envanterden alışveriş yapabilirsin.</p><label>Sınıf ekipmanları</label><select id="eqClassPlan">${options(cp,'class')}</select><p class="muted">${esc(describe(c,chosen(cp,'class'),p))}</p>${['Bard','Monk'].includes(c.class)&&p.class!=='gold'?`<label>Paketteki alet</label><select id="eqTool">${selectOptions((c.origin?.classTools||[]).map(x=>[x,x]),p.tool)}</select>`:''}<label>Geçmiş ekipmanları ${bgInfo[c.background].a?'· Varnhal özel kuralı':'· SRD'}</label><select id="eqBgPlan">${options(bp,'background')}</select><p class="muted">${esc(describe(c,chosen(bp,'background'),p))}</p><div class="panel"><h3>Başlangıç özeti</h3>${summary({...c,scores:finalScores(c.baseScores,c.background,c.bonusIndex),equipment:Equipment.starter(c,p)})}</div><small>Paketlerin içindeki alt eşyalar henüz tek tek açılmıyor. Ağırlığı tanımlanmamış eşyalar toplamda ayrıca belirtilir.</small>`;
for(const [id,key] of [['eqClassPlan','class'],['eqBgPlan','background'],['eqTool','tool']]){const el=document.getElementById(id);if(el)el.onchange=e=>{p[key]=e.target.value;planEditor(fields)}}
}
function summary(c){if(!c.equipment)return '<section class="species-summary"><h3>Ekipman</h3><p class="muted">Eski kayıt: başlangıç paketi henüz alınmadı. Karakter arşivinden envanteri aç.</p></section>';let inv=c.equipment,s=Equipment.stats(c,inv),a=s.attack;return `<section class="species-summary"><h3>Ekipman</h3><div class="stats"><div class="stat"><small>Güncel ZS</small><strong>${s.ac}</strong></div><div class="stat"><small>Altın</small><strong>${esc(money(inv.cp))}</strong></div><div class="stat"><small>Bilinen yük</small><strong>${Number(s.weight.toFixed(2))} lb</strong><small>/ ${s.capacity} lb temel kapasite</small></div></div><p>Zırh: ${esc(name(inv.armor))} · Kalkan: ${esc(name(inv.shield))} · Silah: ${esc(name(inv.weapon))}</p>${a?`<p><b>${esc(a.name)}</b> · İsabet ${signed(a.bonus)} · Hasar ${a.count?a.count+'Z'+a.die:'1'} ${signed(a.ability)} (${esc(a.type)})${a.mastery?' · Ustalık seçilmiş':''}${a.disadv?' · Dezavantaj':''}${!a.prof?' · Silah yeterliliği yok':''}</p>`:''}${warnings(s)}<p class="muted">${Object.keys(inv.items).length} farklı eşya · ${s.unknown?`${s.unknown} adet eşyanın ağırlığı tanımlanmamış.`:'Bilinen eşya ağırlıkları hesaplandı.'}</p></section>`}
function warnings(s){return `${s.untrained?'<p class="error">Zırh/kalkan eğitimi yok: Kuvvet veya Çeviklik kullanan testler dezavantajlı; büyü kullanılamaz. Eğitim dışı kalkan ZS bonusu sağlamaz.</p>':''}${s.stealth?'<p class="muted">Gizlilik atışlarında dezavantaj.</p>':''}${s.slow?'<p class="muted">Ağır zırhın Kuvvet şartı karşılanmıyor: hız −10 ft.</p>':''}${s.weight>s.capacity?'<p class="error">Bilinen ağırlık temel taşıma kapasitesini aşıyor.</p>':''}`}
function openInventory(c,example=false){
if(!c)return;let status='',shopFilter='all',shopId='Dagger',qty=1,ac=13,attackLog='';
const persist=()=>{if(!example&&!save())status+=' · Kalıcı kayıt başarısız.'};
if(!c.equipment){app.innerHTML=`<div class="eyebrow">Dev.7 / Envanter</div><h2>${esc(c.name)}</h2><div class="panel"><p>Bu karakter Dev.7 öncesinde oluşturulmuş. Eski kayıtların silinmez. Varsayılan sınıf ve geçmiş paketi bir defaya mahsus envantere eklenebilir.</p><button id="claim" class="primary">Başlangıç ekipmanlarını al</button> <button id="eqBack">Karakterlerime dön</button></div>`;on('claim',()=>{c.equipmentPlan=Equipment.defaultPlan(c);c.equipment=Equipment.starter(c,c.equipmentPlan);persist();openInventory(c)});on('eqBack',()=>library());return}
const inv=c.equipment;
function render(){
let s=Equipment.stats(c,inv),a=s.attack,available=Object.entries(inv.items).filter(([id,n])=>n>0&&Equipment.item(id)),slotItems=slot=>available.filter(([id])=>{let k=Equipment.item(id).kind;return slot==='armor'?['light','medium','heavy'].includes(k):slot===k});
let store=Object.values(Equipment.items).filter(x=>shopFilter==='all'||(shopFilter==='armor'?['light','medium','heavy','shield'].includes(x.kind):x.kind===shopFilter));if(!store.some(x=>x.id===shopId))shopId=store[0].id;
const slots=Object.keys(label).map(slot=>`<div class="eq-slot ${inv[slot]?'':'eq-empty'}" data-slot="${slot}">${itemArt(Equipment.item(inv[slot]),slot)}<div class="eq-slot-text"><span class="tag">${label[slot]}</span><h3>${esc(name(inv[slot]))}</h3><select data-eq-select="${slot}" aria-label="${label[slot]} seç">${selectOptions([['','Boş'],...slotItems(slot).map(([id])=>[id,name(id)+(Equipment.allowed(c,Equipment.item(id))?'':' · Eğitimsiz')])],inv[slot])}</select><small>Çantadan sürükle veya seç</small></div></div>`).join('');
app.innerHTML=`<div class="eyebrow">Dev.7.1 / Kahramanın eşyaları ${example?'· Eğitim karakteri':''}</div><h2>${esc(c.name)} — Envanter</h2><div class="actions" style="margin:0 0 18px"><button id="eqBack">${example?'Ana menü':'Karakterlerime dön'}</button><a href="zar-3d.html" target="_blank" rel="noopener">3B zar atölyesi ↗</a></div>${example?'<p class="muted">Örnek envanter; değişiklikler karakter arşivine yazılmaz. Örnek 150 altınla başlar.</p>':''}<div class="eq-layout"><section class="panel"><h3>Kuşanılan eşyalar</h3><div class="eq-slots">${slots}</div>${a&&Equipment.item(a.id).versatile?`<label>Silahı tutuş biçimi</label><select id="eqGrip">${selectOptions([['one','Tek el'],['two','İki el']],inv.grip)}</select>`:''}${summary(c)}</section><section class="panel"><h3>Çanta</h3><p class="muted">Eşya resmine tıklayarak ayrıntıları aç. Kuşanılabilir eşyayı ilgili yuvaya sürükle veya Kuşan düğmesini kullan.</p><div class="eq-items">${available.length?available.map(([id,n])=>{const i=Equipment.item(id),slot=i.kind==='weapon'?'weapon':i.kind==='shield'?'shield':i.kind==='gear'?'':'armor',active=slot&&inv[slot]===id,trained=Equipment.allowed(c,i);return `<div class="eq-item ${active?'eq-active':''} ${slot&&!trained?'eq-untrained':''}" ${slot?`draggable="true" data-eq-drag="${esc(id)}"`:''}>${itemArt(i,slot,n)}<div class="eq-item-copy"><b>${esc(i.name)}</b><small>${n} adet · ${i.weight==null?'ağırlık tanımsız':i.weight+' lb/adet'}</small></div><span class="eq-item-state ${slot&&!trained?'eq-warning':active?'eq-worn':''}">${slot&&!trained?(active?'Kuşanıldı · Eğitimsiz':'Eğitim yok'):active?'Kuşanıldı':esc(kindLabel[i.kind]||i.kind)}</span>${slot?`<button class="eq-action" data-equip="${esc(id)}" data-to="${slot}" ${active?'disabled':''}>${active?'Kuşanıldı':'Kuşan'}</button>`:`<button class="eq-action eq-detail-button" data-eq-detail="${esc(id)}">İncele</button>`}</div>`}).join(''):'<p>Çanta boş.</p>'}</div></section></div><div class="grid"><section class="panel"><h3>Levazımcı</h3><p class="muted">Deneme mağazası · Fiyatlar temel ekipman tablosundan. Macera ekonomisine bağlı değildir.</p><label>Kategori</label><select id="eqFilter">${selectOptions([['all','Tümü'],['weapon','Silahlar'],['armor','Zırh ve kalkan'],['gear','Malzemeler']],shopFilter)}</select><label>Ürün</label><select id="eqShop">${selectOptions(store.map(i=>[i.id,i.name+(i.bundle>1?' ('+i.bundle+' adet/paket)':'')+' · '+money(i.price)]),shopId)}</select><div class="eq-shop-preview">${itemArt(Equipment.item(shopId))}<div><b>${esc(name(shopId))}</b><br><small>${esc(kindLabel[Equipment.item(shopId).kind]||Equipment.item(shopId).kind)} · ${money(Equipment.item(shopId).price)}</small></div></div><label>Satın alma adedi (mühimmat için paket)</label><input id="eqQty" type="number" min="1" max="100" value="${qty}"><p>Toplam: <b id="eqPrice">${money(Equipment.item(shopId).price*qty)}</b></p><button class="primary" id="eqBuy">Satın al</button><p id="eqStatus" class="muted" role="status">${esc(status)}</p></section><section class="panel"><h3>Silah eğitimi</h3><p class="muted">Seçili silahın saldırı ve hasar hesaplarını test et. Eğitim atışı, gerçek savaş veya mühimmat tüketimi değildir.</p><label>Hedefin ZS değeri</label><select id="eqTarget">${selectOptions([10,12,13,15,18,20].map(n=>[n,n]),ac)}</select><p>${a?esc(a.name)+' · İsabet '+signed(a.bonus):'Önce silah kuşan.'}</p><button id="eqAttack" ${a?'':'disabled'}>Z20 saldırı denemesi</button><p class="log" aria-live="polite">${esc(attackLog||'Henüz saldırı yapılmadı.')}</p></section></div>`;
app.insertAdjacentHTML('beforeend','<dialog class="eq-detail" id="eqDetail" aria-labelledby="eqDetailTitle"></dialog>');
const dialog=document.getElementById('eqDetail');
app.querySelectorAll('[data-eq-detail]').forEach(el=>el.onclick=()=>{
 const i=Equipment.item(el.dataset.eqDetail);if(!i)return;
 dialog.innerHTML=detailMarkup(c,i,inv.items[i.id]||0);
 if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal()}else{dialog.setAttribute('open','');dialog.querySelector('form').onsubmit=e=>{e.preventDefault();dialog.removeAttribute('open')}};
});
dialog.onclick=e=>{if(e.target===dialog){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open')}};
on('eqBack',()=>example?home():library());
app.querySelectorAll('[data-eq-select]').forEach(el=>el.onchange=()=>doEquip(el.value,el.dataset.eqSelect));
app.querySelectorAll('[data-equip]').forEach(el=>el.onclick=()=>doEquip(el.dataset.equip,el.dataset.to));
app.querySelectorAll('[data-eq-drag]').forEach(el=>el.ondragstart=e=>{e.dataTransfer.setData('text/plain',el.dataset.eqDrag);e.dataTransfer.effectAllowed='move'});
app.querySelectorAll('[data-slot]').forEach(el=>{el.ondragover=e=>{e.preventDefault();el.classList.add('eq-over')};el.ondragleave=()=>el.classList.remove('eq-over');el.ondrop=e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(id)doEquip(id,el.dataset.slot)}});
const gripEl=document.getElementById('eqGrip');if(gripEl)gripEl.onchange=()=>{if(Equipment.grip(inv,gripEl.value)){status='Tutuş güncellendi.';persist()}render()};
document.getElementById('eqFilter').onchange=e=>{shopFilter=e.target.value;render()};document.getElementById('eqShop').onchange=e=>{shopId=e.target.value;render()};
const qtyField=document.getElementById('eqQty'),buyButton=document.getElementById('eqBuy');
function readQty(){
 const n=Number(qtyField.value),ok=Number.isSafeInteger(n)&&n>=1&&n<=100;
 buyButton.disabled=!ok;
 document.getElementById('eqPrice').textContent=ok?money(Equipment.item(shopId).price*n):'1–100 arasında tam sayı gir.';
 if(ok)qty=n;
 return ok
}
qtyField.oninput=readQty;
document.getElementById('eqTarget').onchange=e=>{ac=Number(e.target.value)};
on('eqBuy',()=>{if(!readQty())return;if(Equipment.buy(inv,shopId,qty)){status=(qty*(Equipment.item(shopId).bundle||1))+' × '+name(shopId)+' satın alındı.';persist()}else status='Yetersiz altın veya geçersiz adet.';render()});
on('eqAttack',async()=>{if(!a)return;const out=await GameDice.attack(c,a,ac,{crit:Subclasses.crit(c)},a.name);if(!out)return;attackLog='Z20 '+out.attackRolls.join(' / ')+' '+signed(a.bonus)+' = '+out.total+' / ZS '+ac+' → '+(out.hit?(out.critical?'Kritik! ':'İsabet · ')+out.damage+' '+a.type+' hasar':'Iska')+(out.damageRolls.length?' · Hasar zarları: '+out.damageRolls.join(', '):'');render()});
}
function doEquip(id,slot){if(Equipment.equip(c,inv,id,slot)){status='Kuşanma güncellendi.';persist()}else status='Bu eşya bu yuvaya yerleştirilemez.';render()}
render()
}
function example(){const c={name:'Neris Gölgeyol',class:'Rogue',species:'İnsan',background:'Hudut gözcüsü',scores:[10,17,13,12,15,8],classChoices:{masteries:['Dagger','Shortsword']},origin:{backgroundTool:'Navigasyon aletleri',classTools:[]}};c.equipment=Equipment.starter(c);c.equipment.cp=15000;Equipment.equip(c,c.equipment,'Shortsword','weapon');openInventory(c,true)}
return {planEditor,summary,openInventory,example};
})();

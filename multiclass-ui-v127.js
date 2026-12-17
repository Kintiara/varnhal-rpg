 'use strict';
// Dev.12.7: integrated progression and catalog. Mixed combat is intentionally gated
// until the old single-class combat handlers have been migrated.
function installMulticlassUI(){
 const M=Multiclass,C=VarnhalSubclassCatalog,P=Progression;
 const label=k=>classes[k]?.label||k, title=id=>C.find(x=>x.id===id)?.name||Subclasses.list.find(x=>x.id===id)?.name||id||'Seçilmedi';
 const normal=c=>({...c,level:P.level(c)}), levels=c=>M.read(normal(c)), mixed=c=>Object.keys(levels(c)).length>1;
 const advanced=c=>mixed(c)||MixedCombat.availableFeatures(normal(c)).some(f=>f.sub!=='Life Domain')||(WizardRules.feature(normal(c))?.kind!=='passive'&&!!WizardRules.feature(normal(c)))||!!c.mixedCombat;
 const path=c=>Object.entries(levels(c)).map(([k,v])=>label(k)+' '+v.level).join(' / ');
 const bonus=c=>c.speciesChoices&&validSpecies(c.species,c.background,c.speciesChoices)?speciesProfile(c.species,c.speciesChoices).hp:0;
 const oldSubOpen=subclassUI.open,oldRoll=rollSheet,oldLab=spellLab,oldActions=classActionUI.open;
 const oldHPBonus=Subclasses.hpBonus;
 Subclasses.hpBonus=c=>c.progression?.classLevels?Object.entries(levels(c)).reduce((n,[k,v])=>n+(v.subclass==='Draconic Sorcery'?v.level:0),0):oldHPBonus(c);
 const oldFind=Subclasses.find,oldCurrent=Subclasses.current;
 Subclasses.find=(cl,id)=>{const row=C.find(x=>x.cl===cl&&x.id===id);return oldFind(cl,id)||(row?{...row,features:[]}:undefined)};
 Subclasses.current=c=>oldCurrent(c)||Subclasses.find(c.class,c.progression?.subclass);
 // Existing legacy subclasses remain resolvable. The new catalog is the authoritative selection UI.
 function catalogue(){let filter='all',q='';function render(){
  const found=C.filter(x=>(filter==='all'||x.cl===filter)&&(x.name+' '+x.concept).toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')));
  app.innerHTML='<div class="eyebrow">Dev.12.11 · Varnhal uzmanlıkları</div><h2>58 alt sınıf</h2><p>12 SRD yolu · 46 özgün tasarım. Sekiz Ruhban, beş Paladin ve dokuz Büyücü yolunun ilk mekanikleri savaş atölyesinde mevcut. Bütün seviyelere ait özellikler henüz bitmedi.</p><div class="actions"><button id="mcHome">Ana menü</button></div><section class="panel"><label>Sınıf<select id="mcFilter">'+selectOptions([['all','Tümü'],...Object.keys(M.rules).map(k=>[k,label(k)])],filter)+'</select></label><label>Ara<input id="mcQuery" value="'+esc(q)+'"></label><button id="mcSearch">Ara</button><p>'+found.length+' sonuç</p><div class="sub-card-grid">'+found.map(x=>'<article class="sub-catalog-card"><b>'+esc(x.name)+'</b><small>'+esc(label(x.cl))+' · '+esc(x.source)+'</small><p>'+esc(x.concept)+'</p><small>Seviyeler: '+x.levels.join(', ')+' · '+(x.locked?'ZE onayı · Paladin 3+':x.source==='SRD'?'Kısmi mevcut kurallar':['v-dawn','v-thunder','v-root','v-archive','v-mirror','v-war','v-death','v-ancients','v-vengeance','v-crown','v-oathbreaker','v-ward','v-conj','v-divine','v-enchant','v-illusion','v-necro','v-transmute','v-bladechant'].includes(x.id)?'İlk savaş yeteneği bağlı':'Tasarım · otomasyon bekliyor')+'</small></article>').join('')+'</div></section>';
  on('mcHome',home);document.getElementById('mcFilter').onchange=e=>{filter=e.target.value;render()};on('mcSearch',()=>{q=document.getElementById('mcQuery').value;render()});
 }render()}
 function dashboard(c,example=false){const v=levels(c),magic=M.casting(normal(c));
  app.innerHTML='<div class="eyebrow">Dev.12.11 · Çoklu sınıf karakter kâğıdı</div><h2>'+esc(c.name)+'</h2><p>'+esc(path(c))+'</p><div class="actions"><button id="mcDashBack">'+(example?'Ana menü':'Karakterlerim')+'</button><button id="mcDashLevel">Karakter gelişimi</button><button id="mcDashCombat" class="primary">Savaş ve büyü atölyesi</button></div><section class="panel"><div class="stats"><div class="stat"><small>Toplam seviye</small><strong>'+P.level(c)+'</strong></div><div class="stat"><small>Azami SP</small><strong>'+hp(c)+'</strong></div><div class="stat"><small>Yeterlilik</small><strong>+'+P.prof(c)+'</strong></div><div class="stat"><small>Temel saldırı adedi</small><strong>'+M.attacks(normal(c))+'</strong></div></div><p>Can zarları: '+Object.entries(M.hitDice(normal(c))).map(([d,n])=>n+'Z'+d).join(' + ')+'</p><div class="stats">'+c.scores.map((s,i)=>'<div class="stat"><small>'+abilities[i]+'</small><strong>'+s+'</strong>'+signed(mod(s))+'</div>').join('')+'</div><h3>Kurtulma atışları</h3><p>'+abilities.map((a,i)=>a+' '+signed(mod(c.scores[i])+(classes[c.class].saves.includes(i)?P.prof(c):0))).join(' · ')+'</p></section><section class="panel"><h3>Sınıf yolları ve kaynak kapasiteleri</h3>'+Object.entries(v).map(([k,r])=>{const cv={...c,class:k,level:r.level,progression:{subclass:r.subclass}};return '<div class="sub-feature"><b>'+esc(label(k)+' '+r.level+' · '+title(r.subclass))+'</b><p>'+ClassActions.resources(cv).map(x=>esc(x.name)+' '+x.max).join(' · ')+'</p><small>Öğrenilebilir en yüksek büyü derecesi: '+(magic.knownMax[k]||0)+'</small></div>'}).join('')+'</section><section class="panel"><h3>Ortak büyü hakkı kapasitesi</h3><p>'+magic.regular.map((n,i)=>n?(i+1)+'. derece: '+n:'').filter(Boolean).join(' · ')+'</p><p>Antlaşma: '+magic.pact.count+' hak · '+magic.pact.level+'. derece</p><p class="muted">Bunlar kapasitelerdir. Kalan hakları ve fiziksel zarlarla savaş denemelerini savaş atölyesinde görebilirsin. Ek sınıf ekipman ve beceri eğitimleri, tam alt sınıf tetikleyicileri ve reaksiyonlar bekliyor.</p></section>';
  on('mcDashBack',()=>example?home():library());on('mcDashLevel',()=>open(c,example));on('mcDashCombat',()=>openMixedCombat(c,example,open));
 }
 function open(c,example=false,after=null){if(!c)return;let k=c.class,strict=c.progression?.strictMulticlass===true,approved=false,hpMode='fixed',sub='',asi=[-1,-1],msg='',busy=false;
 const persist=()=>example||save();
 function render(){const cv=normal(c),v=levels(c),l=P.level(c),x=P.xp(c),plan=M.preview(cv,k,strict),ready=P.eligible(c,approved),missing=Object.entries(v).filter(([cl,r])=>r.level>=M.rules[cl].pick&&!r.subclass);
 const choices=cl=>C.filter(r=>r.cl===cl&&!r.locked);
 const opts=cl=>[['','Alt sınıf seç'],...choices(cl).map(r=>[r.id,r.name+(r.source==='Varnhal'?' · tasarım':'')])];
 const req=l<20?P.thresholds[l]:P.thresholds[19];
 app.innerHTML='<div class="eyebrow">Dev.12.11 · Çoklu sınıf gelişimi</div><h2>'+esc(c.name)+'</h2><p>'+esc(path(c))+' · Toplam '+l+'/20</p><div class="actions"><button id="mcBack">'+(example?'Ana menü':'Karakterlerim')+'</button><button id="mcSheet">Sınıf dağılımı</button><button id="mcCatalog">58 alt sınıf arşivi</button>'+(v.Paladin?.subclass?'<button id="mcOath">Yemin ve kefaret</button>':'')+'</div><section class="panel"><div class="stats"><div class="stat"><small>XP</small><strong>'+x.toLocaleString('tr-TR')+'</strong></div><div class="stat"><small>Azami SP</small><strong>'+hp(c)+'</strong></div><div class="stat"><small>Yeterlilik</small><strong>+'+P.prof(c)+'</strong></div></div><p>'+(l===20?'Azami seviye':Math.max(0,req-x)+' XP gerekiyor')+'</p><label>Gelişim yöntemi<select id="mcMode">'+selectOptions([['xp','Deneyim puanı'],['milestone','Kilometre taşı (ZE onayı)']],P.mode(c))+'</select></label>'+(P.mode(c)==='xp'?'<label>XP ekle<input id="mcXP" type="number" min="1" max="355000" value="300"></label><button id="mcAdd">XP ekle</button>':'<label class="checkline"><input type="checkbox" id="mcApprove" '+(approved?'checked':'')+'> ZE onayı</label>')+'<p role="status">'+esc(msg)+'</p></section>'+
 missing.map(([cl,r])=>'<section class="panel"><h3>'+esc(label(cl))+' · alt sınıf seçimi</h3><p>Bu sınıf '+r.level+'. seviyede; uzmanlık seçimi eksik.</p><select data-mc-missing="'+cl+'">'+selectOptions(opts(cl),'')+'</select><button data-mc-assign="'+cl+'">Uzmanlığı kaydet</button></section>').join('')+
 '<section class="panel"><h3>Sonraki seviye</h3><label class="checkline"><input type="checkbox" id="mcStrict" '+(strict?'checked':'')+'> D&D kabiliyet şartları (13)</label><label>İlerlenecek sınıf<select id="mcClass">'+selectOptions(M.choices(cv,strict).map(r=>[r.class,label(r.class)+' '+r.level+' → '+r.next+(r.allowed?'':' · kilitli')]),k)+'</select></label>'+
 (plan?'<p>Toplam '+plan.total+' · '+esc(label(k))+' '+plan.next+' · Z'+plan.die+'</p><label>Can puanı<select id="mcHP">'+selectOptions([['fixed','Sabit '+(plan.die/2+1)],['roll','Z'+plan.die+' at']],hpMode)+'</select></label>'+
 (plan.subclassDue?'<label>Alt sınıf<select id="mcSub">'+selectOptions(opts(k),sub)+'</select></label><p>'+esc(C.find(r=>r.id===sub)?.concept||'')+'</p>':'')+
 (plan.asi?'<h4>Kabiliyet geliştirme (+2)</h4>'+asi.map((a,i)=>'<select data-mc-asi="'+i+'">'+selectOptions([[-1,'Kabiliyet seç'],...abilities.map((n,j)=>[j,n+' ('+c.scores[j]+')'])],a)+'</select>').join(''):'')+
 (plan.newClass?'<p class="muted">Yeni sınıf eğitimi (taslak): '+esc(plan.training.join(', ')||'Yok')+' · Savaş motoru entegrasyonu bekliyor.</p>':'')+
 '<button class="primary" id="mcAdvance" '+(ready&&!missing.length&&!busy&&(!plan.subclassDue||sub)&&(!plan.asi||P.validASI(c,asi))?'':'disabled')+'>Seviye '+plan.total+' ol</button>':'<p>Bu sınıf şu an seçilemiyor veya azami seviyedesin.</p>')+'</section><section class="panel"><h3>Gelişim geçmişi</h3><div class="log">'+(c.progression?.history||[]).slice().reverse().map(h=>esc('Seviye '+h.level+' · '+(h.class?label(h.class)+' '+h.classLevel:label(c.class))+' · SP '+signed(h.hpGain))).join('\n')+'</div><p class="muted">Çoklu sınıf savaş atölyesi erişilebilir; bütün alt sınıf etkileri henüz tamamlanmadı.</p></section>';
 on('mcBack',()=>example?home():library());on('mcSheet',()=>dashboard(c,example));on('mcCatalog',catalogue);if(document.getElementById('mcOath'))on('mcOath',()=>openOathUI(c,example,open));
 document.getElementById('mcMode').onchange=e=>{P.setMode(c,e.target.value);approved=false;persist();render()};
 const add=document.getElementById('mcAdd');if(add)add.onclick=()=>{msg=P.addXP(c,Number(document.getElementById('mcXP').value))?'XP eklendi.':'Geçersiz XP.';persist();render()};
 const ap=document.getElementById('mcApprove');if(ap)ap.onchange=e=>{approved=e.target.checked;render()};
 document.getElementById('mcStrict').onchange=e=>{strict=e.target.checked;c.progression??={};c.progression.strictMulticlass=strict;persist();render()};
 document.getElementById('mcClass').onchange=e=>{k=e.target.value;sub='';asi=[-1,-1];render()};
 const h=document.getElementById('mcHP');if(h)h.onchange=e=>{hpMode=e.target.value;render()};
 const s=document.getElementById('mcSub');if(s)s.onchange=e=>{sub=e.target.value;render()};
 app.querySelectorAll('[data-mc-asi]').forEach(e=>e.onchange=()=>{asi[Number(e.dataset.mcAsi)]=Number(e.value);render()});
 app.querySelectorAll('[data-mc-assign]').forEach(e=>e.onclick=()=>{const cl=e.dataset.mcAssign,id=app.querySelector('[data-mc-missing="'+cl+'"]').value;if(!choices(cl).some(x=>x.id===id))return;const a=levels(c);a[cl].subclass=id;c.progression??={};c.progression.classLevels=a;c.progression.subclass=a[c.class].subclass;c.progression.subclassData??={};msg='Uzmanlık kaydedildi.';persist();if(after&&!Object.entries(a).some(([key,r])=>r.level>=M.rules[key].pick&&!r.subclass))after();else render()});
 const adv=document.getElementById('mcAdvance');if(adv)adv.onclick=async()=>{if(busy||!P.eligible(c,approved))return;busy=true;adv.disabled=true;const selected=k,selectedSub=sub,selectedASI=[...asi],method=hpMode;try{let raw;if(method==='roll'){const rolls=await GameDice.batch(plan.die,1,'Seviye '+plan.total+' · Can puanı');if(!rolls)return;raw=rolls[0]}if(!P.eligible(c,approved))return;
 const result=M.advance(normal(c),selected,{strict,subclass:plan.subclassDue?selectedSub:'',catalog:C,hpMode:method,raw,speciesBonus:bonus(c),asiPicks:plan.asi?selectedASI:[]});
 if(!result){msg='Geçersiz gelişim seçimi.';return}const oldXP=P.xp(c),oldMode=P.mode(c);result.progression.xp=oldMode==='milestone'?Math.max(oldXP,P.thresholds[result.level-1]):oldXP;result.progression.mode=oldMode;result.progression.strictMulticlass=strict;Object.assign(c,result);msg='Seviye '+c.level+' kaydedildi.';if(!persist())msg+=' Tarayıcı kaydı başarısız.';approved=false;sub='';asi=[-1,-1];
 }finally{busy=false;render()}};
 }render();
 }
 progressionUI.summary=c=>'<section class="species-summary"><h3>Karakter gelişimi</h3><p>'+esc(path(c))+' · Toplam '+P.level(c)+' · XP '+P.xp(c).toLocaleString('tr-TR')+' · Yeterlilik +'+P.prof(c)+'</p></section>';
 progressionUI.open=open;progressionUI.example=()=>open({name:'Çoklu sınıf denemesi',class:'Cleric',species:'İnsan',background:'Bilge',scores:[14,12,14,10,18,10],level:10,progression:{xp:85000,mode:'xp',subclass:'Life Domain',hpMax:73}},true);
 subclassUI.catalog=catalogue;
 const oldSubSummary=subclassUI.summary;subclassUI.summary=c=>{const r=C.find(x=>x.id===c.progression?.subclass);return r?.source==='Varnhal'?'<section class="species-summary"><h3>'+esc(r.name)+'</h3><p>'+esc(r.concept)+'</p><p class="muted">Özgün mekanik taslağı; otomasyon henüz tamamlanmadı.</p></section>':oldSubSummary(c)};
 subclassUI.open=(c,example=false)=>mixed(c)||!Subclasses.current(c)||C.some(x=>x.id===c.progression?.subclass&&x.source==='Varnhal'&&x.id.startsWith('v-'))?open(c,example):oldSubOpen(c,example);
 rollSheet=(c,example=false,...args)=>advanced(c)?openMixedCombat(c,example,open):oldRoll(c,example,...args);
 spellLab=c=>advanced(c)?openMixedCombat(c,false,open):oldLab(c);
 classActionUI.open=(c,example=false)=>advanced(c)?openMixedCombat(c,example,open):oldActions(c,example);
 // The old library summary calls single-class helpers; use an explicit mixed summary instead.
 const oldSheet=sheet;sheet=c=>advanced(c)?'<h3>'+esc(c.name)+'</h3>'+progressionUI.summary(c)+'<p>Azami SP '+hp(c)+' · Çoklu sınıf kâğıdını açarak sınıf dağılımını incele.</p>':oldSheet(c);
 // The existing narrative campaign continues to use the shared ability scores and total proficiency.
 // Secondary training and skill grants are not yet applied; the mixed dashboard states that limitation.
 return {open,dashboard,catalogue};
}

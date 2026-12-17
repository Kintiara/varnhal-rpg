'use strict';
function openOathUI(c,example=false,back){
 const cv=()=>({...c,level:Progression.level(c)});let msg='';
 function render(){const o=OathRules.read(cv());if(!o)return back(c,example);
 const reasons=OathRules.vows[o.id]?.rules||[];
 app.innerHTML='<div class="eyebrow">Dev.12.10 · Yemin atölyesi</div><h2>'+esc(c.name)+' — '+esc(o.name||'Yemin seçilmedi')+'</h2><p>Paladin seviyesi '+Multiclass.classLevel(cv(),'Paladin')+' · '+({intact:'Yemin sağlam',broken:'Yemin ihlal edildi',fallen:'Yeminbozan'}[o.status])+'</p><button id="oBack">Karakter gelişimi</button><section class="panel"><h3>Yemin ve hikâye kararları</h3><p>Her kampanyada geçerli: yemin ilkeleri rehberdir; ihlalin niteliğini ve sonucunu ZE belirler. Hiçbir sabit hikâye veya görev zorunlu değildir.</p><label class="checkline"><input type="checkbox" id="oApprove"> ZE kararı onayladı</label>'+
 (o.status==='intact'&&reasons.length?'<p>Örnek yemin ilkeleri: '+reasons.map(x=>esc(x)).join(' · ')+'</p><label>İhlalin açıklaması<textarea id="oReason" maxlength="500"></textarea></label><label class="checkline"><input type="checkbox" id="oLock"> Ev kuralı: ZE geçici olarak Paladin ilahi kanalını kilitlesin</label><button id="oBreak">İhlali kaydet</button>':o.status==='broken'?'<p>'+ (o.channelLocked?'ZE kararıyla ilahi kanal geçici olarak kilitli.':'İlahi kanal otomatik olarak kilitlenmedi.')+' Bir hata tek başına Yeminbozan yapmaz. Pişmanlık, yeni yemin veya bilinçli kopuş ZE ile değerlendirilir.</p>'+ (Multiclass.classLevel(cv(),'Paladin')>=3?'<button id="oFall">ZE onayıyla Yeminbozan yoluna geç</button>':'<p>Yeminbozan yolu için en az 3 Paladin seviyesi gerekir.</p>')+'':'')+
 (o.status!=='intact'?'<label>Pişmanlık / kefaret / ZE kararı<textarea id="oQuest" maxlength="500"></textarea></label><button id="oRestore">Yemini geri kazan</button>'+ (Multiclass.classLevel(cv(),'Paladin')>=3?'<label>Farklı bir yemin seç<select id="oNew">'+selectOptions([['','Seç'],...Object.entries(OathRules.vows).filter(([id])=>id!==o.original).map(([id,v])=>[id,v.name])],'')+'</select></label><button id="oChange">Yeni yemine geç</button>':'')+'':'')+'<p role="status">'+esc(msg)+'</p></section><section class="panel"><h3>Yemin günlüğü</h3>'+o.history.slice().reverse().map(e=>'<p>Seviye '+e.level+' · '+esc(e.detail)+'</p>').join('')+'</section>';
 on('oBack',()=>back(c,example));
 const act=(id,fn)=>{const b=document.getElementById(id);if(b)b.onclick=()=>{const v=cv();if(fn(v,document.getElementById('oApprove').checked)){c.progression=v.progression;msg=example||save()?'Yemin kaydı güncellendi.':'Tarayıcı kaydı başarısız.'}else msg='Koşullar veya ZE onayı eksik.';render()}};
 act('oBreak',(v,a)=>OathRules.violate(v,document.getElementById('oReason').value,a,document.getElementById('oLock').checked));
 act('oFall',(v,a)=>OathRules.fall(v,a));
 act('oRestore',(v,a)=>OathRules.restore(v,document.getElementById('oQuest').value,a));
 act('oChange',(v,a)=>OathRules.change(v,document.getElementById('oNew').value,a));
 }render()
}
function oathExample(){const c={name:'Örnek Paladin',class:'Paladin',level:5,scores:[16,12,14,10,10,16],species:'İnsan',background:'Asker',progression:{subclass:'v-crown',xp:6500},actionState:{hp:35}};openOathUI(c,true,(v,e)=>progressionUI.open(v,e))}

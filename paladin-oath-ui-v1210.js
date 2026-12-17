'use strict';
function openOathUI(c,example=false,back){
 const cv=()=>({...c,level:Progression.level(c)});let msg='';
 function render(){const o=OathRules.read(cv());if(!o)return back(c,example);
 const reasons=OathRules.vows[o.id]?.rules||[];
 app.innerHTML='<div class="eyebrow">Dev.12.10 · Yemin atölyesi</div><h2>'+esc(c.name)+' — '+esc(o.name||'Yemin seçilmedi')+'</h2><p>Paladin seviyesi '+Multiclass.classLevel(cv(),'Paladin')+' · '+({intact:'Yemin sağlam',broken:'Yemin ihlal edildi',fallen:'Kül Yemini'}[o.status])+'</p><button id="oBack">Karakter gelişimi</button><section class="panel"><h3>Yemin ve hikâye kararları</h3><p>Bu atölyede ihlaller Zindan Efendisi onayıyla kaydedilir. Kampanya diyaloglarından otomatik çıkarılmaz.</p><label class="checkline"><input type="checkbox" id="oApprove"> ZE kararı onayladı</label>'+
 (o.status==='intact'&&reasons.length?'<label>Yemin ihlali<select id="oReason">'+selectOptions([['','Seç'],...reasons.map(x=>[x,x])],'')+'</select></label><button id="oBreak">İhlali kaydet</button>':o.status==='broken'?'<p>Yemine özgü ilahi kanal geçici olarak kilitli. Kefaret veya Kül Yemini yolunu seç.</p><button id="oFall">Kül Yemini kabul et</button>':'')+
 (o.status!=='intact'?'<label>Tamamlanan kefaret görevi<textarea id="oQuest" maxlength="500"></textarea></label><button id="oRestore">Yemini geri kazan</button>':'')+'<p role="status">'+esc(msg)+'</p></section><section class="panel"><h3>Yemin günlüğü</h3>'+o.history.slice().reverse().map(e=>'<p>Seviye '+e.level+' · '+esc(e.detail)+'</p>').join('')+'</section>';
 on('oBack',()=>back(c,example));
 const act=(id,fn)=>{const b=document.getElementById(id);if(b)b.onclick=()=>{const v=cv();if(fn(v,document.getElementById('oApprove').checked)){c.progression=v.progression;msg=example||save()?'Yemin kaydı güncellendi.':'Tarayıcı kaydı başarısız.'}else msg='Koşullar veya ZE onayı eksik.';render()}};
 act('oBreak',(v,a)=>OathRules.violate(v,document.getElementById('oReason').value,a));
 act('oFall',(v,a)=>OathRules.fall(v,a));
 act('oRestore',(v,a)=>OathRules.restore(v,document.getElementById('oQuest').value,a));
 }render()
}
function oathExample(){const c={name:'Varnhal Yemin Şövalyesi',class:'Paladin',level:5,scores:[16,12,14,10,10,16],species:'İnsan',background:'Asker',progression:{subclass:'v-crown',xp:6500},actionState:{hp:35}};openOathUI(c,true,(v,e)=>progressionUI.open(v,e))}

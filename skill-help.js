'use strict';
// Original Turkish usage guidance for the 18 standard skills.
const SkillHelp=(()=>{
const data={
'Akrobasi':['Acrobatics','Çeviklik','Dengeyi korumak, dar veya kaygan yüzeylerde hareket etmek ve çeviklik isteyen akrobatik hareketler yapmak.','İnce bir kirişten geçmek; buz üzerinde ayakta kalmak.'],
'Hayvan İdaresi':['Animal Handling','Bilgelik','Hayvanı sakinleştirmek, davranışını anlamak ve yönlendirmek.','Ürkmüş bir atı yatıştırmak; huysuz bir bineği kontrol etmek.'],
'Gizem':['Arcana','Zekâ','Büyü, büyülü eşyalar, gizemli semboller ve diğer varoluş düzlemleri hakkındaki bilgiyi hatırlamak.','Bir rünün ne anlama geldiğini araştırmak; büyülü bir olayı tanımak.'],
'Atletizm':['Athletics','Kuvvet','Zorlu tırmanış, güçlü akıntıda yüzme veya olağan sınırlarını aşan fiziksel çaba gerektiren hareketler.','Kayalık bir duvara tırmanmak; akıntıya karşı yüzmek.'],
'Aldatma':['Deception','Karizma','Gerçeği gizlemek veya birini yanıltıcı sözler ve davranışlarla inandırmak.','Sahte kimlik hikâyesi anlatmak; bir niyeti saklamak.'],
'Tarih':['History','Zekâ','Geçmiş olaylar, kişiler, krallıklar, savaşlar ve eski uygarlıklar hakkında bilgi hatırlamak.','Bir harabenin dönemini veya eski bir hükümdarı tanımak.'],
'Sezgi':['Insight','Bilgelik','Birinin niyetini, duygusunu ve davranışının altında yatan olası nedeni anlamak.','Bir tüccarın huzursuzluğunu fark etmek; verilen sözün samimiyetini değerlendirmek.'],
'Gözdağı':['Intimidation','Karizma','Tehdit, sert tavır veya korkutucu bir varlıkla birini etkilemek.','Bir muhafızı geri çekilmeye ikna etmek için otoriter davranmak.'],
'Araştırma':['Investigation','Zekâ','İpuçlarını birleştirmek, ayrıntılardan çıkarım yapmak ve bir düzeneğin nasıl çalıştığını anlamak.','Bir odadaki izlerden ne yaşandığını çıkarmak; gizli bölmenin mekanizmasını çözmek.'],
'Tıp':['Medicine','Bilgelik','Yaraları, hastalık belirtilerini ve fiziksel durumları değerlendirmek; gerekli durumlarda ilk yardım uygulamak.','Bilinçsiz birinin durumunu değerlendirmek; bir hastalığın belirtilerini tanımak.'],
'Doğa':['Nature','Zekâ','Bitkiler, hayvanlar, arazi ve doğal olaylar hakkında bilgi hatırlamak.','Bir bitkiyi tanımak; doğal bir oluşumun kökenini anlamak.'],
'Algı':['Perception','Bilgelik','Görme, işitme ve diğer duyularla çevredeki ayrıntıları veya tehlikeleri fark etmek.','Çalılıkların arasındaki hareketi duymak; gizlenen bir varlığı fark etmek.'],
'Performans':['Performance','Karizma','Müzik, oyunculuk, dans veya hikâye anlatımıyla bir izleyiciyi eğlendirmek ya da etkilemek.','Handa bir şarkı söylemek; sahnede rol yapmak.'],
'İkna':['Persuasion','Karizma','Nezaket, mantık veya güven oluşturarak birinin fikrini ya da davranışını etkilemek.','Bir tüccarla pazarlık etmek; muhafızdan geçiş izni istemek.'],
'Din':['Religion','Zekâ','Tanrılar, dini gelenekler, kutsal semboller ve ilahi öğretiler hakkında bilgi hatırlamak.','Bir tapınağın hangi inanca ait olduğunu anlamak.'],
'El Çabukluğu':['Sleight of Hand','Çeviklik','Hassas el hareketleriyle küçük nesneleri gizlice veya ustalıkla kullanmak.','Küçük bir nesneyi fark ettirmeden almak; el hilesi yapmak.'],
'Gizlilik':['Stealth','Çeviklik','Görülmeden veya duyulmadan hareket etmek ve uygun koşullarda saklanmak.','Bir nöbetçinin arkasından sessizce geçmek.'],
'Hayatta Kalma':['Survival','Bilgelik','Doğada yol bulmak, iz sürmek, yiyecek aramak ve çevresel tehlikelerden kaçınmak.','Ormanda iz takip etmek; güvenli bir kamp alanı seçmek.']
};
let timer=null,tip=null,anchor=null,pinned=false;
function hide(force=false){clearTimeout(timer);timer=null;if(pinned&&!force)return;pinned=false;if(anchor){anchor.removeAttribute('aria-describedby');anchor=null}if(tip)tip.hidden=true}
function show(el,skill,pin=false){const d=data[skill];if(!d||!el.isConnected)return;hide(true);anchor=el;pinned=pin;if(!tip){tip=document.createElement('aside');tip.className='rs-tooltip';tip.id='rsSkillTip';tip.setAttribute('role','tooltip');document.body.appendChild(tip)}tip.replaceChildren();const title=document.createElement('strong');title.textContent=skill+' · '+d[1];const en=document.createElement('small');en.textContent=d[0];const p=document.createElement('p');p.textContent=d[2];const ex=document.createElement('p');ex.className='rs-example';ex.textContent='Örnek: '+d[3];const note=document.createElement('small');note.textContent='Atış gerekip gerekmediğine ve zorluk derecesine ZE karar verir.';tip.append(title,en,p,ex,note);tip.hidden=false;el.setAttribute('aria-describedby',tip.id);const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+'px';tip.style.top=Math.max(8,Math.min(innerHeight-h-8,r.bottom+8+h>innerHeight?r.top-h-8:r.bottom+8))+'px'}
function bind(root){hide(true);root.querySelectorAll('[data-skill-help]').forEach(el=>{let skill=el.dataset.skillHelp;el.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;hide(true);timer=setTimeout(()=>show(el,skill),1200)});el.addEventListener('pointerleave',()=>hide());el.addEventListener('focus',()=>{hide(true);timer=setTimeout(()=>show(el,skill),1200)});el.addEventListener('blur',()=>hide());});root.querySelectorAll('[data-skill-info]').forEach(el=>el.addEventListener('click',e=>{e.stopPropagation();if(pinned&&anchor===el){hide(true);return}show(el,el.dataset.skillInfo,true)}))}
document.addEventListener('pointerdown',e=>{if(tip&&!tip.hidden&&!tip.contains(e.target)&&!e.target.closest('[data-skill-info]'))hide(true)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide(true)});
window.addEventListener('scroll',()=>hide(true),true);window.addEventListener('resize',()=>hide(true));
return {data,bind,hide};
})();

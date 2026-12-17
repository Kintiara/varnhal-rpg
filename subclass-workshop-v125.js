'use strict';
// Original short gameplay labels; not a substitute for PHB rules.
// Numeric rules implemented separately and marked partial.
const SubclassWorkshop=(()=>{
const focus={
'Berserker':'Öfke ve yakın dövüş','Path of the Wild Heart':'Hayvan temalı öfke ve savunma','Path of the World Tree':'Alan kontrolü ve müttefik koruma','Path of the Zealot':'İlahi güç ve dayanıklılık',
'College of Lore':'Beceri ve büyü çeşitliliği','College of Dance':'Hareket ve çevik dövüş','College of Glamour':'Cazibe ve müttefik desteği','College of Valor':'Silah ve büyüyü birleştirme',
'Life Domain':'İyileştirme','Light Domain':'Işık ve alan hasarı','Trickery Domain':'Yanılsama ve gizlilik','War Domain':'Silahlı ilahi savaş',
'Circle of the Land':'Doğa büyüleri','Circle of the Moon':'Hayvan biçiminde savaş','Circle of the Sea':'Deniz ve fırtına','Circle of the Stars':'Yıldız temalı büyüler',
'Champion':'Kritik ve atletizm','Battle Master':'Taktik manevralar','Eldritch Knight':'Silah ve gizemli büyü','Psi Warrior':'Zihin gücü ve savunma',
'Warrior of the Open Hand':'Silahsız dövüş ve kontrol','Warrior of Mercy':'Şifa ve zarar verme','Warrior of Shadow':'Gölge ve gizlilik','Warrior of the Elements':'Elemental dövüş',
'Oath of Devotion':'Koruma ve kutsal savaş','Oath of Glory':'Kahramanlık ve atletizm','Oath of the Ancients':'Doğa ve koruma','Oath of Vengeance':'Tek hedef takibi',
'Hunter':'Av ve silahlı saldırı','Beast Master':'Hayvan yoldaş','Fey Wanderer':'Peri büyüsü ve sosyal etkileşim','Gloom Stalker':'Karanlıkta av',
'Thief':'Çeviklik ve eşya kullanımı','Arcane Trickster':'Gizlilik ve gizemli büyü','Assassin':'İlk tur ve sinsi saldırı','Soulknife':'Psişik bıçaklar ve beceriler',
'Draconic Sorcery':'Ejderha gücü','Aberrant Sorcery':'Zihin ve telepati','Clockwork Sorcery':'Düzen ve savunma','Wild Magic Sorcery':'Öngörülemez büyü',
'Fiend Patron':'İblis gücü ve hayatta kalma','Archfey Patron':'Peri büyüsü ve ışınlanma','Celestial Patron':'Semavi şifa','Great Old One Patron':'Telepati ve zihin büyüsü',
'Evoker':'Doğrudan büyü hasarı','Abjurer':'Büyüsel savunma','Diviner':'Kehanet ve zar yönetimi','Illusionist':'Yanılsama ve algı'
};
const plans={
'Path of the Wild Heart':['Öfke seçimi','Hayvan yönü','Doğayla iletişim','İleri öfke etkisi'],
'Path of the World Tree':['Koruyucu öfke','Konum kontrolü','Uzanma ve erişim','İleri hareket'],
'Path of the Zealot':['İlahi hasar','Koruyucu kaynak','Müttefik desteği','İleri dayanıklılık'],
'College of Dance':['Zırhsız savunma ve hareket','Dans desteği','İleri savunma'],
'College of Glamour':['Cazibe ve destek','Kontrol büyüsü','İleri cazibe'],
'College of Valor':['Silah eğitimi ve ilham','Ek saldırı','Savaşta büyü'],
'Light Domain':['Işık büyüleri ve savunma','Işık etkileri','İleri ışık gücü'],
'Trickery Domain':['Yanılsama ve gizlilik','Hareket ve yanılsama','İleri kopya kontrolü'],
'War Domain':['Silah ve ilahi kanal','Savaş desteği','İleri savunma'],
'Circle of the Moon':['Dönüşüm profilleri','Dönüşüm saldırıları','Hareket ve büyü','İleri dönüşüm'],
'Circle of the Sea':['Deniz aurası','Yüzme ve direnç','Fırtına hareketi','Müttefik aura'],
'Circle of the Stars':['Yıldız biçimleri','Kehanet desteği','Biçim güçlendirme','İleri savunma'],
'Battle Master':['Manevra seçimi ve üstünlük zarları','Ek manevralar','Zar büyütme','Kaynak yenileme','Üstün zar'],
'Eldritch Knight':['Büyü hakkı ve silah bağı','Silah-büyü eylemleri','İsabet sonrası büyü','Konum değiştirme','İleri savaş büyüsü'],
'Psi Warrior':['Psişik kaynak','Hareket ve kontrol','Zihinsel savunma','Koruma','İleri psişik güç'],
'Warrior of Mercy':['Şifa ve zarar','Durum yönetimi','İleri dövüş tekniği','İleri şifa'],
'Warrior of Shadow':['Gölge büyüsü','Gölge hareketi','İleri hareket','İleri gizlilik'],
'Warrior of the Elements':['Elemental erişim','Alan etkisi','Hareket','İleri element savunması'],
'Oath of Glory':['İlahi kanal ve atletizm','Hız aurası','Tepki savunması','İleri kahramanlık'],
'Oath of the Ancients':['Doğa kontrolü','Koruma aurası','Dayanıklılık','İleri doğa gücü'],
'Oath of Vengeance':['Av hedefi','Takip ve hareket','Tepki saldırısı','İleri intikam'],
'Beast Master':['Yoldaş profili','Yoldaş eylemleri','Ek saldırı','İleri yoldaş büyüleri'],
'Fey Wanderer':['Peri etkileri ve sosyal beceri','Cazibe/korku tepkisi','Peri çağırma','İleri ışınlanma'],
'Gloom Stalker':['İnisiyatif ve karanlık','Zihinsel savunma','İleri saldırı','Gölge savunması'],
'Arcane Trickster':['Büyü hakları ve büyü eli','Gizli büyü','Büyü eli desteği','İleri büyü savunması'],
'Assassin':['İnisiyatif ve ilk tur','Sızma','Zehirli saldırı','İleri suikast'],
'Soulknife':['Psişik kaynak ve bıçak','Psişik hareket','Kontrol','İleri bıçak'],
'Aberrant Sorcery':['Telepati ve ek büyüler','Psişik büyü','Dönüşüm','Alan etkisi'],
'Clockwork Sorcery':['Denge ve ek büyüler','Koruyucu kaynak','Zar kontrolü','İleri düzen'],
'Wild Magic Sorcery':['Rastgele büyü olayları','Zar değiştirme','Dalga kontrolü','İleri rastgele etki'],
'Archfey Patron':['Işınlanma kaynakları','Tepki hareketi','Zihinsel savunma','İleri peri büyüsü'],
'Celestial Patron':['Şifa havuzu','Işınım desteği','Geçici SP','İleri şifa'],
'Great Old One Patron':['Telepati ve zihin büyüsü','Zihinsel saldırı savunması','Zihinsel koruma','İleri kontrol'],
'Abjurer':['Büyüsel koruma','Müttefik koruma','Büyü bozma','İleri direnç'],
'Diviner':['Kehanet zarları','Kehanet kaynakları','Algı','Ek kehanet zarı'],
'Illusionist':['Yanılsama büyüleri','Gelişmiş yanılsama','Savunma','İleri yanılsama']
};
const implemented={
'Battle Master':'Üstünlük zarlarının sayısı, boyutu, fiziksel atışı ve dinlenme yenilemesi.',
'Diviner':'Uzun dinlenmede fiziksel kehanet zarları ve kullanım takibi; zar değiştirme kararı ZE onaylı.',
'College of Dance':'Zırhsız ve kalkansız ZS hesabı.',
'Assassin':'İnisiyatif avantajı.',
'Gloom Stalker':'Bilgelik değiştiricisinin inisiyatife eklenmesi.',
'Eldritch Knight':'Seviye 3–20 büyü hakları, Zekâ ile büyü, Wizard listesinden seçim.',
'Arcane Trickster':'Seviye 3–20 büyü hakları, Zekâ ile büyü, Wizard listesinden seçim.'
};
function third(c){return (c.level||1)>=3&&((c.class==='Fighter'&&c.progression?.subclass==='Eldritch Knight')||(c.class==='Rogue'&&c.progression?.subclass==='Arcane Trickster'))}
function thirdSlots(l){return l<3?[]:l===3?[2]:l<7?[3]:l<10?[4,2]:l<13?[4,3]:l<16?[4,3,2]:l<19?[4,3,3]:[4,3,3,1]}
function thirdPrepared(l){return [0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13][Math.max(0,Math.min(19,l-1))]}
function is(c,id,n=3){return (c.level||1)>=n&&c.progression?.subclass===id}
function dice(c){if(is(c,'Battle Master'))return {max:c.level>=15?6:c.level>=7?5:4,die:c.level>=18?12:c.level>=10?10:8};return null}
function state(c,old){const pool=dice(c);return {masterUsed:pool?Math.max(0,Math.min(pool.max,Math.trunc(Number(old?.masterUsed)||0))):0,portent:is(c,'Diviner')&&Array.isArray(old?.portent)?old.portent.filter(v=>Number.isInteger(v)&&v>=1&&v<=20).slice(0,c.level>=14?3:2):[],portentReady:is(c,'Diviner')&&old?.portentReady===true}}
function rest(c,x,long){if(dice(c))x.masterUsed=0;if(long){x.portent=[];x.portentReady=false}return x}
return {focus,plans,implemented,third,thirdSlots,thirdPrepared,is,dice,state,rest};
})();
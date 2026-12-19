'use strict';
// Curated SRD 5.2.1 spells; original Turkish summaries, CC BY 4.0.
// Registers higher-level spells in the existing catalogue.
const AdvancedMagic=(()=>{
const rows=[
["Alarm","Alarm tılsımı",1,"Ranger Wizard","30 ft","1 dakika","8 saat","ZE belirlenen kapı, pencere ya da küçük alana yaklaşmayı bildiren alarmı kaydeder.",{"ritual":true}],
["Comprehend Languages","Dilleri anla",1,"Bard Sorcerer Warlock Wizard","Kendin","Eylem","1 saat","Duyulan, işaret edilen ve dokunulan yazılı dilin gerçek anlamını kavrama; şifre çözmez.",{"ritual":true}],
["Identify","Tanımla",1,"Bard Wizard","Temas","1 dakika","Anlık","Eşyanın büyüsel işlevi, uyumlanması ve şarjı veya canlı üzerindeki büyüler; 100 altınlık inci.",{"ritual":true,"material":true}],
["Detect Poison and Disease","Zehir ve büyülü hastalığı algıla",1,"Cleric Druid Paladin Ranger","Kendin","Eylem","10 dakika","Yakın zehirlerin ve büyülü bulaşıcı etkilerin farkına varma.",{"ritual":true,"conc":true}],
["Purify Food and Drink","Yiyecek ve içeceği arındır",1,"Cleric Druid Paladin","10 ft","Eylem","Anlık","Seçilen küçük alandaki sıradan yiyecek ve içeceği zehir ve çürümeden arındırır.",{"ritual":true}],
["Augury","Kehanet işareti",2,"Cleric Druid Wizard","Kendin","1 dakika","Anlık","Yakın gelecekteki eyleme dair ZE işareti; 25 altın değerinde kehanet araçları. Uzun dinlenmeden önce tekrar kullanım riski ZE yönetiminde.",{"ritual":true,"material":true}],
["Darkvision","Karanlık görüşü",2,"Druid Ranger Sorcerer Wizard","Temas","Eylem","8 saat","İstekli hedefe 150 ft karanlık görüşü.",{}],
["Locate Object","Nesne bul",2,"Bard Cleric Druid Paladin Ranger Wizard","Kendin","Eylem","10 dakika","Bilinen nesnenin yakın çevrede yönünü sezme; kurşun engeli ZE tarafından değerlendirilir.",{"conc":true}],
["See Invisibility","Görünmezi gör",2,"Bard Sorcerer Wizard","Kendin","Eylem","1 saat","Görünmez varlık ve nesneleri görme; ruhsal düzleme bakma.",{}],
["Clairvoyance","Uzaktan algıla",3,"Bard Cleric Sorcerer Wizard","1 mil","10 dakika","10 dakika","Tanıdık veya açıkça tarif edilen konuma algı duyargası; 100 altınlık odak.",{"conc":true,"material":true}],
["Nondetection","Algılamadan saklan",3,"Bard Ranger Wizard","Temas","Eylem","8 saat","Hedefi kehanet büyülerinden gizler; 25 altın değerinde elmas tozu tüketilir.",{"material":true}],
["Speak with Dead","Ölülerle konuş",3,"Bard Cleric Wizard","10 ft","Eylem","10 dakika","Uygun cesede beş soru; geçerli hedefi ve yanıtları ZE yönetir.",{}],
["Speak with Plants","Bitkilerle konuş",3,"Bard Druid Ranger","Kendin","Eylem","10 dakika","Yakındaki bitkilerle konuşma ve bitki örtüsüne sınırlı etki.",{}],
["Sending","Uzak mesaj",3,"Bard Cleric Wizard","Sınırsız","Eylem","Anlık","25 sözcüklük mesaj ve kısa cevap; düzlem ve engellenme koşullarını ZE doğrular.",{}],
["Tongues","Diller",3,"Bard Cleric Sorcerer Warlock Wizard","Temas","Eylem","1 saat","Hedef konuşulan veya işaret edilen dilleri anlaşılır biçimde kullanır.",{}],
["Water Breathing","Suda nefes",3,"Druid Ranger Sorcerer Wizard","30 ft","Eylem","24 saat","On istekli canlıya su altında nefes almayı sağlar.",{"ritual":true}],
["Water Walk","Su üzerinde yürü",3,"Cleric Druid Ranger Sorcerer","30 ft","Eylem","1 saat","On istekli canlıya sıvı yüzeyinde ilerleme yetisi; çevre tehlikeleri ZE yönetiminde.",{"ritual":true}],
["Divination","İlahi danışma",4,"Cleric Druid Wizard","Kendin","Eylem","Anlık","Yedi gün içindeki belirli olay için ZE yanıtı; 25 altınlık tütsü tüketilir. Tekrar kullanım riski ZE yönetiminde.",{"ritual":true,"material":true}],
["Scrying","Gözetleme büyüsü",5,"Bard Cleric Druid Warlock Wizard","Kendin","10 dakika","10 dakika","Aynı düzlemde uygun hedefi veya konumu algılama; kurtulma ve hedef bilgisi ZE kontrolünde; 1000 altınlık odak.",{"conc":true,"material":true}],
["True Seeing","Gerçeği gör",6,"Bard Cleric Sorcerer Warlock Wizard","Temas","Eylem","1 saat","İstekli hedefe 120 ft gerçek görüş; 25 altın değerinde mantar tozu tüketilir.",{"material":true}],
['Invisibility','Görünmezlik',2,'Bard Sorcerer Warlock Wizard','Temas','Eylem','1 saat','Konsantrasyon; hedef saldırı atışı yaptığında, hasar verdiğinde veya büyü kullandığında kendi görünmezliği biter. Üst derece ek hedef.',{conc:true,condition:'Görünmez',benefit:true}],
['Mass Healing Word','Toplu iyileştirici söz',3,'Bard Cleric','60 ft','Bonus eylem','Anlık','60 ft içinde görülen en çok altı canlıya ortak 2Z4 + büyü değiştiricisi şifa; üst derece +1Z4.',{heal:true,dice:[2,4],up:1,multiHeal:true}],
['Flame Strike','Alev sütunu',5,'Cleric','60 ft','Eylem','Anlık','10 ft yarıçap, 40 ft yükseklik; Çeviklik kurtulması; 5Z6 ateş ve 5Z6 ışınım, başarıda yarısı. Üst derece her türe +1Z6.',{save:1,half:true,dice:[5,6],damage:'Ateş',up:1,secondDice:[5,6],secondUp:1,secondDamage:'Işınım',area:'Silindir · 10 ft yarıçap'}],

['Hold Person','Kişiyi tut',2,'Bard Cleric Druid Sorcerer Warlock Wizard','60 ft','Eylem','1 dakika','İnsansı hedef; Bilgelik kurtulması. Başarısızsa felç; tur sonunda tekrar kurtulma.',{save:4,conc:true,condition:'Felçli',repeatSave:4}],
['Scorching Ray','Yakıcı ışın',2,'Sorcerer Wizard','120 ft','Eylem','Anlık','Üç ışın; her biri ayrı saldırı ve 2Z6 ateş hasarı.',{attack:true,dice:[2,6],damage:'Ateş',rays:3,raysUp:1}],
['Shatter','Parçala',2,'Bard Sorcerer Warlock Wizard','60 ft','Eylem','Anlık','10 ft yarıçaplı küre; Dayanıklılık kurtulması, başarıda yarım hasar.',{save:2,half:true,dice:[3,8],damage:'Gök gürültüsü',up:1,area:'Küre · 10 ft yarıçap'}],
['Blindness/Deafness','Körlük / sağırlık',2,'Bard Cleric Sorcerer Wizard','120 ft','Eylem','1 dakika','Dayanıklılık kurtulması; körlük veya sağırlık seç; tur sonunda yeniden kurtulma.',{save:2,condition:'Kör',repeatSave:2}],
['Misty Step','Sisli adım',2,'Sorcerer Warlock Wizard','Kendin','Bonus eylem','Anlık','Görülen boş zemin karesine 30 ft ışınlanma.',{}],
['Lesser Restoration','Küçük onarım',2,'Bard Cleric Druid Paladin Ranger','Temas','Bonus eylem','Anlık','Körlük, sağırlık, felç veya zehirlenmeden birini sona erdirir.',{cleanse:['Kör','Sağır','Felçli','Zehirlenmiş']}],
['Fireball','Ateş topu',3,'Sorcerer Wizard','150 ft','Eylem','Anlık','20 ft yarıçaplı küre; Çeviklik kurtulması, başarıda yarım hasar.',{save:1,half:true,dice:[8,6],damage:'Ateş',up:1,area:'Küre · 20 ft yarıçap'}],
['Lightning Bolt','Yıldırım hattı',3,'Sorcerer Wizard','Kendin','Eylem','Anlık','100 ft uzunluğunda, 5 ft genişliğinde hat; Çeviklik kurtulması.',{save:1,half:true,dice:[8,6],damage:'Yıldırım',up:1,area:'Hat · 100 × 5 ft'}],
['Fear','Korku',3,'Bard Sorcerer Warlock Wizard','Kendin','Eylem','1 dakika','30 ft koni; Bilgelik kurtulması; korku ve kaçış. Görüş kaybı sonrası kurtulma ZE onaylı.',{save:4,conc:true,condition:'Korkmuş',area:'Koni · 30 ft'}],
['Fly','Uçuş',3,'Sorcerer Warlock Wizard','Temas','Eylem','10 dakika','60 ft uçuş hızı; konsantrasyon sona ererse düşme riski.',{conc:true}],
['Blight','Çürüme',4,'Druid Sorcerer Warlock Wizard','30 ft','Eylem','Anlık','Dayanıklılık kurtulması; başarıda yarım nekrotik hasar. Bitki özel kuralları ZE yönetiminde.',{save:2,half:true,dice:[8,8],damage:'Nekrotik',up:1}],
['Ice Storm','Buz fırtınası',4,'Druid Sorcerer Wizard','300 ft','Eylem','Anlık','20 ft yarıçap, 40 ft yüksekliğinde silindir; ezici ve soğuk hasar; zor arazi.',{save:1,half:true,dice:[2,8],damage:'Ezici',up:1,secondDice:[4,6],secondDamage:'Soğuk',area:'Silindir · 20 ft yarıçap'}],
['Greater Invisibility','Üstün görünmezlik',4,'Bard Sorcerer Wizard','Temas','Eylem','1 dakika','Hedef konsantrasyon boyunca görünmez.',{conc:true,condition:'Görünmez',benefit:true}],
['Cone of Cold','Soğuk konisi',5,'Druid Sorcerer Wizard','Kendin','Eylem','Anlık','60 ft koni; Dayanıklılık kurtulması; başarıda yarım hasar.',{save:2,half:true,dice:[8,8],damage:'Soğuk',up:1,area:'Koni · 60 ft'}],
['Hold Monster','Canavarı tut',5,'Bard Sorcerer Warlock Wizard','90 ft','Eylem','1 dakika','Bilgelik kurtulması; felç ve her tur sonunda tekrar kurtulma.',{save:4,conc:true,condition:'Felçli',repeatSave:4}],
['Mass Cure Wounds','Toplu yara iyileştirme',5,'Bard Cleric Druid','60 ft','Eylem','Anlık','30 ft küre içinde seçilen en çok altı hedef; 5Z8 + büyü değiştiricisi.',{heal:true,dice:[5,8],up:1,area:'Küre · 30 ft yarıçap; en çok 6 hedef'}],
['Disintegrate','Parçacıklarına ayır',6,'Sorcerer Wizard','60 ft','Eylem','Anlık','Çeviklik kurtulması; başarısızlıkta 10Z6+40 kuvvet hasarı. Yok olma koşulu ZE onaylı.',{save:1,dice:[10,6],flat:40,up:3,damage:'Kuvvet'}],
['Heal','Şifa',6,'Cleric Druid','60 ft','Eylem','Anlık','70 SP iyileştirir; üst hak başına 10 SP. Bazı durumları kaldırır.',{fixedHeal:70,healUp:10,cleanse:['Kör','Sağır','Zehirlenmiş']}],
['Chain Lightning','Zincir yıldırım',6,'Sorcerer Wizard','150 ft','Eylem','Anlık','Birincil ve yakın ek hedeflere Çeviklik kurtulması; 10Z8 yıldırım.',{save:1,half:true,dice:[10,8],damage:'Yıldırım',area:'Birincil + 3 yakın hedef'}],
['Finger of Death','Ölüm parmağı',7,'Sorcerer Warlock Wizard','60 ft','Eylem','Anlık','Dayanıklılık kurtulması; 7Z8+30 nekrotik hasar, başarıda yarısı.',{save:2,half:true,dice:[7,8],flat:30,damage:'Nekrotik'}],
['Teleport','Işınlanma',7,'Bard Sorcerer Wizard','10 ft','Eylem','Anlık','Grubu bilinen konuma taşır; hedef konum ve sapma tablosu ZE yönetiminde.',{}],
['Sunburst','Güneş patlaması',8,'Cleric Druid Sorcerer Wizard','150 ft','Eylem','Anlık','60 ft yarıçaplı küre; Dayanıklılık kurtulması, başarısızlıkta körlük.',{save:2,half:true,dice:[12,6],damage:'Işınım',condition:'Kör',repeatSave:2,area:'Küre · 60 ft yarıçap'}],
['Dominate Monster','Canavara hükmet',8,'Bard Sorcerer Warlock Wizard','60 ft','Eylem','1 saat','Bilgelik kurtulması; büyülenme. Kontrol ve hasar sonrası kurtulma ZE yönetiminde.',{save:4,conc:true,condition:'Büyülenmiş'}],
['Meteor Swarm','Meteor yağmuru',9,'Sorcerer Wizard','1 mil','Eylem','Anlık','Dört 40 ft yarıçaplı küre; Çeviklik kurtulması; ateş ve ezici hasar.',{save:1,half:true,dice:[20,6],damage:'Ateş',secondDice:[20,6],secondDamage:'Ezici',area:'4 × küre · 40 ft yarıçap'}],
['Power Word Heal','Kudret sözü: şifa',9,'Bard Cleric','60 ft','Eylem','Anlık','Hedefin bütün canını yeniler; belirli durumları kaldırır.',{fullHeal:true,cleanse:['Büyülenmiş','Korkmuş','Felçli','Sersemlemiş']}]
];
function register(spell){for(const r of rows)spell(...r)}
const maxPrepared={Wizard:[4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25],Cleric:[4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25],Druid:[4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25]};
function limit(c){return typeof SpellPreparation!=='undefined'?SpellPreparation.capacity(c).prepared||null:maxPrepared[c.class]?.[Math.max(0,Math.min(19,(c.level||1)-1))]??null}
return {register,limit,rows};
})();
'use strict';
// Level roadmap: linked = partial mechanics, manual = GM-managed, tactics = combat workshop rules.
const LevelFeatureData=[
 {
  "id": "Berserker:3",
  "sub": "Berserker",
  "cl": "Barbarian",
  "level": 3,
  "name": "Çılgınlık",
  "rule": [
   "tactics"
  ],
  "note": "Öfke ve pervasızlıkla ilk başarılı Kuvvet saldırısına (silahsız dahil) öfke bonusu kadar Z6; kritik çift zar; bir kez/tur.",
  "source": "SRD"
 },
 {
  "id": "Berserker:6",
  "sub": "Berserker",
  "cl": "Barbarian",
  "level": 6,
  "name": "Zihinsiz Öfke",
  "rule": [
   "tactics"
  ],
  "note": "Öfke başında ve sürerken korku/büyülenmeyi temizler ve bu durumları yok sayar.",
  "source": "SRD"
 },
 {
  "id": "Berserker:10",
  "sub": "Berserker",
  "cl": "Barbarian",
  "level": 10,
  "name": "Misilleme",
  "rule": [
   "tactics"
  ],
  "note": "5 ft içindeki hedef hasar verdiğinde ortak reaksiyon hakkıyla yakın silah veya silahsız misilleme. ZE mesafeyi ve kaynağı onaylar.",
  "source": "SRD"
 },
 {
  "id": "Berserker:14",
  "sub": "Berserker",
  "cl": "Barbarian",
  "level": 14,
  "name": "Yıldırıcı Varlık",
  "rule": [
   "tactics"
  ],
  "note": "30 ft alan; seçilen canlı hedeflere ayrı Bilgelik kurtulması. 10 tur korku, tekrar kurtulma, haritada kaynağa yaklaşamama; ilk kullanım ücretsiz, yenileme öfke hakkı.",
  "source": "SRD"
 },
 {
  "id": "v-beast:3",
  "sub": "v-beast",
  "cl": "Barbarian",
  "level": 3,
  "name": "Hayvan Biçimleri",
  "rule": [
   "tactics"
  ],
  "note": "Her öfkede kurt (turda bir Z4), ayı (sınıf seviyesi + Dayanıklılık geçici SP) veya şahin (+10 ft gerçek hareket).",
  "source": "Varnhal"
 },
 {
  "id": "v-beast:6",
  "sub": "v-beast",
  "cl": "Barbarian",
  "level": 6,
  "name": "Yaban Duyuları",
  "rule": [
   "check",
   "2"
  ],
  "note": "Algı ve hayatta kalma kontrolünde +2; ZE uygunluğu onaylar.",
  "source": "Varnhal"
 },
 {
  "id": "v-beast:10",
  "sub": "v-beast",
  "cl": "Barbarian",
  "level": 10,
  "name": "Sürü Muhafızı",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle ilk saldırı hasarını 8 azalt; kısa dinlenmede yenilenir.",
  "source": "Varnhal"
 },
 {
  "id": "v-beast:14",
  "sub": "v-beast",
  "cl": "Barbarian",
  "level": 14,
  "name": "Bozkırın Kalbi",
  "rule": [
   "temp",
   "14",
   "l"
  ],
  "note": "Bonus eylemle 14 geçici SP; uzun dinlenmede yenilenir.",
  "source": "Varnhal"
 },
 {
  "id": "v-chaos:3",
  "sub": "v-chaos",
  "cl": "Barbarian",
  "level": 3,
  "name": "Rün Dalgalanması",
  "rule": [
   "tactics"
  ],
  "note": "Öfke başında fiziksel Z6: hız, siper, itme (harita/engel), geçici SP, ek kuvvet zarı, şifa. Kaynak/tur sınırları otomatik.",
  "source": "Varnhal"
 },
 {
  "id": "v-chaos:6",
  "sub": "v-chaos",
  "cl": "Barbarian",
  "level": 6,
  "name": "Rün Zırhı",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki saldırı hasarını 6 azalt.",
  "source": "Varnhal"
 },
 {
  "id": "v-chaos:10",
  "sub": "v-chaos",
  "cl": "Barbarian",
  "level": 10,
  "name": "Kırılma Dalgası",
  "rule": [
   "blast",
   "3",
   "6",
   "2",
   "İtildi",
   "l"
  ],
  "note": "Eylem; Dayanıklılık kurtulması, 3Z6 kuvvet hasarı ve başarısızlıkta itme.",
  "source": "Varnhal"
 },
 {
  "id": "v-chaos:14",
  "sub": "v-chaos",
  "cl": "Barbarian",
  "level": 14,
  "name": "Taşan Rün",
  "rule": [
   "restore",
   "rage",
   "1",
   "l"
  ],
  "note": "Eylemle bir öfke hakkını geri kazan.",
  "source": "Varnhal"
 },
 {
  "id": "v-colossus:3",
  "sub": "v-colossus",
  "cl": "Barbarian",
  "level": 3,
  "name": "Dağ Omuzu",
  "rule": [
   "tactics"
  ],
  "note": "Öfkede 2 kat taşıma kapasitesi, +5 ft erişim; isabet ve başarısız Kuvvet kurtulmasında 10 ft itme, engellerde durur. Turda bir.",
  "source": "Varnhal"
 },
 {
  "id": "v-colossus:6",
  "sub": "v-colossus",
  "cl": "Barbarian",
  "level": 6,
  "name": "Taş Deri",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabetin hasarını 8 azalt.",
  "source": "Varnhal"
 },
 {
  "id": "v-colossus:10",
  "sub": "v-colossus",
  "cl": "Barbarian",
  "level": 10,
  "name": "Dağ Adımı",
  "rule": [
   "tactics"
  ],
  "note": "Öfke sırasında +10 ft hareket, +5 ft yakın erişim; zorlu arazi ve alçak engelleri aşan taktik hareket.",
  "source": "Varnhal"
 },
 {
  "id": "v-colossus:14",
  "sub": "v-colossus",
  "cl": "Barbarian",
  "level": 14,
  "name": "Heyelan Darbesi",
  "rule": [
   "blast",
   "4",
   "6",
   "0",
   "Yere düşmüş",
   "l"
  ],
  "note": "Eylem; Kuvvet kurtulması, 4Z6 ezici hasar ve başarısızlıkta yere düşme.",
  "source": "Varnhal"
 },
 {
  "id": "College of Lore:3",
  "sub": "College of Lore",
  "cl": "Bard",
  "level": 3,
  "name": "Keskin Sözler ve Bilgi",
  "rule": [
   "tactics"
  ],
  "note": "Üç ayrı ek beceri yeterliliği karakter kâğıdına işlenir. Görülen 60 ft hedefin başarılı saldırısı, beceri kontrolü veya hasar zarı reaksiyonla İlham zarından düşer.",
  "source": "SRD"
 },
 {
  "id": "College of Lore:6",
  "sub": "College of Lore",
  "cl": "Bard",
  "level": 6,
  "name": "Büyü Keşifleri",
  "rule": [
   "tactics"
  ],
  "note": "İki farklı uygun Cleric/Druid/Wizard büyüsü daima hazırlanır ve Bard olarak kullanılır; Bard seviyesi yükselince bir seçim değiştirilebilir.",
  "source": "SRD"
 },
 {
  "id": "College of Lore:14",
  "sub": "College of Lore",
  "cl": "Bard",
  "level": 14,
  "name": "Eşsiz Beceri",
  "rule": [
   "tactics"
  ],
  "note": "Başarısız beceri kontrolü, silah veya büyü saldırısı için ilham zarı; sonuç başarıya dönmezse ilham harcanmaz. Doğal 1 saldırıda otomatik ıskadır.",
  "source": "SRD"
 },
 {
  "id": "v-banner:3",
  "sub": "v-banner",
  "cl": "Bard",
  "level": 3,
  "name": "Sancak İlhamı",
  "rule": [
   "tactics"
  ],
  "note": "İlham seçilen canlı müttefikin bağımsız geçici SP kaydına işlenir; menzil/görüş veya ZE onayı. Hasarı önce geçici SP emer.",
  "source": "Varnhal"
 },
 {
  "id": "v-banner:6",
  "sub": "v-banner",
  "cl": "Bard",
  "level": 6,
  "name": "Sancak Nöbeti",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle kendine sonraki isabete 6 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-banner:14",
  "sub": "v-banner",
  "cl": "Bard",
  "level": 14,
  "name": "Son Nakarat",
  "rule": [
   "restore",
   "inspiration",
   "2",
   "l"
  ],
  "note": "Eylemle en fazla iki harcanmış ilhamı geri kazan.",
  "source": "Varnhal"
 },
 {
  "id": "v-blade:3",
  "sub": "v-blade",
  "cl": "Bard",
  "level": 3,
  "name": "Çelik Ezgi",
  "rule": [
   "tactics"
  ],
  "note": "İsabet sonrası İlham zarı ek hasarı; siper, 10 ft ek hareket veya bitişik ikinci hedefe İlham zarı kadar hasar seçenekleri.",
  "source": "Varnhal"
 },
 {
  "id": "v-blade:6",
  "sub": "v-blade",
  "cl": "Bard",
  "level": 6,
  "name": "Kılıç Ritmi",
  "rule": [
   "hit",
   "4"
  ],
  "note": "Turda ilk uygun yakın silah isabetine Z4 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-blade:14",
  "sub": "v-blade",
  "cl": "Bard",
  "level": 14,
  "name": "Final Vuruşu",
  "rule": [
   "blast",
   "3",
   "8",
   "1",
   "Hız azaldı",
   "l"
  ],
  "note": "Eylem; Çeviklik kurtulması, 3Z8 kesici hasar ve başarısızlıkta yavaşlama.",
  "source": "Varnhal"
 },
 {
  "id": "v-glamour:3",
  "sub": "v-glamour",
  "cl": "Bard",
  "level": 3,
  "name": "Ay Işığı Ezgisi",
  "rule": [
   "tactics"
  ],
  "note": "İlham ile kendine ve iki uygun müttefike geçici SP veya haritada iki müttefike 15 ft güvenli hareket; tek İlham ve eylem.",
  "source": "Varnhal"
 },
 {
  "id": "v-glamour:6",
  "sub": "v-glamour",
  "cl": "Bard",
  "level": 6,
  "name": "Sahne Işığı",
  "rule": [
   "blast",
   "1",
   "6",
   "4",
   "Büyülenmiş",
   "s"
  ],
  "note": "Eylem; Bilgelik kurtulması, 1Z6 psişik hasar ve başarısızlıkta büyülenme.",
  "source": "Varnhal"
 },
 {
  "id": "v-glamour:14",
  "sub": "v-glamour",
  "cl": "Bard",
  "level": 14,
  "name": "Ayın Perdesi",
  "rule": [
   "tactics"
  ],
  "note": "Bonus eylem ve İlham ile iki müttefiki güvenli olarak 30 ft taşı; menzil, boş kare ve tek kullanım motor tarafından doğrulanır.",
  "source": "Varnhal"
 },
 {
  "id": "Life Domain:1",
  "sub": "Life Domain",
  "cl": "Cleric",
  "level": 1,
  "name": "Yaşam Yolu",
  "rule": [
   "configured"
  ],
  "note": "Yaşam yolu başlangıç seçimi kayıtlıdır. SRD mekanikleri 3. sınıf seviyesinde açılır; 1. seviyede ilave güç verilmez.",
  "source": "SRD"
 },
 {
  "id": "Life Domain:2",
  "sub": "Life Domain",
  "cl": "Cleric",
  "level": 2,
  "name": "Yaşam Müridi ve İlahi Kanal",
  "rule": [
   "tactics"
  ],
  "note": "2. seviyede yol seçimi; 3. seviyede yuvalı şifa +2+derece ve Yaşamı Koru: 30 ft içinde kendisi / iki müttefik için Ruhban seviyesi ×5 havuz, yarı azami SP sınırı.",
  "source": "SRD"
 },
 {
  "id": "Life Domain:6",
  "sub": "Life Domain",
  "cl": "Cleric",
  "level": 6,
  "name": "Kutlu Şifacı",
  "rule": [
   "tactics"
  ],
  "note": "Yuvalı büyü gerçekten başka canlıya SP kazandırdığında kendi SP +2+derece; kendi şifası ve ücretsiz kullanım tetiklemez.",
  "source": "SRD"
 },
 {
  "id": "Life Domain:8",
  "sub": "Life Domain",
  "cl": "Cleric",
  "level": 8,
  "name": "Kutsal Vuruş Seçimi",
  "rule": [
   "tactics"
  ],
  "note": "Cleric 7. seviyeden Kutsal Vuruş tercihine göre silah isabetinde Z8/Z8×2 veya Cleric basit büyülerinde Bilgelik hasar bonusu; 14. seviye geçici SP.",
  "source": "SRD"
 },
 {
  "id": "Life Domain:17",
  "sub": "Life Domain",
  "cl": "Cleric",
  "level": 17,
  "name": "Üstün Şifa",
  "rule": [
   "tactics"
  ],
  "note": "Şifa büyüsü zarları azami değer; sabit kanal havuzu normal sınırda. Şifa kendi veya seçili müttefiklere uygulanır.",
  "source": "SRD"
 },
 {
  "id": "v-dawn:1",
  "sub": "v-dawn",
  "cl": "Cleric",
  "level": 1,
  "name": "Şafak Öğretisi",
  "rule": [
   "tactics"
  ],
  "note": "Şafak öğretisine ait ışık ve koruma temalı alan büyüleri daima hazır; ZE onaylı ayin kaydı.",
  "source": "Varnhal"
 },
 {
  "id": "v-dawn:2",
  "sub": "v-dawn",
  "cl": "Cleric",
  "level": 2,
  "name": "Şafak Parıltısı",
  "rule": [
   "tactics"
  ],
  "note": "30 ft ve görüş içinde Bilgelik kurtulması; başarısızsa ışınım ve hedef turu sonuna kadar Aydınlatılmış saldırı avantajı.",
  "source": "Varnhal"
 },
 {
  "id": "v-dawn:6",
  "sub": "v-dawn",
  "cl": "Cleric",
  "level": 6,
  "name": "Güneş Siperi",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle ilk isabet hasarını 6 azalt.",
  "source": "Varnhal"
 },
 {
  "id": "v-dawn:8",
  "sub": "v-dawn",
  "cl": "Cleric",
  "level": 8,
  "name": "Işığın Dokunuşu",
  "rule": [
   "spell",
   "4",
   "Işınım"
  ],
  "note": "Turda ilk ışınım hasarlı Ruhban büyüsüne Z4 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-dawn:17",
  "sub": "v-dawn",
  "cl": "Cleric",
  "level": 17,
  "name": "Gündoğumu",
  "rule": [
   "blast",
   "4",
   "8",
   "4",
   "Aydınlatılmış",
   "l"
  ],
  "note": "Eylem; Bilgelik kurtulması, 4Z8 ışınım ve aydınlatma.",
  "source": "Varnhal"
 },
 {
  "id": "v-archive:1",
  "sub": "v-archive",
  "cl": "Cleric",
  "level": 1,
  "name": "Arşiv Öğretisi",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı bilgi kontrolünde +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-archive:2",
  "sub": "v-archive",
  "cl": "Cleric",
  "level": 2,
  "name": "Arşiv Yankısı",
  "rule": [
   "tactics"
  ],
  "note": "Din/Gizem/Tarih/Doğa/Araştırma becerilerinden gerçek karakter bonusu; ilk başarısız Z20 sonrası kanal harcayan yeniden atış.",
  "source": "Varnhal"
 },
 {
  "id": "v-archive:6",
  "sub": "v-archive",
  "cl": "Cleric",
  "level": 6,
  "name": "Mühürlü Bilgi",
  "rule": [
   "restore",
   "channel",
   "1",
   "l"
  ],
  "note": "Eylemle bir ilahi kanal hakkı geri kazan.",
  "source": "Varnhal"
 },
 {
  "id": "v-archive:8",
  "sub": "v-archive",
  "cl": "Cleric",
  "level": 8,
  "name": "Hafıza Mührü",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 6 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-archive:17",
  "sub": "v-archive",
  "cl": "Cleric",
  "level": 17,
  "name": "Büyük Arşiv",
  "rule": [
   "tactics"
  ],
  "note": "ZE tarafından girilen kayıtlar üzerinde avantajlı Zekâ (Araştırma), ZD ve başarılı aramada gizli metnin görünmesi.",
  "source": "Varnhal"
 },
 {
  "id": "v-root:1",
  "sub": "v-root",
  "cl": "Cleric",
  "level": 1,
  "name": "Kök Öğretisi",
  "rule": [
   "tactics"
  ],
  "note": "Kök öğretisine ait doğa temalı alan büyüleri, araştırma ve ayin kaydı.",
  "source": "Varnhal"
 },
 {
  "id": "v-root:2",
  "sub": "v-root",
  "cl": "Cleric",
  "level": 2,
  "name": "Kök Kapanı",
  "rule": [
   "tactics"
  ],
  "note": "30 ft ve görüş içinde Kuvvet kurtulması; başarısızlıkta ezici hasar, hedef turu sonuna kadar gerçek hareket engeli ve saldırı koşulları.",
  "source": "Varnhal"
 },
 {
  "id": "v-root:6",
  "sub": "v-root",
  "cl": "Cleric",
  "level": 6,
  "name": "Canlı Kabuk",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle ilk isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-root:8",
  "sub": "v-root",
  "cl": "Cleric",
  "level": 8,
  "name": "Derin Kökler",
  "rule": [
   "resist",
   "Zehir"
  ],
  "note": "Zehir hasarına direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-root:17",
  "sub": "v-root",
  "cl": "Cleric",
  "level": 17,
  "name": "Yeşil Yargı",
  "rule": [
   "blast",
   "4",
   "6",
   "0",
   "Kısıtlanmış",
   "l"
  ],
  "note": "Eylem; Kuvvet kurtulması, 4Z6 ezici ve kısıtlama.",
  "source": "Varnhal"
 },
 {
  "id": "v-thunder:1",
  "sub": "v-thunder",
  "cl": "Cleric",
  "level": 1,
  "name": "Gök Öğretisi",
  "rule": [
   "tactics"
  ],
  "note": "Gök öğretisine ait fırtına/yolculuk büyüleri daima hazır; ZE ayin kaydı.",
  "source": "Varnhal"
 },
 {
  "id": "v-thunder:2",
  "sub": "v-thunder",
  "cl": "Cleric",
  "level": 2,
  "name": "Çan Yankısı",
  "rule": [
   "tactics"
  ],
  "note": "30 ft ve görüş içinde Dayanıklılık kurtulması; başarısızlıkta gök gürültüsü hasarı ve haritada engelde duran 10 ft itme.",
  "source": "Varnhal"
 },
 {
  "id": "v-thunder:6",
  "sub": "v-thunder",
  "cl": "Cleric",
  "level": 6,
  "name": "Fırtına Kabı",
  "rule": [
   "resist",
   "Gök gürültüsü"
  ],
  "note": "Gök gürültüsü hasarına direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-thunder:8",
  "sub": "v-thunder",
  "cl": "Cleric",
  "level": 8,
  "name": "Çınlayan Büyü",
  "rule": [
   "spell",
   "6",
   "Gök gürültüsü"
  ],
  "note": "Turda ilk uygun Ruhban büyüsüne Z6 hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-thunder:17",
  "sub": "v-thunder",
  "cl": "Cleric",
  "level": 17,
  "name": "Göğün Hükmü",
  "rule": [
   "blast",
   "4",
   "8",
   "2",
   "İtildi",
   "l"
  ],
  "note": "Eylem; Dayanıklılık kurtulması, 4Z8 gök gürültüsü ve itme.",
  "source": "Varnhal"
 },
 {
  "id": "v-mirror:1",
  "sub": "v-mirror",
  "cl": "Cleric",
  "level": 1,
  "name": "Ayna Öğretisi",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı aldatma veya sezgi kontrolünde +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-mirror:2",
  "sub": "v-mirror",
  "cl": "Cleric",
  "level": 2,
  "name": "Yansıma Perdesi",
  "rule": [
   "tactics"
  ],
  "note": "Kanal ve eylemle iki turluk perde; sıradaki saldırı hasarını bir kez yarıya indirir.",
  "source": "Varnhal"
 },
 {
  "id": "v-mirror:6",
  "sub": "v-mirror",
  "cl": "Cleric",
  "level": 6,
  "name": "Çifte Suret",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-mirror:8",
  "sub": "v-mirror",
  "cl": "Cleric",
  "level": 8,
  "name": "Yansıyan İrade",
  "rule": [
   "resist",
   "Psişik"
  ],
  "note": "Psişik hasara direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-mirror:17",
  "sub": "v-mirror",
  "cl": "Cleric",
  "level": 17,
  "name": "Bin Aynanın Salonu",
  "rule": [
   "blast",
   "3",
   "8",
   "4",
   "Büyülenmiş",
   "l"
  ],
  "note": "Eylem; Bilgelik kurtulması, 3Z8 psişik ve büyülenme.",
  "source": "Varnhal"
 },
 {
  "id": "v-war:1",
  "sub": "v-war",
  "cl": "Cleric",
  "level": 1,
  "name": "Demir Öğretisi",
  "rule": [
   "tactics"
  ],
  "note": "Demir öğretisi: askerî silah ve ağır zırh yeterliliği, koruyucu alan büyüleri ve öğretinin kaydı.",
  "source": "Varnhal"
 },
 {
  "id": "v-war:2",
  "sub": "v-war",
  "cl": "Cleric",
  "level": 2,
  "name": "Demir Mihrap Mührü",
  "rule": [
   "tactics"
  ],
  "note": "Kanal ve bonus eylem, iki tur içinde ilk gerçek silah saldırısına seviye ölçekli Z4/Z6/Z8 bonus; silahsız vuruş harcamaz.",
  "source": "Varnhal"
 },
 {
  "id": "v-war:6",
  "sub": "v-war",
  "cl": "Cleric",
  "level": 6,
  "name": "Savaş Siperi",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabetin hasarını 8 azalt.",
  "source": "Varnhal"
 },
 {
  "id": "v-war:8",
  "sub": "v-war",
  "cl": "Cleric",
  "level": 8,
  "name": "Demir Darbe",
  "rule": [
   "hit",
   "6"
  ],
  "note": "Turda ilk yakın silah isabetine Z6 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-war:17",
  "sub": "v-war",
  "cl": "Cleric",
  "level": 17,
  "name": "Son Sancak",
  "rule": [
   "temp",
   "18",
   "l"
  ],
  "note": "Bonus eylemle 18 geçici SP.",
  "source": "Varnhal"
 },
 {
  "id": "v-death:1",
  "sub": "v-death",
  "cl": "Cleric",
  "level": 1,
  "name": "Son Kandil Öğretisi",
  "rule": [
   "tactics"
  ],
  "note": "Son Kandil öğretisi: ölümü, nekrotiği ve şifayı temsil eden alan büyüleri ve cenaze ayini kaydı.",
  "source": "Varnhal"
 },
 {
  "id": "v-death:2",
  "sub": "v-death",
  "cl": "Cleric",
  "level": 2,
  "name": "Son Kandilin Yankısı",
  "rule": [
   "tactics"
  ],
  "note": "30 ft ve görüş içindeki düşmüş hedefe bir kez kanal ve eylem; ölçekli Z6 ve Bilgelik ile geçici SP.",
  "source": "Varnhal"
 },
 {
  "id": "v-death:6",
  "sub": "v-death",
  "cl": "Cleric",
  "level": 6,
  "name": "Solgun Koruma",
  "rule": [
   "resist",
   "Nekrotik"
  ],
  "note": "Nekrotik hasara direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-death:8",
  "sub": "v-death",
  "cl": "Cleric",
  "level": 8,
  "name": "Kandil Ateşi",
  "rule": [
   "spell",
   "4",
   "Nekrotik"
  ],
  "note": "Turda ilk nekrotik Ruhban büyüsüne Z4 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-death:17",
  "sub": "v-death",
  "cl": "Cleric",
  "level": 17,
  "name": "Son Nefes",
  "rule": [
   "blast",
   "4",
   "8",
   "2",
   "İyileşme engeli",
   "l"
  ],
  "note": "Eylem; Dayanıklılık kurtulması, 4Z8 nekrotik ve şifa engeli.",
  "source": "Varnhal"
 },
 {
  "id": "Circle of the Land:2",
  "sub": "Circle of the Land",
  "cl": "Druid",
  "level": 2,
  "name": "Toprak Yolu",
  "rule": [
   "configured"
  ],
  "note": "Toprak yolu erken seçim olarak kayıtlı; 3. Druid seviyesinden iklim büyüleri ve Toprağın Yardımı.",
  "source": "SRD"
 },
 {
  "id": "Circle of the Land:6",
  "sub": "Circle of the Land",
  "cl": "Druid",
  "level": 6,
  "name": "Doğal Yenilenme",
  "rule": [
   "tactics"
  ],
  "note": "Her uzun dinlenmede bir mevcut toprak büyüsünü ücretsiz kullan; kısa dinlenmede sınıf seviyesinin yarısı (yukarı yuvarla) kadar toplam slot derecesi, 5. derecenin üstünde değil. Katalogda olmayan büyüler ayrı eksik.",
  "source": "SRD"
 },
 {
  "id": "Circle of the Land:10",
  "sub": "Circle of the Land",
  "cl": "Druid",
  "level": 10,
  "name": "Doğanın Koruması",
  "rule": [
   "tactics"
  ],
  "note": "Zehirlenme bağışıklığı ve seçilen iklime göre Ateş, Soğuk, Yıldırım veya Zehir direnci. Uzun dinlenme sonrası iklim seçimi.",
  "source": "SRD"
 },
 {
  "id": "Circle of the Land:14",
  "sub": "Circle of the Land",
  "cl": "Druid",
  "level": 14,
  "name": "Doğanın Sığınağı",
  "rule": [
   "tactics"
  ],
  "note": "Vahşi şekil hakkı ve eylemle 15 ft küp; 120 ft menzil, 10 tur, yarım siper ve müttefiklere iklim direnci; bonus eylemle 60 ft taşınır.",
  "source": "SRD"
 },
 {
  "id": "v-moon:2",
  "sub": "v-moon",
  "cl": "Druid",
  "level": 2,
  "name": "Ay Biçimi",
  "rule": [
   "tactics"
  ],
  "note": "Avcı / Muhafız / İzci: gerçek ZS, 40/25/50 ft kara hızı, farklı doğal hasar zarı ve geçici SP; şekil hakkı, süre ve bitirme.",
  "source": "Varnhal"
 },
 {
  "id": "v-moon:6",
  "sub": "v-moon",
  "cl": "Druid",
  "level": 6,
  "name": "Ayın Kabukları",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-moon:10",
  "sub": "v-moon",
  "cl": "Druid",
  "level": 10,
  "name": "Gümüş Şifa",
  "rule": [
   "heal",
   "2",
   "8",
   "l"
  ],
  "note": "Eylemle kendine 2Z8 + Bilgelik SP.",
  "source": "Varnhal"
 },
 {
  "id": "v-moon:14",
  "sub": "v-moon",
  "cl": "Druid",
  "level": 14,
  "name": "Dolunay Biçimi",
  "rule": [
   "tactics"
  ],
  "note": "Üç büyük hayvan biçimi; vahşi şekil hakkı, geçici SP, doğal saldırı zarları, ayrı ZS/erişim/hız/uçuş ve dönüşüm sonu.",
  "source": "Varnhal"
 },
 {
  "id": "v-spore:2",
  "sub": "v-spore",
  "cl": "Druid",
  "level": 2,
  "name": "Spor Zırhı",
  "rule": [
   "tactics"
  ],
  "note": "Şekil ve eylem, Druid seviyesi ×2 geçici SP; aktifken tur başına ilk yakın isabette Z6 nekrotik, kendi geçici SP bitince sona erer.",
  "source": "Varnhal"
 },
 {
  "id": "v-spore:6",
  "sub": "v-spore",
  "cl": "Druid",
  "level": 6,
  "name": "Spor Bulutu",
  "rule": [
   "blast",
   "2",
   "6",
   "2",
   "Zehirlenmiş",
   "s"
  ],
  "note": "Eylem; Dayanıklılık kurtulması, 2Z6 nekrotik ve zehirlenme.",
  "source": "Varnhal"
 },
 {
  "id": "v-spore:10",
  "sub": "v-spore",
  "cl": "Druid",
  "level": 10,
  "name": "Küf Direnci",
  "rule": [
   "resist",
   "Zehir"
  ],
  "note": "Zehir hasarına direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-spore:14",
  "sub": "v-spore",
  "cl": "Druid",
  "level": 14,
  "name": "Çürüme Çemberi",
  "rule": [
   "blast",
   "4",
   "6",
   "2",
   "Hız azaldı",
   "l"
  ],
  "note": "Eylem; Dayanıklılık kurtulması, 4Z6 nekrotik ve yavaşlama.",
  "source": "Varnhal"
 },
 {
  "id": "v-stars:2",
  "sub": "v-stars",
  "cl": "Druid",
  "level": 2,
  "name": "Yıldız Biçimi",
  "rule": [
   "tactics"
  ],
  "note": "Şekil ve bonus eylem; Okçu 60 ft menzilli Z8+Bilgelik, Kadeh yuvalı şifada seçili 30 ft hedefe Z8+Bilgelik, Ejderha konsantrasyon zarı en az 10.",
  "source": "Varnhal"
 },
 {
  "id": "v-stars:6",
  "sub": "v-stars",
  "cl": "Druid",
  "level": 6,
  "name": "Takımyıldız Kalkanı",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 6 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-stars:10",
  "sub": "v-stars",
  "cl": "Druid",
  "level": 10,
  "name": "Göksel Yankı",
  "rule": [
   "spell",
   "4",
   "Işınım"
  ],
  "note": "Turda ilk ışınım Druid büyüsüne Z4 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-stars:14",
  "sub": "v-stars",
  "cl": "Druid",
  "level": 14,
  "name": "Gece Göğü",
  "rule": [
   "restore",
   "shape",
   "1",
   "l"
  ],
  "note": "Eylemle bir harcanmış vahşi şekil hakkı geri kazan.",
  "source": "Varnhal"
 },
 {
  "id": "Champion:3",
  "sub": "Champion",
  "cl": "Fighter",
  "level": 3,
  "name": "Gelişmiş Kritik ve Atlet",
  "rule": [
   "linked"
  ],
  "note": "19–20 kritik, inisiyatif ve Atletizm avantajı.",
  "source": "SRD"
 },
 {
  "id": "Champion:7",
  "sub": "Champion",
  "cl": "Fighter",
  "level": 7,
  "name": "Ek Dövüş Stili",
  "rule": [
   "tactics"
  ],
  "note": "Benzersiz ikinci Dövüş Stili seçimi; Okçuluk, Savunma, Büyük Silah ve Çift Silah gerçek ekipman/saldırı hesaplarında.",
  "source": "SRD"
 },
 {
  "id": "Champion:10",
  "sub": "Champion",
  "cl": "Fighter",
  "level": 10,
  "name": "Kahraman Savaşçı",
  "rule": [
   "linked"
  ],
  "note": "Tur başlangıcında kahramanlık ilhamı.",
  "source": "SRD"
 },
 {
  "id": "Champion:15",
  "sub": "Champion",
  "cl": "Fighter",
  "level": 15,
  "name": "Üstün Kritik",
  "rule": [
   "linked"
  ],
  "note": "18–20 kritik aralığı.",
  "source": "SRD"
 },
 {
  "id": "Champion:18",
  "sub": "Champion",
  "cl": "Fighter",
  "level": 18,
  "name": "Hayatta Kalan",
  "rule": [
   "linked"
  ],
  "note": "Yarı SP altında tur başına şifa; ölüm kurtulmaları ayrı.",
  "source": "SRD"
 },
 {
  "id": "v-tactician:3",
  "sub": "v-tactician",
  "cl": "Fighter",
  "level": 3,
  "name": "Cephe Manevraları",
  "rule": [
   "linked"
  ],
  "note": "Siper, denge ve baskı manevraları.",
  "source": "Varnhal"
 },
 {
  "id": "v-tactician:7",
  "sub": "v-tactician",
  "cl": "Fighter",
  "level": 7,
  "name": "Taktik Keşif",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı taktik veya algı kontrolünde +2; manevra havuzu büyür.",
  "source": "Varnhal"
 },
 {
  "id": "v-tactician:10",
  "sub": "v-tactician",
  "cl": "Fighter",
  "level": 10,
  "name": "Keskin Plan",
  "rule": [
   "linked"
  ],
  "note": "Manevra zarı Z10.",
  "source": "Varnhal"
 },
 {
  "id": "v-tactician:15",
  "sub": "v-tactician",
  "cl": "Fighter",
  "level": 15,
  "name": "Yedek Hat",
  "rule": [
   "restore",
   "wind",
   "1",
   "l"
  ],
  "note": "Eylemle bir İkinci Nefes hakkı geri kazan.",
  "source": "Varnhal"
 },
 {
  "id": "v-tactician:18",
  "sub": "v-tactician",
  "cl": "Fighter",
  "level": 18,
  "name": "Üstün Manevra",
  "rule": [
   "linked"
  ],
  "note": "Manevra zarı Z12.",
  "source": "Varnhal"
 },
 {
  "id": "Eldritch Knight:3",
  "sub": "Eldritch Knight",
  "cl": "Fighter",
  "level": 3,
  "name": "Rün Bağı",
  "rule": [
   "linked"
  ],
  "note": "Silah bağı, rün hasarı ve üçte bir büyü ilerlemesi.",
  "source": "Varnhal"
 },
 {
  "id": "Eldritch Knight:7",
  "sub": "Eldritch Knight",
  "cl": "Fighter",
  "level": 7,
  "name": "Savaş Büyüsü",
  "rule": [
   "linked"
  ],
  "note": "Bir saldırı yerine basit büyü.",
  "source": "Varnhal"
 },
 {
  "id": "Eldritch Knight:10",
  "sub": "Eldritch Knight",
  "cl": "Fighter",
  "level": 10,
  "name": "Rün Kalkanı",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "Eldritch Knight:15",
  "sub": "Eldritch Knight",
  "cl": "Fighter",
  "level": 15,
  "name": "Usta Rün",
  "rule": [
   "linked"
  ],
  "note": "Rün zarı büyür.",
  "source": "Varnhal"
 },
 {
  "id": "Eldritch Knight:18",
  "sub": "Eldritch Knight",
  "cl": "Fighter",
  "level": 18,
  "name": "Büyülü Cephe",
  "rule": [
   "tactics"
  ],
  "note": "Açık iki saldırı hakkını 1–2. derece Fighter büyüsüyle değiştir; normal büyü yuvası, turda bir kullanım.",
  "source": "Varnhal"
 },
 {
  "id": "v-archer:3",
  "sub": "v-archer",
  "cl": "Fighter",
  "level": 3,
  "name": "Mühürlü Atışlar",
  "rule": [
   "linked"
  ],
  "note": "Bağlayıcı, sisli ve işaret oku.",
  "source": "Varnhal"
 },
 {
  "id": "v-archer:7",
  "sub": "v-archer",
  "cl": "Fighter",
  "level": 7,
  "name": "Keskin Görüş",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı algı veya iz sürmede +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-archer:10",
  "sub": "v-archer",
  "cl": "Fighter",
  "level": 10,
  "name": "Ok Siperi",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki saldırı hasarını 6 azalt.",
  "source": "Varnhal"
 },
 {
  "id": "v-archer:15",
  "sub": "v-archer",
  "cl": "Fighter",
  "level": 15,
  "name": "Yedek Mühür",
  "rule": [
   "linked"
  ],
  "note": "Özel ok havuzu üçe çıkar.",
  "source": "Varnhal"
 },
 {
  "id": "v-archer:18",
  "sub": "v-archer",
  "cl": "Fighter",
  "level": 18,
  "name": "Usta Ok",
  "rule": [
   "linked"
  ],
  "note": "Özel ok zarı Z8.",
  "source": "Varnhal"
 },
 {
  "id": "Warrior of the Open Hand:3",
  "sub": "Warrior of the Open Hand",
  "cl": "Monk",
  "level": 3,
  "name": "Açık El Tekniği",
  "rule": [
   "linked"
  ],
  "note": "Seri saldırı ve yere düşürme; diğer seçenekler kısmi.",
  "source": "SRD"
 },
 {
  "id": "Warrior of the Open Hand:6",
  "sub": "Warrior of the Open Hand",
  "cl": "Monk",
  "level": 6,
  "name": "Beden Bütünlüğü",
  "rule": [
   "healres",
   "arts",
   "wis",
   "wholeness"
  ],
  "note": "Bonus eylem; dövüş sanatı zarı + Bilgelik şifa, sınıf kaynağı.",
  "source": "SRD"
 },
 {
  "id": "Warrior of the Open Hand:11",
  "sub": "Warrior of the Open Hand",
  "cl": "Monk",
  "level": 11,
  "name": "Çevik Adım",
  "rule": [
   "linked"
  ],
  "note": "Bonus eylem sonrası ek Rüzgâr Adımı, odak seçimi ve hareket durumu. Hareket mesafesi/harita ZE takibinde.",
  "source": "SRD"
 },
 {
  "id": "Warrior of the Open Hand:17",
  "sub": "Warrior of the Open Hand",
  "cl": "Monk",
  "level": 17,
  "name": "Titreşen Avuç",
  "rule": [
   "tactics"
  ],
  "note": "Silahsız isabet ve Flurry ile 4 odaklık işaret; aynı düzlem, eylem veya saldırı yerine 10Z12 kuvvet, Dayanıklılık kurtulması, zararsız sonlandırma. Gün takibi dinlenme ile.",
  "source": "SRD"
 },
 {
  "id": "v-shadow:3",
  "sub": "v-shadow",
  "cl": "Monk",
  "level": 3,
  "name": "Gölge Geçidi",
  "rule": [
   "linked"
  ],
  "note": "Odakla hareket ve sonraki saldırıya avantaj.",
  "source": "Varnhal"
 },
 {
  "id": "v-shadow:6",
  "sub": "v-shadow",
  "cl": "Monk",
  "level": 6,
  "name": "Karanlık Duyular",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı gizlilik veya algı kontrolünde +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-shadow:11",
  "sub": "v-shadow",
  "cl": "Monk",
  "level": 11,
  "name": "Gölge Siperi",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-shadow:17",
  "sub": "v-shadow",
  "cl": "Monk",
  "level": 17,
  "name": "Gece Kesiti",
  "rule": [
   "blast",
   "4",
   "6",
   "4",
   "Kör",
   "l"
  ],
  "note": "Eylem; Bilgelik kurtulması, 4Z6 psişik ve körlük.",
  "source": "Varnhal"
 },
 {
  "id": "v-elements:3",
  "sub": "v-elements",
  "cl": "Monk",
  "level": 3,
  "name": "Akım Vuruşu",
  "rule": [
   "linked"
  ],
  "note": "Odakla hasar ve yavaşlama.",
  "source": "Varnhal"
 },
 {
  "id": "v-elements:6",
  "sub": "v-elements",
  "cl": "Monk",
  "level": 6,
  "name": "Akım Kalkanı",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 6 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-elements:11",
  "sub": "v-elements",
  "cl": "Monk",
  "level": 11,
  "name": "Akım Direnci",
  "rule": [
   "resist",
   "Yıldırım"
  ],
  "note": "Yıldırım hasarına direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-elements:17",
  "sub": "v-elements",
  "cl": "Monk",
  "level": 17,
  "name": "Dört Akımın Birliği",
  "rule": [
   "blast",
   "4",
   "8",
   "1",
   "İtildi",
   "l"
  ],
  "note": "Eylem; Çeviklik kurtulması, 4Z8 kuvvet ve itme.",
  "source": "Varnhal"
 },
 {
  "id": "v-drunken:3",
  "sub": "v-drunken",
  "cl": "Monk",
  "level": 3,
  "name": "Yalpalayan Savunma",
  "rule": [
   "linked"
  ],
  "note": "Odakla sonraki isabette hasar azaltma.",
  "source": "Varnhal"
 },
 {
  "id": "v-drunken:6",
  "sub": "v-drunken",
  "cl": "Monk",
  "level": 6,
  "name": "Dengeyi Bul",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı akrobasi kontrolünde +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-drunken:11",
  "sub": "v-drunken",
  "cl": "Monk",
  "level": 11,
  "name": "Kırık Ritim",
  "rule": [
   "hit",
   "4"
  ],
  "note": "Turda ilk yakın silah isabetine Z4 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-drunken:17",
  "sub": "v-drunken",
  "cl": "Monk",
  "level": 17,
  "name": "Son Yalpa",
  "rule": [
   "restore",
   "focus",
   "3",
   "l"
  ],
  "note": "Eylemle üç harcanmış odak puanına kadar yenile.",
  "source": "Varnhal"
 },
 {
  "id": "Oath of Devotion:1",
  "sub": "Oath of Devotion",
  "cl": "Paladin",
  "level": 1,
  "name": "Adanmışlık Yolu",
  "rule": [
   "configured"
  ],
  "note": "Adanmışlık yolu ve ilkeleri kayıtlı; yemin güçleri 3. Paladin seviyesinde açılır.",
  "source": "SRD"
 },
 {
  "id": "Oath of Devotion:3",
  "sub": "Oath of Devotion",
  "cl": "Paladin",
  "level": 3,
  "name": "Kutsal Silah",
  "rule": [
   "linked"
  ],
  "note": "İlk savaş prototipi isabet zarı; tam SRD etkisi bekliyor.",
  "source": "SRD"
 },
 {
  "id": "Oath of Devotion:7",
  "sub": "Oath of Devotion",
  "cl": "Paladin",
  "level": 7,
  "name": "Adanmışlık Aurası",
  "rule": [
   "immune",
   "Büyülenmiş"
  ],
  "note": "Kendi karakterinde büyülenme bağışıklığı; aura müttefikleri ZE yönetir.",
  "source": "SRD"
 },
 {
  "id": "Oath of Devotion:15",
  "sub": "Oath of Devotion",
  "cl": "Paladin",
  "level": 15,
  "name": "Koruyucu Darbe",
  "rule": [
   "tactics"
  ],
  "note": "Yakın silah veya silahsız isabet sonrası bonus eylem ve yuva/ücretsiz İlahi Darbe; aura içinde sonraki kendi turuna kadar yarım siper.",
  "source": "SRD"
 },
 {
  "id": "Oath of Devotion:20",
  "sub": "Oath of Devotion",
  "cl": "Paladin",
  "level": 20,
  "name": "Kutsal Hale",
  "rule": [
   "tactics"
  ],
  "note": "Bonus eylemle 100 tur güneş ışığı, aura içindeki düşmanın tur başlangıcında ışınım, iblis/ölümsüz kaynaklı kurtulmalara avantaj; uzun dinlenme veya derece 5 yuva.",
  "source": "SRD"
 },
 {
  "id": "v-ancients:1",
  "sub": "v-ancients",
  "cl": "Paladin",
  "level": 1,
  "name": "Yeşil Ant İlkeleri",
  "rule": [
   "configured"
  ],
  "note": "Yeşil Ant ilkeleri ve ZE onaylı koruma sözü; mevcut yemin ihlali/kefaret yönetimine bağlı.",
  "source": "Varnhal"
 },
 {
  "id": "v-ancients:3",
  "sub": "v-ancients",
  "cl": "Paladin",
  "level": 3,
  "name": "Yeşil Ant Bağı",
  "rule": [
   "linked"
  ],
  "note": "İlahi kanalla kök ve kısıtlama.",
  "source": "Varnhal"
 },
 {
  "id": "v-ancients:7",
  "sub": "v-ancients",
  "cl": "Paladin",
  "level": 7,
  "name": "Yeşil Koruma",
  "rule": [
   "resist",
   "Nekrotik"
  ],
  "note": "Kendi karakterinde nekrotik direnç; müttefikler ZE takibinde.",
  "source": "Varnhal"
 },
 {
  "id": "v-ancients:15",
  "sub": "v-ancients",
  "cl": "Paladin",
  "level": 15,
  "name": "Yaşam Antı",
  "rule": [
   "heal",
   "3",
   "8",
   "l"
  ],
  "note": "Eylemle 3Z8 + Karizma kendini iyileştir.",
  "source": "Varnhal"
 },
 {
  "id": "v-ancients:20",
  "sub": "v-ancients",
  "cl": "Paladin",
  "level": 20,
  "name": "Kadim Hale",
  "rule": [
   "temp",
   "20",
   "l"
  ],
  "note": "Bonus eylemle 20 geçici SP.",
  "source": "Varnhal"
 },
 {
  "id": "v-vengeance:1",
  "sub": "v-vengeance",
  "cl": "Paladin",
  "level": 1,
  "name": "Kızıl Ant İlkeleri",
  "rule": [
   "configured"
  ],
  "note": "Kızıl Ant ilkeleri ve ZE onaylı yemin hedefi; ihlal/kefaret yönetimine bağlı.",
  "source": "Varnhal"
 },
 {
  "id": "v-vengeance:3",
  "sub": "v-vengeance",
  "cl": "Paladin",
  "level": 3,
  "name": "Kızıl Hüküm İşareti",
  "rule": [
   "linked"
  ],
  "note": "İlahi kanalla saldırı mührü.",
  "source": "Varnhal"
 },
 {
  "id": "v-vengeance:7",
  "sub": "v-vengeance",
  "cl": "Paladin",
  "level": 7,
  "name": "Takipçinin İradesi",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı takip veya korkutma kontrolüne +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-vengeance:15",
  "sub": "v-vengeance",
  "cl": "Paladin",
  "level": 15,
  "name": "Kızıl Darbe",
  "rule": [
   "hit",
   "6"
  ],
  "note": "Turda ilk yakın silah isabetine Z6 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-vengeance:20",
  "sub": "v-vengeance",
  "cl": "Paladin",
  "level": 20,
  "name": "Hüküm Vakti",
  "rule": [
   "blast",
   "5",
   "6",
   "4",
   "Korkmuş",
   "l"
  ],
  "note": "Eylem; Bilgelik kurtulması, 5Z6 ışınım ve korku.",
  "source": "Varnhal"
 },
 {
  "id": "v-crown:1",
  "sub": "v-crown",
  "cl": "Paladin",
  "level": 1,
  "name": "Taş Taç İlkeleri",
  "rule": [
   "configured"
  ],
  "note": "Taş Taç ilkeleri ve ZE onaylı koruma yükümlülüğü; ihlal/kefaret yönetimine bağlı.",
  "source": "Varnhal"
 },
 {
  "id": "v-crown:3",
  "sub": "v-crown",
  "cl": "Paladin",
  "level": 3,
  "name": "Taş Taç Siperliği",
  "rule": [
   "linked"
  ],
  "note": "Sonraki saldırı hasarını yarıya indir.",
  "source": "Varnhal"
 },
 {
  "id": "v-crown:7",
  "sub": "v-crown",
  "cl": "Paladin",
  "level": 7,
  "name": "Taş Nöbet",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-crown:15",
  "sub": "v-crown",
  "cl": "Paladin",
  "level": 15,
  "name": "Sarsılmaz Taç",
  "rule": [
   "immune",
   "Korkmuş"
  ],
  "note": "Kendi karakterinde korku bağışıklığı.",
  "source": "Varnhal"
 },
 {
  "id": "v-crown:20",
  "sub": "v-crown",
  "cl": "Paladin",
  "level": 20,
  "name": "Son Hisar",
  "rule": [
   "temp",
   "22",
   "l"
  ],
  "note": "Bonus eylemle 22 geçici SP.",
  "source": "Varnhal"
 },
 {
  "id": "v-oathbreaker:1",
  "sub": "v-oathbreaker",
  "cl": "Paladin",
  "level": 1,
  "name": "Yeminbozan Koşulu",
  "rule": [
   "configured"
  ],
  "note": "Yeminbozan için 3. Paladin seviyesi, eski yemin ihlali ve ZE onayı mevcut yemin motoruyla doğrulanır; tek ihlal dönüşüm değildir.",
  "source": "Varnhal"
 },
 {
  "id": "v-oathbreaker:3",
  "sub": "v-oathbreaker",
  "cl": "Paladin",
  "level": 3,
  "name": "Külün Dehşeti",
  "rule": [
   "linked"
  ],
  "note": "İlahi kanalla nekrotik hasar ve korku.",
  "source": "Varnhal"
 },
 {
  "id": "v-oathbreaker:7",
  "sub": "v-oathbreaker",
  "cl": "Paladin",
  "level": 7,
  "name": "Kül Zırhı",
  "rule": [
   "resist",
   "Nekrotik"
  ],
  "note": "Nekrotik hasara direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-oathbreaker:15",
  "sub": "v-oathbreaker",
  "cl": "Paladin",
  "level": 15,
  "name": "Gölge Darbesi",
  "rule": [
   "hit",
   "6"
  ],
  "note": "Turda ilk yakın silah isabetine Z6 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-oathbreaker:20",
  "sub": "v-oathbreaker",
  "cl": "Paladin",
  "level": 20,
  "name": "Yitik Hüküm",
  "rule": [
   "blast",
   "5",
   "6",
   "4",
   "Korkmuş",
   "l"
  ],
  "note": "Eylem; Bilgelik kurtulması, 5Z6 nekrotik ve korku.",
  "source": "Varnhal"
 },
 {
  "id": "Hunter:3",
  "sub": "Hunter",
  "cl": "Ranger",
  "level": 3,
  "name": "Avcının Avı",
  "rule": [
   "linked"
  ],
  "note": "Yaralı hedefe Z8; diğer av seçeneği ve hedef bilgisi ZE takibinde.",
  "source": "SRD"
 },
 {
  "id": "Hunter:7",
  "sub": "Hunter",
  "cl": "Ranger",
  "level": 7,
  "name": "Savunma Taktikleri",
  "rule": [
   "tactics"
  ],
  "note": "Dinlenme seçiminde Sürüden Kaçış veya Çoklu Saldırı Savunması; gelen Z20 saldırısına uygun dezavantaj uygulanır.",
  "source": "SRD"
 },
 {
  "id": "Hunter:11",
  "sub": "Hunter",
  "cl": "Ranger",
  "level": 11,
  "name": "Üstün Av",
  "rule": [
   "linked"
  ],
  "note": "İşaretli hedefe silah isabette av işaretinin ek hasarını onaylanan ikinci hedefe turda bir kez aktarır; diğer hasar kaynakları bekliyor.",
  "source": "SRD"
 },
 {
  "id": "Hunter:15",
  "sub": "Hunter",
  "cl": "Ranger",
  "level": 15,
  "name": "Üstün Savunma",
  "rule": [
   "tactics"
  ],
  "note": "Gelen hasar türüne ortak reaksiyonla direnç; ilgili hedef turu sonunda silinir, diğer dirençlerle birikmez.",
  "source": "SRD"
 },
 {
  "id": "v-companion:3",
  "sub": "v-companion",
  "cl": "Ranger",
  "level": 3,
  "name": "Yoldaş Komutu",
  "rule": [
   "linked"
  ],
  "note": "Tek hedefe bağımsız yoldaş saldırısı.",
  "source": "Varnhal"
 },
 {
  "id": "v-companion:7",
  "sub": "v-companion",
  "cl": "Ranger",
  "level": 7,
  "name": "Yoldaş Siperi",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 6 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-companion:11",
  "sub": "v-companion",
  "cl": "Ranger",
  "level": 11,
  "name": "İkili İz",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı iz sürme kontrolünde +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-companion:15",
  "sub": "v-companion",
  "cl": "Ranger",
  "level": 15,
  "name": "Yabanın Çağrısı",
  "rule": [
   "tactics"
  ],
  "note": "Haritada bağımsız yaratık SP/ZS/konum/hareket; bonus komutla iki saldırı, kaynaklı yaralanma ve iyileştirme.",
  "source": "Varnhal"
 },
 {
  "id": "v-gloom:3",
  "sub": "v-gloom",
  "cl": "Ranger",
  "level": 3,
  "name": "Alacakaranlık Pususu",
  "rule": [
   "linked"
  ],
  "note": "İlk turda ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-gloom:7",
  "sub": "v-gloom",
  "cl": "Ranger",
  "level": 7,
  "name": "Gölge Direnci",
  "rule": [
   "resist",
   "Psişik"
  ],
  "note": "Psişik hasara direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-gloom:11",
  "sub": "v-gloom",
  "cl": "Ranger",
  "level": 11,
  "name": "Alacakaranlık Vuruşu",
  "rule": [
   "hit",
   "4"
  ],
  "note": "Turda ilk yakın silah isabetine Z4 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-gloom:15",
  "sub": "v-gloom",
  "cl": "Ranger",
  "level": 15,
  "name": "Sessiz Gece",
  "rule": [
   "guard",
   "10",
   "l"
  ],
  "note": "Bonus eylemle sonraki isabete 10 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-swarm:3",
  "sub": "v-swarm",
  "cl": "Ranger",
  "level": 3,
  "name": "Sürü Dalgası",
  "rule": [
   "linked"
  ],
  "note": "Ek hasar veya itme.",
  "source": "Varnhal"
 },
 {
  "id": "v-swarm:7",
  "sub": "v-swarm",
  "cl": "Ranger",
  "level": 7,
  "name": "Sürü Örtüsü",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 6 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-swarm:11",
  "sub": "v-swarm",
  "cl": "Ranger",
  "level": 11,
  "name": "Yoğun Sürü",
  "rule": [
   "blast",
   "2",
   "8",
   "0",
   "Kısıtlanmış",
   "s"
  ],
  "note": "Eylem; Kuvvet kurtulması, 2Z8 delici ve kısıtlama.",
  "source": "Varnhal"
 },
 {
  "id": "v-swarm:15",
  "sub": "v-swarm",
  "cl": "Ranger",
  "level": 15,
  "name": "Kanat Fırtınası",
  "rule": [
   "blast",
   "4",
   "6",
   "1",
   "Kör",
   "l"
  ],
  "note": "Eylem; Çeviklik kurtulması, 4Z6 delici ve körlük.",
  "source": "Varnhal"
 },
 {
  "id": "Thief:3",
  "sub": "Thief",
  "cl": "Rogue",
  "level": 3,
  "name": "Hızlı Eller",
  "rule": [
   "linked"
  ],
  "note": "Bonus eşya etkileşimi; tırmanma ZE takibinde.",
  "source": "SRD"
 },
 {
  "id": "Thief:9",
  "sub": "Thief",
  "cl": "Rogue",
  "level": 9,
  "name": "Üstün Gizlilik",
  "rule": [
   "tactics"
  ],
  "note": "Gizliyken uygun siper ZE onayıyla bir sinsi saldırı zarından vazgeçilir ve gizlilik korunur.",
  "source": "SRD"
 },
 {
  "id": "Thief:13",
  "sub": "Thief",
  "cl": "Rogue",
  "level": 13,
  "name": "Büyülü Eşya Ustalığı",
  "rule": [
   "tactics"
  ],
  "note": "Dört uyumlanma yuvası, envanterde ayrı şarj/parşömen kaydı; şarjı Z6=6 ile koru, yüksek seviye parşömen için Zekâ (Gizem) kontrolü ve tüketim.",
  "source": "SRD"
 },
 {
  "id": "Thief:17",
  "sub": "Thief",
  "cl": "Rogue",
  "level": 17,
  "name": "Hırsız Refleksleri",
  "rule": [
   "linked"
  ],
  "note": "İnisiyatif ve −10 ikinci tam tur; ilk raund ve tek kullanım, ZE sıra onayı. Tüm savaşçıların inisiyatif listesi yok.",
  "source": "SRD"
 },
 {
  "id": "v-assassin:3",
  "sub": "v-assassin",
  "cl": "Rogue",
  "level": 3,
  "name": "Pusu Vuruşu",
  "rule": [
   "linked"
  ],
  "note": "İlk turda ZE onaylı pusu.",
  "source": "Varnhal"
 },
 {
  "id": "v-assassin:9",
  "sub": "v-assassin",
  "cl": "Rogue",
  "level": 9,
  "name": "Sessiz İz",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı gizlilik veya sahte kimlik kontrolünde +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-assassin:13",
  "sub": "v-assassin",
  "cl": "Rogue",
  "level": 13,
  "name": "Zehir Siperi",
  "rule": [
   "resist",
   "Zehir"
  ],
  "note": "Zehir hasarına direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-assassin:17",
  "sub": "v-assassin",
  "cl": "Rogue",
  "level": 17,
  "name": "Son Mühür",
  "rule": [
   "blast",
   "4",
   "6",
   "2",
   "Zehirlenmiş",
   "l"
  ],
  "note": "Eylem; Dayanıklılık kurtulması, 4Z6 zehir ve zehirlenme.",
  "source": "Varnhal"
 },
 {
  "id": "Arcane Trickster:3",
  "sub": "Arcane Trickster",
  "cl": "Rogue",
  "level": 3,
  "name": "Sis Perdesi",
  "rule": [
   "linked"
  ],
  "note": "Saldırı avantajı ve üçte bir büyü ilerlemesi.",
  "source": "Varnhal"
 },
 {
  "id": "Arcane Trickster:9",
  "sub": "Arcane Trickster",
  "cl": "Rogue",
  "level": 9,
  "name": "Sisli Akıl",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı yanılsama veya gizlilik kontrolünde +2.",
  "source": "Varnhal"
 },
 {
  "id": "Arcane Trickster:13",
  "sub": "Arcane Trickster",
  "cl": "Rogue",
  "level": 13,
  "name": "Ayna Siperi",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "Arcane Trickster:17",
  "sub": "Arcane Trickster",
  "cl": "Rogue",
  "level": 17,
  "name": "Büyük Sis",
  "rule": [
   "tactics"
  ],
  "note": "Görülen düşman büyüsüne reaksiyonla çalma ve geçici hazırlanmış büyü, menzil ve kurtulma; 60 ft içindeki nesneyle bonus uzaktan etkileşim.",
  "source": "Varnhal"
 },
 {
  "id": "v-duelist:3",
  "sub": "v-duelist",
  "cl": "Rogue",
  "level": 3,
  "name": "Düello Adımı",
  "rule": [
   "linked"
  ],
  "note": "Tek rakiple yakın dövüşte ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-duelist:9",
  "sub": "v-duelist",
  "cl": "Rogue",
  "level": 9,
  "name": "İnce Siper",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 6 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-duelist:13",
  "sub": "v-duelist",
  "cl": "Rogue",
  "level": 13,
  "name": "Keskin Sezgi",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı akrobasi veya sezgi kontrolüne +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-duelist:17",
  "sub": "v-duelist",
  "cl": "Rogue",
  "level": 17,
  "name": "Son Düello",
  "rule": [
   "hit",
   "6"
  ],
  "note": "Turda ilk yakın silah isabetine Z6 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "Draconic Sorcery:1",
  "sub": "Draconic Sorcery",
  "cl": "Sorcerer",
  "level": 1,
  "name": "Ejderha Yolu",
  "rule": [
   "linked"
  ],
  "note": "Erken seçim ve azami SP prototipi; SRD başlangıcı 3.",
  "source": "SRD"
 },
 {
  "id": "Draconic Sorcery:6",
  "sub": "Draconic Sorcery",
  "cl": "Sorcerer",
  "level": 6,
  "name": "Element Yakınlığı",
  "rule": [
   "linked"
  ],
  "note": "Seçilen elementte direnç ve büyü hasarı bonusu.",
  "source": "SRD"
 },
 {
  "id": "Draconic Sorcery:14",
  "sub": "Draconic Sorcery",
  "cl": "Sorcerer",
  "level": 14,
  "name": "Ejderha Kanatları",
  "rule": [
   "tactics"
  ],
  "note": "Bonus eylemle 60 ft uçuş (600 tur); 3 büyücülük puanıyla yenileme, kapatma ve düşme zarları.",
  "source": "SRD"
 },
 {
  "id": "Draconic Sorcery:18",
  "sub": "Draconic Sorcery",
  "cl": "Sorcerer",
  "level": 18,
  "name": "Ejderha Yoldaş",
  "rule": [
   "tactics"
  ],
  "note": "Malzemesiz ve günlük ücretsiz 5. derece çağırma; konsantrasyonlu veya 10 tur konsantrasyonsuz bağımsız ejderha, SP/ZS/uçuş, çoklu saldırı, nefes ve ortak direnç.",
  "source": "SRD"
 },
 {
  "id": "v-wild:1",
  "sub": "v-wild",
  "cl": "Sorcerer",
  "level": 1,
  "name": "Dalgalanma",
  "rule": [
   "linked"
  ],
  "note": "2. seviyeden itibaren büyücülük puanıyla Z6 dalgalanma.",
  "source": "Varnhal"
 },
 {
  "id": "v-wild:6",
  "sub": "v-wild",
  "cl": "Sorcerer",
  "level": 6,
  "name": "Dengeli Damar",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 6 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-wild:14",
  "sub": "v-wild",
  "cl": "Sorcerer",
  "level": 14,
  "name": "Damar Yenileme",
  "rule": [
   "restore",
   "sorcery",
   "3",
   "l"
  ],
  "note": "Eylemle üç harcanmış büyücülük puanına kadar yenile.",
  "source": "Varnhal"
 },
 {
  "id": "v-wild:18",
  "sub": "v-wild",
  "cl": "Sorcerer",
  "level": 18,
  "name": "Büyük Kırılma",
  "rule": [
   "blast",
   "4",
   "8",
   "2",
   "Sersemlemiş",
   "l"
  ],
  "note": "Eylem; Dayanıklılık kurtulması, 4Z8 kuvvet ve bir hedef turu sersemletme.",
  "source": "Varnhal"
 },
 {
  "id": "v-storm:1",
  "sub": "v-storm",
  "cl": "Sorcerer",
  "level": 1,
  "name": "Fırtına Adımı",
  "rule": [
   "linked"
  ],
  "note": "Yıldırım/gök gürültüsü büyüsü sonrası hareket.",
  "source": "Varnhal"
 },
 {
  "id": "v-storm:6",
  "sub": "v-storm",
  "cl": "Sorcerer",
  "level": 6,
  "name": "Fırtına Derisi",
  "rule": [
   "resist",
   "Yıldırım"
  ],
  "note": "Yıldırım hasarına direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-storm:14",
  "sub": "v-storm",
  "cl": "Sorcerer",
  "level": 14,
  "name": "Gök Yankısı",
  "rule": [
   "spell",
   "6",
   "Gök gürültüsü"
  ],
  "note": "Turda ilk uygun Sorcerer büyüsüne Z6 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-storm:18",
  "sub": "v-storm",
  "cl": "Sorcerer",
  "level": 18,
  "name": "Fırtına Gözü",
  "rule": [
   "blast",
   "5",
   "6",
   "1",
   "İtildi",
   "l"
  ],
  "note": "Eylem; Çeviklik kurtulması, 5Z6 yıldırım ve itme.",
  "source": "Varnhal"
 },
 {
  "id": "v-shadowmagic:1",
  "sub": "v-shadowmagic",
  "cl": "Sorcerer",
  "level": 1,
  "name": "Gölge İzi",
  "rule": [
   "linked"
  ],
  "note": "Hedefte saldırı avantajı.",
  "source": "Varnhal"
 },
 {
  "id": "v-shadowmagic:6",
  "sub": "v-shadowmagic",
  "cl": "Sorcerer",
  "level": 6,
  "name": "Tutulma Koruması",
  "rule": [
   "resist",
   "Nekrotik"
  ],
  "note": "Nekrotik hasara direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-shadowmagic:14",
  "sub": "v-shadowmagic",
  "cl": "Sorcerer",
  "level": 14,
  "name": "Gölge Siperi",
  "rule": [
   "guard",
   "10",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 10 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-shadowmagic:18",
  "sub": "v-shadowmagic",
  "cl": "Sorcerer",
  "level": 18,
  "name": "Tam Tutulma",
  "rule": [
   "blast",
   "4",
   "8",
   "4",
   "Kör",
   "l"
  ],
  "note": "Eylem; Bilgelik kurtulması, 4Z8 psişik ve körlük.",
  "source": "Varnhal"
 },
 {
  "id": "Fiend Patron:1",
  "sub": "Fiend Patron",
  "cl": "Warlock",
  "level": 1,
  "name": "Karanlık Lütuf",
  "rule": [
   "linked"
  ],
  "note": "Yenilen hedef sonrası geçici SP; erken seçim prototipi.",
  "source": "SRD"
 },
 {
  "id": "Fiend Patron:6",
  "sub": "Fiend Patron",
  "cl": "Warlock",
  "level": 6,
  "name": "Karanlık Talih",
  "rule": [
   "linked"
  ],
  "note": "Başarısız kontrolde Z10.",
  "source": "SRD"
 },
 {
  "id": "Fiend Patron:10",
  "sub": "Fiend Patron",
  "cl": "Warlock",
  "level": 10,
  "name": "İblis Dayanıklılığı",
  "rule": [
   "choiceResist"
  ],
  "note": "Kısa veya uzun dinlenmede tek hasar türü seç; sonraki dinlenmeye kadar.",
  "source": "SRD"
 },
 {
  "id": "Fiend Patron:14",
  "sub": "Fiend Patron",
  "cl": "Warlock",
  "level": 14,
  "name": "Cehenneme Fırlat",
  "rule": [
   "tactics"
  ],
  "note": "Silah, büyü ve reaksiyon isabetinde Karizma kurtulması; 8Z10 psişik (iblis hariç), uzaklaştırma, sonraki kendi turunun sonu, antlaşma yuvasıyla yenileme.",
  "source": "SRD"
 },
 {
  "id": "v-fey:1",
  "sub": "v-fey",
  "cl": "Warlock",
  "level": 1,
  "name": "Dikenli Geçit",
  "rule": [
   "linked"
  ],
  "note": "Hareket ve bir isabet koruması.",
  "source": "Varnhal"
 },
 {
  "id": "v-fey:6",
  "sub": "v-fey",
  "cl": "Warlock",
  "level": 6,
  "name": "Sarayın Cazibesi",
  "rule": [
   "immune",
   "Büyülenmiş"
  ],
  "note": "Büyülenme bağışıklığı.",
  "source": "Varnhal"
 },
 {
  "id": "v-fey:10",
  "sub": "v-fey",
  "cl": "Warlock",
  "level": 10,
  "name": "Diken Siperi",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-fey:14",
  "sub": "v-fey",
  "cl": "Warlock",
  "level": 14,
  "name": "Sarayın Hükmü",
  "rule": [
   "blast",
   "4",
   "6",
   "4",
   "Büyülenmiş",
   "l"
  ],
  "note": "Eylem; Bilgelik kurtulması, 4Z6 psişik ve büyülenme.",
  "source": "Varnhal"
 },
 {
  "id": "v-void:1",
  "sub": "v-void",
  "cl": "Warlock",
  "level": 1,
  "name": "Ufuk Fısıltısı",
  "rule": [
   "linked"
  ],
  "note": "Bilgelik kurtulmasıyla korku.",
  "source": "Varnhal"
 },
 {
  "id": "v-void:6",
  "sub": "v-void",
  "cl": "Warlock",
  "level": 6,
  "name": "Zihin Kabukları",
  "rule": [
   "resist",
   "Psişik"
  ],
  "note": "Psişik hasara direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-void:10",
  "sub": "v-void",
  "cl": "Warlock",
  "level": 10,
  "name": "Sessiz Ufuk",
  "rule": [
   "immune",
   "Korkmuş"
  ],
  "note": "Korku bağışıklığı.",
  "source": "Varnhal"
 },
 {
  "id": "v-void:14",
  "sub": "v-void",
  "cl": "Warlock",
  "level": 14,
  "name": "Uykusuz Bakış",
  "rule": [
   "blast",
   "4",
   "8",
   "4",
   "Etkisiz",
   "l"
  ],
  "note": "Eylem; Bilgelik kurtulması, 4Z8 psişik ve bir hedef turu etkisizlik.",
  "source": "Varnhal"
 },
 {
  "id": "v-hex:1",
  "sub": "v-hex",
  "cl": "Warlock",
  "level": 1,
  "name": "Yitik Kılıç Laneti",
  "rule": [
   "linked"
  ],
  "note": "Tek hedefe ek hasar; silah bağı ve ekipman kuralları kısmi.",
  "source": "Varnhal"
 },
 {
  "id": "v-hex:6",
  "sub": "v-hex",
  "cl": "Warlock",
  "level": 6,
  "name": "Kılıç Siperi",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 6 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-hex:10",
  "sub": "v-hex",
  "cl": "Warlock",
  "level": 10,
  "name": "Yitik Yankı",
  "rule": [
   "hit",
   "4"
  ],
  "note": "Turda ilk yakın silah isabetine Z4 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-hex:14",
  "sub": "v-hex",
  "cl": "Warlock",
  "level": 14,
  "name": "Son Lanet",
  "rule": [
   "blast",
   "4",
   "8",
   "5",
   "İyileşme engeli",
   "l"
  ],
  "note": "Eylem; Karizma kurtulması, 4Z8 nekrotik ve şifa engeli.",
  "source": "Varnhal"
 },
 {
  "id": "Evoker:2",
  "sub": "Evoker",
  "cl": "Wizard",
  "level": 2,
  "name": "Çağrışım Yolu",
  "rule": [
   "linked"
  ],
  "note": "3. seviyede güçlü basit büyü; ek kitap seçimleri manuel.",
  "source": "SRD"
 },
 {
  "id": "Evoker:6",
  "sub": "Evoker",
  "cl": "Wizard",
  "level": 6,
  "name": "Büyü Biçimlendirme",
  "rule": [
   "linked"
  ],
  "note": "Seçili alan çağrışım büyüsünde en fazla 1 + temel büyü derecesi kadar hedefi otomatik korur; üç eğitim hedefiyle sınırlı.",
  "source": "SRD"
 },
 {
  "id": "Evoker:10",
  "sub": "Evoker",
  "cl": "Wizard",
  "level": 10,
  "name": "Güçlendirilmiş Çağrışım",
  "rule": [
   "tactics"
  ],
  "note": "Wizard çağrışım büyüsünün bir hasar zarına Zekâ değiştiricisi; kurtulmada yarım hasardan önce, tek büyüde bir kez.",
  "source": "SRD"
 },
 {
  "id": "Evoker:14",
  "sub": "Evoker",
  "cl": "Wizard",
  "level": 14,
  "name": "Aşırı Güç",
  "rule": [
   "tactics"
  ],
  "note": "1–5. derece Wizard hasar büyüsünü azamiye çıkar; ilk kullanım ücretsiz, sonraki kullanımlar artan nekrotik geri tepme ve uzun dinlenme sıfırlaması.",
  "source": "SRD"
 },
 {
  "id": "v-ward:2",
  "sub": "v-ward",
  "cl": "Wizard",
  "level": 2,
  "name": "Hisar Bariyeri",
  "rule": [
   "linked"
  ],
  "note": "Hasar emen bariyer.",
  "source": "Varnhal"
 },
 {
  "id": "v-ward:6",
  "sub": "v-ward",
  "cl": "Wizard",
  "level": 6,
  "name": "Yedek Hisar",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-ward:10",
  "sub": "v-ward",
  "cl": "Wizard",
  "level": 10,
  "name": "Hisarın Direnci",
  "rule": [
   "resist",
   "Kuvvet"
  ],
  "note": "Kuvvet hasarına direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-ward:14",
  "sub": "v-ward",
  "cl": "Wizard",
  "level": 14,
  "name": "Son Duvar",
  "rule": [
   "temp",
   "16",
   "l"
  ],
  "note": "Bonus eylemle 16 geçici SP.",
  "source": "Varnhal"
 },
 {
  "id": "v-conj:2",
  "sub": "v-conj",
  "cl": "Wizard",
  "level": 2,
  "name": "Eşik Adımı",
  "rule": [
   "linked"
  ],
  "note": "ZE onaylı geçit.",
  "source": "Varnhal"
 },
 {
  "id": "v-conj:6",
  "sub": "v-conj",
  "cl": "Wizard",
  "level": 6,
  "name": "Eşik Siperi",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 6 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-conj:10",
  "sub": "v-conj",
  "cl": "Wizard",
  "level": 10,
  "name": "Geçit Ustası",
  "rule": [
   "tactics"
  ],
  "note": "60 ft boş kareye bonus ışınlanma ve bitişik istekli müttefiki beraber taşıma; görüş, menzil ve alan denetimi.",
  "source": "Varnhal"
 },
 {
  "id": "v-conj:14",
  "sub": "v-conj",
  "cl": "Wizard",
  "level": 14,
  "name": "Eşiğin Çöküşü",
  "rule": [
   "blast",
   "4",
   "6",
   "1",
   "İtildi",
   "l"
  ],
  "note": "Eylem; Çeviklik kurtulması, 4Z6 kuvvet ve itme.",
  "source": "Varnhal"
 },
 {
  "id": "v-divine:2",
  "sub": "v-divine",
  "cl": "Wizard",
  "level": 2,
  "name": "Kader İşareti",
  "rule": [
   "linked"
  ],
  "note": "Sonraki kurtulmaya Z4 ceza.",
  "source": "Varnhal"
 },
 {
  "id": "v-divine:6",
  "sub": "v-divine",
  "cl": "Wizard",
  "level": 6,
  "name": "İkinci Okuma",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı bilgi veya sezgi kontrolünde +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-divine:10",
  "sub": "v-divine",
  "cl": "Wizard",
  "level": 10,
  "name": "Kader Siperi",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-divine:14",
  "sub": "v-divine",
  "cl": "Wizard",
  "level": 14,
  "name": "Kaderin Düğümü",
  "rule": [
   "restore",
   "recovery",
   "1",
   "l"
  ],
  "note": "Eylemle büyü geri kazanım hakkını yenile.",
  "source": "Varnhal"
 },
 {
  "id": "v-enchant:2",
  "sub": "v-enchant",
  "cl": "Wizard",
  "level": 2,
  "name": "İrade Düğümü",
  "rule": [
   "linked"
  ],
  "note": "Başarısız kurtulmada büyülenme.",
  "source": "Varnhal"
 },
 {
  "id": "v-enchant:6",
  "sub": "v-enchant",
  "cl": "Wizard",
  "level": 6,
  "name": "Zihin Siperi",
  "rule": [
   "resist",
   "Psişik"
  ],
  "note": "Psişik hasara direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-enchant:10",
  "sub": "v-enchant",
  "cl": "Wizard",
  "level": 10,
  "name": "İrade Koruması",
  "rule": [
   "immune",
   "Büyülenmiş"
  ],
  "note": "Büyülenme bağışıklığı.",
  "source": "Varnhal"
 },
 {
  "id": "v-enchant:14",
  "sub": "v-enchant",
  "cl": "Wizard",
  "level": 14,
  "name": "Büyük Buyruk",
  "rule": [
   "blast",
   "3",
   "8",
   "4",
   "Emir altında",
   "l"
  ],
  "note": "Eylem; Bilgelik kurtulması, 3Z8 psişik ve ZE yorumlu emir.",
  "source": "Varnhal"
 },
 {
  "id": "v-illusion:2",
  "sub": "v-illusion",
  "cl": "Wizard",
  "level": 2,
  "name": "Ayna Sureti",
  "rule": [
   "linked"
  ],
  "note": "Z6 ile bir isabeti önleme şansı.",
  "source": "Varnhal"
 },
 {
  "id": "v-illusion:6",
  "sub": "v-illusion",
  "cl": "Wizard",
  "level": 6,
  "name": "Sisli Görüş",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı aldatma veya gizlilik kontrolünde +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-illusion:10",
  "sub": "v-illusion",
  "cl": "Wizard",
  "level": 10,
  "name": "Ayna Zırhı",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-illusion:14",
  "sub": "v-illusion",
  "cl": "Wizard",
  "level": 14,
  "name": "Sahte Ufuk",
  "rule": [
   "blast",
   "3",
   "8",
   "4",
   "Kör",
   "l"
  ],
  "note": "Eylem; Bilgelik kurtulması, 3Z8 psişik ve körlük.",
  "source": "Varnhal"
 },
 {
  "id": "v-necro:2",
  "sub": "v-necro",
  "cl": "Wizard",
  "level": 2,
  "name": "Kemik Yankısı",
  "rule": [
   "linked"
  ],
  "note": "Nekrotik büyü ile biriken yankı.",
  "source": "Varnhal"
 },
 {
  "id": "v-necro:6",
  "sub": "v-necro",
  "cl": "Wizard",
  "level": 6,
  "name": "Kemik Zırhı",
  "rule": [
   "guard",
   "6",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 6 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-necro:10",
  "sub": "v-necro",
  "cl": "Wizard",
  "level": 10,
  "name": "Ölüm Direnci",
  "rule": [
   "resist",
   "Nekrotik"
  ],
  "note": "Nekrotik hasara direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-necro:14",
  "sub": "v-necro",
  "cl": "Wizard",
  "level": 14,
  "name": "Kemik Çağrısı",
  "rule": [
   "blast",
   "4",
   "6",
   "2",
   "Korkmuş",
   "l"
  ],
  "note": "Eylem; Dayanıklılık kurtulması, 4Z6 nekrotik ve korku.",
  "source": "Varnhal"
 },
 {
  "id": "v-transmute:2",
  "sub": "v-transmute",
  "cl": "Wizard",
  "level": 2,
  "name": "Madde Mührü",
  "rule": [
   "linked"
  ],
  "note": "Seçilen elemente direnç.",
  "source": "Varnhal"
 },
 {
  "id": "v-transmute:6",
  "sub": "v-transmute",
  "cl": "Wizard",
  "level": 6,
  "name": "Esnek Madde",
  "rule": [
   "check",
   "2"
  ],
  "note": "ZE onaylı araç veya doğa kontrolünde +2.",
  "source": "Varnhal"
 },
 {
  "id": "v-transmute:10",
  "sub": "v-transmute",
  "cl": "Wizard",
  "level": 10,
  "name": "Madde Siperi",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-transmute:14",
  "sub": "v-transmute",
  "cl": "Wizard",
  "level": 14,
  "name": "Madde Dönüşümü",
  "rule": [
   "heal",
   "3",
   "6",
   "l"
  ],
  "note": "Eylemle 3Z6 + Zekâ SP.",
  "source": "Varnhal"
 },
 {
  "id": "v-bladechant:2",
  "sub": "v-bladechant",
  "cl": "Wizard",
  "level": 2,
  "name": "Rün Duruşu",
  "rule": [
   "linked"
  ],
  "note": "Hafif zırh şartıyla ZS ve konsantrasyon bonusu.",
  "source": "Varnhal"
 },
 {
  "id": "v-bladechant:6",
  "sub": "v-bladechant",
  "cl": "Wizard",
  "level": 6,
  "name": "Rün Vuruşu",
  "rule": [
   "hit",
   "4"
  ],
  "note": "Turda ilk yakın silah isabetine Z4 ek hasar.",
  "source": "Varnhal"
 },
 {
  "id": "v-bladechant:10",
  "sub": "v-bladechant",
  "cl": "Wizard",
  "level": 10,
  "name": "Rün Siperi",
  "rule": [
   "guard",
   "8",
   "s"
  ],
  "note": "Bonus eylemle sonraki isabete 8 koruma.",
  "source": "Varnhal"
 },
 {
  "id": "v-bladechant:14",
  "sub": "v-bladechant",
  "cl": "Wizard",
  "level": 14,
  "name": "Son Nakarat",
  "rule": [
   "hit",
   "6"
  ],
  "note": "Turda ilk yakın silah isabetine Z6 ek hasar; önceki Z4 yerine geçer.",
  "source": "Varnhal"
 }
];
if(typeof module!=='undefined')module.exports=LevelFeatureData;

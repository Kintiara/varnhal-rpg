'use strict';
// Design catalog only: names and concepts are not implemented abilities. Legacy IDs for two third-caster paths retained for migration.
const VarnhalSubclassCatalog = [
  {
    "id": "Berserker",
    "cl": "Barbarian",
    "name": "Çılgın Savaşçı",
    "source": "SRD",
    "concept": "öfke ve yakın dövüş",
    "levels": [
      3,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "barbarian-1",
    "status": "design-draft"
  },
  {
    "id": "v-beast",
    "cl": "Barbarian",
    "name": "Bozkırın Dişi",
    "source": "Varnhal",
    "concept": "Her öfke başında kurt: takip, ayı: geçici SP, şahin: hareket; turda bir seçim.",
    "levels": [
      3,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "barbarian-2",
    "status": "design-draft"
  },
  {
    "id": "v-chaos",
    "cl": "Barbarian",
    "name": "Kırık Rün",
    "source": "Varnhal",
    "concept": "Öfke başında Z6 rün çek; sonuçlar hareket, siper, geri itme, koruma, kuvvet hasarı veya kaynak yenileme.",
    "levels": [
      3,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "barbarian-3",
    "status": "design-draft"
  },
  {
    "id": "v-colossus",
    "cl": "Barbarian",
    "name": "Dağ Omuzu",
    "source": "Varnhal",
    "concept": "Öfke sırasında taşıma gücü ve erişim; turda bir başarılı fırlatmada hedefi it.",
    "levels": [
      3,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "barbarian-4",
    "status": "design-draft"
  },
  {
    "id": "College of Lore",
    "cl": "Bard",
    "name": "Bilgi Koleji",
    "source": "SRD",
    "concept": "bilgi ve destek",
    "levels": [
      3,
      6,
      14
    ],
    "locked": false,
    "artKey": "bard-1",
    "status": "design-draft"
  },
  {
    "id": "v-banner",
    "cl": "Bard",
    "name": "Sancak Ezgisi",
    "source": "Varnhal",
    "concept": "İlham alan müttefik saldırmak yerine ilham zarını geçici SP olarak kullanabilir.",
    "levels": [
      3,
      6,
      14
    ],
    "locked": false,
    "artKey": "bard-2",
    "status": "design-draft"
  },
  {
    "id": "v-blade",
    "cl": "Bard",
    "name": "Çelik Nakarat",
    "source": "Varnhal",
    "concept": "İsabetten sonra ilham harcayarak adım, siper veya ikinci hedefe küçük hasar seç.",
    "levels": [
      3,
      6,
      14
    ],
    "locked": false,
    "artKey": "bard-3",
    "status": "design-draft"
  },
  {
    "id": "v-glamour",
    "cl": "Bard",
    "name": "Ay Sahnesi",
    "source": "Varnhal",
    "concept": "İlhamı harcayarak iki müttefike geçici SP veya tepkisiz kısa hareket ver.",
    "levels": [
      3,
      6,
      14
    ],
    "locked": false,
    "artKey": "bard-4",
    "status": "design-draft"
  },
  {
    "id": "Life Domain",
    "cl": "Cleric",
    "name": "Yaşam Alanı",
    "source": "SRD",
    "concept": "şifa",
    "levels": [
      1,
      2,
      6,
      8,
      17
    ],
    "locked": false,
    "artKey": "cleric-1",
    "status": "design-draft"
  },
  {
    "id": "v-dawn",
    "cl": "Cleric",
    "name": "Şafak Mührü",
    "source": "Varnhal",
    "concept": "İlahi kaynakla ışık alanı; başarısız kurtulmada ışınım hasarı ve kısa süreli işaret.",
    "levels": [
      1,
      2,
      6,
      8,
      17
    ],
    "locked": false,
    "artKey": "cleric-2",
    "status": "design-draft"
  },
  {
    "id": "v-archive",
    "cl": "Cleric",
    "name": "Mühürlü Arşiv",
    "source": "Varnhal",
    "concept": "Uzun dinlenmede bir bilgi alanı seç; ilgili başarısız kontrolde sınırlı tekrar.",
    "levels": [
      1,
      2,
      6,
      8,
      17
    ],
    "locked": false,
    "artKey": "cleric-3",
    "status": "design-draft"
  },
  {
    "id": "v-root",
    "cl": "Cleric",
    "name": "Köklerin Sesi",
    "source": "Varnhal",
    "concept": "İlahi kaynakla sarmaşık alanı; hedefin hareketi ve müttefiklere siper.",
    "levels": [
      1,
      2,
      6,
      8,
      17
    ],
    "locked": false,
    "artKey": "cleric-4",
    "status": "design-draft"
  },
  {
    "id": "v-thunder",
    "cl": "Cleric",
    "name": "Gök Çanı",
    "source": "Varnhal",
    "concept": "İlahi kaynakla yankı darbesi; başarısız kurtulmada itme ve gök gürültüsü hasarı.",
    "levels": [
      1,
      2,
      6,
      8,
      17
    ],
    "locked": false,
    "artKey": "cleric-5",
    "status": "design-draft"
  },
  {
    "id": "v-mirror",
    "cl": "Cleric",
    "name": "Bin Yüz",
    "source": "Varnhal",
    "concept": "İlahi kaynakla bir yanılsama işareti; ilk hedefli saldırının yönünü saptırma.",
    "levels": [
      1,
      2,
      6,
      8,
      17
    ],
    "locked": false,
    "artKey": "cleric-6",
    "status": "design-draft"
  },
  {
    "id": "v-war",
    "cl": "Cleric",
    "name": "Demir Mihrap",
    "source": "Varnhal",
    "concept": "İlahi kaynağı bir müttefikin saldırı isabetine veya geçici savunmasına dönüştür.",
    "levels": [
      1,
      2,
      6,
      8,
      17
    ],
    "locked": false,
    "artKey": "cleric-7",
    "status": "design-draft"
  },
  {
    "id": "v-death",
    "cl": "Cleric",
    "name": "Son Kandil",
    "source": "Varnhal",
    "concept": "Düşen yaratığın yankısını mühürle; sonraki nekrotik saldırıda sınırlı ek hasar veya can desteği.",
    "levels": [
      1,
      2,
      6,
      8,
      17
    ],
    "locked": false,
    "artKey": "cleric-8",
    "status": "design-draft"
  },
  {
    "id": "Circle of the Land",
    "cl": "Druid",
    "name": "Toprak Çemberi",
    "source": "SRD",
    "concept": "arazi büyüleri",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "druid-1",
    "status": "design-draft"
  },
  {
    "id": "v-moon",
    "cl": "Druid",
    "name": "Gümüş Pençe",
    "source": "Varnhal",
    "concept": "Dönüşüm başında avcı, muhafız veya izci profili; farklı eylem ve hareket.",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "druid-2",
    "status": "design-draft"
  },
  {
    "id": "v-spore",
    "cl": "Druid",
    "name": "Küf Bahçesi",
    "source": "Varnhal",
    "concept": "Spor alanını büyüt; turda bir alana giren düşmana nekrotik etki.",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "druid-3",
    "status": "design-draft"
  },
  {
    "id": "v-stars",
    "cl": "Druid",
    "name": "Göğün Haritası",
    "source": "Varnhal",
    "concept": "Yıldız haritasında üç işaret; şifa, menzilli vuruş veya konsantrasyon desteği.",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "druid-4",
    "status": "design-draft"
  },
  {
    "id": "Champion",
    "cl": "Fighter",
    "name": "Şampiyon",
    "source": "SRD",
    "concept": "kritik ve atletizm",
    "levels": [
      3,
      7,
      10,
      15,
      18
    ],
    "locked": false,
    "artKey": "fighter-1",
    "status": "design-draft"
  },
  {
    "id": "v-tactician",
    "cl": "Fighter",
    "name": "Cephe Dokuyucu",
    "source": "Varnhal",
    "concept": "Taktik zarını saldırıdan sonra siper, yer değişimi veya rakibin tepki engeline harca.",
    "levels": [
      3,
      7,
      10,
      15,
      18
    ],
    "locked": false,
    "artKey": "fighter-2",
    "status": "design-draft"
  },
  {
    "id": "Eldritch Knight",
    "cl": "Fighter",
    "name": "Rün Kılıcı",
    "source": "Varnhal",
    "concept": "Üçte bir büyü ilerlemesi; silaha rün bağla, isabetten sonra sınırlı rün tetikle.",
    "levels": [
      3,
      7,
      10,
      15,
      18
    ],
    "locked": false,
    "artKey": "fighter-3",
    "status": "design-draft"
  },
  {
    "id": "v-archer",
    "cl": "Fighter",
    "name": "Mühürlü Ok",
    "source": "Varnhal",
    "concept": "Kısa dinlenme yükleriyle işaret, zincirleme ok veya sisli ok.",
    "levels": [
      3,
      7,
      10,
      15,
      18
    ],
    "locked": false,
    "artKey": "fighter-4",
    "status": "design-draft"
  },
  {
    "id": "Warrior of the Open Hand",
    "cl": "Monk",
    "name": "Açık El Savaşçısı",
    "source": "SRD",
    "concept": "silahsız kontrol",
    "levels": [
      3,
      6,
      11,
      17
    ],
    "locked": false,
    "artKey": "monk-1",
    "status": "design-draft"
  },
  {
    "id": "v-shadow",
    "cl": "Monk",
    "name": "Gece Adımı",
    "source": "Varnhal",
    "concept": "Odak harcayarak gölge alanları arasında hareket ve sonraki vuruşa işaret.",
    "levels": [
      3,
      6,
      11,
      17
    ],
    "locked": false,
    "artKey": "monk-2",
    "status": "design-draft"
  },
  {
    "id": "v-elements",
    "cl": "Monk",
    "name": "Dört Akım",
    "source": "Varnhal",
    "concept": "Odakla akım seç; itme, çekme, yavaşlatma veya kısa savunma.",
    "levels": [
      3,
      6,
      11,
      17
    ],
    "locked": false,
    "artKey": "monk-3",
    "status": "design-draft"
  },
  {
    "id": "v-drunken",
    "cl": "Monk",
    "name": "Kırık Adım",
    "source": "Varnhal",
    "concept": "Iskalanan yakın saldırıdan sonra sınırlı tepki hareketi; odakla yön değiştirme.",
    "levels": [
      3,
      6,
      11,
      17
    ],
    "locked": false,
    "artKey": "monk-4",
    "status": "design-draft"
  },
  {
    "id": "Oath of Devotion",
    "cl": "Paladin",
    "name": "Adanmışlık Yemini",
    "source": "SRD",
    "concept": "kutsal koruma",
    "levels": [
      1,
      3,
      7,
      15,
      20
    ],
    "locked": false,
    "artKey": "paladin-1",
    "status": "design-draft"
  },
  {
    "id": "v-ancients",
    "cl": "Paladin",
    "name": "Yeşil Ant",
    "source": "Varnhal",
    "concept": "Yemin kaynağıyla filiz alanı ve kısa koruma; aura ile büyüye direnç teması.",
    "levels": [
      1,
      3,
      7,
      15,
      20
    ],
    "locked": false,
    "artKey": "paladin-2",
    "status": "design-draft"
  },
  {
    "id": "v-vengeance",
    "cl": "Paladin",
    "name": "Kızıl Hüküm",
    "source": "Varnhal",
    "concept": "Bir düşmanı yemin hedefi yap; takibi ve hedefe özgü saldırıyı güçlendir.",
    "levels": [
      1,
      3,
      7,
      15,
      20
    ],
    "locked": false,
    "artKey": "paladin-3",
    "status": "design-draft"
  },
  {
    "id": "v-crown",
    "cl": "Paladin",
    "name": "Taş Taç",
    "source": "Varnhal",
    "concept": "Müttefiki korumak için tepkiyle hasarın bir bölümünü üstlen; yemin kaynağıyla grup siper.",
    "levels": [
      1,
      3,
      7,
      15,
      20
    ],
    "locked": false,
    "artKey": "paladin-4",
    "status": "design-draft"
  },
  {
    "id": "v-oathbreaker",
    "cl": "Paladin",
    "name": "Yeminbozan (Oathbreaker)",
    "source": "Varnhal",
    "concept": "Her kampanyada ZE onayıyla, en az 3 Paladin seviyesinde ve bilinçli yemin terkinde seçilebilen özgün yol; korku ve karanlık güçler. Tek ihlal otomatik dönüşüm değildir.",
    "levels": [
      1,
      3,
      7,
      15,
      20
    ],
    "locked": true,
    "artKey": "paladin-5",
    "status": "design-draft"
  },
  {
    "id": "Hunter",
    "cl": "Ranger",
    "name": "Avcı",
    "source": "SRD",
    "concept": "av ve saldırı",
    "levels": [
      3,
      7,
      11,
      15
    ],
    "locked": false,
    "artKey": "ranger-1",
    "status": "design-draft"
  },
  {
    "id": "v-companion",
    "cl": "Ranger",
    "name": "Yaban Bağı",
    "source": "Varnhal",
    "concept": "Bağlı yoldaş için saldırı, koruma veya iz sürme komutu; ayrı eylem takibi.",
    "levels": [
      3,
      7,
      11,
      15
    ],
    "locked": false,
    "artKey": "ranger-2",
    "status": "design-draft"
  },
  {
    "id": "v-gloom",
    "cl": "Ranger",
    "name": "Alacakaranlık İzi",
    "source": "Varnhal",
    "concept": "İlk turda iz işareti; gölgede konum değişimi ve pusu bonusu.",
    "levels": [
      3,
      7,
      11,
      15
    ],
    "locked": false,
    "artKey": "ranger-3",
    "status": "design-draft"
  },
  {
    "id": "v-swarm",
    "cl": "Ranger",
    "name": "Bin Kanat",
    "source": "Varnhal",
    "concept": "Turda bir sürü seçeneği: itme, çekme veya görüşü kapatan alan.",
    "levels": [
      3,
      7,
      11,
      15
    ],
    "locked": false,
    "artKey": "ranger-4",
    "status": "design-draft"
  },
  {
    "id": "Thief",
    "cl": "Rogue",
    "name": "Hırsız",
    "source": "SRD",
    "concept": "çeviklik ve eşya",
    "levels": [
      3,
      9,
      13,
      17
    ],
    "locked": false,
    "artKey": "rogue-1",
    "status": "design-draft"
  },
  {
    "id": "v-assassin",
    "cl": "Rogue",
    "name": "Sessiz Mühür",
    "source": "Varnhal",
    "concept": "İlk turda seçilen av hedefi; sürpriz veya pusu koşullarında sınırlı ek etki.",
    "levels": [
      3,
      9,
      13,
      17
    ],
    "locked": false,
    "artKey": "rogue-2",
    "status": "design-draft"
  },
  {
    "id": "Arcane Trickster",
    "cl": "Rogue",
    "name": "Sis Hırsızı",
    "source": "Varnhal",
    "concept": "Üçte bir büyü ilerlemesi; yanılsama işareti ve uzaktan küçük nesne etkileşimi.",
    "levels": [
      3,
      9,
      13,
      17
    ],
    "locked": false,
    "artKey": "rogue-3",
    "status": "design-draft"
  },
  {
    "id": "v-duelist",
    "cl": "Rogue",
    "name": "İnce Çelik",
    "source": "Varnhal",
    "concept": "Tek rakiple yakın dövüşte çevik adım; rakibin ilk fırsat saldırısını sınırlayan tepki.",
    "levels": [
      3,
      9,
      13,
      17
    ],
    "locked": false,
    "artKey": "rogue-4",
    "status": "design-draft"
  },
  {
    "id": "Draconic Sorcery",
    "cl": "Sorcerer",
    "name": "Ejderha Büyücülüğü",
    "source": "SRD",
    "concept": "ejderha soyu",
    "levels": [
      1,
      6,
      14,
      18
    ],
    "locked": false,
    "artKey": "sorcerer-1",
    "status": "design-draft"
  },
  {
    "id": "v-wild",
    "cl": "Sorcerer",
    "name": "Çatlak Damar",
    "source": "Varnhal",
    "concept": "Büyü puanı harcandığında isteğe bağlı Z6 dalgalanma; yarar ve bedel eşleştirilir.",
    "levels": [
      1,
      6,
      14,
      18
    ],
    "locked": false,
    "artKey": "sorcerer-2",
    "status": "design-draft"
  },
  {
    "id": "v-storm",
    "cl": "Sorcerer",
    "name": "Fırtına Damarı",
    "source": "Varnhal",
    "concept": "Yıldırım veya gök gürültüsü büyüsü sonrası kısa hareket ve yankı işareti.",
    "levels": [
      1,
      6,
      14,
      18
    ],
    "locked": false,
    "artKey": "sorcerer-3",
    "status": "design-draft"
  },
  {
    "id": "v-shadowmagic",
    "cl": "Sorcerer",
    "name": "Tutulma Soyu",
    "source": "Varnhal",
    "concept": "Büyü puanı ile gölge izi; hedefi işaretleyen kısa süreli gölge refakatçisi.",
    "levels": [
      1,
      6,
      14,
      18
    ],
    "locked": false,
    "artKey": "sorcerer-4",
    "status": "design-draft"
  },
  {
    "id": "Fiend Patron",
    "cl": "Warlock",
    "name": "İblis Hamisi",
    "source": "SRD",
    "concept": "karanlık güç",
    "levels": [
      1,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "warlock-1",
    "status": "design-draft"
  },
  {
    "id": "v-fey",
    "cl": "Warlock",
    "name": "Dikenli Saray",
    "source": "Varnhal",
    "concept": "Antlaşma yüküyle kısa yer değiştirme ve cazibe işareti; ilk tepkiye karşı siper.",
    "levels": [
      1,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "warlock-2",
    "status": "design-draft"
  },
  {
    "id": "v-void",
    "cl": "Warlock",
    "name": "Uykusuz Ufuk",
    "source": "Varnhal",
    "concept": "Zihin işaretiyle korku veya zihinsel iletişim; başarısız kurtulmada kısa tepki kısıtı.",
    "levels": [
      1,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "warlock-3",
    "status": "design-draft"
  },
  {
    "id": "v-hex",
    "cl": "Warlock",
    "name": "Yitik Kılıç",
    "source": "Varnhal",
    "concept": "Antlaşma silahı bağı; tek hedefe lanet, sınırlı savunma ve isabet sonrası yankı.",
    "levels": [
      1,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "warlock-4",
    "status": "design-draft"
  },
  {
    "id": "Evoker",
    "cl": "Wizard",
    "name": "Çağrışım Büyücüsü",
    "source": "SRD",
    "concept": "saldırı büyüsü",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "wizard-1",
    "status": "design-draft"
  },
  {
    "id": "v-ward",
    "cl": "Wizard",
    "name": "Hisar Yazmanı",
    "source": "Varnhal",
    "concept": "Koruma büyüleriyle sınırlı bariyer yükü üret; tepkiyle bir müttefike aktar.",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "wizard-2",
    "status": "design-draft"
  },
  {
    "id": "v-conj",
    "cl": "Wizard",
    "name": "Eşik Mimarı",
    "source": "Varnhal",
    "concept": "Çağırma veya kısa geçit; uzun dinlenme başına konum değişimi yükü.",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "wizard-3",
    "status": "design-draft"
  },
  {
    "id": "v-divine",
    "cl": "Wizard",
    "name": "Kader Dokuyucu",
    "source": "Varnhal",
    "concept": "Dinlenmede iki işaret zarı; sonucu değiştirmek yerine sınırlı artı/eksi olarak harca.",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "wizard-4",
    "status": "design-draft"
  },
  {
    "id": "v-enchant",
    "cl": "Wizard",
    "name": "İrade Oymacısı",
    "source": "Varnhal",
    "concept": "Büyülenmiş hedefe zihin işareti; sınırlı ikinci kurtulmayı yönlendir.",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "wizard-5",
    "status": "design-draft"
  },
  {
    "id": "v-illusion",
    "cl": "Wizard",
    "name": "Ayna Mimarı",
    "source": "Varnhal",
    "concept": "Yanılsama kopyasına ilk saldırıyı yöneltme veya alanın görüşünü değiştirme.",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "wizard-6",
    "status": "design-draft"
  },
  {
    "id": "v-necro",
    "cl": "Wizard",
    "name": "Kemik Yazmanı",
    "source": "Varnhal",
    "concept": "Nekrotik büyülerle yankı biriktir; çağrılan hizmetkârın eylemine harca.",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "wizard-7",
    "status": "design-draft"
  },
  {
    "id": "v-transmute",
    "cl": "Wizard",
    "name": "Madde Dokuyucu",
    "source": "Varnhal",
    "concept": "Dinlenmede madde mührü seç; dayanıklılık, hareket veya element savunması.",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "wizard-8",
    "status": "design-draft"
  },
  {
    "id": "v-bladechant",
    "cl": "Wizard",
    "name": "Rün Dansçısı",
    "source": "Varnhal",
    "concept": "Sınırlı rün duruşu; hareket ve savunma, daha sonra silah-büyü eylem bağlantısı.",
    "levels": [
      2,
      6,
      10,
      14
    ],
    "locked": false,
    "artKey": "wizard-9",
    "status": "design-draft"
  }
];
if(typeof module!=='undefined')module.exports=VarnhalSubclassCatalog;

# Varnhal RPG — 0.2.0-dev.6

Dev.4 üzerine eklenen yerel alfa. Önceki sürümler korunmuştur.

## Çalıştırma
ZIP'i çıkarın. Klasörde terminal açıp `python -m http.server 8000` (Windows'ta gerekirse `py -m http.server 8000`) çalıştırın. Tarayıcıda `http://localhost:8000` adresine girin. Karakter oluşturma tek HTML olarak da açılabilir; 3B zar atölyesi ES modülleri ve WebGL gerektirdiği için HTTP üzerinden açılmalıdır. Ana sayfadan 3B zar atölyesine geçin. `ornek-sinif.png` ve `ornek-karakter.png` gerçek Chromium DOM ekran görüntüleridir.

## Dev.5
- Sınıf adımına silah ustalığı (38 silah tanımı; savaşçı 3, barbar/korucu/paladin/düzenbaz 2), dört SRD dövüş stili, ruhbanın iki ilahi düzeni, druidin iki ilksel düzeni, antlaşma büyücüsünün beş seviye 1 çağrısı eklendi. Geçersiz ve tekrarlı seçimler engellenir. Sınıf düzeninden gelen zırh/silah eğitimi, ek basit büyü kapasitesi ve Gizem/Din/Doğa beceri katkıları hesaplanır. Dövüş stilleri, ustalık etkileri, çağrı büyüleri ve savaş kaynaklarının kullanımı henüz savaş motorunda uygulanmaz.
- Alt sınıflar için 3. seviye SRD yolu bilgisi gösterilir; alt sınıf seçimi ve seviye gelişim motoru henüz yoktur.
- Örnek Neris'e hançer ve kısa kılıç ustalığı tanımlandı; Dev.4 köken, kabiliyet ve beceri mekanikleri korunur. Yeni kayıtlar schemaVersion 6; eski kayıtlar değiştirilmez. Depolama origin bağımlıdır.
- Orijinal Varnhal panelinin Three.js ve Cannon tabanlı zar motoru `lib/` altında yeniden kullanıldı. Ayrı `zar-3d.html` atölyesi: Z4/Z6/Z8/Z10/Z12/Z20/Z100, 1–4 adet, 4Z6 en düşüğü çıkar, klasik/obsidyen/altın/kemik paletleri. Motor, düz durmayan veya zaman aşımında hareket eden zarı sonuç olarak kabul etmeyecek şekilde değiştirildi. Fiziksel adalet/dağılım ve tüm zar türleri doğrulanmadı. Doğal 1/20 renklendirmesi görseldir; beceri kontrolünde otomatik başarı/başarısızlık anlamına gelmez. Macera ve karakter dağıtımındaki zarlar henüz atölyeye bağlı değildir. Sesler, tam sinematik tema ve savaş animasyonları sonraki aşamalara bırakıldı.

## Test
- `node test-rules.cjs`: 1296 tür/geçmiş/sınıf kombinasyonu, sınıf seçim doğrulaması, düzen bonusları ve önceki kural testleri başarılı.
- `python test-browser.py`: Chromium DOM akışı, örnek kayıt, dövüş stili ve ustalık seçimleri, yeni karakter ve önceki macera akışı başarılı. localStorage bellek taklidi kullanıldı.
- `python test-dice.py`: modüller yüklendi fakat bu ortamda WebGL bağlamı oluşturulamadı; 3B animasyon/sonuç testi başarısız (ortam kısıtı). Yerel donanım hızlandırmalı tarayıcıda denenmeli. Bu sürümde 3B atölyenin çalışması garanti edilmez.
- 3B motorun özgün kodu kullanıcının sağladığı arşivden. Three.js ve Cannon-es MIT bildirimleri `lib/LICENSES.txt` içinde; halka açık dağıtım öncesi kaynakların tam sürümü ve özgün kodun dağıtım hakkı kontrol edilmeli.

## Sıradaki
Sınıf büyüleri, başlangıç ekipmanı, donanımlı ZS, alt sınıflar ve seviye atlama. Sonra tüm zar çağrılarını ortak fiziksel zar servisine bağlamak, erişilebilir düşük grafik modu ve kalıcı sunucu kayıtları. Ana menü sinematik tasarımı ertelendi.

## Kaynak ve lisans
https://www.dndbeyond.com/srd
https://www.dndbeyond.com/sources/dnd/br-2024/character-origins
https://www.dndbeyond.com/sources/dnd/br-2024/creating-a-character
https://www.dndbeyond.com/sources/dnd/br-2024/feats
https://www.dndbeyond.com/sources/dnd/br-2024/character-classes
https://www.dndbeyond.com/sources/dnd/br-2024/equipment
Türkçe kılavuz https://maceracilarloncasi.github.io/kilavuz/ önceki sürümlerde açılamadı. Türkçe ifadeler bağımsız uyarlamadır; özgün geçmişler Varnhal için tasarlanmıştır.

This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode. Türkçe metinler uyarlanmıştır. Resmî D&D ürünü değildir.

## Dev.6 — 16 Aralık 2026
- 51 seviye 0–1 büyü tanımı, sekiz büyü kullanan sınıfın seviye 1 seçim sınırları. Büyücü için altı kitap büyüsü ve bunlardan dört hazırlanmış büyü; büyü kitabında hazırlanmamış ritüeller de listelenir. Tür ve köken büyüleri ayrı kaynak olarak görünür. Yeni kayıt şeması 7; eski kayıtlar otomatik değiştirilmez.
- Bağımsız büyü atölyesi: sınıf hakları, ücretsiz köken kullanımları, ritüel hakkı tüketmeme, antlaşma hakkının kısa dinlenmede yenilenmesi, uzun dinlenme, konsantrasyon, 5 hasar sonrası Dayanıklılık kurtulması, örnek hedef üzerinde seçili saldırı/hasar/iyileştirme testleri. Ana menüde Örnek büyücüyü dene. Kayıtlı karakterler de atölyeye girebilir.
- Atölye kampanyaya veri yazmaz; test sahnesidir. Tam büyü listeleri, çağrı seçenekleri (kitap/zincir), bileşenler, menzil, süre, çok hedef, reaksiyonlar, konsantrasyon etkileri ve tam savaş entegrasyonu bekliyor. Bazı büyüler yalnız açıklama olarak bulunur. Sayısal zarlar 3B zar motoruna bağlı değil. Kullanıcı kayıtları tarayıcı origin'ine bağlıdır. Sinematik ana menü değiştirilmedi.
- `python test-spells.py`: 12 sınıf seçim sınırı, kaynak tüketimi, ritüel, konsantrasyon, dinlenme, örnek ve yeni büyü seçimlerinin Chromium testi geçti; depolama bellek taklididir. `node test-rules.cjs`: önceki 1296 kombinasyon testi geçti. Bütün büyülerin tam kuralları ve çoklu cihaz gerçek depolaması henüz test edilmedi.
- Kaynak: https://www.dndbeyond.com/sources/dnd/br-2024/character-classes ve https://www.dndbeyond.com/sources/dnd/br-2024/spell-descriptions ; https://www.dndbeyond.com/srd . Türkçe kılavuz erişilemedi. Halka açık yayın öncesi tüm büyü verilerinin SRD ile birebir lisans ve kural denetimi yapılmalı.

## Dev.12.16 — 18 Aralık 2026: reaksiyonlar, hedefler ve seviye kuralları
- Çoklu sınıf savaş atölyesinde üç bağımsız 30 SP eğitim hedefi: ayrı SP, durum, ZS ve kurtulma bonusu. Seçilen hedef kayıtla birlikte saklanır; eski tek hedef kayıtları birinci hedefe aktarılır. Konsantrasyonun kaldırılması tüm hedefleri temizler. Alan büyülerinde ZE alanı doğrular, her hedef ayrı kurtulma zarı atar, aynı hasar zarı paylaşılır. ZE onaylı korunacak hedeflerde Evoker biçimlendirmesi uygulanır.
- Ortak reaksiyon hakkı: Kalkan, Keskin Sözler, fırsat saldırısı, Berserker misillemesi, Hunter üstün savunması aynı hakkı kullanır. Düşman Z20 saldırısı, ZS, avantaj/dezavantaj, seçili Kalkan hakkı ve isabet/ıskayı çözer. Gelen hasarı (kritik dahil) ZE girer. Fırsat saldırısında ZE görüş, mesafe, gönüllü hareket ve güvenli geri çekilme koşullarını doğrular; konum simülasyonu yoktur. Yakın silah/silahsız saldırı desteklenir, diğer karakter yeteneklerinin tepki saldırısına eklenmesi henüz kısmi.
- Hunter 7 savunma seçeneği, Hunter 15 ortak reaksiyonla hasar türü direnci, Hunter 11 işaretli hedefe silah isabetinde ikinci hedefe işaret hasarı (diğer tetikleyiciler kısmi). Lore 14 kontrol, silah ve büyü saldırılarında başarısız sonuçtan sonra ilham, başarısızlık sürerse kaynak korunur.
- Evoker 10 katalogdaki tanımlı Wizard çağrışım hasarına Zekâ bonusu; Evoker 14 derece 1–5 büyü azami hasarı ve artan nekrotik geri tepme. Land Druid 6 ücretsiz toprak büyüsü (mevcut büyü kataloğu) ve kısa dinlenmede bir kez toplam izin bütçesi, 10 iklim direnci/zehirlenme bağışıklığı. Fiend direnç seçimi dinlenmeye bağlı, kuvvet hariç. Hunter/Barbar/Land/Evoker koşulları sınıf seviyesine bağlıdır. Thief 17 yanlış ek bonus eylem prototipi kaldırıldı; gerçek ikinci inisiyatif sırası ayrı geliştirme bekliyor.
- Hedef turunda Hold Person benzeri tekrar kurtulmalar ve Sleep ikinci kurtulması işlenir; iptalde mevcut efektler korunur. Simgeler mevcut özgün çizgisel sistemin renkli kabartma stiline geçirildi; gerçek 3B simge varlıkları değildir.
- 245 aşama ve 58 uzmanlık korunuyor: 129 eski yeni kural + 8 bu sürümde savaş motoruna bağlı aşama = 137 otomatik; 74 kısmen bağlı; 34 manuel. Bu bir tamamlanma beyanı değildir. Tam SRD doğruluğu, özgün yetenek dengesi, harita, bağımsız müttefik/yaratıklar, diğer reaksiyon büyüleri, isabetteki tüm ek kurallar, büyü hazırlama, kayıtlı kampanya ve gerçek tarayıcı/3B doğrulaması bekliyor.
- Test: tüm 9 önceki Node test paketi geçti; yeni `node test-tactics.cjs` (69 kural kontrolü), `node test-tactics-ui.cjs` (75 simüle DOM kontrolü, 58 uzmanlık 20. seviyede çizim ve gerçek olay işleyicileri) geçti. DOM testinde gerçek tarayıcı/zar yerine deterministik test ikamesi kullanılır. Yerel Chromium çalıştırılabilir dosyası bulunamadığı için gerçek tarayıcı testi yapılamadı.
- SRD 5.2.1 referansı: https://www.dndbeyond.com/srd (CC BY 4.0). Sınıf mekanikleri için ilgili Hunter, Evoker, Lore, Berserker ve Circle of the Land bölümleri; özgün Türkçe adlar ve arayüz korunmuştur.

## Dev.12.17 — İleri isabet tetikleyicileri
- Fiend Patron 14: isabet sonrası Karizma kurtulması, iblis değilse 8Z10 psişik hasar, başarısız kurtulmada iki kendi-turu geçişine kadar sürgün; sürgündeki hedef saldırı ve alan büyülerinde seçilemez. Silah, katalogdaki saldırı büyüleri ve fırsat/misilleme isabetleri bağlandı; başka özel saldırı prototipleri henüz ortak isabet zincirine tamamen bağlanmadı. Uzun dinlenme veya antlaşma yuvası kullanarak yenilenir; aynı tur tekrar yok.
- Open Hand 17: silahsız saldırı, Flurry ve silahsız reaksiyon isabetinde dört odakla tek hedefte titreşim. Aynı düzlem doğrulaması, ayrı eylem/saldırı hakkı ikamesi, Dayanıklılık kurtulması ve 10Z12 kuvvet (başarıda yarısı); zararsız bitirme. Günler uzun dinlenme ile azaltılır, gerçek takvim yok. Open Hand 11: normal Rüzgâr adımı ve başka bonus eylemden hemen sonra ek adım; odaklı seçenekte güvenli çekilme/sıçrama. Hareket ZE tarafından uygulanır.
- Thief 9: gizli ve uygun siper onaylı sinsi saldırıda 1Z6 azaltarak gizlilik koruma. Thief 17: ayrı Z20 inisiyatif ve −10 sıra, ilk raundda ZE onayıyla bir ekstra tam sıra; tüm savaşçıları içeren inisiyatif sistemi henüz yok.
- Katalog: 58 uzmanlık, 245 aşama; 140 bağlı/otomatik, 76 kısmen bağlı, 29 manuel. Tüm sınıflar tamamlanmış değildir. Üç bağımsız hedef ve ZE onayı kullanan eğitim modeli sürüyor.

## Dev.12.18 — Kalan 29 manuel aşamanın uygulanması
- 58 uzmanlık/245 aşama korunur. Önceden manuel olan 29 aşamanın 22'si çalışır uzmanlık sistemine, 7'si gerçek erken yol/yemin kurulumuna aktarılmıştır (erken SRD seçimlerine sahte savaş gücü verilmedi). Katalogda 162 savaş motoruna bağlı/otomatik, 7 kurulum, 76 daha önce kısmen bağlı aşama, 0 manuel-bekleyen aşama bulunmaktadır. 76 kısmi aşamanın ve genel büyü repertuvarının tamamlandığı anlamına gelmez.
- Ortak 25×25, 5 ft kareli taktik alanı: karakter, iki müttefik, üç düşman, yoldaş, ejderha; bağımsız konum, yükseklik, SP/ZS, zorlu arazi, engel, nesne, hareket bütçesi, menzil ve görüş, sığınak ve aura. ZE sahneyi yerleştirir. Düşman ve müttefiklerin tüm bağımsız aksiyon planı ve kampanya haritaları ayrı sistemlerdir.
- Dağ Adımı, Ayın Perdesi, Dolunay Biçimi (ayrı biçim profilleri ve doğal vuruşlar), Yabanın Çağrısı (iki yoldaş saldırısı), Geçit Ustası, Büyülü Cephe (iki saldırı yerine derece 1–2 büyü), Büyük Sis (büyü çalma ve 60 ft nesne etkileşimi), Büyük Arşiv (ZE kayıtları ve araştırma zarı) için özgün Varnhal kuralları oluşturuldu. Bu sayı/menzil/kaynak kararları prototip dengesi içindir.
- Lore 6 iki kalıcı hazırlanmış büyü seçimi ve sınıf seviyesi artışında değişim; Champion 7 ikinci benzersiz stil ve ekipman/saldırı etkileri; Cleric Blessed Strikes tercihi ve ileri basit büyü geçici SP; Devotion 15 gerçek isabet tetiklemeli Divine Smite, aura yarım siper; Devotion 20 güneş ışığı, fiend/undead kurtulma avantajı, düşman tur başlangıcında ışınım ve yuva yenilemesi.
- Land 14 15 ft küp yarım siper, iklim direnci, 10 tur, bonus eylemle konum; Thief 13 eşya/parşömen ledgeri, dört uyumlanma, Z6 ile şarj korunumu, Arcana kontrolü ve gerçek büyü çözümü; Draconic 14 60 ft uçuş, 600 tur, 3 puanla yenileme ve düşme; Draconic 18 ücretsiz veya yuvalı Summon Dragon, bağımsız SP/ZS/konum/hareket, yaralama, konik nefes ve dost ateşi, ortak direnç, konsantrasyon veya 10 tur.
- İlk seviye öğretisi ve yeminlerde sınıfa uygun hazır büyüler ve ZE tarafından girilen kayıtlar; v-war askerî silah/ağır zırh yeterliliği; mevcut ihlal/kefaret yönetimi korunur. Yeminbozan seçim koşulları erken SRD özelliklerini açmaz. Açık kaynak SRD 5.2.1 (https://www.dndbeyond.com/srd, CC BY 4.0); Varnhal özgün ek kuralların denge ayarı geliştirici kararıdır. Mevcut katalogdaki özel çözümü olmayan büyülerin etkisi hâlâ ZE tarafından doğrulanır; harita kareleri ve oyun evrenindeki kayıtlar ZE'nin girdisidir.
- Testler: 12 Node test paketi, 89 yeni kural kontrolü (29/29 önceki manuel aşama), toplam 121 simüle DOM testi. Mevcut testler regresyon açısından geçmiştir. Gerçek tarayıcı/3B testi yayımdan sonra yapılır.

## Dev.12.19 — Barbar ve Ozan: ilk 10 kısmi aşama
- 58 uzmanlık ve 245 aşama korunur: 172 motor bağlantısı, 7 kurulum, 66 kısmi, 0 manuel. Önceki 76 kısmi aşamadan Barbar'ın 6 ve Ozan'ın 4 aşaması çalışır taktik olarak yeniden sınıflandırıldı.
- Ortak 25×25 alan artık her sınıfta açılabilir. ZE sahne kurulumundan ayrı, normal müttefik/düşman hareketi; hız bütçesi, engel, yük, hareketi engelleyen durumlar ve korku kaynağına yaklaşamama denetlenir. Düşmanın hareket bütçesi kendi turu sonunda sıfırlanır.
- Berserker: ilk Kuvvet isabetine Frenzy zarları (silahsız dâhil), kritik çift zar, pervasızlığın gelen saldırıda avantajı; Mindless Rage korku/büyülenmeyi temizler; Intimidating Presence seçili 30 ft hedefler, 10 tur, ayrı tekrar Bilgelik kurtulmaları, öfke kaynağıyla yenileme. SRD 5.2.1 CC BY 4.0 esas alındı.
- Bozkırın Dişi (kurt, ayı, şahin); Kırık Rün (altı zar sonucu) map hız/itme ve kaynaklarla bağlı. Dağ Omuzu öfkede +5 ft erişim, iki kat taşıma kapasitesi ve 10 ft engelde duran itme. Özgün Varnhal sayıları denge prototipi.
- Bilgi Koleji 3: üç ek seçili beceri gerçek karakter yeterliliklerine bağlandı (çoklu sınıf dâhil), kontrol zarı; Keskin Sözler 60 ft görüş, saldırı/beceri başarısını bozma veya hasarı azaltma, reaksiyon + İlham tüketimi. Doğal 20'nin otomatik isabeti korunur.
- Sancak Ezgisi seçili müttefike İlham geçici SP; Ay Sahnesi iki müttefik ve kendine geçici SP veya haritada 15 ft güvenli hareket. Çelik Nakarat isabetten sonra siper, 10 ft hareket bütçesi veya bitişik hedefe ikinci hasar seçimi. Bunlar özgün Varnhal prototip tercihleridir; tam bağımsız müttefik aksiyon/AI sistemi değildir.
- Katalog her uzmanlığın bağlı/kısmi/kurulum sayılarını gerçek veri tablosundan gösterir. Özel sahne koşulları, uzaklık/görüş harita kapalıyken ve bilinmeyen nesne ağırlıkları ZE tarafından doğrulanır. Önceden kalan 66 aşama ve genel büyü repertuvarının sınırlamaları değişmedi.
- 13 Node test paketi; 53 yeni kural/invariant kontrolü (10/10 aşama), 147 simüle arayüz kontrolü (26 yeni). Yayın sonrası canlı arayüz testi yapılır.

## Dev.12.20 — Ruhban ve Druid: 13 kısmi aşama
- 58 alt sınıf / 245 aşama: 185 motor bağlantısı, 7 kurulum, 53 kısmi ve 0 manuel. Bu sürümde Ruhban 10 ve Druid 3 aşama taktik motora taşındı.
- Yaşam Alanı: üçüncü seviyeden itibaren 30 ft, yarı azami SP sınırı ve sınıf seviyesi ×5 İlahi Kanal havuzu, kendisi ve iki müttefik arasında dağıtılabilir. Yuvalı şifa +2+derece, Kutlu Şifacı gerçek müttefik SP kazanımında aynı bonusu kendisine uygular; üstün şifa zarları azami değerde çözülür. Şifa büyüsü doğrudan müttefike, toplu şifa üç arkadaş üzerinden ortak zarla işlenir. Bu eğitim sahnesinde iki müttefik ve kendi karakteri vardır; altı yaratıklı tam kampanya savaş grubu değildir. Müttefiklerin bağımsız durum/ölüm kurtulması sistemi henüz yoktur.
- Şafak/Kök/Gök/Son Kandil 30 ft ve görüş denetimi; Şafak saldırı avantajını, Kök hareket kısıtını, Gök engelde duran gerçek 10 ft itmeyi otomatik işler. Arşiv gerçek Zekâ becerisi ile başarısız kontrolü yeniden atar. Yansıma tek saldırı hasarını yarılar; Demir bir sonraki silah saldırısına ölçekli isabet zarını ekler, silahsız vuruş harcamaz. Son Kandil düşmüş her hedefi bir kez kullanır.
- Ay Biçimi: Avcı, Muhafız, İzci ayrı ZS, hız, zar ve geçici SP değerleri; harita menzili ve engelleri, yüksek seviye biçimlerle ortak motor. Spor Zırhı tur başına ilk yakın isabete Z6 nekrotik; kendi geçici SP biterse kapanır. Yıldız: 60 ft okçu saldırısı, seçimli 30 ft Kadeh şifası ve konsantrasyon zarında en az 10. Haklar ve süreler saklanır. Özgün Varnhal sayısal tercihleridir; denge ayarı ileride yapılabilir.
- Harita kapalıyken şifa/kanal menzilini ZE doğrular. Kadeh ekstra şifa yalnızca yuvalı büyüyle; mevcut 3D zar akışı kullanılır. SRD 5.2.1 CC BY 4.0 https://www.dndbeyond.com/srd.
- 14 Node test paketi geçti; 71 yeni bağımsız kural kontrolü (13/13) ve toplam 170 simüle arayüz kontrolü (23 yeni). Simülasyon gerçek 3B fizik yerine belirli zar sonuçları kullanır; canlı tarayıcı kontrolü dağıtımdan sonra.

- Canlı kontrolde Yaşamı Koru doğru çalıştı (5 → 15 SP). Ay Biçimi açılır menüsü ile düğmesinin eski ortak DOM kimliği ayrıldı; simüle testler etkileşim öncesinde benzersiz kimlik kontrolü yapar.


## Dev.12.21 — Uzmanlık ustalığı (53 kalan aşama)
- 245 aşama: 238 savaş motoru/pasif otomasyon, 7 yol/kurulum; 0 kısmi ve 0 bekleyen. 58 uzmanlık mevcut. Önceki 53 kısmi aşamanın davranışları test-mastery-v1221.cjs içinde tek tek doğrulanır.
- Yeni kalıcı ustalık kaydı: hedef direnç/bağışıklık/zayıflık, av yöntemi, ek büyü kitabı, inisiyatif sırası, nesneler, antlaşma silahı. Eski kayıtlar varsayılan değerlerle açılır.
- Ortak 3B zar motoru korunur. Kutsal Silah, ölüm kurtulması, ilhamla yeniden atış, yoldaş, gerçek harita hareketi, kilitler ve dost alan büyüsü koruması savaş işlemlerine bağlandı.
- Varnhal özgün uzmanlıkları mevcut özgün tasarımları kullanır. Harita dışındaki yer/alan/görüş, anlatısal etkiler ve ZE sahne onayı ayrı tutulur; düşmanlar otomatik AI ile oynatılmaz. Hazırlama adet sınırları, tüm reaksiyon büyüleri ve genel kampanya otomasyonu bu sürümün kapsamı dışında.

## Dev.12.22 — Düşman büyüleri ve tepki penceresi
- Düşman büyüsü ilanı, görüş/menzil/bileşen ve ZE onayı; üç hedefe ayrı kullanım kaydı. İlan sırasında diğer savaş eylemleri kilitli; iptal kaynak harcamaz. Gerçek zar çözümleri kaynak tüketiminden önce tamamlanır.
- Karşı Büyü (2024: düşman DAY kurtulması, başarısızsa düşmanın yuvası korunur), Kalkan (büyülü füze ve büyü saldırıları), Cehennem Azarı (son hasarı veren hedef) ve Tüy Düşüşü (kendi karakteri, turda 60 ft) hazırlanmış büyü, uygun yuva ve reaksiyona bağlı.
- Kutsama Z4 saldırı/kurtulma, Lanet isabet başına Z6 nekrotik, Yönlendirici Ok tek sonraki saldırı, Agathys geçici SP ve yakın isabet karşı hasarı, Büyü Zırhı ZS, Görünmezliğin saldırı/büyüde sona ermesi; uyku/şifa engeli, düşman konsantrasyonu ve tekrar kurtulmaları ortak motorla işlenir.
- Kaydedilen yeni reaksiyon ve etki değerleri eski kayıtlarla uyumlu varsayılanlara dönüştürülür. Düşmanların büyü kataloğu/yuva mevcudiyeti ve alan geometrisi ZE kontrolünde; kullanım sayacı bağımsız düşman bütçesi değildir. Birden çok hasar türüne sahip düşman büyüleri, tüm tetikleyiciler, çok hedefli Tüy Düşüşü ve tam büyü hazırlama sınırları bu aşamada yoktur. Bazı durum süreleri eğitim turu üzerinden izlenir.
- SRD 5.2.1, CC BY 4.0: https://www.dndbeyond.com/srd. 15 Node test paketi; 199 simüle arayüz kontrolü (19 yeni). Gerçek 3B zar doğrulaması canlı dağıtım sonrasında ayrıca yapılır.

## Dev.12.23 — Karşılaşma profilleri, alan geometrisi ve grup tepkileri
- Dört özgün Varnhal eğitim rakibi (Kül Akıncısı, Sis Okçusu, Köz Büyücüsü, Gölge Bağlayıcı), üç ayrı hedefte kalıcı eylem, ZS, kurtulma, silah ve derece bütçesi. Bir eylem harcanır, hedef turunda yenilenir; büyü kesilirse eylem harcanır fakat düşman yuvası korunur. Serbest ZE modu önceki kayıtları destekler.
- Düşmanlar menzil/görüş, engeller, zor arazi ve koşullar üzerinden hareket edip fiziksel zarla silah saldırısı veya büyü ilanı yapar. Otomatik taktik, uygun kontrol büyüsünü, düşük SP'de büyülü füzeyi, güvenli alanda ateş topunu veya basit büyüyü seçer; tepki penceresi oyuncuda kalır. İnisiyatif açıkken sadece ilgili profil rakibinin eylemine izin verilir.
- Haritalı alan büyüsünde merkez/yön koordinatı, menzil, engel ve 3B 5-ft kare merkezi geometrisi (küre, kare, küp, çizgi, koni). Alan kareleri vurgulanır, oyuncu/düşman/müttefikler hesaplanır, ayrı kurtulma ve ortak hasar zarı; biçimlendirme seçilmiş dostu koruyabilir. Profil Köz Büyücüsü'nün ateş topu dost ateşinden kaçınır ve alan içindeki tüm geçerli hedeflere çözülür. Silindir, zincir, çok merkezli alan, minyatür hacimleri ve tam RAW köşe geometrileri henüz yoktur.
- Müttefiklerin durum ve kurtulmaları, uykuda hasarla uyanma, şifa engeli, düşme tetikleyicisi ve konumu kaydedilir. Tüy Düşüşü bir slot ve bir reaksiyonla 60 ft içindeki seçili düşen kendisi/müttefikleri kapsar (eğitim sahnesinde en çok üç kişi); her ilgili tur 60 ft güvenli iniş. ZE müttefik düşüşünü ilan eder. Müttefikler henüz tam karakter kâğıdı veya bağımsız saldırı AI'ına sahip değildir.
- Rakip değerleri özgün eğitim prototipidir, resmi canavar istatistiği değildir. Taktik kararlar kural tabanlıdır; genel düşman yapay zekâsı, tam kampanya motoru, tüm büyüler ve çok hasar türündeki düşman büyüleri tamamlanmadı. Haritasız alanlar ZE tarafından doğrulanır. SRD 5.2.1 CC BY 4.0 https://www.dndbeyond.com/srd.
- 16 Node test paketi, 30 yeni bağımsız karşılaşma kural testi ve 213 simüle DOM kontrolü; eski 53 uzmanlık aşaması korunur. Canlı yayın sonrası ayrı tarayıcı testi.

## Dev.12.24 — Genişletilmiş karşılaşma ve müttefik rolleri
- Başlangıç 3 rakip/2 müttefik korunur; düğmelerle en fazla 6 rakip ve 4 müttefik (oyuncuyla 11 ana katılımcı). Eski kayıtlar aynı kadroyla devam eder. Yeni kareler mevcut aktör ve engelleri gözetir. Genişleme aktif inisiyatif veya tepki sırasında kapalıdır. Kişiye özgü SP, ZS, hareket, durum, konsantrasyon ve alan çözümü genişletildi.
- Sekiz özgün rakip eklendi: Pas Kargası, Demir Nöbetçi, Taşboynuz, Gece İz sürücüsü, Kırağı Kâhini, Solgun Mühürcü, Köz Sureti ve Obsidyen Bekçisi. Toplam 12 profil, bağımsız azami SP, hareket, silah/büyü ve kurtulma değerleri. İsteğe bağlı silahlı rakip taktiği, menzil ve erişilebilirlik üzerinden müttefiki de hedefleyebilir; rakip büyü taktiği hâlâ oyuncu odaklıdır.
- Öncü muhafız, Uzak menzil izcisi ve Saha şifacısı rolleri: kişiye özel ad ve SP, inisiyatif, hareket, saldırı zarı, yakın/uzak menzil, şifacı için üç ayrı iyileştirme hakkı. Kural tabanlı eylem, yalnızca doğru sıra ve harcanmamış hakla çözülür; iptal edilen zar eylemi harcamaz. Manuel ZE modu korunur. Uzun dinlenme kaynakları yeniler.
- Genel inisiyatif tüm sınıflarda açılır; yenilmiş rakip/müttefik atlanır, 0 SP oyuncu ölüm kurtulması için sırada kalır. Alan büyüleri ve grup Tüy Düşüşü artık genişletilmiş kadroyu kapsar (Tüy Düşüşü en çok beş dost).
- 58 uzmanlık / 245 aşama kataloğu korunur. Değerler özgün eğitim prototipi, tam karakter kâğıdı ve canavar kataloğu değildir. Müttefiklerin tam sınıf/büyü ve ölüm kurtulması sistemleri, genel düşman büyü taktiği, kampanya, çok oyunculu kayıt, kalan büyü geometrileri ve görsel geliştirmeler beklemededir.
- 17 Node test paketi geçti: 27 yeni genişletilmiş kadro kural kontrolü ve 226 simüle DOM kontrolü (13 yeni). Simüle zarlar gerçek tarayıcı/3B fizik testi değildir. Canlı dağıtım doğrulaması ayrıdır.

## Dev.12.25 — Müttefik ölüm kurtulmaları ve hedefli düşman büyüleri
- Dört müttefikin her birinde bağımsız kalıcı ölüm durumu, başarı/başarısızlık sayacı ve tur başına tek fiziksel Z20. 0 SP'de bilinçsiz ve yerde; üç başarıda stabil, üç başarısızlıkta ölüm; doğal 1 iki başarısızlık, doğal 20 1 SP. 0 SP'de yeniden hasar, kritik ve azami SP'yi aşan kalan hasar ölüm kurallarına bağlı. Şifa yaşayan düşmüş müttefiki uyandırır; ölü müttefiki normal şifa ve uzun dinlenme diriltmez. Ayağa kalkma yarım hareket harcar. Eski 0 SP kayıtları kurtulma sayacı sıfır olarak açılır; açıkça profil yenilemek eğitim rakamlarını sıfırlar.
- İnisiyatif 0 SP fakat yaşayan müttefikleri atlamaz, kendi sırasında zorunlu ölüm kurtulmasına izin verir; zar iptali durum veya hak harcamaz. Stabil müttefik ölüm zarı atmaz. Yalnız ayrı ölüm durumu eklendi; tam bağımsız sınıf/karakter kâğıdı veya diriltme büyüsü yoktur.
- Harita açıkken düşman büyüsü için Karakter veya herhangi yaşayan müttefik seçilebilir. İsteğe bağlı otomatik taktik menzil, görüş, sağlık ve uygun profil büyüsüyle müttefiki hedefler. Oyuncu 0 SP'de bile ayaktaki müttefikler hedeflenebilir. Güvenli Ateş topu merkezi aday dostlar arasında seçilebilir, mümkün olduğunca rakip takımına zarar vermekten kaçınır. Alan içindeki aktörlerin kurtulmaları ayrı, hasar zarı ortak; hedef/merkez ile oyuncuya göre Karşı Büyü menzili ayrı izlenir.
- Oyuncunun Kalkan tepkisi sadece kendisine yönelik geçerli büyülerde çalışır; Karşı Büyü görünür düşman büyücüsüne 60 ft içinde, müttefike yapılan büyüde de çalışır. Konsantrasyon hedef kimliği ve caster numarasıyla kaydedilir; bozulunca ilgili etkiler tüm aktörlerden temizlenir. Düşman büyüleri hâlâ desteklenen tek hasar türü ve mevcut katalogla sınırlıdır; birden çok hedefli ışın seçimi, tam bağımsız düşman büyü repertuvarı, müttefik büyü kitapları, tam büyü hazırlama sınırları ve kampanya sistemi gelecekte geliştirilecektir.
- 58 uzmanlık ve 245 gelişim aşaması korunur. 18 Node test paketi; 32 yeni bağımsız ölüm/şifa/hedefli büyü kural kontrolü ve 247 simüle DOM kontrolü (21 yeni). Simüle zarlar gerçek 3B fizik değildir; canlı dağıtımda ayrı kontrol yapılır.

## Dev.12.26 — Destek büyüleri, süre, uçuş ve şifa envanteri
- Dokuz mevcut büyü atölyenin gerçek mekaniklerine bağlandı: Kutsama (temel üç hedef, yüksek derecede ek hedef; saldırı ve kurtulma Z4), İnanç Kalkanı (+2 ZS), Uzun Adım (+10 ft, üst derecede ek hedef), Uçuş (60 ft, üst derecede ek hedef), Üstün Görünmezlik (saldırıda sürer), Ölümü Geciktir (0 SP canlı müttefiki stabilize eder), Küçük Onarım (seçilen tek uygun durum), Sisli Adım (30 ft görünür boş zemin karesi) ve Şifalı Yemiş (10 adet, her biri bonus eylemde 1 SP, 24 saat).
- Destek büyüleri kendisini veya uygun müttefikleri hedefler; menzil/görüş/hedef sınırları, eylem ve büyü slotu önce doğrulanır. Haritasız müttefiklerde ZE onayı gerekir. Süreler her büyücü turunda ve dinlenme süresinde azalır; aynı destek etkisi istiflenmez. Önceki kayıtlar mevcut etkileri süre motoruna taşır; eski kayıtta süre bulunmuyorsa başlangıç süresi kullanılır. Konsantrasyon sonlandığında tüm bağlı destekler temizlenir.
- Uçuş haritada yükseklik hareketini açar; uçuş kaybolduğunda veya uçan hedef hareketsiz kaldığında düşme çözümü açılır. Etkin uçuş büyüsüyle havadayken dinlenme engellenir. Müttefikler elle yükseklik hareketi yapabilir; otomatik taktikleri henüz üç boyutlu uçuş planlamaz. Sisli Adım mevcut zemin hedefleme motoruyla sınırlıdır.
- Yemişler kaydedilir, yaş sırasıyla tüketilir ve 24 saatlik oyun süresi sonunda sona erer; oyuncu kendisi tüketebilir. Müttefiklere dağıtım ve beslenme takibi henüz yoktur. Kutsama müttefik saldırıları, büyü kurtulmaları, durum tekrar kurtulmaları ve ölüm kurtulmalarında fiziksel Z4 kullanır; doğal 1/20 özel kuralı korunur. Müttefiklerin etkili ZS/hareket değerleri kullanılır. Şifa büyülerinin durum temizleme kısmı müttefiklere de uygulanır; dört müttefikin alan koruması seçilebilir.
- Kalan kapsam: tam bağımsız müttefik karakter kâğıdı, büyü repertuvarı, çoklu ışın ve daha kapsamlı alan geometrileri, büyü malzemeleri ve tam hazırlık kuralları, kampanya/çok oyunculu sistem ve durum görselleri. Mevcut katalogdaki destek dışı büyüler aynı mekanikleri korur; tüm büyü kataloğu tamamlanmış değildir. 58 uzmanlık / 245 aşama korunmuştur.
- 19 Node test paketi; 36 yeni destek büyüsü kural kontrolü ve 254 simüle DOM kontrolü (7 yeni). Simüle zarlar gerçek 3B zar fiziğini ölçmez. Canlı dağıtım doğrulaması ayrıdır.

## Dev.12.27 — Çok hedefli büyüler, bağımsız müttefik karakterleri ve karma alan hasarı
- Büyülü Füze, Yakıcı Işın ve Gizemli Patlama ayrı atışlara dağıtılabilir. Yüksek büyü derecesi ve karakter seviyesi atış sayısını belirler; her saldırı ilgili hedefin ZS, durum, Kutsama ve Rehber Işın'ına göre çözülür, ayrı kritik/hasar zarları vardır. Füze Kalkan etkisindeki hedefte engellenirken diğerleri çalışır. Hasar bonusu tek atışa verilir; Lanet, Av İşareti, Eşsiz Beceri, Cehenneme Fırlat ve ilgili sınıf tetikleri mevcut mekaniklerle ilişkilidir. Büyü başına tek hak/eylem harcanır ve zar iptali bütün çözümü iptal eder. Menzil/görüş denetimi haritada, haritasızda ZE onayıyla yapılır. Tek hedefli eski kullanım korunur.
- Zincir Yıldırım birincil ve en çok üç ek farklı hedefi seçer; üst derecede ek hedef, birincilden 30 ft kontrolü, ayrı kurtulma ve ortak hasar. Kişiyi Tut, Canavarı Tut ve Körlük/Sağırlık yüksek derecede çok hedef seçebilir; son büyüde kör veya sağır seçimi gerçek durum etkisi olarak uygulanır. İnsansı tür ve uygunluk ZE onaylıdır.
- Buz Fırtınası için 20 ft yatay yarıçap / 40 ft yüksekliğinde silindir, zeminde geçici zor arazi ve ortak ayrı ezici/soğuk hasar; Meteor Yağmuru için dört farklı küre merkezi ve birleşik alan, örtüşmede hedef bir kez çözülür. Kare merkezli yaklaşık geometri kullanılır; fiziksel hacim, malzeme ve tüm alan biçimleri tamamlanmamıştır. Geçici buz katmanı elle yerleştirilen araziyi silmez. Uçuş üstten geçebilir.
- Özel müttefik profili: 12 sınıftan seçim, 1–20 seviye, altı özellik, azami SP, ZS, hız, silah ve sınıfa/erişilebilir dereceye göre düzenlenebilir 19 büyülük desteklenen repertuvar. 4 müttefike kadar her birinde bağımsız haklar (ortak/antlaşma), eylem, bonus eylem, konsantrasyon, durum ve kayıt. Büyü kullanımı oyuncu haklarını harcamaz. Mevcut silahlı ve şifacı profiller korunur; haritada özel büyücü düşük SP'de şifa, uygun düşmana büyü veya silah seçebilir. Hasar geçici SP'den emilse bile konsantrasyon kurtulması açılır; bağımsız büyücü kimliği kaydedilir. Eski oyuncu etkileri bozulmaz. Karakter kâğıtları düzenlenebilir ZE prototipidir; müttefiklerin 58 alt sınıf yeteneklerinin tam aktarımı, tam envanter, hazırlık sayısı ve tüm büyüleri henüz yoktur.
- Rakip profili Gök Mührü Dokuyucusu ile 13 özgün rakip. Düşman alan taktiği Buz Fırtınası ve Parçala gibi güvenli merkezleri de değerlendirebilir; karma hasar türleri ayrı direnç denetimine girer ve tek hasar olayı olarak uygulanır. Düşman ışınlarının tek hedefte hasar zarları ayrı, alan büyüsü hasarı ortak. Düşman çoklu ışın hedef seçimi ve Meteor Yağmuru tepki penceresi henüz kapsam dışıdır.
- 21 Node test paketi; 29 yeni çok hedef/geometri ve 21 bağımsız müttefik kural testi, 271 simüle DOM kontrolü (17 yeni). Tüm 58 uzmanlık / 245 aşama korunur. 3B zar fiziği bu simülasyon testinin kapsamı değildir. Canlı yayın kontrolü ayrıdır.
- Durum etkileri için 11 ayırt edici sembol ve kabartmalı, renk kodlu madalyon stili (uçuş kanadı, tüy, zehir şişesi, geçit, felç, konsantrasyon vb.). Gerçek 3B modeller değildir; hareket azaltma tercihi korunur.
- Kalan: kapsam dışı büyüler, tam müttefik sınıf özellikleri ve ekipmanı, tam 3B hareket/AI, kampanya ve çok oyunculu sunucu, gelişmiş durum ikonları/animasyonları. Ürün bir geliştirme prototipidir.

## Dev.12.28 — Kampanya masası, keşif büyüleri ve hazırlık kotaları
- Özel kampanyalar: ayrı karakter kopyaları (en çok beş), sahne/konum/anlatı düzenleme, görev durumları, NPC ilişkileri, oturum ve günlük kayıtları, ZE oyun saati, fiziksel zarlar ve kontrol ZD'si. Eski Sisli Yol macerası korunur. Yeni örnek kampanya özgün Varnhal içeriğidir.
- Kampanya savaşı bir tam kahraman ve en çok dört destek katılımcısı kullanır. SP, geçici SP, ölüm durumu ve harcanan büyü hakları kaydedilir; arşivdeki kaynak şablon değişmez. Karşılaşma iptali karakter değişikliklerini işlemez. Müttefikler mevcut bağımsız profil motorunun sınıf/silah/büyü kapsamıyla sınırlıdır.
- Yerel kampanya JSON dışa/içe aktarımı, arşivleme ve yeniden açma. İçe aktarım farklı kampanya kimliği oluşturur; biçim, temel alanlar, satır/boyut sınırı ve prototip kirliliği kontrolü vardır. Çevrimiçi ortak masa veya sunucu yoktur.
- Sınıf seviyesine göre basit ve hazırlanmış büyü sayıları, yarım/üçte bir büyücüler, ilahi/ilksel düzen ekleri, ayrı çoklu sınıf kotaları, sürekli hazırlanan büyüler ve büyücü kitabı öğrenme kotası. Eski kota üstü kayıtlar silinmez. Parşömenden öğrenme ve dinlenme/seviye başına değiştirme zamanlaması henüz ZE yönetimindedir.
- 16 sahne/keşif büyüsü için ZE onayı, süre, ritüel +10 dakika, hak ve konsantrasyon kaydı. Büyücünün hazırlanmamış kitap ritüelleri desteklenir. Tanıdık çağırma 10 altın değerinde tüketilen tütsü, iyi/kötüden korunma 25 altın kutsal su, ejderha çağırma 500 altın değerli tekrar kullanılabilir nesne defteri. Altın otomatik tahsil edilmez. Normal 5. derece Ejderha Çağırma artık uygun hazırlığı olan büyücü/sihirbaz için savaş panelinde; Ejderha Soyu 18. seviye özelliği korunur. Katalog dışı malzemeler otomatik denetlenmez. Keşif etkilerinin anlatısal sonuçları ve savaşla geçişi ZE kontrolünde, tamamlanan savaş keşif konsantrasyonunu sonlandırır.
- Kural referansı: D&D SRD 5.2.1 (CC BY 4.0), https://dnd.wizards.com/resources/systems-reference-document ; Türkçe açıklamalar özgün kısa anlatımlardır.
- 23 Node test paketi başarılı; 24 yeni kampanya, 23 yeni hazırlık/ritüel/malzeme kontrolü, 295 simüle DOM kontrolü. Simüle zarlar gerçek 3B fizik testi değildir. 58 uzmanlık / 245 aşama önceki kapsamla korunur.
- Kalan: kapsam dışı büyüler, tam müttefik alt sınıf/ekipman, tüm malzemeler ve parşömenler, keşif dünya simülasyonu, gerçek zamanlı çok oyunculu masa, 3B karakter/etki animasyonları. Bu sürüm yerel geliştirme prototipidir.

## Dev.12.29 — 19 Aralık 2026 · Büyü kapsamı ve kampanya dinlenmesi
- Savaş listesine Asit Sıçraması, Şok Teması, Yıldız Kıvılcımı, Yara Aç, Hastalık Işını, Renk Dalgası, Alev Sütunu, Toplu İyileştirici Söz ve Görünmezlik eklendi. Asit/Renk/Alev alanı haritada veya ZE onaylı seçili hedeflerde; Alev Sütunu ayrı ateş/ışınım hasarı ve yüksek derece ölçeklemesi; Toplu İyileştirici Söz tek bonus eylem/hakla ortak şifa zarı, en çok altı uygun hedef (mevcut oyuncu ve dört müttefik). Menzilli büyü saldırıları yakın düşman koşulunda dezavantajlı, temas saldırıları ayrı.
- Şok Teması fırsat saldırısını hedefin sonraki turu başlayana kadar engeller; Hastalık Işını, Renk Dalgası ve Yıldız Kıvılcımı etkileri büyücünün sonraki turu sonuna kadar kalır. Yıldız Kıvılcımı görünmezlik yararını baskılar. Görünmezlik yüksek derecede ayrı hedeflere uygulanır; normal saldırı veya büyü kullanımıyla yalnız ilgili aktör açığa çıkar, başka görünmez hedefler için konsantrasyon sürer. Özel alt sınıf/ZE hasar yollarının tamamı ortak tetikleyiciye bağlı değildir. Dört yeni tek hedef büyüsüyle bağımsız müttefik repertuvarı 23'e çıktı.
- 20 keşif büyüsü ve Görünmezlik eklendi: toplam 37 saha/ritüel kayıt türü. Örnek: Tanımlama ritüeli 11 dk, 100 altınlık inci tüketilmez; Algılanmama elmas tozu tüketir; uzun kullanım/ritüel önceki konsantrasyonu keser. Başarısız sonuç ZE onayıyla hak ve gerekiyorsa malzeme harcar ama etkin büyü oluşturmaz. Değerli malzeme defteri 10 tür. Dünya üzerindeki anlatısal sonuçlar ZE yönetiminde; bütün malzemeler, özel hedef istisnaları ve kesintiye uğrayan uzun büyü kullanımları henüz otomatik değildir.
- Kampanya masasında Dinlenme: tüm grup veya etkin karakter, ZE onayı; kısa dinlenme 60 dk ve uygun sınıf/antlaşma hakları; can zarı yalnız kısa dinlenme sonrası aynı oyun saati içinde, fiziksel zar arayüzüyle; uzun dinlenme 480 dk, SP, eksik can zarları ve ortak/antlaşma hakları yenilenir, önceki uzun dinlenme bitişinden 16 saat sonra tekrar başlanabilir. 0 SP karakterler ve etkin karşılaşma engellenir. Karşılaşma başladıktan sonra kampanya dışı dinlenme kısayolları kapalıdır. Arşiv şablonu değişmez; yedek içinde dinlenme geçmişi saklanır.
- Yeni savaşta SP/harcamalara ek olarak seçilmiş kalıcı alt sınıf hakları, büyü kitabı ekleri, stil seçimleri, büyülü eşya defteri, yemin/araştırma kayıtları korunur; karşılaşma hedefleri ve konumlar sıfırlanır. Tüm bağımsız müttefik alt sınıf kaynakları, uzun süreli savaş etkilerinin kampanyalar arası taşınması ve eşya şarj yenilenmesi tamamlanmamıştır. Elden olmayan can zarı kullanılabilmesine yol açan doğrulama açığı kapatıldı.
- Test: 24 Node paketi; 21 yeni büyü/dinlenme kural senaryosu, 306 simüle DOM kontrolü (11 yeni). 58 uzmanlık / 245 gelişim aşaması korunmuştur. Simüle DOM zarları gerçek 3B fizik testi değildir. SRD 5.2.1, CC BY 4.0: https://dnd.wizards.com/resources/systems-reference-document .
- Kalan: tüm SRD repertuvarı ve istisnaları, dinlenmede büyü değiştirme/öğrenme iş akışı, tam müttefik çoklu sınıf/ekipman ve kalıcı kaynaklar, keşif-savaş süreleri, gerçek zamanlı ortak masa, 3B varlık/görseller ve kapsamlı tarayıcı/denge testleri. Bu sürüm geliştirme prototipidir.

## Dev.12.30 — 19 Aralık 2026 · Çoklu sınıflı kampanya müttefikleri
- Kampanyadan savaşa bağlı müttefikler artık gerçek sınıf/seviye ve uzmanlık seçimlerini, toplam yeterlilik bonusunu, ayrı büyü hazırlık kaynaklarını ve donanımı taşır. Aynı büyü iki sınıfta varsa oyuncu kaynak sınıfı seçer; büyü saldırısı/ZD o sınıfın yeteneğini, normal ve antlaşma slotları ortak çoklu sınıf hesabını kullanır. Eski bağımsız eğitim müttefikleri düzenlenebilir kalır.
- Gerçek takılı silah, zırh/kalkan, yeterlilik, stil, hasar zarı/adedi, menzil, erişim, hareket, yakın/uzun menzil dezavantajı, yükleme ve mühimmat. Ek Saldırı sınıflar arasında toplanmaz; her saldırı ayrı hedef seçebilir; iptal mühimmat veya eylem harcamaz. Mühimmat bitince saldırı engellenir. Silah ustalığının tüm tetikleyicileri, silah değiştirme/fırlatma iş akışı, ikili silah ve tepki saldırıları henüz müttefik kapsamına dahil değildir.
- Savaşçı İkinci Nefes ve Eylem Patlaması (ek saldırı eylemi, ek büyü eylemi değil); Paladin El Koyma; Hayat Alanı şifa bonusu, Kutsanmış Şifacı, azami şifa ve Yaşamı Koru (30 ft, yarı SP'ye kadar, paylaştırılabilir havuz); Şampiyon genişletilmiş kritik, Haydut Sinsi Saldırı (kendi turunda ilk uygun isabet). Tam alt sınıf/sınıf mekanikleri ve tepkide Sinsi Saldırı henüz yoktur.
- Müttefik repertuvarı 23'ten 26'ya: Soğuk Temas, Zehir Püskürtme, Toplu İyileştirici Söz; Kutsama ve Toplu İyileştirici Söz için ayrı çok hedefli seçim, tek uygun hak ve ortak şifa zarı. Don Işını ve Soğuk Temas kendi büyücüsünün doğru tur sınırında sona erer. Zırh yeterliliği olmayan müttefik büyü kullanamaz.
- Kampanya sonunda bağlı müttefiklerin harcanan sınıf/slot hakları, mühimmatı ve temizlenen başlangıç durumları işlenir; iptal arşivi ve kampanya kaynaklarını değiştirmez. Müttefiklerin bazı süreli savaş etkileri, tüm eşya şarjları ve diğer alt sınıf kaynakları sahneler arasında hâlâ tam taşınmaz. Ana kahramanın mühimmat sistemi bu sürümde değiştirilmedi.
- 25 Node test paketi başarılı; 27 yeni bağımsız bağlı müttefik/mühimmat/kaynak senaryosu; 313 simüle DOM kontrolü. 58 uzmanlık / 245 gelişim aşaması korunur. SRD 5.2.1, CC BY 4.0: https://dnd.wizards.com/resources/systems-reference-document .
- Kalan: 26 desteklenen müttefik büyüsü dışında kalan repertuvar; tüm alt sınıf özellikleri, zırh/silah istisnaları ve tepkiler; öğrenme/hazırlık yenileme, süre ve eşya şarjı kalıcılığı; gerçek zamanlı çok oyunculu sunucu; gerçek 3B model ve efektler. Simüle DOM testleri gerçek 3B fizik testi değildir.

## Dev.12.31 — Kampanya büyü hazırlığı, süre ve eşya yenilenmesi
- Uzun dinlenme bitiminde sınıfa özel büyü hazırlığı: ruhban, druid ve büyücü erişilebilen listeden; paladin ve korucu tek değişim (önceki eksik listeler kotaya tamamlanabilir); büyücü bir basit büyüyü de değiştirebilir. Her sınıfın ayrı kotası, ücretsiz/sürekli hazırlanan büyüleri ve kullanılabilir derecesi doğrulanır. Savaşta ve dinlenme penceresi dışında hazırlık değişikliği engellenir. Seviye artışındaki büyü öğrenme/değiştirme henüz kampanya iş akışında yoktur.
- Büyücü kitabı: ZE onaylı kaynak kitap veya bulunan parşömen, derece başına 50 altın ve 2 saat. Parşömen için Gizem kontrolü (ZD 10 + derece); başarısızlıkta parşömen ve maliyet harcanır. Öğrenilen büyü otomatik hazırlanmaz; uygun ritüel kitapta kullanılabilir. Çağrışım Okulu ücretsiz araştırma seçimi korunur. Genel parşömen kullanımı ve müttefiklerin tam eşya mekaniği kapsam dışıdır.
- Saha kayıtları 37'den 44'e, bağımsız müttefik repertuvarı 26'dan 28'e. Büyü Zırhı (8 saat, zırhsız hedef) ve Uzun Adım (1 saat, +10 ft) mutlak oyun saatiyle sahne ve savaş arasında taşınır; yüksek dereceli Uzun Adım ek hedef sağlar. Tamamlanan yapılandırılmış karşılaşmalar tur başına 6 saniye ilerletir (son aktif tur dahil). İptal ilerletmez. Diğer saha büyülerinin dünya sonuçları ZE yönetiminde; tüm konsantrasyon ve süreli etkiler taşınmaz.
- ZE tanımlı şarjlı eşyalar tüm ana kahraman sınıflarında kullanılabilir. Şarj yenilenmesi sabit veya zar + ek değer; oyun şafağı 06:00, kısa/uzun ya da yalnız uzun dinlenme veya yenilenmez. Olay bir kez tahsil edilir, azami şarj aşılmaz; kaçırılan şafaklar üst üste birikmez. Uyumlanma dinlenme bitiminde, normal 3 / uygun Hırsız 4 eşya sınırı. Özel eşya istisnalarının ve tüm büyü hedef şekillerinin otomasyonu tamamlanmamıştır.
- Kapsam: 58 uzmanlık / 245 gelişim aşaması korunur. Kalanlar: tam seviye yükseltme ve büyü repertuvarı, bütün müttefik sınıf/uzmanlık/ustalık/ekipman özellikleri, diğer süre ve malzeme istisnaları, gerçek zamanlı ortak masa ve gerçek 3B varlıklar. SRD 5.2.1, CC BY 4.0: https://dnd.wizards.com/resources/systems-reference-document .

## Dev.12.32 — Kampanya seviye gelişimi
- Kampanya masasında her karakter için Gelişim sekmesi: ZE onaylı XP ve kilometre taşı, 20. seviye sınırı, sınıf seçimi, çoklu sınıf kabiliyet şartları, eksik eski uzmanlığın ayrı onarımı, sabit can puanı veya ortak fiziksel zar çağrısı. Kahramanın arşiv şablonu, eksik SP, geçici SP, harcanmış haklar ve oyun saati korunur. Zar iptali veya eşzamanlı değişiklikte yükseltme kaydedilmez. Mevcut Varnhal alt sınıf seçim takvimi korundu (her sınıfın 3. seviyede seçimi gibi birebir 2024 kuralları değildir).
- Sınıfa özel büyü kota/derece doğrulaması ve seviye yükseltme sırasında yeni büyü seçimi; büyücü yeni sınıfta altı, sonraki her sınıf seviyesinde iki ücretsiz kitap büyüsü (mevcut katalog elverdiğince). Öğrenme ve hazırlama ayrı; eski geçerli büyüler ve harcamalar korunur. Ozan 10 Gizemli Sırlar için uygun derece 1+ Ozan, Ruhban, Druid, Büyücü repertuvarı; Büyücü 5 kısa dinlenmede kitap içinden tek hazırlanmış büyü değişimi. Taslak öneri kullanıcı/ZE onayına tabidir.
- Yeni çoklu sınıf silah/zırh, stil, seçmeli beceri, araç ve dil eğitimleri; Ozan/Haydut/Korucu uzman beceri basamakları, Ozan'ın yarım yeterliliği, Bilgi Koleji ek becerileri; Ruhban/Druid düzenleri, silah ustalığı kota artışları ve uzun dinlenmede sınıfa göre değişiklik. Yeni Antlaşma Büyücüsünün ilk çağrısı kaydedilir; çağrıların tüm özel etkileri otomatik değildir. Seviye artışında kabiliyet puanı veya ZE onaylı yetenek adı; 19. seviyede destansı/genel yetenek kaydı, isteğe bağlı geçerli +1 kabiliyet. Yeteneklerin diğer mekanikleri ZE yönetimindedir.
- 27 Node test paketi; 40 yeni bağımsız gelişim/öğrenme/dinlenme senaryosu; 338 simüle DOM kontrolü. 58 uzmanlık / 245 gelişim aşaması korunur; 3B fizik, gerçek cihaz ve çok oyunculu ağ bu testlerin kapsamı değildir. SRD 5.2.1, CC BY 4.0: https://dnd.wizards.com/resources/systems-reference-document .
- Kalan: tüm büyü ve yetenek repertuvarı, çağrılar ve diğer sınıf istisnaları; tüm müttefik ustalık/tepki/mühimmat ve özel eşya mekanikleri; süreli etkilerin tamamı; gerçek zamanlı çevrimiçi masa ve 3B varlıklar.

## Dev.12.33 — Müttefik silah ustalığı, hafif silah ve ortak reaksiyon
- Kampanyaya bağlı müttefikler artık gerçek donanım ve sınıf eğitiminin açtığı sekiz temel silah ustalığını kullanır: Graze (ıskada yalnız kabiliyet bonusu), Vex (yalnız ilgili müttefikin sonraki saldırısı), Sap (rakibin sonraki saldırısı), Slow (−10 ft, birden fazla ustalık kaynağı birikmez), Topple (Dayanıklılık kurtulması, yere düşme), Push (ZE boyut onaylı, duvar/işgal sınırları), Cleave (uygun ikinci hedef, pozitif kabiliyet bonusu olmadan, turda bir) ve Nick (hafif ikinci silah). Vex, Sap ve Slow doğru kaynak aktörün tur sınırında sona erer; Sap çok ışınlı büyünün yalnız ilk saldırısını etkiler. Slow, Don Işını gibi ayrı büyü etkisiyle birlikte uygulanabilir.
- Hafif silahın ek saldırısı için gerçek envanterden iki ayrı fiziksel hafif yakın dövüş silahı (aynı modelden iki adet olabilir), tek el ve kalkansız donanım gereklidir. Nick ustalıklı ikinci silah bonus eylemi harcamaz; diğer hafif ikinci silah bonus eylem kullanır. Her tur yalnız bir ek saldırı; Çift Silah Dövüşü stilinde kabiliyet bonusu gerçek hasara eklenir. Fırlatma, menzilli hafif silah, tüm savaş içi donatım değişiklikleri ve ileri sınıf ustalık istisnaları henüz kapsam dışıdır.
- Özel karakter/müttefiklerin kendi ortak reaksiyon hakkı: haritada, ZE gönüllü ayrılmayı ve çekilme olmadığını doğruladığında mevcut yakın erişimden fırsat saldırısı (zorunlu hareket otomatik tetiklenmez); uygun Haydut 5 Tekinsiz Sıyrılma (görülebilen saldırganın tek isabetini yarıya indirir); Kalkan büyüsü 29. müttefik repertuvar öğesi olarak kendi sınıfından ve haklarından kullanılır, +5 ZS ve Büyülü Füze bağışıklığı sonraki kendi tur başlangıcına dek. Uyarlanmış OA tetikleyicisi ZE tarafından mevcut konumda ilan edilir; otomatik hareket kesintisi ve tüm düşman reaksiyonları yoktur. Tepkiler aynı hakkı tüketir; isabet/hasar/Topple/Cleave zarı iptalinde işlem kaynak veya konum değiştirmez. Bağlı Haydut uygun ayrı turda yeniden Sinsi Saldırı kullanabilir.
- 28 Node test paketi başarılı; 38 yeni bağımsız ustalık/reaksiyon kural kontrolü; 348 simüle DOM kontrolü (10 yeni). 58 uzmanlık ve 245 gelişim aşaması korunur. Fiziksel zar adaleti ve gerçek cihazda ağ/3B testi yapılmadı. SRD 5.2.1, CC BY 4.0: https://dnd.wizards.com/resources/systems-reference-document . Kural tanımları için https://www.dndbeyond.com/sources/dnd/br-2024/equipment ve https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary/ .
- Kalan: savaş içinde silah değiştirme/fırlatma ve oyuncu/müttefik tüm donatım istisnaları; ileri sınıf ustalığı seçenekleri, bütün sınıf/alt sınıf özellikleri, yetenek/çağrı katalogları, kalan büyü repertuvarı, eşya şarjı ve süreli etkilerin tam kapsamı, çevrimiçi ortak masa, gerçek 3B modeller ve görsel efektler.

## Dev.12.34 — Müttefik sınıf eylemleri ve şarjlı eşyalar
- Barbar: gerçek bağımsız Öfke hakkı ve bonus eylem; ağır zırh engeli, konsantrasyon sonlandırma ve büyü/tepki büyüsü engeli. Kuvvet saldırılarında +2/+3/+4 hasar, fiziksel hasar türlerine bir kez direnç (karma hasarı tür başına). Öfke en çok 100 tur, saldırı veya bonus eylemle sürdürülür; 15. seviyede bakım gerekmez; 0 SP/bilinçsizlik ve uygun etkisizlik durumunda sonlanır. Pervasız saldırı sadece kendi turunun ilk saldırısında seçilir, Kuvvet avantajı ve gelen saldırılarda avantaj sonraki kendi tur başlangıcına dek. Berserker'ın ilk uygun Kuvvet isabetine Çılgın saldırı zarları ve 6. seviye korku/büyülenme bağışıklığı. Tehlike sezgisi Çeviklik, Öfke Kuvvet kurtulmalarına avantaj sağlar.
- Keşiş: uygun donatımla silahsız bonus vuruşu, sınıf seviyesiyle 1Z6–1Z12 ve uygun kabiliyet; Seri Vuruş tek Odak + bonus eylem karşılığında ayrı ayrı 2, 10. seviyede 3 saldırı. İlk zar iptalinde hiçbir hak gitmez; sonraki iptal yalnız o vuruşu bekletir. Sabırlı Savunma ücretsiz güvenli çekilme, 1 Odak ile Sıyrılma ve 10. seviyede 2 dövüş sanatı zarı geçici SP. Rüzgâr Adımı ücretsiz ek zemin hareketi, 1 Odak ile güvenli çekilme. Uçuş, çift sıçrama ve 10. seviye müttefik taşıma henüz yok. Güvenli çekilmede mevcut ZE tetikleyicisi kullanılır, otomatik fırsat kesintisi yoktur. 6. seviyede bonus silahsız vuruş türü seçilebilir; 14. seviyede tüm kurtulma yeterlilikleri. Keşiş/Düzenbaz 7 Çevik Kaçış Çeviklik/yarım hasar büyülerinde başarısızda yarım, başarıda sıfır (etkisizken devre dışı).
- Yeminli Şövalye: bonus eylemli İlahi Darbe normal yakın saldırı isabetinden sonra seçilen ücretsiz günlük/normal/antlaşma hakkını kullanır, doğal ıska ve iptalde harcamaz, ayrı ışınım direnci/dokunulmazlık çözülür. İblis/ölümsüz ZE onayı; kritik bonus zarları iki kat. 11. seviye Işınımlı Vuruş her uygun yakın vuruşa otomatik. Ücretsiz hak uzun dinlenmede yenilenir ve kampanyada karakterle taşınır. Diğer saldırı biçimlerine Darbe ve alt sınıf istisnaları sonraya bırakılmıştır.
- Kampanyaya bağlı müttefikler mevcut şarjlı eşya envanterinden desteklenen 29 büyü repertuvarındaki Kalkan hariç büyüleri kullanabilir. Eşyanın kendi isabet, ZD ve değiştiricisi, uyumlanma, ZE onayı, menzil ve hedef doğrulaması; normal eylem veya uygun Hırsız için Hızlı Eller bonus eylemi. Kayıtlı şarj bedeli kullanılır, büyü slotu harcanmaz. İptal edilmiş zar/karşılaşma şarj harcamaz; tamamlananın bedeli sadece ilgili kampanya üyesine geri yazılır. Parşömen, reaksiyon eşyaları, Hırsız'ın ileri eşya istisnası ve desteklenmeyen büyüler kapsam dışıdır; otomatik taktik eşya seçmez.
- 29 Node test paketi, 44 yeni bağımsız kural/kayıt senaryosu ve 361 simüle DOM kontrolü (13 yeni). 58 uzmanlık ve 245 gelişim aşaması korunur. Gerçek 3B fizik/ağ testleri ayrı; tüm sınıf/alt sınıf yetenekleri henüz otomatik değildir. SRD 5.2.1, CC BY 4.0: https://dnd.wizards.com/resources/systems-reference-document ; kurallar: https://www.dndbeyond.com/sources/dnd/br-2024/character-classes ve https://www.dndbeyond.com/spells/2618833-divine-smite .
- Kalan: Sersemletici Vuruş, Keşiş karşı tepkileri ve ileri hareket, Barbar acımasız saldırı/dirençli öfke ve diğer sınıf istisnaları, tüm yetenek ve çağrılar, tam eşya ve büyü kataloğu, çevrimiçi masa, görsel/3B.

## Dev.12.35 — Barbar ve Keşiş ileri müttefik savaş yetenekleri
- Keşiş 5: Sersemletici Vuruş, uygun silah/silahsız saldırı isabetinden sonra 1 Odak, ZD 8 + Bilgelik + yeterlilik; dayanıklılık kurtulması ve Kutsama zarı. Başarısız kurtulmada Sersemlemiş, başarıda yarı hız ve tek sonraki saldırıya avantaj. İki durum farklı simgelerle saklanır; süre kaynak Keşişin sonraki tur başlangıcında biter. Iska, iptal, uygun olmayan silah ve yetersiz Odak kaynak harcamaz. Seri Vuruş için gereken Odak ayrılır. Ana ve müttefik silah/büyü saldırıları tek kullanımlık açıklığı paylaşır. Tek kullanıcı turu ve farklı reaksiyon turu ayrıştırılır.
- Barbar 9: Acımasız Darbe, pervasız Kuvvet saldırısında dezavantaj yokken avantajdan tamamen vazgeçme; turda tek seçim (ıska dahil). İsabette aynı türden 1Z10, 17. seviyede 2Z10; kritik iki kat. İtici darbe gerçek 15 ft itme, engelde durma; sakatlayıcı darbe −15 ft (son kaynak geçerli), kaynak tur başlangıcında sona erer; 17. seviyede iki mevcut etki beraber seçilebilir. İsteğe bağlı takip hareketi ZE yönetiminde; 13. seviye ek seçenekler henüz yok.
- Keşiş 3/13: Saldırıyı / Enerjiyi Saptırma, uygun gelen saldırıda 1Z10 + Çeviklik + Keşiş seviyesi azaltma, ortak reaksiyon. Fiziksel hasara 3, diğer saldırı türlerine 13. seviyeden itibaren. Çok isabetli büyüde yalnız bir isabet; kurtulma ve otomatik hasara uygulanmaz. Azaltma sonrasında hasar yönlendirme henüz yok.
- Keşiş 4: Yavaş Düşüş, reaksiyon hazırsa seçilen düşüşte 5 × Keşiş seviyesi azaltma; sıfır hasarda yere düşmüş durumu yok. İptalde reaksiyon ve konum korunur.
- Hareket motorunda −15 ft, yarı hız ve mevcut −10 ft etkileri gerçek bütçeyi ve kalkma maliyetini değiştirir. Harita kareleri 5 ft; tam ayak hesabı kullanılır.
- 30 Node test paketi, 22 yeni bağımsız senaryo, 370 simüle DOM kontrolü (9 yeni). 58 uzmanlık / 245 aşama korunur. Kalan: hasarı geri yönlendirme, Barbar 13+ yeni seçenekleri/dirençli öfke, takip hareketi, ileri Keşiş hareketleri ve diğer sınıf istisnaları; tüm büyüler/eşyalar, gerçek 3B ve çevrimiçi masa. Kaynak: SRD 5.2.1 (CC BY 4.0), https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.36 — Keşiş karşı yönlendirme, Açık El ve Barbar takip hareketi
- Keşiş Saldırıyı/Enerjiyi Saptırma gelen saldırı isabetinin hasarını sıfırladığında, isteğe bağlı 1 Odak ile seçili görünür rakibe yönlendirme: yakın saldırıda 5 ft, uzak saldırıda 60 ft; harita görüşü, canlı hedef ve Odak denetimleri. Çeviklik kurtulması (otomatik başarısızlık/Dezavantaj/Kutsama destekli), başarısızda iki dövüş sanatı zarı + Çeviklik, saldırının asıl hasar türü ve hedefin direnç/bağışıklığı. Başarılı kurtulma da Odak harcar; uygunsuz hedefte yalnız saptırma çözülür. İptalde bütün saldırı/reaksiyon planı korunur. Destek: rakibe yönlendirme, gelen profil silahı veya düşman saldırı büyüsü; kez başına bir isabet. Çok ışınlı büyünün kalan isabetleri aynı işlemde tamamlanır; sıradaki ışınları kesme ve dost hedef sonraya bırakıldı.
- Açık El Savaşçısı 3: bağlı uzmanlıkla Seri Vuruşun her başarılı isabetine ayrı seçim. Fırsat saldırısı engeli hedefin sonraki tur başlangıcına dek (kurtulma yok); Kuvvet kurtulmasıyla 15 ft itme, Çeviklik kurtulmasıyla yere düşürme (süre yerine kalkma). Ek Odak yok. Normal silah veya ücretsiz bonus vuruş bu seçeneği tetiklemez. Aynı isabette iki özellik seçilirse önce sersemletme kurtulması çözülür; başarısızsa Açık El Kuvvet/Çeviklik kurtulması otomatik başarısız. Harita engellerine uyulur.
- Açık El 6: Beden Bütünlüğü bonus eylemi, dövüş sanatı zarı + Bilgelik (en az 1) şifa; Bilgelik değiştiricisi (en az 1) kadar uzun dinlenme hakkı. Kısa dinlenme yenilemez; tam SP/şifa engelinde kullanılamaz. Kayıtlı bağımsız sınıf kaynağı.
- Keşiş 10: kendi turu sonunda seçilen tek Büyülenmiş, Korkmuş veya Zehirlenmiş etkilerini kaldırma; hem normal hem inisiyatif sırası. Etki zaten yoksa harcanan kaynak yok; açlık/yorgunluk ve diğer kural alt durumları henüz yok.
- Barbar İtici Darbe: isteğe bağlı hedefe doğru zemin üzerinde yarı etkin hız kadar güvenli takip; 5 ft karelere, engellere ve zor araziye uyar, normal hareket bütçesini tüketmez ve otomatik fırsat saldırısı tetiklemez. Çapraz kare adımı; görünür korku kaynağına yaklaşmaz; havada takip henüz yok.
- 31 Node test paketi, 22 yeni bağımsız kontrol, 379 simüle DOM kontrolü (9 yeni). 58 uzmanlık ve 245 aşama korunuyor. Kalan: Barbar 13+ diğer iki Acımasız Darbe seçeneği, Dirençli Öfke; Keşiş ileri seviye hareket ve diğer uzmanlıklar; tüm çağrılar/büyüler/eşyalar, 3B ve çevrimiçi masa. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .


## Dev.12.37 — Barbar gelişmiş Acımasız Darbe
- Ana karakter ve bağlı Barbar 9+: Pervasız saldırı kullanırken kendi turunda dezavantajsız Kuvvet saldırısını seçer; avantajdan vazgeçer. 1d10 (17+: 2d10) aynı tür ek hasar, kritik isabette çift zar. Iska tur hakkını tüketir; zar iptali tüketmez. 13+: Sarsıcı Darbe ve Yarıcı Darbe, 17+: dört farklı etkiden istenen iki farklı etki (altı eşleşme). Önceki İtici/Sakatlayıcı seçenekler ve kayıt uyumu korunur.
- Sarsıcı Darbe: iki ayrı simgeli durum. Sonraki kurtulma dezavantajlı (avantajla birbirini götürür); kullanıldığında yalnız kurtulma işareti tüketilir. Fırsat saldırısı engeli Barbarın sonraki tur başlangıcına kadar. Normal büyü kurtulmaları, alan/seçili hedef büyüleri, bağlı müttefik büyü/eşya ve Keşiş sersemletme/yönlendirme/Açık El/Topple kurtulmaları, rakibin konsantrasyonu ve tekrarlanan kurtulmalar işareti işler. Aynı saldırının diğer kurtulmaları önce çözülür, yeni Sarsıcı etki sonra uygulanır. Zar iptalinde işaret kalır.
- Yarıcı Darbe: başka saldırganın ilk saldırı zarına +5, isabet veya ıska ile tüketilir; aynı Barbar kendi işaretini kullanamaz. Çok ışınlı büyüde ilk uygun ışın, farklı hedeflerde ayrı işaret; bir saldırıda +5 birikmez. Ana silah/tepki/ikinci silah/Sürü Kıran, müttefik silah/büyü/eşya ve ana karakter saldırı büyüleri desteklenir. Kaynak Barbarın sonraki turu başlarsa işaret kalkar. Ana karakter de haritada 15 ft itme ve yarım hız güvenli takip seçebilir; haritasız konumu ZE yönetir.
- Kapsam sınırı: eski özel uzmanlık/yetenek kurtulmalarının ve bütün yoldaş/çağrı saldırılarının işaretlerle bütünleşmesi tamamlanmadı; Dirençli Öfke sonraki çalışma. 58 uzmanlık / 245 aşama korunur. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .
- 32 Node test paketi, 18 yeni bağımsız kontrol ve 388 simüle DOM kontrolü (9 yeni); gerçek 3B zar fiziği bu testlerin kapsamı değil.

## Dev.12.38 — Dirençli Öfke ve ölüm eşiği
- Barbar 11+: Öfke açıkken pozitif SP'den sıfıra düşen, anında ölüm yaşamayan ana karakter ve bağlı/bağımsız müttefik için otomatik Dayanıklılık kurtulması. ZD 10, her gerçek denemede +5; başarıda Barbar seviyesinin iki katı SP (azami SP sınırıyla), başarısızlıkta normal sıfır SP süreci. Eylem, tepki veya yeni Öfke hakkı tüketilmez. Kutsama ve kurtulma dezavantajı işlenir; doğal 1/20 özel otomatik sonuç değildir. Geçici SP, hasar azaltma ve anında ölüm önce hesaplanır.
- Zar iptalinde hasar kaydı ve çözülmemiş kurtulma kalıcıdır; yeniden açınca tekrar dene veya kurtulmadan vazgeç. Çözülene kadar yeni eylem, tur, dinlenme ve kampanya sonlandırma engellenir. Kampanya karşılaşmasını iptal etmek eski arşivi korur. Her Barbarın ZD sayacı ayrıdır, yeni karşılaşmaya taşınır ve kısa/uzun dinlenmede sıfırlanır. 15+ Kalıcı Öfke yalnız bilinçsizlik/ağır zırh nedeniyle veya süre dolunca sona erer; düşük seviyede etkisizleştirilme de sona erdirir.
- Düşme hasarında Öfke direnci uygulanır; gerçek hasarda yere düşme korunur. Kapsam: ortak hasar yolları (doğrudan, rakip büyüleri, düşme, alan vb.), hasar paketleri aktör başına çözülür. Çok ışınlı saldırının tek tek hasar isabetleri arasında kurtulma, 15+ inisiyatifte Öfke hakkı yenileme ve eski özel alt sınıf yollarının tamamı henüz bağlı değildir.
- 33 Node test paketi, 22 yeni bağımsız kontrol; 398 simüle DOM kontrolü (10 yeni). 58 uzmanlık / 245 gelişim aşaması korunur. Simüle DOM gerçek 3B zar fiziğini doğrulamaz. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.39 — Kalıcı Öfke, Yabanıl İçgüdü ve İlkel Şampiyon
- Barbar 7+: karşılaşma inisiyatifinde ana karakter ve özel/bağlı Barbar müttefikler avantajlı. Avantajlar birikmez; diğer sınıf ve rakipler kendi mevcut kurallarını kullanır. Barbar 15+: inisiyatif başlamadan önce kişi bazında isteğe bağlı tüm harcanmış Öfke haklarını yenile; yalnız tamamlanan inisiyatif serisi kaydı değiştirir. İptal/boş havuz/seçmeme hakkı tüketmez. Kısa dinlenme bir normal Öfke hakkını geri verir fakat bu özelliği yenilemez; uzun dinlenme ikisini de yeniler. Kampanya ve yeniden yükleme bağımsız kullanılmış işaretlerini korur; iptal edilen karşılaşma önceki durumu korur.
- Barbar 2+ Tehlike Sezgisi: etkisiz değilse Çeviklik kurtulmasında avantaj; etkin Öfkede Kuvvet kurtulmasında avantaj. Kutsama, Sarsıcı Darbe ve diğer dezavantajlar ortak kurtulma motorunda çözülür. Barbar 18+ Yılmaz Kuvvet: normal/toplu/tekrarlanan ortak büyü kurtulmalarında ve interaktif karakter kâğıdındaki Kuvvet/Atletizm atışlarında sonuç en az Kuvvet puanıdır; bonuslar önce eklenir, otomatik başarısızlık geçersiz kılınmaz. Bağlı müttefik kendi puanını kullanır. Eski özel yeteneklerin bütün kurtulma yolları/ZE serbest atışları henüz kapsanmıyor.
- Barbar 20 gerçek sınıf ilerlemesinde (tek veya çoklu sınıf gelişim ve kampanya) Kuvvet ve Dayanıklılık +4, artış sınırı 25; Dayanıklılık değiştiricisi geriye dönük tüm seviyelerin azami SP'sine uygulanır. Örnek atölye karakterlerine veya eski 20. seviye kayıtlarına geriye dönük otomatik artış uygulanmaz (çift artış riski); örnek skorlar değiştirilmeden kalır. 20 toplam seviyede Barbar 20 değilse ödül yok.
- 34 Node test paketi başarılı, 17 yeni bağımsız kontrol, 407 simüle DOM kontrolü (9 yeni). 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B zar fizik testi değil. Kalan: İçgüdüsel Atılım (Öfkeye girerken hareket), İlkel Bilgi beceri seçimi/değişimi, ayrı isabetlerde ölüm eşiği, eski özel kurtulma yolları ve diğer sınıf/büyü/eşya/çevrimiçi masa eksikleri. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.40 — İçgüdüsel Atılım ve İlkel Bilgi
- Barbar 5+: ağır zırhsız +10 ft Hızlı Hareket; ana karakter ve özel/bağlı müttefik için ayrı, alt sınıf hareket bonuslarıyla birlikte. Barbar 7+: Öfke bonus eylemi sırasında isteğe bağlı harita hedefi; yarım etkin zemin hızı, zor arazi, sürünme, engeller, boş kare, görünür korku kaynağı ve hareket kısıtları denetlenir. Normal hareket bütçesi harcanmaz. Fırsat saldırısı olasılığı kaynak/hedef/yol değişiminde tekrar ZE onayı gerektirir; saldırıları ZE çözer, otomatik tepki saldırısı henüz eklenmedi. Hava hareketi yok.
- Barbar 3+: altı sınıf becerisinden henüz yeterli olunmayan biri; tek/çoklu sınıf gelişimi, eski kayıtlarda eksik seçim onarımı, kampanyada ZE onaylı güncelleme. Öfkede Akrobasi, Gözdağı, Algı, Gizlilik ve Hayatta Kalma isteğe bağlı Kuvvetle; Atletizm zaten Kuvvet. Yeterlilik/uzmanlık, Bard yarım yeterliliği, avantaj/dezavantaj, Yılmaz Kuvvet ve iptal ortak hesaplanır. Bağlı müttefik kendi eğitimini kullanır; bağımsız özel müttefik seçilen ilkel beceriyi kullanır.
- 35 Node test paketi, 14 yeni bağımsız kontrol, 416 simüle DOM kontrolü (9 yeni). 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B zar fiziği simülasyon testinin kapsamında değildir. Kalan: ayrı isabetlerde ölüm eşiği, özel eski kurtulma yolları, ileri Keşiş hareketleri, diğer sınıf ve büyü/eşya/çevrimiçi masa eksikleri. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.41 — Keşiş zırhsız hareketi ve Rüzgâr Adımı
- Ana karakter ve özel/bağlı Keşişte 2/6/10/14/18. sınıf seviyelerinde +10/+15/+20/+25/+30 ft zemin hızı; zırh/kalkan varsa bonus yok. Bağlı savaş kâğıdı kaydı bonusu bir kez hesaplar; bağımsız kâğıtta girilen hız temel hızdır. Barbar hız artışı ve Keşiş artışı uygun çoklu sınıfta birlikte uygulanır.
- Tüm 2+ Keşişler için Rüzgâr Adımı bonus eylemi; ücretsiz Atılma veya 1 Odak ile Güvenli Çekilme ve iki kat sıçrama. Harita hareket bütçesi, yavaşlatmalar uygulandıktan sonraki etkin hız kadar artar; diğer ek hareket hakları bu hızın parçası değildir. Açık Elin sonraki Çevik Adım seçeneği korunur. Atılma gerçek hız değerini, yarı hız özelliklerini veya kalkma maliyetini yapay olarak artırmaz. Yerde sürünmede her 5 ft için ilave 5 ft harcanır.
- Odaklı Rüzgâr sıçramasında ana karakter veya seçili müttefik boş zemin karesine sıçrar; durarak Kuvvet puanı kadar (normal durarak sıçramanın iki katı), ZE onaylı ve önceden harcanmış en az 10 ft koşu ile iki kat Kuvvet puanı. Sıçrama mesafesi normal/Atılma hareket bütçesinden düşer. Duvar, dolu/tehlikeli iniş, düşme, hız kısıtı ve korku denetlenir. Müttefikte ayrı simgeli tur sonu etkisi. Yüksek sıçrama, zor arazi iniş kurtulması, yüzeyde koşma ve 10+ müttefik taşıma henüz otomatik değil; tehlikeli/korkulu sıçrama ZE'de çözülür.
- 36 Node test paketi, 10 yeni bağımsız kontrol ve 423 simüle DOM kontrolü (7 yeni) başarılı; gerçek 3B zar fiziği doğrulanmadı. 58 uzmanlık / 245 gelişim aşaması korunur. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.42 — Keşiş Olağanüstü Metabolizma
- Keşiş 2+: inisiyatif serisi sırasında isteğe bağlı tüm harcanmış Odak puanlarını ve Keşiş seviyesi + dövüş sanatı zarı (Z6/Z8/Z10/Z12) kadar SP'yi yeniler; azami SP ve şifa engeli korunur. Odak havuzu dolu fakat SP eksikse şifa amacıyla da seçilebilir. Hiçbir fayda sağlamayacak seçim gösterilmez. Sıfır SP/ölüm/çözülmemiş ölüm eşiğinde seçim kapalıdır.
- Ana karakter, bağlı ve bağımsız özel Keşişler için ayrı hak, zar, SP ve Odak kâğıdı. Tüm inisiyatif ve seçili metabolizma zarları tamamlanmadan hiçbir yenileme veya inisiyatif sırası kesinleştirilmez; iptal, Barbar Kalıcı Öfke dahil diğer aktörlerin haklarını da korur. Sonraki karşılaşmaya taşınır, kampanya iptali eski kayıtları korur. Kısa dinlenme normal Odak havuzunu, uzun dinlenme metabolizma hakkını yeniler.
- 37 Node test paketi, 10 yeni bağımsız kontrol ve 432 simüle DOM kontrolü (9 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B zar fiziği test kapsamı değil. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.43 — Keşiş savunması, arındırma ve mükemmel odak
- Ana Keşiş 2+ için Sabırlı Savunma: ücretsiz Güvenli Çekilme bonus eylemi veya 1 Odak ile aynı zamanda Sıyrılma. Görülebilen saldırgan dezavantajlı, Çeviklik kurtulması avantajlı; sıfır hız/etkisizlik Sıyrılmayı durdurur. 10+ Odaklı kullanımda iki dövüş sanatı zarı geçici SP; mevcut daha yüksek geçici SP korunur. İptal/bozuk zar, bonus eylemi ve Odak harcamaz. Güvenli Çekilme kendi tur sonunda, Sıyrılma sonraki kendi tur başında biter. Ana karakter ve müttefik Çevik Kaçış (Keşiş/Düzenbaz 7+) uygun Çeviklik yarım hasar kurtulmalarında uygulanır; etkisizlikte uygulanmaz.
- Keşiş 10+: kendi turu sonundaki seçili Büyülenmiş, Korkmuş veya Zehirlenmiş durumu temizlenir; diğer durumlar korunur. Açık El 6+: bonus eylemle dövüş sanatı zarı + Bilgelik (en az 1) SP, kendi uzun dinlenme haklarından; iptal/şifa engelinde harcanmaz. Geçici SP etkilenmez.
- Keşiş 15+: tamamlanmış inisiyatifte o inisiyatif sırasında Metabolizma kullanılmamışsa Odak dört puana kadar tamamlanır. Ana ve özel/bağlı müttefiklerde bağımsız hesaplanır; eski metabolizma bayrağı ve kaynak kaydı eşleştirilir. Keşiş 20: gerçek tekli/çoklu sınıf seviye artışında Çeviklik ve Bilgelik +4 (azami 25), geçmişe çift uygulama yok; eski hazır karakterler otomatik değiştirilmez.
- 38 Node test paketi, 11 yeni bağımsız kural kontrolü ve 443 simüle DOM kontrolü (11 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. 3B fizik testinin yerine geçmez. Kalan: ana Keşişin sıradan bonus/seri vuruşları ve tüm isabet yollarında Sersemletici Vuruş, ileri hareket, özel kurtulma yolları, diğer sınıf/büyü/eşya/çevrimiçi masa. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.44 — Dövüş Sanatları, Seri Vuruş ve Sersemletici Vuruş
- Ana Keşiş 1+ Dövüş Sanatları: uygun silah/zırh/kalkan koşulu, gerçek silahsız hasar zarı, Kuvvet/Çeviklikten uygun olanı ve ayrı bonus eylem. 2+ Seri Vuruş: ilk saldırı tamamen çözüldüğünde 1 Odak ve bonus eylem, 2 (10+ seviyede 3) ayrı vuruş. Hedef değiştirilebilir, ıskalar hak tüketir; sonraki vuruş iptalinde önceki sonuçlar korunur. Açık saldırı eylemi/ek saldırı hakları etkilenmez. Silahsız saldırı türü 6+ Keşişte isteğe bağlı kuvvet hasarı.
- Keşiş 5+ Sersemletici Vuruş: uygun Keşiş silahı veya silahsız isabette isteğe bağlı Odak; sınıf seviyesi ve Bilgelik ZD, gerçek Dayanıklılık kurtulması. Başarısızlık sonraki kendi turuna kadar sersemleme; başarıda yarı hız ve sonraki saldırıya avantaj. Normal, bonus ve fırsat saldırısı yollarında, Flurry maliyeti önceden ayrılarak. İnisiyatifte her aktörün ayrı turu; inisiyatifsiz atölyede ana tur başına tek kullanım (ZE turu ilerletir). Zar iptali o saldırının hasarını ve kaynaklarını kesinleştirmez.
- Açık El 3+ eski toplu seri vuruş düğmesi yerine her isabette ayrı Addle/Push/Topple seçimi. Haritada itme engelde durur; haritasız ZE konumu yönetir. Diğer alt sınıfların özgün yolları korunur; Çevik Adım, seri tamamlanınca veya kalan seri vuruşlarından vazgeçilince kullanılabilir. Silah/kolaylaştırılmış özel saldırı yollarındaki diğer eski sınıf özellikleri henüz tümüyle ortak motora taşınmadı.
- 39 Node test paketi, 8 yeni bağımsız kural testi ve 456 simüle DOM kontrolü (13 yeni) başarılı; gerçek GameDice atış planı sayısal test zarıyla da denendi. Gerçek 3B fizik/hareket testi değildir. 58 uzmanlık / 245 gelişim aşaması korunur. Kalan: ileri Keşiş hareketi, ana Keşişin bazı reaksiyon/başarısız kurtulma özellikleri, diğer sınıf, büyü, eşya ve çevrimiçi oyun masası eksikleri. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.45 — Ana Keşişin saldırı saptırması ve yavaş düşüşü
- Keşiş 3+: ana karaktere gelen tek isabetli ezici/delici/kesici saldırıda isteğe bağlı reaksiyon; Z10 + Çeviklik değiştiricisi + Keşiş seviyesi kadar hasar azaltımı. Keşiş 13+ saldırının her hasar türüne açılır. Manuel işaretli isabet, profil rakip silah saldırısı ve tek isabetli saldırı büyüsü ortak hasar akışına bağlı; sıradan kurtulma/otomatik hasar, birden çok isabetin toplandığı veya çok tür hasarlı olaylar ve başka reaksiyona ayrılan olaylar saptırılmaz. Ayna sureti isabeti önlerse hak kullanılmaz. Saptırma önce, direnç/diğer emilimler sonra hesaplanır.
- Saptırılan hasar sıfırsa haritada görünür, canlı ve uygun menzildeki ayrı seçili hedefe isteğe bağlı 1 Odak ile yönlendirme; yakın isabette 5 ft, uzak isabette 60 ft; kaynak ve hedef denetlenir. Çeviklik kurtulması, başarısızlıkta iki dövüş sanatı zarı + Çeviklik hasarı, asıl saldırı türü ve hedef direnci. İptal azaltma ve yönlendirme dahil o olayın hasarını ve kaynaklarını korur. Haritasız yönlendirme konumu otomatik değerlendirilmez.
- Keşiş 4+ harita düşmesinde isteğe bağlı Yavaş Düşüş; gerçek düşme zarından 5 × Keşiş seviyesi düşülür, reaksiyon harcanır; sıfır hasarda yere düşmüş durum verilmez. Zar iptali havadaki konumu, SP'yi ve reaksiyonu korur; Tüy Düşüşü, harcanmış reaksiyon ve etkisizlikte düğme kapalıdır. Ek direnç varsa azaltımdan sonra uygulanır.
- 40 Node test paketi, 8 yeni bağımsız kontrol ve 463 simüle DOM kontrolü (7 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi yapılmadı. Kalan: çok isabetli/karışık saldırı olaylarını tekil isabetlere ayırma, ana Keşiş başarısız kurtulma yenilemesi ve ileri hareket, diğer sınıf/büyü/eşya ve çevrimiçi masa eksikleri. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.46 — Keşiş Disiplinli Hayatta Kalma
- Keşiş 14+ için ana ve özel/bağlı müttefiklerde bağımsız, isteğe bağlı 1 Odak ile başarısız kurtulmada Z20 yenileme. Avantaj/dezavantajda en düşük ilk Z20 değiştirilir, diğer zar ve ilk Kutsama/değiştiriciler korunur; yeni sonuç zorunludur. Başarılı veya otomatik başarısız (zar atılmayan) kurtulmalarda, yetersiz Odakta ve 14 altı Keşişte kullanılmaz. Eylem/bonus/reaksiyon tüketmez.
- Düşman büyüleri ve alanları, ana karakterin dost hedeflere alan büyüleri, tur sonu tekrar kurtulmaları ve konsantrasyonda ortak sonuç akışı. Ana Keşiş konsantrasyonu artık tüm kurtulmalardaki 14. seviye yeterliliğini kullanır. Hasar, Çevik Kaçış ve durum etkileri yenilenen sonuç üzerinden hesaplanır; tamamlanmamış zar serisi Odak harcamaz. Ölüm kurtulması ve özel eşya/diğer tekil kurtulma yolları bu sürümün kapsamı dışındadır.
- 41 Node test paketi, 10 yeni bağımsız kontrol ve 467 simüle DOM kontrolü (4 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi değildir. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.47 — Keşiş Üstün Savunma
- Ana ve özel/bağlı Keşiş 18+: önceden isteğe bağlı seçilen özellik, sonraki uygun kendi tur başlangıcında 3 Odak harcar; eylem/bonus/reaksiyon maliyeti yoktur. 10 kendi tur başlangıcı boyunca Kuvvet dışındaki tanımlı hasar türlerine direnç. Etkisizlik (felç, sersemleme, bilinçsizlik dahil) veya 0 SP'de sonlanır; yeniden iyileşme eski savunmayı geri getirmez. Etkinken yeniden harcanmaz, Odak yetersizse başlamaz.
- Ana karaktere gelen saldırı/büyü, çok tür hasar, kendi alan büyüsü ve eşya büyüsü; müttefik tekil/çok tür hasar ve düşme yollarına bağlandı. Normal hasar direnciyle üst üste ikinci kez yarıya indirme yapılmaz. Hasar türü belirtilmemiş olaylarda ZE türü seçmelidir. Eski kayıtların iki turluk kısa durum sınırı korunarak sadece Üstün Savunma için on turluk sayaç kaydedilir.
- 42 Node test paketi, 8 yeni bağımsız kontrol ve 472 simüle DOM kontrolü (5 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi değildir. Kalan: ölüm kurtulması ve özel kurtulma kaynakları, ileri Keşiş hareketi ve müttefik taşıma, diğer sınıf/büyü/eşya ve çevrimiçi masa. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.48 — Ölüm kurtulmaları ve Disiplinli Hayatta Kalma
- Keşiş 14+ ana ve bağlı/özel müttefiklerin ölüm kurtulmasına yeterlilik eklenir. Başarısızlıkta önceden seçili 1 Odak ile gerçek Z20 yenileme; yeni doğal 1 iki başarısızlık, doğal 20 ise 1 SP ile dönüş. Kutsama varsa ilk normal atışın Z4 sonucu korunur; doğal 1 yenilenerek normal sonuca dönüşürse gerekirse Z4 sonradan atılır. İptal tüm sayaçları ve Odak havuzunu korur.
- Ana karakter artık kendi turunda bir ölüm kurtulması atabilir; çözülmeden tur ilerletilmez. İnisiyatif ve bağımsız tur akışı aynı kontrolü kullanır, turda atıldı bilgisi kaydedilir. Üç başarıda stabil olurken sayaçlar sıfırlanır. Şampiyonun mevcut avantaj ve doğal 18–20 canlanma özelliği, özel müttefik Şampiyonlara da bağlandı. Ölüm zarı atma kapısı tur bazlıdır; tur ortasında sıfır SP'ye düşme ile bir sonraki tur başlangıcı ayrımı mevcut atölye akışında henüz tam otomatik değildir.
- 43 Node test paketi, 9 yeni bağımsız kontrol ve 477 simüle DOM kontrolü (5 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi değildir. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/playing-the-game ve https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.49 — Akrobatik Hareket ve su yüzeyi
- 9+ Keşiş, zırhsız/kalkansız ana ve özel/bağlı müttefiklerde su yüzeyinde normal hareket bütçesiyle ilerler. Harita düzenleme modunda yeni Su yüzeyi arazi türü; normal yüzücülerde (yüzme hızı ayrıca modellenmediğinden) kare başına iki kat bütçe tüketir. Renk, su işareti, erişilebilir kare etiketi ve kayıt desteği eklendi. Düşman ve otomatik müttefik rotası da su maliyetini dikkate alır.
- Akrobatik hareket seçeneği, gerçek duvar hücresinin bitişiğinde yükselme ve duvar boyunca ilerlemeyi boşlukta uçuş olmadan 5 ft karelerle çözer. Boş hedef, kesintisiz yol, hareket bütçesi, kontrol durumu ve uygun ekipman denetlenir. Normal uçuş ayrı kalır. Keşiş kendi turunu havada duvar yanında bitirirse gerçek düşme bekler; Yavaş Düşüş / Tüy Düşüşü mevcut yolları kullanır. Suyun derinliği, yüzme hızı ve duvar yüksekliği ayrıca modellenmez; haritada su yüzeyi ve duvarlar basitleştirilmiş geometridir.
- 44 Node test paketi, 7 yeni bağımsız kontrol ve 481 simüle DOM kontrolü (4 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi değildir. Kalan: Odaklı Rüzgâr adımıyla müttefik taşıma, özel kurtulma kaynakları, diğer sınıf/büyü/eşya ve çevrimiçi masa. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.50 — Gelişmiş Rüzgâr Adımı / müttefik taşıma
- Keşiş 10+: Odaklı Rüzgâr adımında ana karakter veya özel/bağlı Keşiş, 5 ft içindeki istekli ve Büyük veya daha küçük bir dostu ZE onayıyla seçer. Geçersiz hedef, mesafe veya onayda Odak/bonus tüketilmez. Haritadaki boyut ve isteklilik ZE doğrulamasındadır. Taşınan hedefin görünür durum işareti eklenir.
- Yerde normal harita hareketi ve odaklı sıçrama, taşıyanın hareket bütçesiyle iki karakterin boş ve güvenli konumunu birlikte doğrular; sabit hücre farkı korunur, taşınanın kendi hareket/eylem kaynağı tüketilmez ve taşınma ayrı fırsat saldırısı tetiklemez. Yolcu için engelli kare veya bütçe yetersizliğinde hiçbir konum değişmez. Tur sonunda, istekli bırakmada, etkisizlik veya ayrılmada bağ temizlenir. Otomatik müttefik saldırı yaklaşması taşıma sırasında kapatılır; haritadan birlikte hareket ettirilebilir.
- Mevcut taşıma uygulaması yer düzlemi ve odaklı sıçramayla sınırlıdır; duvar/uçuş ve diğer özel yer değiştirmelerinde birlikte hareket sonraki geliştirme alanıdır. 45 Node test paketi, 7 yeni bağımsız kontrol ve 485 simüle DOM kontrolü (4 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi değildir. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.51 — Rüzgâr Adımıyla duvar ve uçuş boyunca taşıma
- Birlikte taşıma artık gerçek duvar komşuluğunda akrobatik yükselme/alçalma ve bağımsız uçuş hakkına sahip Keşişin havadaki hareketinde de çalışır. Yolcu aynı yükseklikte ve aynı göreli kare farkında taşınır; taşıyanın hareket bütçesi harcanır. Duvar içinde yolcu konumu veya kesintili duvar rotası, boşlukta uçuş hakkı olmadan yükselme ve geçersiz hedef engellenir.
- Taşıma tur sonunda veya isteğe bağlı bırakmada/ayrılmada/etkisizlikte biter; havadaki uçuş hakkı olmayan yolcunun ayrı düşme kaydı açılır. Duvar üzerinde kalmış Keşişin kendi düşme kaydı da bağımsızdır. Yavaş Düşüş ve normal düşme, her karakter için ayrı zar ve kaynakla çözülür. Kendi Uçuş büyüsü veya uygun mevcut uçuş formu olan yolcu düşmez. Haritanın sabit 5 ft kare geometrisi ve aynı yükseklikte başlangıç onayı korunur; özel ışınlanma gibi başka yer değiştirmeler otomatik birlikte taşıma kapsamı değildir.
- 46 Node test paketi, 7 yeni bağımsız kontrol ve 489 simüle DOM kontrolü (4 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi değildir. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.52 — Eşya büyülerinde ortak kurtulma motoru
- Ana karakterin şarjlı eşya/parşömen büyüsü ve Büyü Hırsızlığı sonucu gelen büyü, normal büyü çözümleyicisiyle aynı kurtulma bağlamını kullanır: gerçek altı yeterlilik, durum kaynaklı otomatik başarısızlık/dezavantaj, Kutsama, Çevik Kaçış ve Keşiş 14+ için isteğe bağlı Odak yenilemesi. İptalde eşya şarjı, eylem, SP ve Odak korunur; hasar/durum etkisi yeni sonuçtan hesaplanır.
- Eşya büyüsünün hedef ve kendi karakterine verdiği tanımlı hasar türleri, mevcut hedef dirençleri/bağışıklıkları ve ana karakterdeki dirençlerle hesaplanır; eski ayrı hasar hesabı kaldırıldı. Saldırı atışlarında uygun olan Kutsama ve temel durum avantajı/dezavantajı kullanılır. Özel manuel büyü etkileri hâlâ ZE onayı gerektirir.
- 47 Node test paketi, 5 yeni bağımsız kontrol ve 491 simüle DOM kontrolü (2 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi değildir. Kalan: özel yaratık/ejderha kurtulma yolları, diğer sınıf/büyü/eşya ve çevrimiçi masa eksikleri.

## Dev.12.53 — Ejderha nefesinde ortak kurtulma motoru
- Ejderha alan nefesi artık hedeflerin gerçek Çeviklik kurtulma bonusunu, avantaj/dezavantajı, otomatik başarısızlık durumlarını ve dost hedeflerde Kutsama, Çevik Kaçış, Keşiş 14+ için bağımsız Odak yenilemesini kullanır. Başarısız kurtulma yenilendiğinde hasar yeni sonuçtan hesaplanır; direnç ve bağışıklık korunur.
- Tüm hedeflere ait zarlar ve Odak maliyetleri tek işlemde hazırlanır; iptalde ejderhanın eylemi, hedeflerin SP ve Odak kaynakları değişmez. Kendi üzerinde yaratılan tekrar kurtulmalarında da ortak kurtulma bağlamı kullanılır.
- 48 Node test paketi, 5 yeni bağımsız kontrol ve 493 simüle DOM kontrolü (2 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi değildir; diğer özel sınıf, büyü, eşya ve çevrimiçi masa yolları geliştirme kapsamındadır.

## Dev.12.54 — Düzenbaz: Sinsi Saldırı, Kaygan Zihin ve Ele Geçirilemez
- Ana Düzenbazın Sinsi Saldırısı, normal saldırı, fırsat saldırısı ve ikinci hafif silah isabetinde ortak zar ve kullanım kaydını kullanır. İnisiyatifte ayrı katılımcı turunda (kendi turundaki harcama olsa bile) yeniden kullanılabilir; inisiyatifsiz manuel atölyede bir tur başına ortak hak korunur. Kritik zarları ikiye katlar, geçerli İncelik/uzak silah ve avantaj veya etkisiz olmayan bitişik müttefik koşulu aranır. Dezavantaj ile avantaj birbirini götürür. İptal reaksiyon, eylem, hedef SP ve Sinsi Saldırı hakkını korur. Hasar silahın gerçek hasar türüyle birleştirilerek direnç uygulanır.
- İkinci hafif silah paneli artık sadece Şampiyon 7+ altında değil, uygun iki hafif silahı taşıyan tüm ana karakterlerde görünür; harita menzil/görüş ve kendi turu kontrolü eklenmiştir. Aynı silahın iki kopyası ve Nick ustalığının ana karaktere özel kullanımı bu kapsamda değildir.
- Düzenbaz 15+ Bilgelik ve Karizma kurtulma yeterlilikleri ana karakter kâğıdı, savaş ve bağımsız müttefiklere bağlandı; zaten yeterli olanlara iki kere bonus verilmez. Düzenbaz 18+ etkisiz değilken gelen normal ve büyülü saldırı avantajını engeller, mevcut dezavantajı kaldırmaz. İleri Kurnaz Darbe, Sabit Nişan, Güvenilir Yetenek ve Şans Vuruşu sonraki geliştirme alanlarıdır.
- 49 Node test paketi, 7 yeni bağımsız kontrol ve 498 simüle DOM kontrolü (5 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi değildir. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.55 — Düzenbaz: Kurnaz Darbe ve gelişmiş seçim
- Düzenbaz 5+: Sinsi Saldırıya isteğe bağlı Yere Ser, Zehirli Darbe veya Güvenli Geri Çekil eklenebilir. Seçilen her etki (kritik çarpanından önce) bir Z6 Sinsi Saldırı zarına mal olur. 11+ iki farklı etkiyi birlikte alabilir; Hırsızın mevcut Üstün Gizlilik maliyeti de aynı seçim sınırında sayılır. Geçersiz seçim veya zar iptali saldırıyı/hakkı/konumu kesinleştirmez. ZD 8 + gerçek yeterlilik + Çeviklik değiştiricisi; Zehirci kiti ve hedefin boyutu ZE kontrolündedir.
- Yere Ser başarısız Çeviklik kurtulmasında Yere düşmüş uygular; bitişik ve uzaktaki ana silah saldırıları buna göre avantaj/dezavantaj kazanır. Zehirli Darbe başarısız Dayanıklılık kurtulmasında 10 hedef turuna kadar Zehirlenmiş verir; tekrar kurtulmayla kaldırılır. Kurtulmalar mevcut Sarsılmış/Kutsama ve otomatik başarısızlık kurallarına bağlanmıştır.
- Güvenli Geri Çekil, önceden seçilen yürüme hedefine yarım etkin hız sınırında gerçek zemin rotasını denetleyip saldırıdan sonra hareket ettirir. Normal hareket bütçesini tüketmez, fırsat saldırısı tetiklemez; geçersiz rota işlem öncesi reddedilir. Haritasız ana karakterde ZE onayı, havada/taşıma sırasında başka hareket türleri kapsam dışıdır. Hem ana karakter normal/bonus/reaksiyon isabeti hem özel/bağlı müttefik silah ve fırsat saldırısı ortak kuralı kullanır. 14. seviye ileri seçenekler, ayrıntılı yaratık durum bağışıklıkları ve özel hareket türleri sonraki sürüm konularıdır.
- 50 Node test paketi, 7 yeni bağımsız kontrol ve 504 simüle DOM kontrolü (6 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi değildir. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.56 — Düzenbaz: ileri Kurnaz Darbeler
- Düzenbaz 14+: Şaşırt (2Z6, DAY), Bayılt (6Z6, DAY), Görüşü Kapat (3Z6, ÇEV). 11+ iki farklı etki sınırı ve toplam Sinsi Saldırı zar bütçesi (Hırsız gizliliği dahil) uygulanır; kritik çarpanından önce maliyet düşülür, tüm zarlar harcanırsa ek hasar sıfır olabilir. Yeni efektler ana ve özel/bağlı müttefiklerin ortak ödeme/kurtulma motorundadır.
- Şaşırt, inisiyatifte hedefin sonraki tur başlangıcında etkinleşir ve o turun sonunda sona erer. Etkinken gerçek harita hareketi/ayağa kalkma ile normal silah/büyü eylemini aynı turda birleştiremez. Otomatik rakip yaklaşması yalnızca hareketle sonuçlanır. Manuel inisiyatifsiz atölyede seçili hedefin sıradaki yönetilen turunda hemen etkin sayılır. Düşman bonus eylemleri henüz ayrı otomatik bütçe olarak modellenmez; ZE yönetiminde kalır. Fırsat saldırısı ZE tetikleyicisi, her rakip için kendi ayrı reaksiyon hakkıyla mümkün; kendi tur başlangıcında yenilenir, normal eylem hakkını tüketmez.
- Bayıltma, başarısız kurtulmada Bilinçsiz ve en çok 10 hedef turu; her hedef turu sonunda DAY tekrar kurtulması veya sonradan alınan gerçek hasarla sona erer. Bayıltmayı veren saldırının kendi hasarı yeni etkiyi yanlışlıkla kaldırmaz; önceki uyku/bayıltma hasarla temizlenir. Görüşü Kapat hemen Kör uygular ve sonraki hedef turunun sonunda kaldırır (hedefin mevcut turundaki reaksiyon isabeti dahil). Süre ve tekrar kurtulmalar kayıtla korunur.
- 51 Node test paketi, 7 yeni bağımsız kontrol ve 512 simüle DOM kontrolü (8 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek 3B fizik testi değildir. Kalan: Düzenbaz Sabit Nişan, Güvenilir Yetenek ve Şans Vuruşu, ayrıntılı durum bağışıklıkları, diğer sınıf/büyü/eşya ve çevrimiçi masa. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes .

## Dev.12.57 — Düzenbaz: Güvenilir Yetenek
- Düzenbaz sınıf seviyesi 7+ olduğunda yeterlilik sahibi olunan beceri/alet kontrolünde avantaj/dezavantajla seçilen Z20 sonucu 10'un altındaysa 10 kabul edilir; gerçek zar, uyarlanmış zar ve toplam ayrı gösterilir. Yetersiz ve yalnızca Bard'ın yarım yeterliliğine sahip olunan beceriler, saldırı, kurtulma ve inisiyatif bu özelliği kullanmaz. Çok sınıflı karakterde toplam seviye değil Düzenbaz seviyesi esas alınır.
- Karakter kâğıdındaki beceri kontrolleri ile savaş atölyesindeki ana/bağlı müttefik için yeni beceri ve alet kontrol paneli aynı çekirdek hesaplamayı kullanır. Bağlı müttefik karakterin gerçek beceri, uzmanlık ve alet yeterlilikleri aktarılır. Genel kontrol paneli herhangi bir savaş eylem aşamasını otomatik harcamaz; ZE kararına bırakılır.
- Hızlı Eller kilit/tuzak, yüksek seviye Hırsız parşömen Gizem kontrolü, uzaktan El Çabukluğu, Şampiyon Atletizm ve Bard'ın ilgili beceri kontrollerinde kural kullanılır. Henüz bütün özel beceri kontrol yollarına yayılmamıştır; bağımsız unlinked müttefikte tam yeterlilik seçici yoktur.
- 52 Node test paketi, 5 yeni bağımsız kontrol ve 515 simüle DOM kontrolü (3 yeni) başarılı. 58 uzmanlık / 245 gelişim aşaması korunur. Gerçek tarayıcı/3B fizik testi değildir. Kalan: Düzenbaz Sabit Nişan, Kurnaz Eylem ve Şans Vuruşu; diğer özel sınıf/büyü/eşya ve çevrimiçi masa. Kaynak: SRD 5.2.1 CC BY 4.0, https://www.dndbeyond.com/sources/dnd/br-2024/character-classes#Rogue.

## Dev.12.58 — Düzenbaz: Kurnaz Eylem
- Düzenbaz 2+ ana karakter ve bağımsız/bağlı müttefik kendi bonus eylemiyle Atılma, Güvenli Çekilme veya Gizlenme kullanır. Atılma gerçek etkin hızdan ek hareket bütçesi verir; Güvenli Çekilme gönüllü harekette fırsat saldırısını engeller. Her ikisi aktörün tur sonunda sona erer, normal saldırı eylemi korunur.
- Gizlenme artık ZE uygun siper/görüş engelini doğruladıktan sonra Gizlilik Z20/ZD 15 kontrolünü gerektirir. Gerçek beceri yeterliliği, uzmanlık, Güvenilir Yetenek ve uygun dezavantaj uygulanır; başarıda görünmezlik durum simgesi ve tespit Algı ZD kaydedilir. Başarısızlık bonusu harcar, iptal harcamaz. Saldırı/büyü sonrası gizlenme kalkar; ana Hırsızın önceki Üstün Gizlilik tercihi korunur. Tespit veya ses için ayrı sonlandırma düğmesi vardır.
- 53 Node test paketi, 5 yeni bağımsız kontrol, 524 simüle DOM kontrolü (9 yeni) başarılı. Siperin ve düşman algısının tüm koşulları otomatik taranmaz, ZE onayı gerekir; büyü sözel bileşeni ayrımı ve normal harita hareketindeki fırsat saldırısı akışı hâlâ kısmen manuel. Gerçek 3B fizik testi değildir. Kalan: Sabit Nişan, Şans Vuruşu ve diğer sınıf/büyü/eşya/çevrimiçi masa işleri.
- Kural kaynağı: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes#Rogue ve https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary#HideAction.

## Dev.12.59 — Düzenbaz: Sabit Nişan
- Düzenbaz 3+ ana ve özel/bağlı müttefik, kendi turunda bonus eylemiyle yalnız hareket etmediyse Sabit Nişan kullanabilir. Haritalı modda normal hareket ve takip/atılım gibi ek gönüllü hareketler kaydedilir; haritasız modda ZE onayı gereklidir.
- Ayrı iki durum kaydı bulunur: hız sıfıra düşer ve sıradaki saldırı atışına avantaj tanınır. İlk saldırı isabet etmese bile avantaj kullanılır, ancak hız kilidi tur sonuna kadar kalır; iptal edilen saldırı hiçbirini tüketmez. Avantaj normal/reaksiyon (kendi turunda)/hafif silah ve büyü saldırısının ilk atışına, eşya saldırısı ve bağımsız müttefik saldırısına bağlandı. Çoklu ışın veya ek Cleave avantajı çoğaltmaz.
- Harita hız kilidi, normal yürüme, sıçrama, ayağa kalkma, yarı hızlı güvenli geri çekilme ve diğer hız tabanlı hareketlerle ortak. Teleport, zorunlu hareket ve haritasız aksiyonlar ZE tarafından ayrıca değerlendirilir. Bazı özel saldırı yollarında otomasyon eksikleri bulunabilir.
- 54 Node test paketi, 5 yeni bağımsız kontrol ve 532 simüle DOM kontrolü (8 yeni) başarılı. Gerçek tarayıcı/3B fizik testi değildir. Sırada Şans Vuruşu. Kural kaynağı: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes#Rogue.

## Dev.12.60 — Düzenbaz: Şans Vuruşu
- Düzenbaz sınıf seviyesi 20'de bir Şans Vuruşu hakkı, kısa veya uzun dinlenmede yenilenir. Ana ve özel/bağlı müttefik için ayrı, isteğe bağlı "başarısız sonraki uygun Z20'yi 20 yap" seçeneği vardır. Başarılı atış veya iptal hakkı harcamaz. Yüksek ZD'li beceri/kurtulma otomatik başarı değildir: gerçek 20 + bonus uygulanır.
- Ana silah/reaksiyon/hafif silah, müttefik saldırısı ve normal büyü/eşya saldırı atışında başarısız Z20 yerine 20 kullanılır, kritik hasar zarları yeniden doğru sayıda hazırlanır. Çoklu saldırı/ışında aynı hak bir kez ayrılır; sonraki zar iptal edilirse harcanmaz. Ham fiziksel zar sonucu korunur; sonuç kaydında değişiklik ayrıca belirtilir.
- Genel beceri/alet ve Gizlenme kontrolleri, ana/bağlı bağımsız müttefikin kendi kurtulma işlem grubu, konsantrasyon ve ölüm kurtulması aynı hakka bağlandı. Özel yeteneklerin tüm ayrı kontrol yolları ve genel karakter kâğıdındaki ZD'siz atışlar henüz kapsanmaz; ZE ilgili atışı atölyede çözebilir. Otomatik başarısızlık durumları için atılmayan zar değiştirilmez.
- 55 Node test paketi (54 bağımsız + arayüz), 6 yeni bağımsız kontrol ve 539 simüle DOM kontrolü (7 yeni) başarılı. Gerçek fiziksel 3B tarayıcı testi değildir; özel sınıf, büyü, eşya ve çevrimiçi masa işleri sürmektedir.
- Kural kaynağı: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/character-classes#Rogue.

## Dev.12.61 — Gizlenme / Algı karşılaşması
- Önceki Gizlenme sonucunda oluşan gerçek Algı ZD'si ana veya bağımsız müttefik için ayrı saklanır. Gizli hedef varken seçili rakip için "Gizli hedefi ara" paneli açılır; ZE aramanın sahnede mümkün olduğunu onaylar ve rakibin Algı bonusunu/atış modunu girer.
- Başarıda yalnız hedefin Gizlenme kaynaklı görünmezliği ve gerekiyorsa ana karakterin gizlilik bayrağı kalkar; başka büyülü görünmezlik veya başka aktörün gizliliği korunur. Başarısızlıkta gizlilik sürer. Her geçerli arama, rakibin normal eylemini tüketir; reaksiyonunu tüketmez. İptal hiçbir eylem harcamaz; Şaşkın ve hareket etmiş/etkisiz rakip arayamaz.
- 56 Node test paketi, 4 yeni bağımsız kontrol ve 543 simüle DOM kontrolü (4 yeni) başarılı. Pasif Algı, görüş/işitme engellerinin ayrıntıları ve tespit tetikleyicileri hâlâ tamamen otomatik değildir; gerçek 3B fizik testi değildir. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary#HideAction.

## Dev.12.62 — Otomatik Pasif Algı
- Her rakibin Algı bonusu, avantaj/dezavantajı, duyusu, menzili ve ZE tarafından onaylanan hedef listesi ayrıdır; varsayılan olarak otomatik izleme kapalıdır. Ayarlar kaydedilir ve rakip profili değiştirilince sıfırlanır.
- Gizlenme ZD'sine eşit veya yüksek pasif skor (10+bonus, avantaj +5, dezavantaj -5) yalnız Gizlenme kaynaklı görünmezliği sonlandırır. Zehirlenme dezavantajı, etkisizlik, körlük/sağırlık ve sıfır SP dikkate alınır. Haritada görüş hattı ve mesafe denetlenir; onaylı işitmede mesafe denetlenir. Işık, gürültü ve siper uygunluğu ZE kararındadır; haritasız oyunda onaylı hedef listesi kullanılır.
- Tespit eylem/reaksiyon veya zar tüketmez, diğer görünmezliği korur ve olay kaydı yinelenmez. Bekleyen düşman büyüsü çözülmeden tetiklenmez. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary#PassivePerception.
- 57 Node test paketi (56 bağımsız + arayüz), 5 yeni bağımsız kontrol ve 547 simüle DOM kontrolü (4 yeni) başarılı. Gerçek fiziksel 3B tarayıcı testi değildir.

## Dev.12.63 — Temel savaş eylemleri
- Ana kahraman ve özel/bağlı bağımsız müttefik için Atılma, Güvenli çekilme, Sıyrılma ve Gizlenme artık sınıftan bağımsız normal eylemlerdir. Aktif tur, mevcut eylem/ek eylem, etkisizlik ve bekleyen reaksiyon denetlenir. Bonus eylem ve reaksiyon ayrı kalır.
- Normal Atılma, seçilebilir mevcut yer/tırmanma/uçuş hızının güncel etkin değerini harita hareket bütçesine ekler. Aynı tur birden fazla normal Atılma (Eylem Patlaması) ve mevcut sınıf bonus Atılması birikir; normal Atılma hızı seçimi kayıtta korunur. Mevcut harita motoru ortak hareket mesafesi sayacı kullanır; özel yüzme hızı ve otomatik karışık hareket simülasyonu henüz yoktur.
- Güvenli çekilme mevcut fırsat saldırısı engeliyle, Sıyrılma görünür saldırgan dezavantajı ve Çeviklik kurtulması avantajıyla bütünleşir. Eylemler doğru tur kenarında sona erer. Sıfır hız/etkisizlik durumunda Sıyrılma temizlenir; hız geri gelse bile önceki koruma dönmez.
- Gizlenme, ZE görüş/siper onayı ile gerçek Gizlilik Z20'yi çözer; başarısızlık eylemi harcar, iptal harcamaz. Uygun Düzenbaz Güvenilir Yetenek/Şans Vuruşu ve Dev.12.62 Pasif Algı aynı gizlilik ZD'sini kullanır. Rakipler ve hazır profil müttefikler için ortak temel eylem düğmeleri bu sürüm kapsamında değildir.
- 58 Node test paketi (57 bağımsız + arayüz), 5 yeni bağımsız kontrol ve 563 simüle DOM kontrolü (16 yeni) başarılı. Yerel Chromium çalıştırılabilir dosyası bulunamadığından fiziksel 3B zar ve gerçek tarayıcı testi doğrulanmadı. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary#DashAction.

## Dev.12.64 — Rakipler ve hazır profil müttefiklerin temel eylemleri
- Profilli rakipler ve hazır muhafız/izci/şifacı müttefikler Atılma, Güvenli çekilme ve Sıyrılma eylemlerini kendi normal eylem bütçesinden kullanır. İnisiyatif sırası, hareket etmiş Şaşkın rakip, etkisizlik ve bekleyen reaksiyon denetlenir; ana karakterin eylemi, bonusu ve reaksiyonu değişmez. Serbest ZE yönetimi ve özel karakter kâğıdı önceki kontrolcüleri kullanmaya devam eder.
- Atılma hazır profiller için yer hızını ekler; düşmüş rakibin ayağa kalkma maliyeti ek hareket değil temel etkin hızın yarısıdır. Eylem etkileri aktör kimliğiyle saklanır ve doğru tur kenarında sona erer.
- Rakip Güvenli çekilmesi, ana karakterin ve müttefiklerin fırsat saldırısını engeller. Rakip Sıyrılması görünür saldırganların normal silah, büyü, seçili doğrudan biçim/yoldaş/ejderha saldırılarına ve Çeviklik kurtulmalarına bağlanmıştır; Sarsılmış kurtulma ile avantaj/dezavantaj birbirini götürür. Hazır müttefiklerin Çeviklik kurtulması artık karakter kâğıdı olmadan da Sıyrılma avantajını alır.
- 59 Node test paketi (58 bağımsız + arayüz), 8 yeni bağımsız kontrol ve 571 simüle DOM kontrolü (8 yeni) başarılı. Bu sürümde hazır profiller için Gizlenme/karşılıklı tespit, farklı Atılma hız modu seçimi ve tüm özel saldırı yollarının fiziksel zar testi kapsam dışındadır. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary#DashAction.

## Dev.12.65 — Karşılıklı Gizlenme ve Algı
- Profilli rakipler ve hazır müttefikler ZE'nin görüş/siper onayı ve girdiği Gizlilik bonusu/atış modu ile gerçek Z20 kontrolü yapar. 15 ve üzeri toplam, aktörün kendisine ait Algı ZD'si olarak saklanır. İptal eylemi harcamaz; başarısızlık harcar. Gizlenme ayrıca ZE tarafından sona erdirilebilir. Hazır müttefikler mevcut otomatik rakip Pasif Algı sistemiyle uyumludur.
- Gizli rakip seçiliyken kahraman, özel/bağlı müttefik veya hazır müttefik aktif Algı araması yapabilir. Kahraman ve özel karakterlerin kendi Algı beceri bonusu kullanılır; hazır profilde ZE bonusu belirler. Aktif arama doğru aktörün normal/ek eylemini harcar, güvenilir yetenek ve uygun Şans Vuruşu desteğini korur. Onaylı Pasif Algı kontrolü eylem veya zar tüketmez; yalnız Gizlenme görünmezliğini kaldırır, diğer büyülü görünmezlik kalır.
- Gizli rakip mevcut görünmezlik kurallarıyla isabet dezavantajı/avantajı oluşturur ve fırsat saldırısına hedef olamaz; tamamlanan normal silah saldırısı veya mevcut büyü çözümü Gizlenmeyi sona erdirir. Tespit her aktör için ayrı kaydedilir. Harita üzerindeki token konumları ZE tarafından görülür; konum gizleme, ses/ışık/siper otomasyonu, oyuncu/müttefik pasif algısının otomatik sürekli takip ayarları ve her özel büyünün görüş gereksinimi bu sürümde henüz tamamlanmamıştır.
- 60 Node test paketi (59 bağımsız + arayüz), 9 yeni bağımsız kontrol ve 581 simüle DOM kontrolü (10 yeni) başarılı. Bu sürümün tüm fiziksel 3B zar senaryoları gerçek tarayıcıda doğrulanmamıştır. Kaynak: SRD 5.2.1 CC BY 4.0; https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary#HideAction.

## Dev.12.66 — Alacakaranlık teması
- Ana sayfada Varnhal manzarası, karakter, kampanya ve zar kartları yer alıyor. Örnekler açılır bölümde. Yeni macera ve kayıtlı maceralar ayrı düğmelerle açılıyor.
- Karakter arşivi fotoğraf veya baş harf, seviye ve hızlı işlemler gösteriyor. Ayrıntılar açılır bölümde korunuyor. Kayıt biçimi değişmedi.
- 61 Node paketi, 581 savaş arayüzü kontrolü ve ana sayfa/arşiv kontrolleri geçti. Üretilen sayfa çıktısı 320, 390, 820, 1024 ve 1440 piksel genişlikte incelendi. Görsel kontroller yerel Qt WebEngine ile statik çıktı üzerinde yapıldı.

## Dev.12.67 — Grup gözcüleri ve ortam
- Savaş ekranındaki Grubun Pasif Algısı ve ortam bölümünde kahraman ve her müttefik için ayrı duyu, atış modu, harita menzili ve onaylı rakipler seçilir. Eski kayıtlarda bu özellik kapalı başlar. Hazır profillerin Algı bonusunu ZE girer. Kahraman ve özel karakterler güncel beceri değerini kullanır.
- Savaş durumu kaydedildiğinde uygun gözcülerden en yüksek skora sahip olan tespiti tek seferde kaydeder. Yalnız Gizlenme etkisi sona erer. Bekleyen büyü çözülene kadar kontrol ertelenir. Profil değişiminde ilgili izleme onayları temizlenir.
- Ortam her iki tarafın otomatik gözcüleri için ortaktır. Loş ışık görüşe dezavantaj verir, karanlık görüşü kapatır. Varnhal sahne seçeneklerinde gürültü işitmeye dezavantaj verir, ses geçmeyen ortam işitmeyi kapatır. Haritada görüş hattı ve mesafe, işitmede mesafe kontrol edilir. Haritasız oyunda ZE onayı geçerlidir. Özel duyular, yerel ışık kaynakları, kısmi siper ve ses yayılımı ayrı hesaplanmaz. Aktif arama ile tek seferlik ZE kontrolleri önceki kurallarını korur.
- 62 Node paketi, 8 yeni bağımsız kontrol ve 589 simüle DOM kontrolü (8 yeni) geçti. Fiziksel cihazda denenmedi. Kurallara referans https://www.dndbeyond.com/sources/dnd/br-2024/playing-the-game#VisionandLight

## Dev.12.68 — Taktik haritada yerel ışık ve karanlık görüşü
- Grubun Pasif Algısı ve ortam bölümünde taktik harita açıkken sabit X/Y/Z konumuna veya karaktere ışık bağlanabilir. Meşale ayarı 20 ft aydınlık ve toplam 40 ft dış sınır kullanır. Aynı taşıyıcı veya konuma yeni değerler verilince kaynak güncellenir. En fazla 24 kaynak saklanır.
- İki tarafın otomatik görüş kontrolleri hedef karesindeki en güçlü ışığı kullanır. Duvar ve nesneler harita görüş hattına göre ışığı keser. Taşıyıcının konumu canlı izlenir. Profil değişikliği taşıdığı ışığı kaldırır. Karanlık görüşü menzili gözcü başına ZE tarafından girilir. Menzilde karanlık loş, loş ise aydınlık kabul edilir.
- Işıklar ZE kontrollü sahne araçlarıdır. Envanter, yakıt ve süre otomatik tüketilmez. İşitme ve elle yapılan aramalar değişmedi. Harita kapalıyken ortamın genel aydınlığı kullanılır. Işık maskesi çizilmez.
- 63 Node paketi, 9 yeni motor testi ve 596 simüle arayüz kontrolü (7 yeni) geçti. Kural referansları https://www.dndbeyond.com/sources/dnd/br-2024/equipment#Torch ve https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary#Darkvision

## Dev.12.69 · Envanterden meşale yakma

- Harita açıkken Grubun Pasif Algısı ve ortam panelinde ana karakter bir meşale harcayabilir. 20 ft aydınlık, 40 ft dış sınır. Örnek karakterde iki meşale var. ZE ışıkları ayrı ve süresiz kalır.
- 600 tur boyunca yanar. Ek sıralar süreyi kısaltmaz. Elle söndürme iade sağlamaz. Dinlenme ve kampanyada zaman ilerletme süreye dahildir.
- Tamamlanan karşılaşmada kalan süre oyun saatine göre saklanır. Karakter sonraki savaşta müttefik olsa da yanan meşalesini taşır. İptal edilen savaş stok ve süreyi değiştirmez.
- Yeni 12 arayüz kontrolü tüketimi, kayıt dönüşünü, inisiyatifi ve kampanya süresini sınar.

## Dev.12.70 · Yanan meşaleyi devretme

- Meşaleyi yanındaki bir müttefike verebilir, ayaklarının dibine bırakabilir veya yerden alabilirsin. Alıcı en fazla 5 ft uzakta olmalı ve başka bir ışık taşımamalı. İşlemler eylem hakkı tüketmez.
- Meşale el değiştirirken yeni eşya harcanmaz ve süre yenilenmez. Aynı karşılaşma tekrar açılınca yerdeki ışık korunur. Karşılaşma bittiğinde yalnızca taşınan meşaleler yeni sahiplerine aktarılır.
- Müttefik profilini değiştirmeden önce taşıdığı meşaleyi devret, bırak veya söndür. ZE ışıkları ayrı kalır.
- Eklenen 11 arayüz kontrolü mesafe, konum, devir, kayıt, stok ve kampanyada lider değişimini sınar.

## Dev.12.71 · Bilinç kaybında meşale

- Ana karakter veya müttefik 0 SP'ye düştüğünde, öldüğünde ya da Bilinçsiz durumuna girdiğinde elindeki envanter meşalesi yere düşer. Bekleyen Dirençli Öfke kurtarışı önce çözülür. Sürgündeki taşıyıcı dönene kadar haritaya ışık bırakmaz.
- Meşale kalan süresiyle yanar. Yakındaki uygun bir karakter alabilir. Ayılınca otomatik olarak ele dönmez. Aynı kareye düşen meşalelerin süreleri ayrı saklanır. Yüksekteyken düşen meşale için doğrudan alttaki zemin (Z = 0) kullanılır. ZE ışıkları etkilenmez.
- 13 yeni arayüz ve motor kontrolü eklendi. Bilinçsiz durumunun kaynağı https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary#UnconsciousCondition

## Dev.12.72 · Keşifte meşale yönetimi

- Sahne sekmesindeki Grup meşaleleri paneli her üyenin stok ve kalan süresini gösterir. Savaş dışında grup birlikte kabul edilir. Meşale yakılabilir, söndürülebilir veya yanan meşalesi olmayan başka bir üyeye verilebilir. Yanan meşaleyi söndürmek stoğa iade sağlamaz.
- Süre oyun saatine bağlıdır. Hikâye saati, keşif büyüleri ve dinlenme ilerlediğinde biten meşaleler günlüğe yazılır. Karşılaşma açıldığında yönetim savaş ekranına geçer. Dönüşte kalan saniyeler ve taşıyıcı korunur.
- 15 ek kontrol kampanya kopyası, devir, yedek, savaş, dinlenme, arşiv ve stok davranışlarını kapsar.

## Dev.12.73 · Savaşta sayı girdikten sonra ilk tıklama

- Hasar miktarı değiştiğinde tüm ekran yeniden oluşturulmadığı için ilk tıklama aynı düğmeye ulaşır. Müttefik hasarı ve iyileştirmesi de aynı şekilde çalışır.
- Aynı düzeltme hedef ZS, kurtulma bonusu, düşman saldırı bonusu, talih kontrolü ve ışık ile gözcü sayı alanlarına uygulandı. Alanlar düzeltilmiş sayıyı doğrudan gösterir.
- 22 yeni kontrol düğmenin korunmasını, değer sınırlarını ve işlem sonucunu sınar.

## Dev.12.74 · Kayıt, kampanya, envanter ve zar denetimi

- Kayıt öncesinde tarayıcıdaki son değer karşılaştırılır. Başka bir sekme kaydı değiştirmiş veya silmişse yazma durur. Okunamayan başlangıç verisinin üzerine boş arşiv yazılmaz. Uyarıdaki indirme düğmesi sekmenin belleğindeki verileri JSON olarak saklar. Bu dosya tek kampanya içe aktarma biçiminden farklıdır.
- Kampanya yedeğinde mükerrer üyeler, geçersiz müttefik yuvaları, eksik savaş kadrosu ve bozuk eşya listeleri denetlenir. Yedek sınırı UTF-8 baytlarına göre uygulanır.
- Dükkânda boş, kesirli veya sınır dışı miktar satın alınamaz. Geçersiz bakiye ve eşya adetleri işlem öncesinde reddedilir. Boş sürükleme verisi kuşanılmış eşyayı çıkarmaz.
- Sayısal zar sonucu alınmışsa sıradaki animasyon karesi yeni bir fiziksel atış başlatmaz.
- test-audit-v1274.cjs dosyası 1296 karakter birleşimini, 5400 ekipman planını ve 25 özel durumu denetler. test-tactics-ui.cjs içinde dükkân için altı yeni kontrol bulunur.

## Dev.12.75 · Zar atışını iptal etme

- Oyun içi zar penceresi yüklenirken veya zar hareket ederken İptal ve Escape kullanılabilir. İptal edilmiş bir atışın animasyon kareleri, sonucu veya hatası sonraki atışı değiştiremez.
- test-dice-cancel-v1275.cjs fizik motorunda iptal, bekleyen kareler, yeniden atış ve sayısal sonuç akışlarını sınar.

## Dev.12.76 · Düşük kare hızında fiziksel zarlar

- Oyun ve Zar Atölyesi, düşük kare hızında geçen süreyi 1/120 saniyelik fizik adımlarıyla işler. Uzun duraklamalardan sonra tek karede yapılacak iş sınırlıdır.
- Zar Atölyesi’nde zarlar durunca sürekli çizim sona erer. Boyut değiştiğinde ve zar işaretlendiğinde görünüm yenilenir.
- test-dice-timing-v1276.cjs aynı başlangıç koşullarında Z20, karma zarlar, 24Z6 ve iptal akışını sınar. Kontrollü 5 kare/sn testinde oyun içi Z20 süresi 9,6 saniyeden 2,8 saniyeye indi.

## Dev.12.77 · Zar Atölyesi’nde iptal ve 4Z6

- İptal düğmesi ve Escape, devam eden atışı geçmişe yazmadan durdurur. Önceki atışın bekleyen karesi yeni atışı etkileyemez.
- 4Z6 modundan çıkınca önceki zar ve adet geri gelir. En düşük değer eşitse yalnızca bir zar çıkarılır. Toplama işleminde kalan üç zar, geçmişte dört zar gösterilir.
- test-workshop-v1277.cjs iptali, yeniden atışı, eşit zarları, seçimleri ve hata sonrası kontrollerin açılmasını sınar.

## Dev.12.78 · Zar Atölyesi’nde Z100 sonuçları

- Atölye zar sayısını ve her yüzün değerini denetler. Eksik birim zarı artık 100 olarak kaydedilmez. Yalnızca 00 ve 0 birlikte 100 verir.
- Z100 atışında her çiftin onlar ve birler basamağı sonuçla birlikte gösterilir.
- test-percentile-v1278.cjs Canvas çiziminde 10 fiziksel atışı, 100 olası çifti, 4Z100 toplamını, 11 geçersiz girdiyi ve hatadan sonraki atışı sınar.

## Dev.12.79 · Oyun içi zar penceresinde yeniden deneme

- Pencere açılırken elle başlatılan fiziksel atış hata verirse bekleyen otomatik atış yeniden zar atmaz. Oyuncu tekrar deneyebilir, sayısal atışı seçebilir veya iptal edebilir.
- Önceki pencerenin uygulama düğmesi yeni atışı sonuçlandıramaz. Pencere açılamazsa istek iptal edilir ve sonraki istekler kilitlenmez.
- test-dice-request-v1279.cjs hızlı tıklama, bekleyen kare, eski sonuç, pencere hatası ve eksik zar gruplarını denetler.

## Dev.12.80 · Saldırı ve hasar zarları

- Saldırı hesabı ve zar penceresi aynı avantaj kuralını kullanır. Avantaj ve dezavantaj birlikteyse tek Z20 atılır. Yetenek atölyesinde bu durumda uygun müttefik varsa sinsi saldırı yapılabilir.
- Özel atış işlevinden eksik, fazla veya geçersiz zar dönerse saldırı iptal edilir. Eksik hasar zarı sayısal olmayan hasara dönüşmez.
- test-attack-v1280.cjs 1.600 kombinasyonu, doğal 1 ve 20’yi, kritik hasarı, sinsi saldırıyı, öfkeyi, iptali ve hatalı girdileri sınar.

## Dev.12.81 · Büyü ışınları ve Av İşareti

- Tek hedefe yönelen ve ayrı ayrı hedeflenen büyü saldırılarında Av İşareti her isabet için bir Z6, her kritik isabet için bir Z6 daha ekler.
- Savaş atölyesinde yere düşmüş hedefe mesafe, sıyrılma ve ilk saldırıyla sona eren görünmezlik iki atış biçiminde aynı kuralla değerlendirilir.
- test-spell-rays-v1281.cjs aynı hedefe giden üç ışın için on ayrı durumda zar sayısını, hasarı ve işaret bonusunu karşılaştırır. Iska ve iptal durumlarını da sınar.

## Dev.12.82 · İptal edilen büyülerde Kahramanlık İlhamı

- Büyü sırasında ilhamla yenilenen zar, büyü tamamlanana kadar geçici olarak tutulur. İptalden sonra ilham ve tekrar atış seçimi korunur. Bekleyen tepki ve hareket fırsatları da büyü başarıyla uygulandığında kapanır.
- Işın başlığındaki hedef numarası artık oyuncunun saldırı zarının düşmana ait sayılmasına yol açmaz.
- test-tactics-ui.cjs içinde Yakıcı Işın’ın üçüncü hasar atışını iptal eden ve yeniden deneyen altı kontrol eklendi. Tek hedef ve ayrı hedef seçimi sınanır.

## Dev.12.83 · İptal edilen saldırılarda ilham ve Mühür

- Normal saldırı, fırsat saldırısı, misilleme, ikinci hafif silah, silahsız bonus vuruş ve seri vuruş sırasında Kahramanlık İlhamı yalnızca saldırı tamamlandığında harcanır. İptal edilen saldırı bekleyen tepki ve hareket fırsatlarını kapatmaz.
- Mühür zarı iptal edilirse normal saldırı ve tepki saldırısı Kutsama zarı istemeden sonlanır.
- test-tactics-ui.cjs gerçek saldırı hesabını kontrollü zarlarla çalıştırır. 29 yeni kontrolde iptal ve yeniden deneme sonrasında hedefin canı, eylemler, tepki, odak, ilham ve Mühür sınanır.

## Dev.12.84 · Kısa dinlenmede toplu can zarı

- Çoklu sınıf savaş atölyesinde her zar türü için adet seçilebilir. Aynı türde seçilen zarlar tek atışta çözülür ve Dayanıklılık değiştiricisi her zara ayrı uygulanır.
- İyileşme engeli, iptal, eksik veya geçersiz sonuç durumunda zar hakkı harcanmaz. Can kazanımı üst sınırda durur.
- test-tactics-ui.cjs içinde Savaşçı 4 / Büyücü 3 karakteriyle yedi kontrol eklendi. Z10 ve Z6 havuzları, iptal, geçersiz sonuçlar, iyileşme engeli ve uzun dinlenme sınanır.

## Dev.12.85 · Karakter kâğıdında kalan haklar ve kampanya can zarları

- Çoklu sınıf kâğıdı savaş atölyesinin kaydından güncel canı, geçici canı, türe göre kalan can zarlarını, sınıf haklarını, ortak ve antlaşma yuvalarını gösterir. Kurtulma bonusları Keşiş ve Düzenbaz yeterliliklerini içerir.
- Kampanyada kısa dinlenme sırasında aynı türden birden fazla can zarı seçilebilir. Atıştan önce ve sonra dinlenme zamanı ve kalan haklar doğrulanır. Eksik veya iptal edilen atışlar kayda uygulanmaz.
- test-dashboard-v1285.cjs kâğıdın kayıtları değiştirmediğini, dinlenme sonrası kaynakları ve ek yeterlilikleri sınar. test-tactics-ui.cjs kampanya için üç yeni kontrol içerir.

## Dev.12.86 · Kısa dinlenmede büyü yuvası geri kazanımı

- Kampanyada Büyücü ve 6. seviyeden itibaren Toprak Çemberi Druidi, kısa dinlenmenin hemen ardından harcanan ortak yuvaları seçebilir. Her sınıf kendi seviyesine göre hesaplanan sınırı kullanır. Antlaşma yuvaları ve 6. derece ve üzeri yuvalar listelenmez.
- Savaş atölyesine Büyü Geri Kazanımı eklendi. Doğal Yenilenme kullanıldığında Druidin kaynak kaydı da güncellenir.
- test-recovery-v1286.cjs geçersiz seçimleri, çoklu sınıf sınırlarını, karşılaşma sonrasındaki kayıtları ve dinlenme zamanını sınar. Arayüz testlerine üç kontrol eklendi.

## Dev.12.87 · Kampanya saatinde saniyeler

- Uzun dinlenmeler arasındaki 16 saatlik bekleme ve keşif büyülerinin sona erme anı saniye hassasiyetinde hesaplanır. Dinlenme ve keşif panelleri kalan saniyeleri gösterir.
- Yeni günlük satırları saniyeyi saklar. Saniye bilgisi bulunmayan eski kayıtlar dakika başlangıcına göre okunur.
- test-clock-v1287.cjs savaş turuyla dakika değişimini, eski kayıtları, dışa ve içe aktarmayı ve 3.600 başlangıç/bitiş saniyesi çiftini denetler.

## Dev.12.88 · Kampanya etkilerinin raund süreleri

- Keşiften gelen Büyü Zırhı ve Uzun Adım etkileri, aynı raundaki ek oyuncu sıralarında erken sona ermez. Kahraman ve bağlı müttefikler için kalan süre kampanyadaki bitiş anından hesaplanır.
- Açık bir kampanya karşılaşmasında eğitim ekranının raund sıfırlama düğmesi gösterilmez. Yeni karşılaşma kampanya masasından başlatılır.
- test-campaign-duration-v1288.cjs aynı raundaki iki sırayı, bağlı müttefiki, elle ilerletilen raundu ve normal süreli etkileri sınar.

## Dev.12.89 · Savaş atölyesinde Alev oluştur

- Oyuncu bonus eylemle 100 raund süren bir ışık oluşturur. Aynı büyünün ateş fırlatma düğmesi eylem kullanır. İsabet ve hasar zarları mevcut büyü akışında çözülür. Atış iptal edilirse saldırı eylemi korunur.
- Haritada ışık karakterle hareket eder. Parlak ışık 20 ft, loş ışık 40 ft sınırına ulaşır. Meşale yakıtı ayrı tutulur. Bu sürümde alev karşılaşma içinde takip edilir.
- test-produce-flame-v1289.cjs ve dokuz arayüz kontrolü ışık, engel, süre, kritik, seviye, menzil ve iptal davranışlarını sınar.
- Kural kaynağı https://www.dndbeyond.com/sources/dnd/br-2024/spell-descriptions#ProduceFlame

## Dev.12.90 · Kampanyada Alev oluştur

- Keşifte yakılan alev 10 dakika sürer. Savaş haritasında ışık, lider değişse bile büyüyü yapan karakterle hareket eder. Meşalenin yakıtı ayrı tutulur.
- Savaşta yakılan veya yenilenen alev, karşılaşma tamamlandığında ya da grup geri çekildiğinde kalan süresiyle keşfe döner. İptal edilen karşılaşma kampanya saatini ve önceki alevi değiştirmez.
- test-campaign-flame-v1290.cjs lider değişimini, yedekten dönüşü, yenilemeyi, iptali, meşaleyle birlikte kullanımı ve son saniyede başlayan savaşı sınar.

## Dev.12.91 · Taşınan Işık büyüsü

- Keşif büyüleri ekranında Işık uygulanan eşyanın taşıyıcısı seçilebilir. Etkin büyünün taşıyıcısını değiştirmek bir saatlik süreyi yenilemez. Eski kayıtlar taşıyıcı seçilene kadar haritada ışık vermez.
- Karşılaşmada eşya taşıyıcıyla hareket eder. 20 ft parlak, 40 ft’ye kadar loş ışık verir. Meşale, Alev oluştur ve farklı büyücülerin ışıkları ayrı sürelerle çalışır.
- test-campaign-light-v1291.cjs hareket, duvar, aktarım, yedek, süre sonu, iptal ve eski kayıtları sınar.

## Dev.12.92 · Savaşta ışıklı eşya devri

- Taktik haritada Işık büyüsü uygulanan eşya 5 ft içindeki uygun bir grup üyesine verilebilir. Oyun devir anında mesafeyi, görüşü ve iki karakterin durumunu yeniden kontrol eder. Bu işlem meşale devriyle aynı mesafe kuralını kullanır.
- Her ışığın büyücüsü ve taşıyıcısı ayrı izlenir. Devir süreyi yenilemez. Tamamlanan savaşta ve geri çekilmede yeni taşıyıcı keşfe aktarılır. İptalde önceki taşıyıcı korunur.
- Eski sürümde başlamış savaşlarda büyücüsü kayıtlı olmayan ışıklar çalışmaya devam eder. Bu ışıklar bir sonraki karşılaşmadan itibaren devredilebilir.
- test-light-transfer-v1292.cjs ve üç yeni arayüz kontrolü devir sınırlarını, süreleri, iptali ve lider değişimini sınar.

## Dev.12.93 · Işıklı eşyayı yere bırakma ve alma

- Taktik haritada ışıklı eşya taşıyıcının bulunduğu zemin karesine bırakılabilir. Işık o konumda kalır ve süresi işlemeye devam eder. Aynı karede birden fazla büyü birbirinden bağımsız yanabilir.
- Uygun grup üyeleri 5 ft içinden eşyayı alabilir. Görüş, engel ve bilinç kontrolleri meşaleyle ortaktır. Karşılaşma sonunda yerde kalan ışığın taşıyıcısı temizlenir. İptalde önceki kayıt korunur. Envanter miktarları değişmez.
- test-ground-light-v1293.cjs ve iki yeni arayüz kontrolü konumu, toplama sınırlarını, çakışan ışıkları, yedekten dönüşü ve karşılaşma sonunu sınar.

## Dev.12.94 · Taktik haritada zemin aydınlatması

- 25 × 25 haritada aydınlık, loş ve karanlık zeminler farklı renklerle görünür. Yıldızlar ışık kaynaklarını gösterir. Seçilen karenin ışık düzeyi açıklamada ve ekran okuyucu etiketinde yer alır.
- Zemin aydınlatması açılıp kapatılabilir. Karakterlerin karanlık görüşünden bağımsızdır. Harita, ışık kaynaklarının konumlarını her çizimde bir kez belirler ve savaşın mesafe ve görüş kurallarını kullanır.
- Altı yeni simüle arayüz kontrolü taşıyıcıları, duvarları, yerdeki ışığı, katman seçimini ve kare bilgisini sınar.

## Dev.12.95 · Gözlemciye göre görüş önizlemesi

- Taktik savaş alanında ortam ışığı ile seçili karakterin zemin görüşü arasında geçiş yapılabilir. Gözlemcinin karesi turkuaz çerçevelidir. Seçili karenin ortam ışığı ile gözlemcinin gördüğü düzey birlikte gösterilir.
- Görüş önizlemesi gözcü ayarlarındaki menzili ve karanlık görüşünü kullanır. Duvarlar, yükseklik, körlük ve bilinç durumu hesaba katılır. Görüş dışındaki kaynak simgeleri kaldırılır. Karakter simgeleri görünür kalır. Bu özellik gizlenme zarlarını veya hedefleri değiştirmez.
- test-sight-view-v1295.cjs ve dört arayüz kontrolü gözlemci seçimini, görüş engellerini ve ortam görünümüne dönüşü sınar.

## Dev.12.96 · Taktik haritada klavye ve kaydırma

- Kare seçildiğinde veya katmanlar değiştiğinde haritanın yatay ve dikey kaydırma konumu korunur.
- Tab tuşu haritaya tek durakta girer. Yön tuşları odağı taşır, Enter veya boşluk seçim yapar. Home ve End satırın, Ctrl ile birlikte haritanın başına veya sonuna gider.
- Yedi simüle arayüz kontrolü kaydırmayı, odak ve seçim ayrımını, kenarları ve Tab ile çıkışı sınar.

## Dev.12.97 · Hareket önizlemesi

- Taktik haritada seçilen hedefin mesafesi, hareket maliyeti, kullanılabilir ve kalan hareket gösterilir. Dolu, engelli ve erişilemeyen hedefler için işlemden önce açıklama görünür.
- Normal zemin hareketinin ara kareleri yeşil, bütçeyi aşan rota kesik turuncu çerçeveyle gösterilir. Uçuş, tırmanma ve birlikte taşıma için ara kare çizilmez. Önizleme hareket hakkı harcamaz.
- Rota araması kalan en kısa mesafeyi kullanır. Eşit maliyetli seçeneklerde düz hatta yakın adımlara öncelik verir. 160 farklı test haritasında önceki hesapla aynı maliyetler doğrulandı.
- test-move-preview-v1297.cjs ve üç yeni arayüz kontrolü engel, zorlu arazi, sürünme, yetki ve hareket bütçesini sınar.

## Dev.12.98 · Erişilebilir hareket alanı

- Taktik haritada “Ulaşılabilir zemin karelerini göster” seçeneği, kalan hareketle varılabilen kareleri yeşil noktalarla işaretler. Kare açıklamaları maliyeti ft cinsinden gösterir. Bu katman zemin aydınlatmasından bağımsızdır.
- Hareket alanını tek geçişte hesaplayan arama, hedef önizlemesi ile aynı maliyet ve engel kurallarını kullanır. Havada, sahne düzenlerken veya başka bir karakteri taşırken bu görünüm kullanılamaz.
- test-ground-range-v1298.cjs bir sahnede başlangıç dışındaki 624 kareyi tekil rota sonuçlarıyla karşılaştırır. Dört arayüz kontrolü de katmanları ve maliyet etiketlerini sınar.

## Dev.12.99 · Birlikte hareket alanı

- Keşiş Rüzgâr Adımı ile bir müttefiki taşırken ulaşılabilir zemin kareleri iki karakterin geçişine göre belirlenir. İkinci karakterin varacağı kare mor kesik çerçeveyle ve koordinatlarıyla gösterilir.
- Önizleme ve gerçek hareket aynı rota aramasını kullanır. Havada ve duvar koşusunda zemin rotası çizilmez.
- test-paired-range-v1299.cjs iki karakterin birlikte hareketinde 99 hedefi, engelleri ve harcanan hareketi sınar. İki yeni arayüz kontrolü varış karesini ve maliyeti denetler.

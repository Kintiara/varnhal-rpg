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

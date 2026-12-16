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

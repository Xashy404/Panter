# Panter — Mobil Yazar Çalışma Masası

**Panter**, Android cihazlar için tasarlanmış; dikkati dağıtmayan, hızlı, çevrimdışı öncelikli bir **Markdown (`.md`)** ve **düz metin (`.txt`)** yazım ortamıdır. Uzun soluklu kurgu projeleri, dünya inşası (worldbuilding), akademik notlar ve günlük metin üretimi için sade bir arayüzü, güçlü özelleştirme ve eklenti altyapısıyla birleştirir.

---

## Temel Özellikler

* **Dikkat Dağıtmayan Yazım Alanı:** Uygulama açıldığında doğrudan editör ekrana gelir; gereksiz menü kalabalığı olmadan yazmaya başlayabilirsiniz.
* **Otomatik ve Anlık Kayıt:** Yazdıklarınız arka planda otomatik olarak kaydedilir. Dilediğiniz an araç çubuğundaki **Kaydet** düğmesiyle manuel kayıt tetikleyebilirsiniz.
* **Canlı Markdown Önizleme ve Bağlantılar:** `[[Not Adı]]` biçiminde notlar arası bağlantılar (wikilink) kurabilir, metninizi biçimlendirilmiş önizleme modunda okuyabilirsiniz.
* **Hızlı Komut Paleti ve Kısayollar:** Sağ üst menüdeki komut paleti üzerinden dosya işlemlerine, tema geçişlerine ve yüklü eklenti komutlarına tek dokunuşla erişebilirsiniz.
* **Özel CSS Tema Motoru:** Uygulamayı yeniden derlemeye gerek kalmadan; yazı tiplerini, renk paletlerini, satır aralıklarını ve arayüz atmosferini `.css` parçalarıyla baştan sona değiştirebilirsiniz.
* **JavaScript Eklenti Altyapısı (`panter.*` API):** Kendi komutlarınızı, durum çubuğu sayaçlarınızı, alt panellerinizi ve şablon üreteçlerinizi `.js` dosyaları olarak ekleyip bağımsız şekilde açıp kapatabilirsiniz.

---

## Kurulum (Debug APK İndirme)

Güncel geliştirme sürümünü Android cihazınıza kurmak için:

1. GitHub deposunda üst menüdeki **Actions** sekmesini açın.
2. En son tamamlanan ve yeşil onay işaretine sahip **Build Panter APK** iş akışı çalışmasına tıklayın.
3. Sayfanın en altındaki **Artifacts** bölümünden `panter-debug-apk` arşivini cihazınıza indirin.
4. İndirdiğiniz `.zip` dosyasını çıkarın ve içindeki `app-debug.apk` dosyasını açarak kurulumu tamamlayın *(gerekirse tarayıcı veya dosya yöneticiniz için "Bilinmeyen kaynaklardan uygulama yükleme" iznini onaylayın)*.

---

## Not Yönetimi ve Depolama Mimarisi

Panter, verilerinizi kapalı biçimlere hapsetmez; tüm notlarınız standart **UTF-8** kodlamalı düz metin dosyaları olarak saklanır:

* **Yeni Not / Notlarım:** Sol yan panelden (Drawer) **Yeni Not** seçeneğiyle temiz bir sayfa başlatabilir, **Notlarım** sekmesinden mevcut klasör ve dosyalarınız arasında geçiş yapabilirsiniz.
* **Birincil Depolama (`Documents/Panter`):** Uygulama, notlarınızı cihazınızdaki paylaşılan `Documents/Panter` dizinine yazar. Bu sayede dosyalarınıza harici dosya yöneticileriyle erişebilir, yedekleyebilir veya bulut/Git araçlarıyla eşitleyebilirsiniz.
* **Yedek Depolama (`Data/Panter`):** Android sürümü veya cihaz depolama izinleri `Documents/Panter` erişimini kısıtlarsa, veri kaybını önlemek için uygulama sessizce kendi dahili `Data/Panter` alanına geçiş yapar.
* **Aktif Konum Takibi:** Hangi depolama dizininin aktif olduğunu yan panelin (Drawer) alt kısmındaki depolama bilgisi satırından her an kontrol edebilirsiniz.

---

## Özelleştirme: Özel CSS ve Eklentiler

Panter'in görünümünü ve işlevlerini **Ayarlar** menüsü altından genişletebilirsiniz:

* **Özel CSS (`.panter/css/`):** **Ayarlar → Özel CSS** bölümünden yeni stil parçaları oluşturabilir veya hazır `.css` dosyalarını içe aktarabilirsiniz. Birden fazla parça aynı anda etkinleştirilebilir.
* **Eklentiler (`.panter/eklentiler/`):** **Ayarlar → Eklentiler** bölümünden `.js` uzantılı eklentiler ekleyebilir, tek anahtarla etkinleştirip devre dışı bırakabilirsiniz. Olası bir eklenti hatası ana editörü etkilemez ve ilgili eklentinin altında uyarı olarak gösterilir.

---

## Katkı ve Geri Bildirim

Hata bildirimleri, yeni özellik önerileri veya topluluk temaları/eklentileri için depo üzerindeki **Issues** ve **Pull Requests** sekmelerini kullanabilirsiniz.

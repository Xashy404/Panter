# Panter — Yazar Çalışma Masası

Panter, dikkatinizi dağıtmadan yazıp notlarınızı Markdown (`.md`) veya düz metin (`.txt`) olarak saklamanız için bir mobil çalışma masasıdır. Notlar otomatik kaydedilir; **Kaydet** düğmesiyle istediğiniz an da kaydedebilirsiniz.

## Debug APK indirme

GitHub deposunda **Actions** sekmesinden başarılı **Build Panter APK** çalışmasını açın. **Artifacts** bölümündeki `panter-debug-apk` dosyasını indirin, ZIP'ten APK'yı çıkarın ve Android cihazınıza yükleyin.

## Notlar ve depolama

Uygulama açıldığında doğrudan editör görünür. **Yeni Not** yeni bir not başlatır; **Notlarım** kayıtlı notları açar. Notlar önce `Documents/Panter` içine UTF-8 olarak yazılır. Android veya cihaz kısıtlaması bu konumu engellerse uygulama sessizce kendi `Data/Panter` alanına geçer. Drawer içindeki depolama bilgisi kullanılan konumu gösterir.

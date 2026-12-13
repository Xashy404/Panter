# Panter

Panter, yazarlar için bir mobil çalışma masasıdır. İlk sürüm, Android uygulama depolamasına yazma/okuma testini içerir.

## Debug APK indirme

GitHub deposunda **Actions** sekmesinden başarılı **Build Panter APK** çalışmasını açın. **Artifacts** bölümündeki `panter-debug-apk` dosyasını indirin, ZIP'ten APK'yı çıkarın ve Android cihazınıza yükleyin.

## İlk kurulumda depolama testi

Uygulamayı açıp **Depolama yazma testini çalıştır** düğmesine dokunun. Test önce `Documents/Panter/panter-storage-test.txt` dosyasını yazıp geri okur. Android izin isteği gösterirse onaylayın. Bu klasöre erişim engellenirse test otomatik olarak uygulama içi `Data` depolamasını dener ve hangi konumun kullanıldığını bildirir; iki yazma da başarısız olursa hataları gösterir.

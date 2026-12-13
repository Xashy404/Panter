import { Directory, Filesystem } from "@capacitor/filesystem";
import { verifyStorageWrite } from "./storage-test.mjs";

const button = document.querySelector("#storage-test");
const result = document.querySelector("#result");

button.addEventListener("click", async () => {
  button.disabled = true;
  result.textContent = "Depolama testi çalışıyor…";

  const path = "Panter/panter-storage-test.txt";
  const contents = `Panter depolama testi: ${new Date().toISOString()}`;

  try {
    const verification = await verifyStorageWrite(Filesystem, {
      path,
      contents,
      primaryDirectory: Directory.Documents,
      fallbackDirectory: Directory.Data,
    });

    result.textContent = verification.usedFallback
      ? "Documents/Panter erişilemedi; dosya uygulama içi yedek depolamaya yazıldı ve geri okundu."
      : "Başarılı: Documents/Panter/panter-storage-test.txt yazıldı ve geri okundu.";
  } catch (error) {
    result.textContent = `Başarısız: ${error.message ?? error}`;
  } finally {
    button.disabled = false;
  }
});

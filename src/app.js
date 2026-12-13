import { Directory, Filesystem } from "@capacitor/filesystem";

const button = document.querySelector("#storage-test");
const result = document.querySelector("#result");

button.addEventListener("click", async () => {
  button.disabled = true;
  result.textContent = "Depolama testi çalışıyor…";

  const path = "panter-storage-test.txt";
  const contents = `Panter depolama testi: ${new Date().toISOString()}`;

  try {
    await Filesystem.writeFile({
      path,
      data: contents,
      directory: Directory.Documents,
      recursive: true,
    });
    const saved = await Filesystem.readFile({
      path,
      directory: Directory.Documents,
    });

    if (saved.data !== contents) {
      throw new Error("Yazılan dosyanın içeriği doğrulanamadı.");
    }
    result.textContent = "Başarılı: Dosya uygulama belgelerine yazıldı ve geri okundu.";
  } catch (error) {
    result.textContent = `Başarısız: ${error.message ?? error}`;
  } finally {
    button.disabled = false;
  }
});

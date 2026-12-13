import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const source = readFileSync("panter.html", "utf8");
const packaged = readFileSync("www/index.html", "utf8");

function backend(html) {
  const start = html.indexOf("function capBackend() {");
  const end = html.indexOf("\nlet BE = null;", start);
  assert.notEqual(start, -1, "capBackend() must exist");
  assert.notEqual(end, -1, "capBackend() must end before the backend selector");
  return html.slice(start, end);
}

test("packaged HTML retains the original workspace UI", () => {
  for (const marker of [
    '<title>Panter · Yazar Çalışma Masası</title>',
    'id="ed"',
    'id="peek"',
    'id="sheet"',
    'function showOutline()',
    'function showSnaps(',
    'const EXAMPLES = {',
    'id="importIn"',
  ]) {
    assert.ok(source.includes(marker), `Original UI fixture is missing: ${marker}`);
    assert.ok(packaged.includes(marker), `Packaged UI is missing: ${marker}`);
  }
});

test("Capacitor filesystem backend falls back from Documents to app Data", () => {
  const implementation = backend(packaged);
  assert.match(implementation, /operation\('DOCUMENTS'\)/);
  assert.match(implementation, /operation\('DATA'\)/);
  assert.match(implementation, /F\.mkdir\(\{ path, directory: target, recursive: true \}\)/);
  assert.match(implementation, /F\.readdir\(\{ path, directory: target \}\)/);
  assert.match(implementation, /encoding: 'utf8'/);
  assert.match(implementation, /Belgeler\/Panter/);
  assert.match(implementation, /Data\/Panter/);
});

test("settings button opens settings and palette includes implemented commands", () => {
  assert.match(packaged, /#setBtn'\)\.onclick = showSettings/);
  for (const command of [
    "Yeni klasör",
    "Tüm çalışma alanını .zip olarak indir",
    "İçe aktar (.md / .txt / .zip)",
    "Bölümleri tek dosyada birleştir",
    "Dosyayı indir",
    "Dosyayı yeniden adlandır",
    "Dosyayı taşı",
    "Dosyayı sil",
    "Yan paneli aç/kapat",
    "Tema değiştir",
    "Yeni kategori",
    "Yeni kayıt (kategoriden)",
  ]) {
    assert.ok(packaged.includes(`['${command}'`), `Missing command: ${command}`);
  }
});

test("example plugin commands are surfaced by the palette when enabled", () => {
  assert.match(packaged, /PL\.cmds\.map\(x => \(\{ ad: x\.ad, fn: \(\) => safe\(x\.plugin, x\.fn\), tip: x\.plugin \}\)\)/);
  for (const command of [
    "Kelime hedefini değiştir",
    "Düz tırnakları “…” yap",
    "Çift boşlukları ve satır sonu boşluklarını temizle",
  ]) {
    assert.ok(packaged.includes(`panter.komut('${command}'`), `Missing plugin example command: ${command}`);
  }
});

test("planned commands are visible but disabled in the command palette", () => {
  assert.match(packaged, /PLANNED_COMMANDS\.map\(ad => \(\{ ad, tip: 'Planlandı', disabled: true \}\)\)/);
  assert.match(packaged, /disabled: !!it\.disabled/);
  assert.match(packaged, /if \(it\.disabled\) return/);
  for (const command of [
    "EPUB olarak dışa aktar",
    "Geri bağlantıları göster",
    "Etiketleri göster",
    "Etikete göre filtrele",
    "CSS/tema oluşturucuyu aç",
    "Hazır tema ekle",
    "Kelime hedefini belirle",
    "Yazma zamanlayıcısını başlat",
    "Şablondan yeni dosya",
    "Metin genişletmeyi yönet",
    "Durum panosunu aç",
    "Bölüm durumunu değiştir",
    "Bölümleri yeniden sırala",
    "Gizli yorum ekle (%%…%%)",
    "TODO listesini göster",
    "Hızlı fikir ekle",
    "İsim vurgulamayı aç/kapat",
    "Bağlantı grafiğini aç",
    "Zaman çizelgesini aç",
    "Yazım analizi çalıştır",
    "Eklenti galerisini aç",
    "Makro kaydet / çalıştır",
    "Eklentileri paket olarak dışa aktar",
    "Yedek al (haftalık hatırlatma ayarı)",
    "Ekranı açık tut aç/kapat",
  ]) {
    assert.ok(packaged.includes(`'${command}'`), `Missing planned command: ${command}`);
  }
});

// Yazım Maratonu (Pomodoro): durum çubuğunda canlı sayaç ve oturum kelimesi
let bitis = 0, baslangicKelime = 0, timer = null;

function baslat(dk = 25) {
  bitis = Date.now() + dk * 60000;
  baslangicKelime = panter.istatistik(panter.metin()).kelime;
  clearInterval(timer);
  timer = setInterval(() => {
    if (Date.now() >= bitis) {
      clearInterval(timer);
      bitis = 0;
      const fark = Math.max(0, panter.istatistik(panter.metin()).kelime - baslangicKelime);
      panter.bildir(`⏱️ Süre doldu! Bu oturumda +${fark} kelime yazdın.`);
    }
  }, 1000);
  panter.bildir(`${dk} dakikalık yazım maratonu başladı`);
}

panter.durum((metin, s) => {
  if (!bitis) return '';
  const kalan = Math.max(0, Math.ceil((bitis - Date.now()) / 1000));
  const dk = String(Math.floor(kalan / 60)).padStart(2, '0');
  const sn = String(kalan % 60).padStart(2, '0');
  const fark = Math.max(0, s.kelime - baslangicKelime);
  return `⏱️ ${dk}:${sn} (+${fark})`;
});

panter.komut('Yazım maratonu başlat (25 dk)', () => baslat(25));
panter.komut('Hızlı sprint başlat (10 dk)', () => baslat(10));
panter.komut('Sayacı durdur', () => { bitis = 0; clearInterval(timer); panter.bildir('Sayaç durduruldu'); });

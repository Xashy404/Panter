// Çalışma Alanı Özeti: tüm notlardaki toplam kelime ve dosya istatistiğini gösterir
panter.komut('Çalışma alanı istatistikleri', () => {
  const yollar = panter.dosyalar().filter(p => /\.(md|txt|markdown)$/i.test(p));
  let toplamKelime = 0;
  let toplamKarakter = 0;
  const liste = [];

  for (const p of yollar) {
    const metin = panter.oku(p) || '';
    const s = panter.istatistik(metin);
    toplamKelime += s.kelime;
    toplamKarakter += s.karakter;
    liste.push({ p, kelime: s.kelime });
  }

  liste.sort((a, b) => b.kelime - a.kelime);

  panter.panel('Çalışma Alanı Özeti', bd => {
    bd.append(panter.h('p', { class: 'sub' },
      `${yollar.length} dosya · ${toplamKelime.toLocaleString('tr')} toplam kelime · ${toplamKarakter.toLocaleString('tr')} karakter`
    ));
    liste.slice(0, 15).forEach(item => {
      bd.append(panter.h('button', {
        class: 'act',
        onclick: () => panter.ac(item.p)
      }, `${item.p} — ${item.kelime.toLocaleString('tr')} kelime`));
    });
  });
});

// Geri Bağlantılar: bu notun geçtiği diğer dosyaları bulur
panter.komut('Bu notun geçtiği yerler (Geri Bağlantılar)', () => {
  const aktif = panter.dosya();
  if (!aktif) return panter.bildir('Önce bir dosya açın');
  const hedef = aktif.ad.toLocaleLowerCase('tr');
  const sonuclar = [];

  for (const yol of panter.dosyalar()) {
    if (yol === aktif.yol || !/\.(md|txt)$/i.test(yol)) continue;
    const icerik = panter.oku(yol) || '';
    const kucuk = icerik.toLocaleLowerCase('tr');
    const wiki = '[[' + hedef;
    let sayi = 0, idx = 0;
    while ((idx = kucuk.indexOf(hedef, idx)) >= 0) { sayi++; idx += hedef.length; }
    if (sayi > 0) sonuclar.push({ yol, sayi, wikiVar: kucuk.includes(wiki) });
  }

  panter.panel('Geçtiği Yerler · ' + aktif.ad, bd => {
    if (!sonuclar.length) {
      bd.append(panter.h('p', { class: 'sub' }, 'Bu not henüz başka hiçbir dosyada geçmiyor.'));
      return;
    }
    sonuclar.sort((a, b) => b.sayi - a.sayi).forEach(s => {
      bd.append(panter.h('button', {
        class: 'act',
        onclick: () => panter.ac(s.yol)
      }, `${s.yol} (${s.sayi} kez${s.wikiVar ? ' · [[bağlantılı]]' : ''})`));
    });
  });
});

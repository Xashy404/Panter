// Üslup ve Tekrar Denetleyicisi: en sık kullanılan kelimeleri gösterir
const haric = new Set(['ve', 'bir', 'bu', 'da', 'de', 'için', 'ile', 'gibi', 'ama', 'fakat', 'ki', 'ne', 'o', 'her', 'çok', 'daha', 'en', 'mi', 'mı', 'mu', 'mü', 'olan', 'olarak', 'kadar', 'sonra', 'önce', 'ya', 'veya', 'hem', 'ise']);

panter.komut('Tekrar eden kelimeleri analiz et', () => {
  const kelimeler = (panter.metin().toLocaleLowerCase('tr').match(/[\p{L}]{3,}/gu) || [])
    .filter(w => !haric.has(w));
  const sayac = {};
  for (const w of kelimeler) sayac[w] = (sayac[w] || 0) + 1;
  const sirali = Object.entries(sayac).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 20);

  panter.panel('En Çok Tekrarlanan Kelimeler', bd => {
    if (!sirali.length) {
      bd.append(panter.h('p', { class: 'sub' }, '3 veya daha fazla tekrarlanan dikkat çekici kelime bulunmadı.'));
      return;
    }
    sirali.forEach(([kelime, adet]) => {
      bd.append(panter.h('div', { class: 'li' },
        panter.h('div', { class: 't' }, panter.h('b', {}, kelime), panter.h('small', {}, adet + ' kez geçiyor'))
      ));
    });
  });
});

// Bağlantı ve Vurgu Listesi: açık metindeki [[wikilink]] ve **kalın** ifadeleri listeler
panter.komut('Metindeki [[bağlantılar]] ve **vurgular**', () => {
  const metin = panter.metin();
  const baglantilar = [...metin.matchAll(/\[\[([^\]\n|]+)(?:\|[^\]]+)?\]\]/g)].map(m => m[1].trim());
  const vurgular = [...metin.matchAll(/\*\*([^*\n]+)\*\*/g)].map(m => m[1].trim());

  panter.panel('Metin İçi Bağlantı ve Vurgular', bd => {
    if (!baglantilar.length && !vurgular.length) {
      bd.append(panter.h('p', { class: 'sub' }, 'Bu dosyada [[bağlantı]] veya **kalın** vurgu bulunamadı.'));
      return;
    }
    if (baglantilar.length) {
      bd.append(panter.h('div', { class: 'grp' }, 'Wikilinkler (' + baglantilar.length + ')'));
      [...new Set(baglantilar)].forEach(ad => {
        bd.append(panter.h('button', {
          class: 'act',
          onclick: () => {
            const idx = metin.indexOf('[[' + ad);
            panter.bildir(idx >= 0 ? `"${ad}" bağlantısı bulundu` : ad);
          }
        }, '[[ ' + ad + ' ]]'));
      });
    }
    if (vurgular.length) {
      bd.append(panter.h('div', { class: 'grp' }, 'Kalın Vurgular (' + vurgular.length + ')'));
      [...new Set(vurgular)].slice(0, 25).forEach(v => {
        bd.append(panter.h('div', { class: 'li' }, panter.h('div', { class: 't' }, panter.h('b', {}, v))));
      });
    }
  });
});

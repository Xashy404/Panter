// Sahne ve Kayıt Saati: sahne başı ekler ve son kayıt saatini durum çubuğunda gösterir
let sonKayit = '';

panter.on('kaydet', () => {
  const simdi = new Date();
  sonKayit = simdi.toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' });
});

panter.durum(() => sonKayit ? '💾 ' + sonKayit : '');

panter.komut('Tarih ve saat damgası ekle', () => {
  const d = new Date();
  const damga = d.toLocaleDateString('tr') + ' ' + d.toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' });
  panter.ekle(damga);
});

panter.komut('Yeni sahne bloğu ekle', () => {
  panter.ekle('\n\n✦ ✦ ✦\n\n### \n\n');
});

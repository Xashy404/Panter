// İsim ve Evren Üreteci: araç çubuğuna düğme, komut paletine hızlı üretim ekler
const onAd = ['Ardyn', 'Lysander', 'Vaelen', 'Kael', 'Seraph', 'Maelor', 'Dorian', 'Caelum', 'Thane', 'Rogar', 'Soren', 'Vesper'];
const soyAd = ["D'Valmort", "D'Saranis", 'Kharos', 'Vane', 'Draven', 'Mourn', 'Ashford', 'Krell', 'Veyr', 'Solis'];
const unvan = ['Sürgün', 'Kızıl Mühürlü', 'Kül Muhafızı', 'Eski Hanedan', 'Gölge Elçisi', 'Demir Yeminli'];
const sec = a => a[Math.floor(Math.random() * a.length)];

function isimUret() {
  const tam = `${sec(onAd)} ${sec(soyAd)}`;
  panter.ekle(tam);
  panter.bildir('Eklendi: ' + tam);
}

panter.dugme('🎲', isimUret, 'Rastgele karakter ismi ekle');
panter.komut('Karakter ismi üret ve ekle', isimUret);
panter.komut('Unvanlı karakter kartı ekle', () => {
  const kart = `**${sec(onAd)} ${sec(soyAd)}** *(${sec(unvan)})*`;
  panter.ekle(kart);
});
